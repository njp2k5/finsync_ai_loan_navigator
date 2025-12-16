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
import { userApi, KYCProfile } from "@/lib/api";
import { saveUserData, saveCustomerData, downloadCustomerDataAsJSON, downloadUserDataAsJSON } from "@/lib/storage";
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
  const [kycProfile, setKycProfile] = useState<KYCProfile | null>(null);
  const [creditScore, setCreditScore] = useState<number | null>(null);
  const [preApprovedLimit, setPreApprovedLimit] = useState<number | null>(null);
  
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
    setLoadingStates(s => ({ ...s, kyc: true }));
    
    try {
      // Fetch KYC data (authenticated endpoint uses customer_id from token)
      const { data, error } = await userApi.fetchKYC();
      
      if (error) {
        toast({ title: "Failed to fetch KYC", description: error, variant: "destructive" });
      } else if (data?.profile) {
        // Merge form data with KYC profile data
        const mergedProfile = {
          ...data.profile,
          // Override with form data if available
          age: profileData.age ? parseInt(profileData.age) || data.profile.age : data.profile.age,
          employment_type: profileData.employment_type || data.profile.employment_type,
          desired_amount: profileData.desired_amount ? parseInt(profileData.desired_amount) || data.profile.desired_amount : data.profile.desired_amount,
          desired_tenure_months: profileData.desired_tenure ? parseInt(profileData.desired_tenure) || data.profile.desired_tenure_months : data.profile.desired_tenure_months,
          loan_type: profileData.loan_type || data.profile.loan_type,
        };
        
        setKycProfile(mergedProfile);
        setKpiData({ 
          income: mergedProfile.income_monthly || 0, 
          existing_emi: mergedProfile.existing_emi || 0 
        });
        setFetchedStates(s => ({ ...s, kyc: true }));
        
        // Save to JSON storage (per-customer if possible)
        if (user?.id) {
          saveCustomerData(user.id, {
            profileData,
            kycProfile: mergedProfile,
            kpiData: {
              income: mergedProfile.income_monthly || 0,
              existing_emi: mergedProfile.existing_emi || 0,
            },
          });
        } else {
          saveUserData({
            profileData,
            kycProfile: mergedProfile,
            kpiData: {
              income: mergedProfile.income_monthly || 0,
              existing_emi: mergedProfile.existing_emi || 0,
            },
          });
        }
        
        toast({ title: "KYC Data Retrieved", description: "Your information has been fetched successfully!" });
      }
    } catch (err) {
      toast({ title: "Failed to fetch KYC", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
    
    setLoadingStates(s => ({ ...s, kyc: false }));
  };

  const handleFetchCreditScore = async () => {
    setLoadingStates(s => ({ ...s, credit: true }));
    
    try {
      const { data, error } = await userApi.fetchCreditScore();
      
      if (error) {
        toast({ title: "Failed to fetch credit score", description: error, variant: "destructive" });
      } else if (data) {
        setCreditScore(data.credit_score);
        setFetchedStates(s => ({ ...s, credit: true }));
        
        // Save to JSON storage (per-customer if possible)
        if (user?.id) {
          saveCustomerData(user.id, { creditScore: data.credit_score });
        } else {
          saveUserData({ creditScore: data.credit_score });
        }
        
        toast({ title: "Credit Score Retrieved", description: `Your credit score is ${data.credit_score}` });
      }
    } catch (err) {
      toast({ title: "Failed to fetch credit score", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
    
    setLoadingStates(s => ({ ...s, credit: false }));
  };

  const handleFetchOffers = async () => {
    setLoadingStates(s => ({ ...s, offers: true }));
    
    try {
      const { data, error } = await userApi.fetchOffers();
      
      if (error) {
        toast({ title: "Failed to fetch pre-approved limit", description: error, variant: "destructive" });
      } else if (data) {
        setPreApprovedLimit(data.pre_approved_limit);
        setFetchedStates(s => ({ ...s, offers: true }));
        
        // Save to JSON storage (per-customer if possible)
        if (user?.id) {
          saveCustomerData(user.id, { preApprovedLimit: data.pre_approved_limit });
        } else {
          saveUserData({ preApprovedLimit: data.pre_approved_limit });
        }
        
        toast({ title: "Pre-Approved Limit Retrieved", description: `Your pre-approved limit is ₹${data.pre_approved_limit.toLocaleString()}` });
      }
    } catch (err) {
      toast({ title: "Failed to fetch pre-approved limit", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
    
    setLoadingStates(s => ({ ...s, offers: false }));
  };

  const handleSaveProfile = async () => {
    // Attempt saving to server if we have a user id. Regardless of server result,
    // persist locally and navigate to the dashboard so the user can continue.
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

    let serverError: string | null = null;

    if (user?.id) {
      const { error } = await userApi.saveProfile(user.id, payload);
      if (error) serverError = error;
    }

    // Save all data to JSON storage (local fallback)
    if (user?.id) {
      saveCustomerData(user.id, {
        profileData,
        kycProfile: kycProfile || undefined,
        creditScore: creditScore || undefined,
        preApprovedLimit: preApprovedLimit || undefined,
        kpiData: kpiData || undefined,
      });

      // Trigger a download of the JSON for the user so they have the file locally
      try {
        downloadCustomerDataAsJSON(user.id);
      } catch (err) {
        console.error("Failed to trigger customer JSON download:", err);
      }
    } else {
      saveUserData({
        profileData,
        kycProfile: kycProfile || undefined,
        creditScore: creditScore || undefined,
        preApprovedLimit: preApprovedLimit || undefined,
        kpiData: kpiData || undefined,
      });

      // Trigger a download of the global JSON as fallback
      try {
        downloadUserDataAsJSON();
      } catch (err) {
        console.error("Failed to trigger global JSON download:", err);
      }
    }

    updateUser({ profileComplete: true });

    if (serverError) {
      // Server save failed, but we persisted locally and triggered a download
      toast({
        title: "Saved Locally",
        description: "Couldn't save to server — your data was saved locally and downloaded.",
        variant: "destructive",
      });
    } else if (!user?.id) {
      // No server used, but local save succeeded
      toast({ title: "Saved Locally", description: "Your profile was saved and downloaded." });
    } else {
      toast({ title: "Profile Saved!", description: "Redirecting to dashboard..." });
    }

    setLoadingStates(s => ({ ...s, save: false }));

    // Always route the user to dashboard after clicking the button.
    navigate("/dashboard");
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
              
              {kycProfile && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 pt-4 border-t border-border/50 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Customer ID</p>
                      <p className="text-sm font-bold">{kycProfile.customer_id}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Name</p>
                      <p className="text-sm font-bold">{kycProfile.name}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Age</p>
                      <p className="text-sm font-bold">{kycProfile.age || "N/A"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Employment Type</p>
                      <p className="text-sm font-bold">{kycProfile.employment_type || "N/A"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Loan Type</p>
                      <p className="text-sm font-bold">{kycProfile.loan_type}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Monthly Income</p>
                      <p className="text-sm font-bold">₹{kycProfile.income_monthly?.toLocaleString() || "0"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Existing EMI</p>
                      <p className="text-sm font-bold">₹{kycProfile.existing_emi?.toLocaleString() || "0"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Desired Amount</p>
                      <p className="text-sm font-bold">₹{kycProfile.desired_amount?.toLocaleString() || "0"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Desired Tenure</p>
                      <p className="text-sm font-bold">{kycProfile.desired_tenure_months} months</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Salary Reported</p>
                      <p className="text-sm font-bold">{kycProfile.salary_reported ? `₹${kycProfile.salary_reported.toLocaleString()}` : "N/A"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Session ID</p>
                      <p className="text-xs font-mono break-all">{kycProfile.session_id}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">Created At</p>
                      <p className="text-xs font-bold">{new Date(kycProfile.created_at).toLocaleDateString()}</p>
                    </div>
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

            {/* Pre-Approved Limit Card */}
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
                    <h3 className="text-lg font-semibold">Get Pre-Approved Limit</h3>
                    <p className="text-sm text-muted-foreground">Know the maximum loan amount sanctioned to you</p>
                  </div>
                </div>
                {loadingStates.offers && <LoadingSpinner size="sm" />}
              </div>
              
              {preApprovedLimit !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 flex justify-center"
                >
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Pre-Approved Limit</p>
                    <p className="text-4xl font-bold text-primary">₹{preApprovedLimit.toLocaleString()}</p>
                  </div>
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
