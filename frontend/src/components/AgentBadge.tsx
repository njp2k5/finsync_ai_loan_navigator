import { motion } from "framer-motion";
import { Users, FileSpreadsheet, ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import React from "react";

export type AgentKey = "sales" | "underwriting" | "compliance" | "risk" | "verification";

const AGENT_META: Record<AgentKey, { label: string; Icon: React.ElementType; gradient: string; color: string }> = {
  sales: { label: "Sales Agent", Icon: Users, gradient: "bg-gradient-to-r from-blue-600 to-blue-400", color: "text-blue-400" },
  underwriting: { label: "Underwriting Agent", Icon: FileSpreadsheet, gradient: "bg-gradient-to-r from-yellow-500 to-yellow-300", color: "text-yellow-400" },
  compliance: { label: "Compliance Agent", Icon: ShieldCheck, gradient: "bg-gradient-to-r from-green-600 to-green-400", color: "text-green-400" },
  risk: { label: "Risk Agent", Icon: AlertTriangle, gradient: "bg-gradient-to-r from-red-600 to-red-400", color: "text-red-400" },
  verification: { label: "Verification Agent", Icon: CheckCircle2, gradient: "bg-gradient-to-r from-amber-500 to-amber-300", color: "text-amber-300" },
};

interface AgentBadgeProps {
  agent: AgentKey | string;
  label?: string;
  size?: "sm" | "md";
  showProcessing?: boolean;
}

export function AgentBadge({ agent, label, size = "sm", showProcessing }: AgentBadgeProps) {
  const key = (agent as AgentKey) in AGENT_META ? (agent as AgentKey) : "sales";
  const meta = AGENT_META[key as AgentKey] || AGENT_META.sales;
  const Icon = meta.Icon;
  const sizes = {
    sm: "h-8 w-8 text-sm",
    md: "h-10 w-10 text-base",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex items-center gap-2"
      aria-label={`${meta.label} ${showProcessing ? "processing" : "idle"}`}
      tabIndex={0}
      title={meta.label}
    >
      <div className={`relative rounded-full p-1 ${meta.gradient} shadow-lg flex items-center justify-center ${sizes[size]}`}>
        <Icon className="w-4 h-4 text-white drop-shadow" />
        {showProcessing ? (
          <motion.span
            className="absolute -right-1 -top-1 w-2 h-2 rounded-full bg-white/90 shadow-sm"
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.95, 0.6, 0.95] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            aria-hidden
          />
        ) : null}
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-xs font-semibold text-foreground/90">{label || meta.label}</span>
        {showProcessing ? <span className="text-[11px] text-muted-foreground">processing</span> : <span className="text-[11px] text-muted-foreground">idle</span>}
      </div>
    </motion.div>
  );
}

export default AgentBadge;
