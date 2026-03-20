import React from "react";
import { motion } from "framer-motion";

interface Particle { id: number; left: number; delay: number; color: string }

export default function Confetti({ count = 18 }: { count?: number }) {
  const colors = ["#FDE68A", "#60A5FA", "#34D399", "#FB7185"];
  const particles: Particle[] = Array.from({ length: count }).map((_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 0.6, color: colors[i % colors.length] }));

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -20, opacity: 0, scale: 0.8 }}
          animate={{ y: [ -20, 200 + Math.random() * 400 ], opacity: [0.9, 0.9, 0], rotate: Math.random() * 360 }}
          transition={{ duration: 1.2 + Math.random() * 0.6, delay: p.delay }}
          style={{ left: `${p.left}%` }}
          className="absolute w-3 h-3 rounded-sm"
        >
          <div style={{ background: p.color, width: '100%', height: '100%' }} className="shadow-sm" />
        </motion.div>
      ))}
    </div>
  );
}
