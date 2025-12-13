import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  glow?: boolean;
  variant?: "default" | "interactive" | "feature";
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, glow = false, variant = "default", children, ...props }, ref) => {
    const variants = {
      default: "glass-panel",
      interactive: "glass-panel hover:border-primary/50 transition-all duration-300 cursor-pointer",
      feature: "glass-panel-glow",
    };

    return (
      <motion.div
        ref={ref}
        className={cn(variants[variant], glow && "glow-border", className)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = "GlassCard";

export { GlassCard };
