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
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  TrendingUp,
  Brain,
  Rocket,
  CheckCircle2,
  ArrowLeft,
  BarChart3,
  Globe,
  Lock as LockIcon,
} from "lucide-react";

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
      toast({ title: "Welcome back!", description: "Redirecting to setup..." });
      navigate("/setup");
    }
    setIsLoading(false);
  };

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Negotiations",
      description: "Intelligent agents negotiate the best loan terms for you",
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
    },
    {
      icon: TrendingUp,
      title: "Real-time Offers",
      description: "Get instant access to pre-approved loan offers",
      color: "text-green-400",
      bgColor: "bg-green-500/20",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Bank-level encryption protects your financial data",
      color: "text-purple-400",
      bgColor: "bg-purple-500/20",
    },
    {
      icon: BarChart3,
      title: "Smart Analytics",
      description: "Advanced insights into your financial health",
      color: "text-orange-400",
      bgColor: "bg-orange-500/20",
    },
  ];

  const benefits = [
    "Save up to 40% on interest rates",
    "Get instant pre-approval decisions",
    "24/7 AI assistance available",
    "Compare multiple lenders in one place",
  ];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: 'hsl(240, 15%, 5%)', minHeight: '100vh' }}>
      <FloatingParticles count={50} />
      
      {/* Animated gradient backgrounds */}
      <div className="fixed inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10 pointer-events-none" />
      <motion.div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[800px] bg-gradient-to-b from-primary/20 to-transparent blur-3xl rounded-full pointer-events-none"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="fixed bottom-0 right-0 w-[800px] h-[600px] bg-gradient-to-t from-secondary/15 to-transparent blur-3xl rounded-full pointer-events-none"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10 min-h-screen" style={{ position: 'relative', zIndex: 10 }}>
        <AnimatePresence mode="wait">
          {mode === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="container mx-auto px-4 py-12"
            >
              {/* Header */}
              <motion.header
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="flex items-center justify-between mb-16"
              >
                <motion.div
                  className="flex items-center gap-3"
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-8 h-8 text-primary" />
                  </motion.div>
                  <span className="text-2xl font-bold font-display bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    FinSync AI
                  </span>
                </motion.div>
                <div className="flex items-center gap-4">
                  <AnimatedButton
                    variant="outline"
                    size="sm"
                    onClick={() => setMode("signin")}
                  >
                    Sign In
                  </AnimatedButton>
                  <AnimatedButton
                    variant="primary"
                    size="sm"
                    onClick={() => setMode("signup")}
                  >
                    Get Started
                  </AnimatedButton>
                </div>
              </motion.header>

              {/* Hero Section */}
              <div className="text-center max-w-5xl mx-auto mb-24">
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8"
                >
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm text-primary font-medium">Powered by Agentic AI</span>
                </motion.div>

                <motion.h1
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-6xl md:text-8xl lg:text-9xl font-bold font-display mb-6"
                >
                  <motion.span
                    className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent bg-[length:200%_auto]"
                    animate={{
                      backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    FinSync
                  </motion.span>
                  <br />
                  <span className="text-foreground">Your Loan Navigator</span>
                </motion.h1>

                <motion.p
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
                >
                  Revolutionize your loan experience with AI-powered negotiations. 
                  Get the best rates, instant approvals, and personalized financial insights.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
                >
                  <AnimatedButton
                    variant="primary"
                    size="lg"
                    onClick={() => setMode("signup")}
                    className="min-w-[200px] text-lg py-6 px-8 group relative overflow-hidden"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-primary to-green-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      animate={{
                        backgroundPosition: ["0%", "100%", "0%"],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                    <span className="relative z-10 flex items-center gap-2">
                      Start Free Trial
                      <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <ArrowRight className="w-5 h-5" />
                      </motion.div>
                    </span>
                  </AnimatedButton>
                  <AnimatedButton
                    variant="outline"
                    size="lg"
                    onClick={() => setMode("signin")}
                    className="min-w-[200px] text-lg py-6"
                  >
                    Sign In
                  </AnimatedButton>
                </motion.div>

                {/* Benefits List */}
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap justify-center gap-6 mb-20"
                >
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={benefit}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.7 + index * 0.1, type: "spring" }}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border/50"
                    >
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">{benefit}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Features Grid */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20"
              >
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="relative"
                  >
                    <GlassCard className="p-6 h-full relative overflow-hidden group">
                      <div className={`absolute top-0 right-0 w-32 h-32 ${feature.bgColor} rounded-full blur-3xl opacity-50 group-hover:opacity-75 transition-opacity`} />
                      <div className="relative z-10">
                        <div className={`p-4 rounded-xl ${feature.bgColor} w-fit mb-4`}>
                          <feature.icon className={`w-6 h-6 ${feature.color}`} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </motion.div>

              {/* Stats Section */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="grid md:grid-cols-3 gap-6 mb-20"
              >
                {[
                  { label: "Active Users", value: "50K+", icon: Globe },
                  { label: "Loans Processed", value: "₹500Cr+", icon: TrendingUp },
                  { label: "Success Rate", value: "98%", icon: LockIcon },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.3 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <GlassCard className="p-6 text-center">
                      <stat.icon className="w-8 h-8 text-primary mx-auto mb-4" />
                      <motion.p
                        className="text-4xl font-bold mb-2"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1.4 + index * 0.1, type: "spring" }}
                      >
                        {stat.value}
                      </motion.p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </GlassCard>
                  </motion.div>
                ))}
              </motion.div>

              {/* Final CTA */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="text-center"
              >
                <GlassCard className="p-12 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 border-primary/20">
                  <Rocket className="w-12 h-12 text-primary mx-auto mb-6" />
                  <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Loan Experience?</h2>
                  <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                    Join thousands of users who have already saved millions with AI-powered loan negotiations.
                  </p>
                  <AnimatedButton
                    variant="primary"
                    size="lg"
                    onClick={() => setMode("signup")}
                    className="min-w-[250px] text-lg py-6"
                  >
                    Get Started Now
                    <ArrowRight className="inline-block ml-2 w-5 h-5" />
                  </AnimatedButton>
                </GlassCard>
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
              className="min-h-screen flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md">
                <GlassCard className="p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
                  <div className="relative z-10">
                    <motion.button
                      onClick={() => setMode("landing")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
                      whileHover={{ x: -5 }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Home
                    </motion.button>

                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-xl bg-primary/20">
                          <Sparkles className="w-6 h-6 text-primary" />
                        </div>
                        <h2 className="text-3xl font-bold font-display">Welcome Back</h2>
                      </div>
                      <p className="text-muted-foreground mb-8">Sign in to continue your journey</p>
                      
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
                          <ArrowRight className="inline-block ml-2 w-5 h-5" />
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
                    </motion.div>
                  </div>
                </GlassCard>
              </div>
            </motion.div>
          )}

          {mode === "signup" && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
              className="min-h-screen flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md">
                <GlassCard className="p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
                  <div className="relative z-10">
                    <motion.button
                      onClick={() => setMode("landing")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
                      whileHover={{ x: -5 }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Home
                    </motion.button>

                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-xl bg-secondary/20">
                          <Rocket className="w-6 h-6 text-secondary" />
                        </div>
                        <h2 className="text-3xl font-bold font-display">Create Account</h2>
                      </div>
                      <p className="text-muted-foreground mb-8">Start your intelligent loan journey</p>
                      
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
                          <ArrowRight className="inline-block ml-2 w-5 h-5" />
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
                    </motion.div>
                  </div>
                </GlassCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
