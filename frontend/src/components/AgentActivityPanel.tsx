import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AgentCard from "./AgentCard";
import { Users } from "lucide-react";

interface AgentEntry {
  key: string;
  status: "processing" | "idle" | "done";
  progress: number;
  lastActive?: string;
}

interface AgentActivityPanelProps {
  agents: AgentEntry[];
  onClose?: () => void;
}

export default function AgentActivityPanel({ agents, onClose }: AgentActivityPanelProps) {
  const [expanded, setExpanded] = useState(false);

  // Responsive: if screen is small, show a compact toggle button instead of the side panel
  return (
    <>
      <AnimatePresence>
        {agents.length > 0 && (
          <motion.aside
            key="agent-panel"
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 120 }}
            className="hidden md:flex flex-col w-80 border-l border-border/50 p-4 bg-background/80 backdrop-blur-xl"
            role="region"
            aria-label="Agent activity panel"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden />
                <h3 className="font-semibold">Agents Working</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="text-sm text-muted-foreground hover:text-foreground"
                  onClick={() => setExpanded((s) => !s)}
                  aria-pressed={expanded}
                  aria-label={expanded ? "Collapse agents" : "Expand agents"}
                >
                  {expanded ? "Collapse" : "Expand"}
                </button>
                {onClose ? (
                  <button className="text-muted-foreground hover:text-foreground" onClick={onClose} aria-label="Close agent panel">✕</button>
                ) : null}
              </div>
            </div>

            <div className={`space-y-3 ${expanded ? "" : "max-h-[360px] overflow-y-auto"}`}>
              {agents.map((agent) => (
                <motion.div key={agent.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <AgentCard agent={agent.key} status={agent.status} progress={agent.progress} lastActive={agent.lastActive} />
                </motion.div>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile toggle */}
      <div className="md:hidden fixed bottom-6 right-4 z-40">
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground shadow-lg"
          onClick={() => setExpanded(true)}
          aria-label="Open agent activity"
        >
          <Users className="w-4 h-4" />
          <span className="text-sm font-semibold">Agents</span>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 p-4 flex items-end"
              role="dialog"
              aria-label="Agent activity dialog"
            >
              <div className="w-full bg-background/90 rounded-t-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Agents Working</h4>
                  <div className="flex items-center gap-2">
                    <button className="text-muted-foreground hover:text-foreground" onClick={() => setExpanded(false)} aria-label="Close">Close</button>
                  </div>
                </div>
                <div className="space-y-3">
                  {agents.map((agent) => (
                    <AgentCard key={agent.key} agent={agent.key} status={agent.status} progress={agent.progress} lastActive={agent.lastActive} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
