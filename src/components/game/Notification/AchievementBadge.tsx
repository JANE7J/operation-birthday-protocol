"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { Award, Zap } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function AchievementBadge() {
  const { activeAchievementToast, setAchievementToast } = useGame();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!activeAchievementToast) return;

    // Auto close toast after 4.5 seconds
    const timer = setTimeout(() => {
      setAchievementToast(null);
    }, 4500);

    return () => clearTimeout(timer);
  }, [activeAchievementToast, setAchievementToast]);

  return (
    <div className="fixed top-24 right-6 z-[9999] pointer-events-none w-72 max-w-sm">
      <AnimatePresence>
        {activeAchievementToast && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 50, scale: 0.95 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 30, scale: 0.95 }
            }
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full bg-[#111827]/90 border border-emerald-500/40 backdrop-blur-md p-4 rounded-lg shadow-[0_0_30px_rgba(34,197,94,0.15)] flex items-start space-x-3 pointer-events-auto relative overflow-hidden tech-clip"
          >
            {/* Triumphant neon side line */}
            <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-emerald-500" />

            {/* Glowing Icon */}
            <div className="w-9 h-9 rounded-full bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0 select-none shadow-[0_0_10px_rgba(34,197,94,0.2)]">
              <Award className="w-5 h-5 animate-pulse" />
            </div>

            {/* Content text */}
            <div className="flex-1 text-left font-mono text-xs">
              <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-0.5">
                Achievement Unlocked
              </div>
              <div className="text-white font-orbitron font-extrabold text-[11px] tracking-wide mb-1 leading-snug">
                {activeAchievementToast.title}
              </div>
              <div className="text-gray-400 leading-normal text-[10px]">
                {activeAchievementToast.description}
              </div>

              {/* XP Badge */}
              <div className="flex items-center space-x-1 mt-2 text-cyan-400 font-bold text-[10px] select-none">
                <Zap className="w-3.5 h-3.5" />
                <span>+{activeAchievementToast.xpReward} XP</span>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setAchievementToast(null)}
              className="text-gray-500 hover:text-white transition-colors focus:outline-none cursor-pointer text-[10px] absolute top-1 right-2.5 font-bold"
              aria-label="Close Toast"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
