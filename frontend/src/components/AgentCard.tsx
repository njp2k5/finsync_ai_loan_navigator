import React from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import AgentBadge, { AgentKey } from "./AgentBadge";

interface AgentCardProps {
  agent: AgentKey | string;
  status?: "processing" | "idle" | "done";
  progress?: number; // 0..100
  lastActive?: string;
}

export function AgentCard({ agent, status = "processing", progress = 0, lastActive }: AgentCardProps) {
  const progressSafe = Math.max(0, Math.min(100, progress));

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`p-4 bg-muted/50 rounded-2xl border border-border shadow-xl will-change-transform ${status === 'processing' ? 'premium-glow' : ''}`}
      role="group"
      aria-label={`${agent} ${status} ${progressSafe}%`}
    >
      <div className="flex items-center justify-between gap-3">
        <AgentBadge agent={agent} size="md" showProcessing={status === "processing"} />
        <div className="text-right">
          <div className="text-xs text-muted-foreground">{status === "done" ? "Completed" : status === "processing" ? "Processing" : "Idle"}</div>
          <div className="text-sm font-semibold">{(agent as string).toUpperCase()}</div>
        </div>
      </div>

      <div className="mt-3">
        <div className="w-full bg-border rounded-full h-2 overflow-hidden">
          <div
            className="h-2 bg-gradient-to-r from-primary to-secondary"
            style={{ width: `${progressSafe}%` }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressSafe}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            {status === "processing" ? (
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" aria-hidden />
            ) : (
              <div className="w-3 h-3 rounded-full bg-green-400 shadow-md" aria-hidden />
            )}
            <div>{progressSafe}%</div>
          </div>
          <div>{lastActive || "just now"}</div>
        </div>
      </div>
    </motion.div>
  );
}

export default AgentCard;
