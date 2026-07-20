"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { Battery, Wifi, ShieldAlert, Cpu } from "lucide-react";

export default function TopHUD() {
  const { xp, level } = useGame();
  const [timeStr, setTimeStr] = useState("");

  // Live ticking clock with hydration protection
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setTimeStr(
        date.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute percentage progress toward next level (250 XP per level)
  const xpInCurrentLevel = xp % 250;
  const xpProgressPercent = (xpInCurrentLevel / 250) * 100;

  return (
    <header className="w-full bg-[#111827]/40 backdrop-blur-md border-b border-cyan-500/10 px-6 py-4 flex flex-col md:flex-row justify-between items-center z-40 select-none space-y-4 md:space-y-0 relative">
      {/* Decorative Top Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500/10 via-cyan-500 to-violet-500/10" />

      {/* Left: Mission Logo & Status */}
      <div className="flex items-center space-x-3">
        <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
        <div className="flex flex-col">
          <span className="font-orbitron font-extrabold text-[10px] tracking-[0.3em] text-cyan-500">
            OPERATION
          </span>
          <span className="font-orbitron font-black text-sm tracking-[0.2em] text-white">
            BIRTHDAY PROTOCOL
          </span>
        </div>
      </div>

      {/* Center: Experience & Level Tracker */}
      <div className="flex flex-col items-center w-full md:max-w-md px-6">
        <div className="flex justify-between w-full text-[10px] font-mono mb-1 text-cyan-400/80 uppercase font-bold tracking-widest">
          <span>RANK: Cadet (LVL {level})</span>
          <span>
            {xpInCurrentLevel} / 250 XP (TOTAL: {xp} XP)
          </span>
        </div>
        <div className="w-full h-[6px] bg-gray-900 border border-cyan-500/20 rounded-full overflow-hidden p-[1px]">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${xpProgressPercent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Right: Signal, Power & Clock Telemetry */}
      <div className="flex items-center space-x-6 text-xs font-mono text-cyan-400">
        {/* Signal Icon */}
        <div className="flex items-center space-x-1.5" title="Signal Strength">
          <Wifi className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
            100%
          </span>
        </div>

        {/* Battery Icon */}
        <div className="flex items-center space-x-1.5" title="Core Power">
          <Battery className="w-4 h-4 text-cyan-400" />
          <span className="text-[10px] text-cyan-400/80 uppercase tracking-widest font-bold">
            97%
          </span>
        </div>

        {/* Live Clock */}
        <div className="bg-cyan-950/20 border border-cyan-500/15 rounded px-2.5 py-1 text-[11px] font-bold text-white tracking-widest drop-shadow-[0_0_4px_rgba(6,182,212,0.2)]">
          {timeStr || "00:00:00"}
        </div>
      </div>
    </header>
  );
}
