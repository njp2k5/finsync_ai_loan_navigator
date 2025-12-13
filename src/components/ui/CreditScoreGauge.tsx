import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface CreditScoreGaugeProps {
  score: number;
  maxScore?: number;
  size?: "sm" | "md" | "lg";
}

export function CreditScoreGauge({ score, maxScore = 900, size = "md" }: CreditScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  const sizes = {
    sm: { width: 120, strokeWidth: 8 },
    md: { width: 160, strokeWidth: 10 },
    lg: { width: 200, strokeWidth: 12 },
  };

  const { width, strokeWidth } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const percentage = Math.min(score / maxScore, 1);
  const strokeDashoffset = circumference - (percentage * circumference);

  const getScoreColor = () => {
    if (score >= 750) return "stroke-green-500";
    if (score >= 650) return "stroke-yellow-500";
    if (score >= 550) return "stroke-orange-500";
    return "stroke-red-500";
  };

  const getScoreLabel = () => {
    if (score >= 750) return "Excellent";
    if (score >= 650) return "Good";
    if (score >= 550) return "Fair";
    return "Poor";
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 500);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="relative flex flex-col items-center">
      <svg width={width} height={width / 2 + 20} className="overflow-visible">
        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${width / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${width / 2}`}
          fill="none"
          className="stroke-muted"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Animated score arc */}
        <motion.path
          d={`M ${strokeWidth / 2} ${width / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${width / 2}`}
          fill="none"
          className={getScoreColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
        />
      </svg>
      
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
        <motion.span
          className="text-3xl font-bold font-display"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {animatedScore}
        </motion.span>
        <motion.span
          className="text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {getScoreLabel()}
        </motion.span>
      </div>
    </div>
  );
}
