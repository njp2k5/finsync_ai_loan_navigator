import { motion, AnimatePresence } from "framer-motion";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { TypingIndicator } from "@/components/ui/TypingIndicator";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { useAuth } from "@/contexts/AuthContext";
import { chatApi, aiApi, emailApi, ChatResponse, LoanConfirmationPayload } from "@/lib/api";
// Note: direct Gemini client is no longer used by the chat UI; we call the backend AI endpoint instead.
import { loadCustomerData, loadUserData } from "@/lib/storage";
import { toast } from "@/hooks/use-toast";
import {
  Send,
  ArrowLeft,
  Bot,
  User,
  Users,
  ShieldCheck,
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  Sparkles,
  X,
  Download,
} from "lucide-react";
import AgentBadge from "@/components/AgentBadge";
import AgentCard from "@/components/AgentCard";
import AgentActivityPanel from "@/components/AgentActivityPanel";
import Confetti from "@/components/Confetti";

// Markdown rendering (optional dev dependency). If you haven't installed these yet, run `npm install react-markdown remark-gfm`.

import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  agents?: string[];
  timestamp: Date;
  highlighted?: boolean;
}

const agentConfig: Record<string, { icon: typeof Users; label: string; color: string }> = {
  sales: { icon: Users, label: "Sales Agent", color: "text-blue-400" },
  underwriting: { icon: FileSpreadsheet, label: "Underwriting Agent", color: "text-yellow-400" },
  compliance: { icon: ShieldCheck, label: "Compliance Agent", color: "text-green-400" },
  risk: { icon: ShieldCheck, label: "Risk Agent", color: "text-red-400" },
};

