import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Mail, Lock, User, Phone, ArrowRight, Sparkles } from "lucide-react";

type AuthMode = "landing" | "signin" | "signup";

export default function Landing() {
  const [mode, setMode] = useState<AuthMode>("landing");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form states
  const [signupData, setSignupData] = useState({ name: "", email: "", phone: "", password: "" });
  const [signinData, setSigninData] = useState({ email: "", password: "" });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { data, error } = await authApi.signup(signupData);
    
    if (error) {
      toast({ title: "Signup Failed", description: error, variant: "destructive" });
      setIsLoading(false);
      return;
    }
    
    toast({ title: "Account Created!", description: "Please sign in to continue." });
    setMode("signin");
    setIsLoading(false);
  };

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { data, error } = await authApi.login(signinData);
    
    if (error) {
      toast({ title: "Login Failed", description: error, variant: "destructive" });
      setIsLoading(false);
      return;
    }
    
    if (data) {
      login(data.access_token, { id: data.user_id, email: signinData.email });
      toast({ title: "Welcome back!", description: "Redirecting to your dashboard..." });
      navigate("/setup");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      <FloatingParticles count={30} />
      
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-primary/10 to-transparent blur-3xl rounded-full" />
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {mode === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-3xl mx-auto"
            >
              {/* Logo */}
              <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full glass-panel mb-8">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Powered by Agentic AI</span>
                </div>
              </motion.div>

              {/* Hero Title */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-6xl md:text-8xl font-bold font-display mb-6"
              >
                <span className="gradient-text">FinSync</span>
                <span className="text-foreground"> AI</span>
              </motion.h1>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-xl mx-auto"
              >
                Your Intelligent Loan Negotiation Assistant
              </motion.p>

              {/* Feature Pills */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-3 mb-12"
              >
                {["AI-Powered Negotiations", "Real-time Offers", "Secure & Private"].map((feature, i) => (
                  <span
                    key={feature}
                    className="px-4 py-2 rounded-full bg-muted/50 border border-border/50 text-sm text-muted-foreground"
                  >
                    {feature}
                  </span>
                ))}
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <AnimatedButton
                  variant="primary"
                  size="lg"
                  onClick={() => setMode("signup")}
                  className="w-full sm:w-auto min-w-[200px]"
                >
                  Get Started
                  <ArrowRight className="inline-block ml-2 w-5 h-5" />
                </AnimatedButton>
                <AnimatedButton
                  variant="outline"
                  size="lg"
                  onClick={() => setMode("signin")}
                  className="w-full sm:w-auto min-w-[200px]"
                >
                  Sign In
                </AnimatedButton>
              </motion.div>
            </motion.div>
          )}

          {mode === "signin" && (
            <motion.div
              key="signin"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-md"
            >
              <GlassCard className="p-8">
                <h2 className="text-3xl font-bold font-display text-center mb-2">Welcome Back</h2>
                <p className="text-muted-foreground text-center mb-8">Sign in to continue your journey</p>
                
                <form onSubmit={handleSignin} className="space-y-5">
                  <AnimatedInput
                    label="Email"
                    type="email"
                    icon={Mail}
                    placeholder="you@example.com"
                    value={signinData.email}
                    onChange={(e) => setSigninData({ ...signinData, email: e.target.value })}
                    required
                  />
                  <AnimatedInput
                    label="Password"
                    type="password"
                    icon={Lock}
                    placeholder="••••••••"
                    value={signinData.password}
                    onChange={(e) => setSigninData({ ...signinData, password: e.target.value })}
                    required
                  />
                  
                  <AnimatedButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isLoading}
                    className="w-full mt-6"
                  >
                    Sign In
                  </AnimatedButton>
                </form>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setMode("signup")}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Don't have an account? <span className="text-primary font-medium">Sign Up</span>
                  </button>
                </div>

                <button
                  onClick={() => setMode("landing")}
                  className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                >
                  ← Back to Home
                </button>
              </GlassCard>
            </motion.div>
          )}

          {mode === "signup" && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-md"
            >
              <GlassCard className="p-8">
                <h2 className="text-3xl font-bold font-display text-center mb-2">Create Account</h2>
                <p className="text-muted-foreground text-center mb-8">Start your intelligent loan journey</p>
                
                <form onSubmit={handleSignup} className="space-y-4">
                  <AnimatedInput
                    label="Full Name"
                    type="text"
                    icon={User}
                    placeholder="John Doe"
                    value={signupData.name}
                    onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                    required
                  />
                  <AnimatedInput
                    label="Email"
                    type="email"
                    icon={Mail}
                    placeholder="you@example.com"
                    value={signupData.email}
                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    required
                  />
                  <AnimatedInput
                    label="Phone"
                    type="tel"
                    icon={Phone}
                    placeholder="+91 98765 43210"
                    value={signupData.phone}
                    onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                    required
                  />
                  <AnimatedInput
                    label="Password"
                    type="password"
                    icon={Lock}
                    placeholder="••••••••"
                    value={signupData.password}
                    onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                    required
                  />
                  
                  <AnimatedButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isLoading}
                    className="w-full mt-6"
                  >
                    Create Account
                  </AnimatedButton>
                </form>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setMode("signin")}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Already have an account? <span className="text-primary font-medium">Sign In</span>
                  </button>
                </div>

                <button
                  onClick={() => setMode("landing")}
                  className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                >
                  ← Back to Home
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
