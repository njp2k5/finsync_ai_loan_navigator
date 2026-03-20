import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { CreditScoreGauge } from "@/components/ui/CreditScoreGauge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useAuth } from "@/contexts/AuthContext";
import { loadUserData, UserData } from "@/lib/storage";
import { toast } from "@/hooks/use-toast";
import {
  Wallet,
  TrendingUp,
  Target,
  MessageSquare,
  ArrowRight,
  Sparkles,
  LogOut,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Zap,
  Shield,
  Rocket,
  LineChart as LineChartIcon,
  DollarSign,
  Calendar,
  Briefcase,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load locally saved user data (if any) so dashboard can show the information the user entered
  useEffect(() => {
    const loadData = () => {
      const data = loadUserData();
      setUserData(data || null);
      setIsLoading(false);
    };

    loadData();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/");
    toast({ title: "Logged out successfully" });
  };

  // Calculate derived metrics
  const name = userData?.kycProfile?.name || user?.name || "there";
  const creditScore = userData?.creditScore || 0;
  const monthlyIncome = userData?.kycProfile?.income_monthly || userData?.kpiData?.income || 0;
  const existingEMI = userData?.kycProfile?.existing_emi || userData?.kpiData?.existing_emi || 0;
  const preApprovedLimit = userData?.preApprovedLimit || 0;
  const desiredAmount = userData?.kycProfile?.desired_amount || parseInt(userData?.profileData?.desired_amount || "0");
  const desiredTenure = userData?.kycProfile?.desired_tenure_months || parseInt(userData?.profileData?.desired_tenure || "0");
  const loanType = userData?.kycProfile?.loan_type || userData?.profileData?.loan_type || "Personal Loan";
  const employmentType = userData?.kycProfile?.employment_type || userData?.profileData?.employment_type || "N/A";

  // Calculate eligibility percentage
  const eligibilityPercentage = preApprovedLimit > 0 && desiredAmount > 0 
    ? Math.min(100, Math.round((preApprovedLimit / desiredAmount) * 100))
    : creditScore > 700 ? 85 : creditScore > 650 ? 70 : creditScore > 600 ? 55 : 40;

  // Calculate disposable income
  const disposableIncome = monthlyIncome - existingEMI;

  // Generate projection data for charts
  const monthlyProjection = Array.from({ length: 12 }, (_, i) => {
    const month = new Date();
    month.setMonth(month.getMonth() + i);
    const emi = desiredAmount > 0 && desiredTenure > 0 
      ? Math.round((desiredAmount * 0.12) / desiredTenure) // Approximate EMI calculation
      : 0;
    return {
      month: month.toLocaleDateString("en-US", { month: "short" }),
      income: monthlyIncome,
      emi: existingEMI + emi,
      disposable: disposableIncome - emi,
    };
  });

  const loanDistribution = [
    { name: "Existing EMI", value: existingEMI, color: "hsl(var(--destructive))" },
    { name: "New Loan EMI", value: desiredAmount > 0 && desiredTenure > 0 
      ? Math.round((desiredAmount * 0.12) / desiredTenure) 
      : 0, color: "hsl(var(--primary))" },
    { name: "Disposable", value: Math.max(0, disposableIncome - (desiredAmount > 0 && desiredTenure > 0 
      ? Math.round((desiredAmount * 0.12) / desiredTenure) 
      : 0)), color: "hsl(var(--green-500))" },
  ].filter(item => item.value > 0);

  const creditTrend = [
    { month: "Jan", score: Math.max(600, creditScore - 20) },
    { month: "Feb", score: Math.max(600, creditScore - 15) },
    { month: "Mar", score: Math.max(600, creditScore - 10) },
    { month: "Apr", score: Math.max(600, creditScore - 5) },
    { month: "May", score: creditScore },
  ];

  const statsCards = [
    {
      icon: Wallet,
      label: "Monthly Income",
      value: `₹${monthlyIncome.toLocaleString()}`,
      change: "+12.5%",
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
    },
    {
      icon: TrendingUp,
      label: "Pre-Approved Limit",
      value: `₹${preApprovedLimit.toLocaleString()}`,
      change: preApprovedLimit > 0 ? "Available" : "Pending",
      color: "text-green-400",
      bgColor: "bg-green-500/20",
    },
    {
      icon: Target,
      label: "Loan Eligibility",
      value: `${eligibilityPercentage}%`,
      change: "High",
      color: "text-purple-400",
      bgColor: "bg-purple-500/20",
    },
    {
      icon: Activity,
      label: "Disposable Income",
      value: `₹${disposableIncome.toLocaleString()}`,
      change: disposableIncome > 0 ? "Positive" : "Negative",
      color: "text-orange-400",
      bgColor: "bg-orange-500/20",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0, scale: 0.95 },
    visible: { 
      y: 0, 
      opacity: 1, 
      scale: 1,
      transition: { type: "spring", stiffness: 100, damping: 15 },
    },
  };

  const chartConfig = {
    income: { label: "Income", color: "hsl(var(--primary))" },
    emi: { label: "EMI", color: "hsl(var(--destructive))" },
    disposable: { label: "Disposable", color: "hsl(var(--green-500))" },
    score: { label: "Credit Score", color: "hsl(var(--primary))" },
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
      <FloatingParticles count={30} />
      
      {/* Animated gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5 pointer-events-none" />
      <motion.div
        className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)] pointer-events-none"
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
      
      <div className="relative z-10">
        {/* Futuristic Header */}
        <motion.header
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-b border-border/50 backdrop-blur-xl bg-background/80 sticky top-0 z-20"
        >
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <motion.div
              className="flex items-center gap-3"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-6 h-6 text-primary" />
              </motion.div>
              <span className="text-xl font-bold font-display bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                FinSync AI
              </span>
            </motion.div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </motion.header>

        <main className="container mx-auto px-4 py-8">
          {/* Hero Greeting Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <motion.h1
              className="text-5xl md:text-6xl font-bold font-display mb-4 bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent"
              animate={{
                backgroundPosition: ["0%", "100%", "0%"],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              Hi {name} 👋
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground text-xl flex items-center gap-2"
            >
              <Zap className="w-5 h-5 text-primary" />
              Your financial command center
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Stats Grid with Advanced Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsCards.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="relative"
                >
                  <GlassCard className="p-6 relative overflow-hidden group">
                    <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bgColor} rounded-full blur-3xl opacity-50 group-hover:opacity-75 transition-opacity`} />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                          <stat.icon className={`w-6 h-6 ${stat.color}`} />
                        </div>
                        <motion.span
                          className="text-xs px-2 py-1 rounded-full bg-muted/50"
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          {stat.change}
                        </motion.span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                      <motion.p
                        className="text-3xl font-bold"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1 * index, type: "spring" }}
                      >
                        {stat.value}
                      </motion.p>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Credit Score & Eligibility Section */}
            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold font-display">Credit Score</h2>
                  </div>
                  <div className="flex justify-center">
                    <CreditScoreGauge score={creditScore} size="lg" />
                  </div>
                  <motion.div
                    className="mt-6 p-4 rounded-lg bg-muted/30"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <p className="text-sm text-muted-foreground mb-2">Credit Trend</p>
                    <ChartContainer config={chartConfig} className="h-[120px]">
                      <LineChart data={creditTrend}>
                        <XAxis dataKey="month" hide />
                        <YAxis hide />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="hsl(var(--primary))"
                          strokeWidth={3}
                          dot={false}
                        />
                      </LineChart>
                    </ChartContainer>
                  </motion.div>
                </GlassCard>
              </motion.div>

              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Rocket className="w-6 h-6 text-green-500" />
                    <h2 className="text-2xl font-bold font-display">Loan Eligibility</h2>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Approval Rate</span>
                        <span className="text-2xl font-bold">{eligibilityPercentage}%</span>
                      </div>
                      <div className="h-4 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-primary via-green-500 to-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${eligibilityPercentage}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Desired Amount</p>
                        <p className="text-xl font-bold">₹{desiredAmount.toLocaleString()}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Tenure</p>
                        <p className="text-xl font-bold">{desiredTenure} months</p>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-r from-primary/20 to-green-500/20 border border-primary/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">Loan Type</span>
                      </div>
                      <p className="text-lg font-bold">{loanType}</p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            {/* Financial Projections Chart */}
            <motion.div variants={itemVariants}>
              <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <LineChartIcon className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold font-display">12-Month Financial Projection</h2>
                </div>
                <ChartContainer config={chartConfig} className="h-[300px]">
                  <AreaChart data={monthlyProjection}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorDisposable" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="hsl(var(--primary))"
                      fillOpacity={1}
                      fill="url(#colorIncome)"
                    />
                    <Area
                      type="monotone"
                      dataKey="emi"
                      stroke="hsl(var(--destructive))"
                      fillOpacity={1}
                      fill="hsl(var(--destructive))"
                    />
                    <Area
                      type="monotone"
                      dataKey="disposable"
                      stroke="hsl(142, 76%, 36%)"
                      fillOpacity={1}
                      fill="url(#colorDisposable)"
                    />
                  </AreaChart>
                </ChartContainer>
              </GlassCard>
            </motion.div>

            {/* Loan Distribution & Profile Info */}
            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <PieChartIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold font-display">Income Distribution</h2>
                  </div>
                  {loanDistribution.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[250px]">
                      <PieChart>
                        <Pie
                          data={loanDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {loanDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ChartContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      <p>No loan data available</p>
                    </div>
                  )}
                </GlassCard>
              </motion.div>

              <motion.div variants={itemVariants}>
                <GlassCard className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <BarChart3 className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold font-display">Profile Summary</h2>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-primary" />
                        <span className="text-sm text-muted-foreground">Employment</span>
                      </div>
                      <span className="font-semibold capitalize">{employmentType.replace("_", " ")}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5 text-green-500" />
                        <span className="text-sm text-muted-foreground">Monthly Income</span>
                      </div>
                      <span className="font-semibold">₹{monthlyIncome.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-orange-500" />
                        <span className="text-sm text-muted-foreground">Existing EMI</span>
                      </div>
                      <span className="font-semibold">₹{existingEMI.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-purple-500" />
                        <span className="text-sm text-muted-foreground">Desired Tenure</span>
                      </div>
                      <span className="font-semibold">{desiredTenure || "N/A"} months</span>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            {/* CTA Section */}
            <motion.div
              variants={itemVariants}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="inline-block"
              >
                <AnimatedButton
                  variant="primary"
                  size="lg"
                  onClick={() => navigate("/chat")}
                  className="min-w-[350px] text-lg py-6 px-8 group relative overflow-hidden"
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
                  <span className="relative z-10 flex items-center gap-3">
                    <MessageSquare className="w-6 h-6" />
                    Negotiate Loan Offers
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <ArrowRight className="w-6 h-6" />
                    </motion.div>
                  </span>
                </AnimatedButton>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-muted-foreground mt-4"
              >
                Start negotiating with AI-powered agents to get the best loan terms
              </motion.p>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