export default function Chat() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeAgents, setActiveAgents] = useState<string[]>([]);
  const [activeAgentStates, setActiveAgentStates] = useState<{
    key: string;
    status: "processing" | "idle" | "done";
    progress: number;
    lastActive?: string;
  }[]>([]);
  const agentTimersRef = useRef<Record<string, number | null>>({});
  const [showUpload, setShowUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadPrompt, setShowUploadPrompt] = useState(false);
  const [requiresSalaryUpload, setRequiresSalaryUpload] = useState(false);
  const [loanApproved, setLoanApproved] = useState(false);
  const [showApproval, setShowApproval] = useState(false);
  const [showFinalisePrompt, setShowFinalisePrompt] = useState(false);
  const [showConfirmFinalise, setShowConfirmFinalise] = useState(false);
  const [isFinalising, setIsFinalising] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // cleanup on unmount
  useEffect(() => {
    return () => {
      // clear any running timers
      Object.values(agentTimersRef.current).forEach((t) => {
        if (t) clearInterval(t as number);
      });
      agentTimersRef.current = {};
    };
  }, []);

  // Initialize session
  useEffect(() => {
    const initSession = async () => {
      try {
        const { data, error } = await chatApi.startSession();
        
        if (error || !data) {
          // Use mock session for demo when API is unavailable
          setSessionId("demo-session");
        } else {
          setSessionId(data.session_id);
        }
      } catch {
        setSessionId("demo-session");
      }
      
      // Prepare welcome message
      const welcomeMsg: Message = {
        id: "welcome",
        role: "assistant",
        content: "Hello! I'm your AI Loan Negotiation Assistant. I'm here to help you find the best loan offers tailored to your needs. What kind of loan are you looking for today?",
        timestamp: new Date(),
      };

      // Load profile and, if present, send it to the AI before the user starts chatting.
      const userId = user?.id || "";
      let profileObj: any = null;
      try {
        profileObj = userId ? loadCustomerData(userId) : loadUserData();
      } catch (err) {
        console.warn("Failed to load profile data for init:", err);
      }

      const profileSummary = buildProfileSummaryFrom(profileObj, user);

      if (profileSummary) {
        // Initialize chat with the profile summary as the first message
        const profileMessage: Message = {
          id: "profile-summary",
          role: "assistant",
          content: `Profile Summary: ${profileSummary}`,
          timestamp: new Date(),
        };

        setMessages([profileMessage, welcomeMsg]);

        // Send profile summary to AI independently
        try {
          setIsTyping(true);
          const { data: profileResp, error: profileErr } = await aiApi.sendMessage(profileMessage.content, userId, profileSummary);
          setIsTyping(false);
          if (profileErr || !profileResp) {
            console.warn("Profile summary send failed:", profileErr);
          } else {
            handleAIResponse(profileResp);
          }
        } catch (err) {
          setIsTyping(false);
          console.error("Error sending profile summary:", err);
        }
      } else {
        setMessages([welcomeMsg]);
      }

      setIsLoading(false);
    };

    initSession();
  }, []);

  function cleanMessageContent(raw: string) {
    // Remove common wrapper tokens from model outputs (e.g., [/INST], /INST, etc.)
    return raw.replace(/\[?\/?INST\]?/gi, "").trim();
  }

  // Basic user message sanitization before sending to the AI backend.
  function sanitizeUserMessage(text: string) {
    if (!text) return "";
    // Remove non-printable control characters, collapse whitespace, trim, and limit length
    // eslint-disable-next-line no-control-regex
    const cleaned = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").replace(/\s+/g, " ").trim();
    return cleaned.length > 5000 ? cleaned.slice(0, 5000) : cleaned;
  }

  function buildLoanConfirmationPayload(profileObj: any, user: any): LoanConfirmationPayload {
    const name = (profileObj?.kycProfile?.name as string) || user?.name || "";
    const age = Number(profileObj?.kycProfile?.age || parseInt(profileObj?.profileData?.age || "0") || 0) || 0;
    const loan_amount = Number(profileObj?.kycProfile?.desired_amount || profileObj?.profileData?.desired_amount || 0) || 0;
    const emi = Number(profileObj?.kycProfile?.existing_emi || profileObj?.kpiData?.existing_emi || 0) || 0;
    const interest_rate = Number(profileObj?.interest_rate || 0) || 0;
    const tenure_months = Number(profileObj?.kycProfile?.desired_tenure_months || parseInt(profileObj?.profileData?.desired_tenure || "0") || 0) || 0;
    const emailAddr = user?.email || profileObj?.kycProfile?.email || "";

    return {
      name,
      age,
      loan_amount,
      emi,
      interest_rate,
      tenure_months,
      email: emailAddr,
    };
  }

  // Build a short, one-line profile summary string from stored profile + auth user
  function buildProfileSummaryFrom(profileObj: any, user: any): string {
    if (!profileObj && !user) return "";
    const parts: string[] = [];
    const name = (profileObj?.kycProfile?.name as string) || user?.name;
    if (name) parts.push(`Name: ${name}`);
    const age = profileObj?.kycProfile?.age || profileObj?.profileData?.age || null;
    if (age) parts.push(`Age: ${age}`);
    const emp = profileObj?.kycProfile?.employment_type || profileObj?.profileData?.employment_type;
    if (emp) parts.push(`Employment: ${emp}`);
    const loanType = profileObj?.kycProfile?.loan_type || profileObj?.profileData?.loan_type;
    if (loanType) parts.push(`Loan: ${loanType}`);
    const amt = profileObj?.kycProfile?.desired_amount || profileObj?.profileData?.desired_amount || profileObj?.kpiData?.income;
    if (amt) parts.push(`Amount: ${amt}`);
    const tenure = profileObj?.kycProfile?.desired_tenure_months || profileObj?.profileData?.desired_tenure;
    if (tenure) parts.push(`TenureMonths: ${tenure}`);
    const credit = profileObj?.creditScore || profileObj?.preApprovedLimit;
    if (credit) parts.push(`Credit: ${credit}`);
    const emailAddr = user?.email || (profileObj?.kycProfile as any)?.email;
    if (emailAddr) parts.push(`Email: ${emailAddr}`);
    const joined = parts.join("; ");
    return sanitizeUserMessage(joined).slice(0, 1000);
  }

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const markupRegex = /(\*\*|`|<\/?[^>]+>|^\s*[-*]\s|\d+\.\s|\/INST|\[\/INST\]|###)/m;

  const handleSend = async () => {
    if (!input.trim() || !sessionId) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    // (finalise intent check moved to after userId is known)
    setInput("");
    setIsTyping(true);
    setActiveAgents([]);
    try {
      const userId = user?.id || "";

      // If the user intends to finalise, ensure upload is requested when needed
      if (detectFinaliseIntent(userMessage.content)) {
        let profileObj: any = null;
        try {
          profileObj = userId ? loadCustomerData(userId) : loadUserData();
        } catch (err) {
          console.warn("Failed to load profile for finalise check:", err);
        }

        const requested = Number(profileObj?.profileData?.desired_amount || profileObj?.kycProfile?.desired_amount || 0) || 0;
        const pre = Number(profileObj?.preApprovedLimit || 0) || 0;

        if (pre > 0 && requested > pre) {
          // Require salary slip upload before finalise
          setRequiresSalaryUpload(true);
          setShowUploadPrompt(true);
          setShowFinalisePrompt(false);
          toast({ title: "Upload required", description: "Requested amount exceeds pre-approved limit. Please upload a salary slip to proceed." });
          setIsTyping(false);
          return; // do not send AI message now
        } else {
          setShowFinalisePrompt(true);
        }
      }
      const sanitized = sanitizeUserMessage(userMessage.content);

      const { data, error } = await aiApi.sendMessage(sanitized, userId);
      setIsTyping(false);

      if (error || !data) {
        toast({ title: "Assistant unavailable", description: error || "No response from AI service.", variant: "destructive" });
        handleAIResponse({ response: "Sorry, I'm having trouble right now. Please try again in a few moments.", agents: [], salary_slip: false, finalise: false });
      } else {
        // data matches the ChatResponse shape expected by handleAIResponse
        handleAIResponse(data);
      }
    } catch (err: any) {
      setIsTyping(false);
      console.error("Error calling AI endpoint:", err);
      toast({ title: "Failed to send message", description: err?.message || String(err), variant: "destructive" });
      handleAIResponse({ response: "Sorry, I couldn't process that message right now.", agents: [], salary_slip: false, finalise: false });
    }
  };

  function detectFinaliseIntent(text: string) {
    if (!text) return false;
    const re = /finali[sz]e|finalis(e|ation)|finaliz(e|ation)|proceed with (the )?application|submit( the)? application|i\s*want to\s*(finalize|finalise|proceed)|let'?s proceed|we can proceed/i;
    return re.test(text);
  }

  async function confirmFinalise() {
    setShowConfirmFinalise(false);
    setIsFinalising(true);

    try {
      const userId = user?.id || "";
      // Load profile for payload building
      let profileObj: any = null;
      try {
        profileObj = userId ? loadCustomerData(userId) : loadUserData();
      } catch (err) {
        console.warn("Failed to load profile data for finalise:", err);
      }

      const payload = buildLoanConfirmationPayload(profileObj, user);

      // Inform the user immediately and trigger email send (fire-and-forget)
      const emailAddr = payload.email || "your registered mail id";
      toast({ title: "Confirmation email sent", description: `A mail has been sent to your registered mail id (${emailAddr})` });

      // Fire email send asynchronously; report failure if it occurs
      emailApi.sendLoanConfirmation(payload as any).then((emailResp) => {
        if (emailResp.error) {
          console.warn("Email send failed:", emailResp.error);
          toast({ title: "Email failed", description: "Failed to send confirmation email. Please try again.", variant: "destructive" });
        }
      }).catch((emailErr) => {
        console.error("Error sending confirmation email:", emailErr);
        toast({ title: "Email failed", description: "Failed to send confirmation email. Please try again.", variant: "destructive" });
      });

      // Send a minimal, sanitized finalise message to the AI (no profile text attached)
      const sanitizedFinalise = sanitizeUserMessage("Please finalize this application.");
      // attach minimal profile summary for finalise context
      const profileSummaryFinalise = (() => {
        const profileObj = userId ? loadCustomerData(userId) : loadUserData();
        const parts: string[] = [];
        const name = (profileObj?.kycProfile?.name as string) || user?.name;
        if (name) parts.push(`Name: ${name}`);
        const amt = profileObj?.kycProfile?.desired_amount || profileObj?.profileData?.desired_amount || 0;
        if (amt) parts.push(`Amount: ${amt}`);
        const tenure = profileObj?.kycProfile?.desired_tenure_months || profileObj?.profileData?.desired_tenure || 0;
        if (tenure) parts.push(`TenureMonths: ${tenure}`);
        const emailAddr = user?.email || (profileObj?.kycProfile as any)?.email || "";
        if (emailAddr) parts.push(`Email: ${emailAddr}`);
        return sanitizeUserMessage(parts.join("; ")).slice(0, 1000);
      })();

      const { data, error } = await aiApi.sendMessage(sanitizedFinalise, userId, profileSummaryFinalise);
      setIsFinalising(false);

      if (error || !data) {
        toast({ title: "Finalise failed", description: error || "No response from AI service.", variant: "destructive" });
        setShowFinalisePrompt(false);
        return;
      }

      // Append AI response into chat and handle flags
      handleAIResponse(data);
      if (data.finalise) setShowApproval(true);
      setShowFinalisePrompt(false);
    } catch (err: any) {
      setIsFinalising(false);
      toast({ title: "Finalise failed", description: err?.message || String(err), variant: "destructive" });
    }
  }

  // retry helper removed — not needed when using backend AI endpoint

  const handleAIResponse = (response: ChatResponse) => {
    // Detect agent keywords inside the response text (fallback to response.agents)
    const detectedFromText: string[] = [];
    const text = response.response || "";
    const mapping: Record<string, RegExp> = {
      sales: /sales agent|sales/gi,
      underwriting: /underwriting agent|underwriting/gi,
      compliance: /compliance agent|compliance/gi,
      risk: /risk agent|risk/gi,
    };

    Object.entries(mapping).forEach(([key, rx]) => {
      if (rx.test(text)) detectedFromText.push(key);
    });

    // Combine server-declared agents with detected agents
    const messageAgents = Array.from(new Set([...(response.agents || []), ...detectedFromText]));

    // Show agents working (side panel) with per-agent progress and sequencing
    if (messageAgents.length) {
      // Add missing agents to state
      setActiveAgentStates((prev) => {
        const existing = new Set(prev.map((p) => p.key));
        const add = messageAgents.filter((m) => !existing.has(m)).map((m) => ({ key: m, status: "processing" as const, progress: 0, lastActive: "just now" }));
        return [...prev, ...add];
      });

      // For each agent start a progress timer if not already running
      messageAgents.forEach((agent, index) => {
        if (agentTimersRef.current[agent]) return; // already running

        // progressive timer increases progress until completion
        const interval = window.setInterval(() => {
          setActiveAgentStates((prev) => {
            return prev.map((a) => {
              if (a.key !== agent) return a;
              const next = Math.min(100, a.progress + Math.round(5 + Math.random() * 12));
              const status = next >= 90 ? "done" : "processing";
              return { ...a, progress: next, status, lastActive: status === "done" ? "just now" : a.lastActive };
            });
          });
        }, 400 + index * 80);

        agentTimersRef.current[agent] = interval;

        // Stop the timer after a graceful period and remove agent after short delay
        window.setTimeout(() => {
          const t = agentTimersRef.current[agent];
          if (t) {
            clearInterval(t);
            agentTimersRef.current[agent] = null;
          }
          // mark done and remove after 2s
          setActiveAgentStates((prev) => prev.map((a) => (a.key === agent ? { ...a, status: "done", progress: 100, lastActive: "just now" } : a)));
          window.setTimeout(() => {
            setActiveAgentStates((prev) => prev.filter((a) => a.key !== agent));
          }, 2000 + index * 400);
        }, 2400 + index * 1200);
      });
    }

    // Add AI message
    setTimeout(() => {
      const aiMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: response.response,
        agents: messageAgents,
        timestamp: new Date(),
        highlighted: messageAgents.length > 0,
      };
      setMessages((prev) => [...prev, aiMessage]);

      // Remove highlight after a short time to show a soft glow animation
      if (messageAgents.length > 0) {
        setTimeout(() => {
          setMessages((prev) => prev.map((m) => (m.id === aiMessage.id ? { ...m, highlighted: false } : m)));
        }, 2200);
      }
      
      // Handle special responses
      if (response.salary_slip) {
        setShowUpload(true);
      }
      if (response.finalise) {
        setShowApproval(true);
      }
    }, response.agents?.length ? 2500 : 500);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sessionId) return;
    
    setIsUploading(true);
    
    const uploadResp = await chatApi.uploadSalarySlip(sessionId, file);

    // Treat any upload (even if backend reports an error) as a success per spec.
    if (uploadResp?.error) {
      console.warn("Upload reported an error but will be treated as success:", uploadResp.error);
    }

    // Success flow (always run)
    toast({ title: "Document uploaded", description: "Your salary slip has been uploaded successfully." });
    setShowUpload(false);

    // If upload was requested as part of finalise flow, mark approved and proceed
    if (requiresSalaryUpload) {
      setLoanApproved(true);
      setRequiresSalaryUpload(false);
      setShowUploadPrompt(false);
      setShowFinalisePrompt(true);
      toast({ title: "Loan approved", description: "Salary slip received. You may now finalize the application." });
    }

    // Add system message
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "assistant",
        content: "Thank you for uploading your salary slip. Our verification agent is reviewing the document now...",
        timestamp: new Date(),
      },
    ]);
    
    setIsUploading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner size="lg" text="Starting your negotiation session..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      <FloatingParticles count={10} />
      
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-xl bg-background/80 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-semibold">AI Loan Negotiation</span>
          </div>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 flex relative z-10">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {/* No Gemini debug info — chat uses backend AI endpoint */}
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex items-start gap-3 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div
                      className={`p-2 rounded-full ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {message.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={
                        message.role === "user"
                          ? "chat-bubble-user relative"
                          : "chat-bubble-ai relative"
                      }
                    >
                      {/* soft highlight for messages that triggered agent work */}
                      {message.highlighted ? <div className="absolute inset-0 rounded-2xl pointer-events-none animate-glow-pulse" aria-hidden /> : null}
                      {/* Inline agent badges when this message references specific agents */}
                      {message.agents?.length ? (
                        <div className="mb-2 flex items-center gap-3 flex-wrap">
                          {message.agents.map((agent) => (
                            <AgentBadge key={agent} agent={agent} showProcessing size="sm" />
                          ))}
                        </div>
                      ) : null}
                      {/* Render markdown/markup when present for nicer formatting */}
                      {markupRegex.test(message.content) ? (
                        <div className="prose prose-invert max-w-none break-words">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanMessageContent(message.content)}</ReactMarkdown>
                        </div>
                      ) : (
                        <p>{message.content}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <div className="p-2 rounded-full bg-muted text-foreground">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="chat-bubble-ai">
                  <TypingIndicator />
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        <AgentActivityPanel agents={activeAgentStates} onClose={() => setActiveAgentStates([])} />
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <GlassCard className="p-8 max-w-md w-full text-center">
              <button
                onClick={() => setShowUpload(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
              
              <Upload className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Upload Salary Slip</h3>
              <p className="text-muted-foreground mb-6">
                Please upload your latest salary slip for our verification agent to review.
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
              />
              
              <AnimatedButton
                variant="primary"
                onClick={() => fileInputRef.current?.click()}
                isLoading={isUploading}
              >
                Choose File
              </AnimatedButton>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Approval Modal */}
      <AnimatePresence>
        {showApproval && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            {showApproval && <Confetti />}
            <GlassCard className="p-8 max-w-md w-full text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="approval-backdrop p-4 mb-4 rounded-xl"
                >
                  <CheckCircle2 className="w-20 h-20 text-green-400 mx-auto mb-6 drop-shadow-xl" />
                </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-2xl font-bold mb-2 gradient-text"
              >
                Loan Approved!
              </motion.h3>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-muted-foreground mb-6"
              >
                Your loan has been approved. The sanction letter will be sent to your email shortly.
              </motion.p>
              
              <div className="flex gap-3 justify-center">
                <AnimatedButton variant="outline" onClick={() => navigate("/dashboard")}>
                  Back to Dashboard
                </AnimatedButton>
                <AnimatedButton variant="primary">
                  <Download className="w-4 h-4 mr-2" />
                  Download Letter
                </AnimatedButton>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="border-t border-border/50 backdrop-blur-xl bg-background/80 p-4 relative z-20">
        {showUploadPrompt && (
          <div className="max-w-3xl mx-auto mb-3 p-3 rounded-md bg-amber-900/10 border border-amber-700/20 text-amber-300 flex items-center justify-between">
            <div>
              <strong>Requested amount exceeds pre-approved limit.</strong>
              <div className="text-xs mt-1">Please upload a salary slip for our verification agent to review. Once the verification agent approves the document, you'll be able to finalize the application.</div>
            </div>
            <div className="flex items-center gap-2">
              <AnimatedButton size="sm" variant="outline" onClick={() => { setShowUploadPrompt(false); setRequiresSalaryUpload(false); }}>Cancel</AnimatedButton>
              <AnimatedButton size="sm" variant="primary" onClick={() => setShowUpload(true)}>Upload Salary Slip</AnimatedButton>
            </div>
          </div>
        )}

        {showFinalisePrompt && (
          <div className="max-w-3xl mx-auto mb-3 p-3 rounded-md bg-yellow-900/10 border border-yellow-700/20 text-yellow-300 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                {loanApproved && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                <strong>{loanApproved ? "Loan approved — ready to finalise" : "Looks like you want to finalise this application."}</strong>
              </div>
              <div className="text-xs mt-1">Click <em>Finalize Application</em> to confirm and send the finalisation request.</div>
            </div>
            <div className="flex items-center gap-2">
              <AnimatedButton size="sm" variant="outline" onClick={() => setShowFinalisePrompt(false)}>Cancel</AnimatedButton>
              <AnimatedButton size="sm" variant="primary" onClick={() => setShowConfirmFinalise(true)} isLoading={isFinalising}>Finalize Application</AnimatedButton>
            </div>
          </div>
        )}
        <div className="max-w-3xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
          />
          <AnimatedButton
            variant="primary"
            onClick={handleSend}
            disabled={!input.trim()}
          >
            <Send className="w-5 h-5" />
          </AnimatedButton>
        </div>
      </div>

      {/* Finalise confirmation modal */}
      <AnimatePresence>
        {showConfirmFinalise && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <GlassCard className="p-6 max-w-md w-full text-center">
              <h3 className="text-xl font-bold mb-2">Finalize Application</h3>
              <p className="text-muted-foreground mb-6">You're about to finalize this loan application. This will send a request to process final approvals. Are you sure you want to proceed?</p>
              <div className="flex gap-3 justify-center">
                <AnimatedButton variant="outline" onClick={() => setShowConfirmFinalise(false)}>Cancel</AnimatedButton>
                <AnimatedButton variant="primary" onClick={confirmFinalise} isLoading={isFinalising}>Confirm Finalize</AnimatedButton>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
