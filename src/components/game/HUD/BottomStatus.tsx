"use client";

import React from "react";
import { useGame } from "@/contexts/GameContext";
import { ShieldCheck } from "lucide-react";

export default function BottomStatus() {
  const { level, missions } = useGame();

  // Calculate mission completion progress (out of 4 overall stages)
  const m1 = missions.find((m) => m.id === "decrypt_coords");
  const m2 = missions.find((m) => m.id === "recover_payload");
  const m3 = missions.find((m) => m.id === "neural_reconstruction");

  let completedMissions = 0;
  if (m1?.status === "COMPLETED") completedMissions++;
  if (m2?.status === "COMPLETED") completedMissions++;
  if (m3?.status === "COMPLETED") completedMissions++;
  if (m3?.status === "COMPLETED") {
    const isEnded = typeof window !== "undefined" && localStorage.getItem("obp_final_completed") === "true";
    if (isEnded) completedMissions++;
  }

  return (
    <footer className="w-full bg-[#111827]/40 backdrop-blur-md border-t border-cyan-500/10 px-6 py-3 flex flex-col md:flex-row justify-between items-center text-xs font-mono text-cyan-400 z-40 select-none space-y-3 md:space-y-0 relative">
      
      {/* 1. Left: Encryption State */}
      <div className="flex items-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span className="text-gray-400 uppercase tracking-widest font-semibold">Uplink Status:</span>
        <span className="text-emerald-400 font-bold tracking-wider uppercase">
          Secure // Active
        </span>
      </div>

      {/* 2. Center: Identity telemetry */}
      <div className="text-[10px] text-gray-500 uppercase tracking-[0.2em]">
        Central Authentication Port // Level {level}
      </div>

      {/* 3. Right: Overall Progress */}
      <div className="flex items-center space-x-2">
        <span className="text-gray-400 uppercase tracking-widest font-semibold">Overall Progress:</span>
        <span className="text-white font-extrabold tracking-wider">
          {completedMissions} / 4 Completed
        </span>
      </div>

      {/* Corner Bracket decorations */}
      <div className="absolute bottom-1 left-2 w-1.5 h-1.5 border-b border-l border-cyan-500/20" />
      <div className="absolute bottom-1 right-2 w-1.5 h-1.5 border-b border-r border-cyan-500/20" />
    </footer>
  );
}
