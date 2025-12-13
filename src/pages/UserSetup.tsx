import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { CreditScoreGauge } from "@/components/ui/CreditScoreGauge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { useAuth } from "@/contexts/AuthContext";
import { userApi, Offer } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import {
  User,
  Briefcase,
  Banknote,
  Calendar,
  FileText,
  CreditCard,
  Gift,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function UserSetup() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  
  const [profileData, setProfileData] = useState({
    age: "",
    employment_type: "salaried",
    loan_type: "personal",
    desired_amount: "",
    desired_tenure: "",
  });

  const [kpiData, setKpiData] = useState<{ income: number; existing_emi: number } | null>(null);
  const [creditScore, setCreditScore] = useState<number | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  
  const [loadingStates, setLoadingStates] = useState({
    kyc: false,
    credit: false,
    offers: false,
    save: false,
  });

  const [fetchedStates, setFetchedStates] = useState({
    kyc: false,
    credit: false,
    offers: false,
  });

  const handleFetchKYC = async () => {
    if (!user?.id) return;
    setLoadingStates(s => ({ ...s, kyc: true }));
    
    const { data, error } = await userApi.fetchKPIs(user.id);
    
    if (error) {
      toast({ title: "Failed to fetch KYC", description: error, variant: "destructive" });
    } else {
      setKpiData(data as any);
      setFetchedStates(s => ({ ...s, kyc: true }));
      toast({ title: "KYC Data Retrieved", description: "Your information has been fetched successfully!" });
    }
    
    setLoadingStates(s => ({ ...s, kyc: false }));
  };

  const handleFetchCreditScore = async () => {
    if (!user?.id) return;
    setLoadingStates(s => ({ ...s, credit: true }));
    
    const { data, error } = await userApi.fetchCreditScore(user.id);
    
    if (error) {
      toast({ title: "Failed to fetch credit score", description: error, variant: "destructive" });
    } else if (data) {
      setCreditScore(data.credit_score);
      setFetchedStates(s => ({ ...s, credit: true }));
      toast({ title: "Credit Score Retrieved", description: `Your credit score is ${data.credit_score}` });
    }
    
    setLoadingStates(s => ({ ...s, credit: false }));
  };

  const handleFetchOffers = async () => {
    if (!user?.id) return;
    setLoadingStates(s => ({ ...s, offers: true }));
    
    const { data, error } = await userApi.fetchOffers(user.id);
    
    if (error) {
      toast({ title: "Failed to fetch offers", description: error, variant: "destructive" });
    } else if (data) {
      setOffers(data.offers || []);
      setFetchedStates(s => ({ ...s, offers: true }));
      toast({ title: "Offers Retrieved", description: `Found ${data.offers?.length || 0} pre-approved offers!` });
    }
    
    setLoadingStates(s => ({ ...s, offers: false }));
  };

  const handleSaveProfile = async () => {
    if (!user?.id) return;
    setLoadingStates(s => ({ ...s, save: true }));
    
    const payload = {
      age: parseInt(profileData.age) || 0,
      employment_type: profileData.employment_type,
      loan_type: profileData.loan_type,
      desired_amount: parseInt(profileData.desired_amount) || 0,
      desired_tenure: parseInt(profileData.desired_tenure) || 0,
      income: kpiData?.income,
      existing_emi: kpiData?.existing_emi,
    };
    
    const { error } = await userApi.saveProfile(user.id, payload);
    
    if (error) {
      toast({ title: "Failed to save profile", description: error, variant: "destructive" });
    } else {
      updateUser({ profileComplete: true });
      toast({ title: "Profile Saved!", description: "Redirecting to your dashboard..." });
      navigate("/dashboard");
    }
    
    setLoadingStates(s => ({ ...s, save: false }));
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

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <FloatingParticles count={20} />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold font-display mb-4">
            Complete Your <span className="gradient-text">Profile</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Help us understand your needs better to provide personalized loan recommendations
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto"
        >
          {/* Left Panel - User Details */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-6 h-full">
              <h2 className="text-2xl font-bold font-display mb-6 flex items-center gap-3">
                <User className="w-6 h-6 text-primary" />
                Your Details
              </h2>
              
              <div className="space-y-5">
                <AnimatedInput
                  label="Age"
                  type="number"
                  placeholder="Enter your age"
                  value={profileData.age}
                  onChange={(e) => setProfileData({ ...profileData, age: e.target.value })}
                />
                
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Employment Type
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                    value={profileData.employment_type}
                    onChange={(e) => setProfileData({ ...profileData, employment_type: e.target.value })}
                  >
                    <option value="salaried">Salaried</option>
                    <option value="self_employed">Self Employed</option>
                    <option value="business">Business Owner</option>
                    <option value="freelancer">Freelancer</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Loan Type
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                    value={profileData.loan_type}
                    onChange={(e) => setProfileData({ ...profileData, loan_type: e.target.value })}
                  >
                    <option value="personal">Personal Loan</option>
                    <option value="education">Education Loan</option>
                    <option value="home">Home Loan</option>
                    <option value="auto">Auto Loan</option>
                  </select>
                </div>
                
                <AnimatedInput
                  label="Desired Loan Amount (₹)"
                  type="number"
                  icon={Banknote}
                  placeholder="Enter amount"
                  value={profileData.desired_amount}
                  onChange={(e) => setProfileData({ ...profileData, desired_amount: e.target.value })}
                />
                
                <AnimatedInput
                  label="Desired Tenure (months)"
                  type="number"
                  icon={Calendar}
                  placeholder="Enter tenure"
                  value={profileData.desired_tenure}
                  onChange={(e) => setProfileData({ ...profileData, desired_tenure: e.target.value })}
                />
              </div>
            </GlassCard>
          </motion.div>

          {/* Right Panel - AI Data Fetch */}
          <motion.div variants={itemVariants} className="space-y-6">
            {/* KYC Card */}
            <GlassCard
              variant="interactive"
              className="p-6"
              onClick={!fetchedStates.kyc && !loadingStates.kyc ? handleFetchKYC : undefined}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${fetchedStates.kyc ? 'bg-green-500/20' : 'bg-primary/20'}`}>
                    {fetchedStates.kyc ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <FileText className="w-6 h-6 text-primary" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Get KYC Information</h3>
                    <p className="text-sm text-muted-foreground">Auto-fetch your income & EMI details</p>
                  </div>
                </div>
                {loadingStates.kyc && <LoadingSpinner size="sm" />}
              </div>
              
              {kpiData && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 pt-4 border-t border-border/50 grid grid-cols-2 gap-4"
                >
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Monthly Income</p>
                    <p className="text-lg font-bold">₹{kpiData.income?.toLocaleString()}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Existing EMI</p>
                    <p className="text-lg font-bold">₹{kpiData.existing_emi?.toLocaleString()}</p>
                  </div>
                </motion.div>
              )}
            </GlassCard>

            {/* Credit Score Card */}
            <GlassCard
              variant="interactive"
              className="p-6"
              onClick={!fetchedStates.credit && !loadingStates.credit ? handleFetchCreditScore : undefined}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${fetchedStates.credit ? 'bg-green-500/20' : 'bg-secondary/20'}`}>
                    {fetchedStates.credit ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <CreditCard className="w-6 h-6 text-secondary" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Get Credit Score</h3>
                    <p className="text-sm text-muted-foreground">Check your creditworthiness</p>
                  </div>
                </div>
                {loadingStates.credit && <LoadingSpinner size="sm" />}
              </div>
              
              {creditScore !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 flex justify-center"
                >
                  <CreditScoreGauge score={creditScore} />
                </motion.div>
              )}
            </GlassCard>

            {/* Pre-Approved Offers Card */}
            <GlassCard
              variant="interactive"
              className="p-6"
              onClick={!fetchedStates.offers && !loadingStates.offers ? handleFetchOffers : undefined}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${fetchedStates.offers ? 'bg-green-500/20' : 'bg-accent/20'}`}>
                    {fetchedStates.offers ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <Gift className="w-6 h-6 text-accent" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Get Pre-Approved Offers</h3>
                    <p className="text-sm text-muted-foreground">Discover offers tailored for you</p>
                  </div>
                </div>
                {loadingStates.offers && <LoadingSpinner size="sm" />}
              </div>
              
              {offers.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 space-y-3"
                >
                  {offers.slice(0, 3).map((offer, index) => (
                    <div
                      key={offer.id || index}
                      className="p-3 rounded-lg bg-muted/30 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium">{offer.loan_type}</p>
                        <p className="text-sm text-muted-foreground">{offer.provider}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{offer.amount?.toLocaleString()}</p>
                        <p className="text-xs text-primary">{offer.interest_rate}% p.a.</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </GlassCard>

            {/* Save Button */}
            <AnimatedButton
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleSaveProfile}
              isLoading={loadingStates.save}
            >
              Save Profile & Continue
              <ArrowRight className="inline-block ml-2 w-5 h-5" />
            </AnimatedButton>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
