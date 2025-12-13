import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { CreditScoreGauge } from "@/components/ui/CreditScoreGauge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { useAuth } from "@/contexts/AuthContext";
import { dashboardApi, DashboardData, Offer } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import {
  Wallet,
  TrendingUp,
  Target,
  MessageSquare,
  ArrowRight,
  Sparkles,
  LogOut,
  ChevronRight,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user?.id) {
        navigate("/");
        return;
      }

      const { data, error } = await dashboardApi.getData(user.id);
      
      if (error) {
        toast({ title: "Failed to load dashboard", description: error, variant: "destructive" });
        // Use mock data for demo purposes
        setDashboardData({
          user_name: user.name || "User",
          credit_score: 745,
          income: 85000,
          existing_emi: 15000,
          eligibility_percentage: 78,
          sanctioned_loans: [],
          curated_offers: [
            { id: "1", loan_type: "Personal Loan", amount: 500000, interest_rate: 10.5, tenure: 36, provider: "HDFC Bank" },
            { id: "2", loan_type: "Personal Loan", amount: 300000, interest_rate: 11.2, tenure: 24, provider: "ICICI Bank" },
            { id: "3", loan_type: "Personal Loan", amount: 700000, interest_rate: 9.9, tenure: 48, provider: "SBI" },
          ],
        });
      } else if (data) {
        setDashboardData(data);
      }
      
      setIsLoading(false);
    };

    fetchDashboard();
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/");
    toast({ title: "Logged out successfully" });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <FloatingParticles count={15} />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border/50 backdrop-blur-xl bg-background/80 sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold font-display">FinSync AI</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {/* Greeting */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">
              Hi {dashboardData?.user_name || "there"} 👋
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground text-lg"
            >
              Here's your financial snapshot
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Credit Score */}
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6 text-center">
                  <h3 className="text-sm text-muted-foreground mb-4">Credit Score</h3>
                  <CreditScoreGauge score={dashboardData?.credit_score || 0} size="sm" />
                </GlassCard>
              </motion.div>

              {/* Income */}
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/20">
                      <Wallet className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="text-sm text-muted-foreground">Monthly Income</h3>
                  </div>
                  <p className="text-3xl font-bold">
                    ₹{dashboardData?.income?.toLocaleString() || "0"}
                  </p>
                </GlassCard>
              </motion.div>

              {/* Existing EMI */}
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-secondary/20">
                      <TrendingUp className="w-5 h-5 text-secondary" />
                    </div>
                    <h3 className="text-sm text-muted-foreground">Existing EMI</h3>
                  </div>
                  <p className="text-3xl font-bold">
                    ₹{dashboardData?.existing_emi?.toLocaleString() || "0"}
                  </p>
                </GlassCard>
              </motion.div>

              {/* Eligibility */}
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-green-500/20">
                      <Target className="w-5 h-5 text-green-500" />
                    </div>
                    <h3 className="text-sm text-muted-foreground">Loan Eligibility</h3>
                  </div>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-bold">{dashboardData?.eligibility_percentage || 0}%</p>
                    <p className="text-sm text-muted-foreground mb-1">approved</p>
                  </div>
                  <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-green-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${dashboardData?.eligibility_percentage || 0}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            {/* Sanctioned Loans */}
            <motion.div variants={itemVariants}>
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold font-display mb-4">Sanctioned Loans</h2>
                {dashboardData?.sanctioned_loans?.length ? (
                  <div className="space-y-3">
                    {dashboardData.sanctioned_loans.map((loan) => (
                      <div
                        key={loan.id}
                        className="p-4 rounded-lg bg-muted/30 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">{loan.type}</p>
                          <p className="text-sm text-muted-foreground">Status: {loan.status}</p>
                        </div>
                        <p className="text-xl font-bold">₹{loan.amount?.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No loans have been sanctioned yet.</p>
                    <p className="text-sm mt-2">Start negotiating to get your first loan!</p>
                  </div>
                )}
              </GlassCard>
            </motion.div>

            {/* Curated Offers */}
            <motion.div variants={itemVariants}>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold font-display">Loans Curated for You</h2>
                  <button className="text-sm text-primary hover:underline flex items-center gap-1">
                    Browse More <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                  {dashboardData?.curated_offers?.map((offer, index) => (
                    <motion.div
                      key={offer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="p-5 rounded-xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border/50 hover:border-primary/50 transition-all cursor-pointer group"
                    >
                      <p className="text-xs text-muted-foreground mb-1">{offer.provider}</p>
                      <p className="font-semibold mb-3">{offer.loan_type}</p>
                      <p className="text-2xl font-bold mb-2">₹{offer.amount?.toLocaleString()}</p>
                      <div className="flex justify-between text-sm">
                        <span className="text-primary">{offer.interest_rate}% p.a.</span>
                        <span className="text-muted-foreground">{offer.tenure} months</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>

            {/* CTA */}
            <motion.div variants={itemVariants} className="text-center py-8">
              <AnimatedButton
                variant="primary"
                size="lg"
                onClick={() => navigate("/chat")}
                className="min-w-[300px]"
              >
                <MessageSquare className="inline-block mr-2 w-5 h-5" />
                Negotiate Loan Offers
                <ArrowRight className="inline-block ml-2 w-5 h-5" />
              </AnimatedButton>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
