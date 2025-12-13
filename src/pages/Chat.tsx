import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { TypingIndicator } from "@/components/ui/TypingIndicator";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { useAuth } from "@/contexts/AuthContext";
import { chatApi, ChatResponse } from "@/lib/api";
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

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  agents?: string[];
  timestamp: Date;
}

const agentConfig: Record<string, { icon: typeof Users; label: string; color: string }> = {
  sales: { icon: Users, label: "Sales Agent", color: "text-blue-400" },
  underwriting: { icon: FileSpreadsheet, label: "Underwriting Agent", color: "text-yellow-400" },
  compliance: { icon: ShieldCheck, label: "Compliance Agent", color: "text-green-400" },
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
  const [showUpload, setShowUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showApproval, setShowApproval] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
      
      // Add welcome message
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: "Hello! I'm your AI Loan Negotiation Assistant. I'm here to help you find the best loan offers tailored to your needs. What kind of loan are you looking for today?",
          timestamp: new Date(),
        },
      ]);
      
      setIsLoading(false);
    };

    initSession();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || !sessionId) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setActiveAgents([]);
    
    const { data, error } = await chatApi.sendMessage(sessionId, userMessage.content);
    
    setIsTyping(false);
    
    if (error) {
      toast({ title: "Failed to send message", description: error, variant: "destructive" });
      // Mock response for demo
      const mockResponse: ChatResponse = {
        response: "I understand you're looking for a personal loan. Based on your profile, I can see you have an excellent credit score of 745. Let me check with our underwriting team for the best rates available.",
        agents: ["sales", "underwriting"],
        salary_slip: false,
        finalise: false,
      };
      handleAIResponse(mockResponse);
    } else if (data) {
      handleAIResponse(data);
    }
  };

  const handleAIResponse = (response: ChatResponse) => {
    // Show agents working
    if (response.agents?.length) {
      setActiveAgents(response.agents);
      
      // Animate agents sequentially
      response.agents.forEach((agent, index) => {
        setTimeout(() => {
          setActiveAgents((prev) => prev.filter((a) => a !== agent));
        }, 2000 + index * 1000);
      });
    }

    // Add AI message
    setTimeout(() => {
      const aiMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: response.response,
        agents: response.agents,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      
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
    
    const { error } = await chatApi.uploadSalarySlip(sessionId, file);
    
    if (error) {
      toast({ title: "Upload failed", description: error, variant: "destructive" });
    } else {
      toast({ title: "Document uploaded", description: "Your salary slip has been uploaded successfully." });
      setShowUpload(false);
      
      // Add system message
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: "Thank you for uploading your salary slip. I'm analyzing the document now...",
          timestamp: new Date(),
        },
      ]);
    }
    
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
                          ? "chat-bubble-user"
                          : "chat-bubble-ai"
                      }
                    >
                      <p>{message.content}</p>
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

        {/* Agent Activity Panel */}
        <AnimatePresence>
          {activeAgents.length > 0 && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="w-80 border-l border-border/50 p-4 bg-background/80 backdrop-blur-xl"
            >
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Agents Working
              </h3>
              <div className="space-y-3">
                {activeAgents.map((agent) => {
                  const config = agentConfig[agent];
                  if (!config) return null;
                  const Icon = config.icon;
                  return (
                    <motion.div
                      key={agent}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="agent-status-active"
                    >
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <span className="flex-1">{config.label}</span>
                      <LoadingSpinner size="sm" />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
                Please upload your latest salary slip for verification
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
            <GlassCard className="p-8 max-w-md w-full text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
              >
                <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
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
    </div>
  );
}
