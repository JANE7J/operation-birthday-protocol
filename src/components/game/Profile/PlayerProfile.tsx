"use client";

import React from "react";
import { useGame } from "@/contexts/GameContext";
import { User, Shield } from "lucide-react";

export default function PlayerProfile() {
  const { missions } = useGame();

  // Retrieve individual mission statuses
  const m1 = missions.find((m) => m.id === "decrypt_coords");
  const m2 = missions.find((m) => m.id === "recover_payload");
  const m3 = missions.find((m) => m.id === "neural_reconstruction");

  const m1Status = m1?.status || "LOCKED";
  const m2Status = m2?.status || "LOCKED";
  const m3Status = m3?.status || "LOCKED";

  // Calculate completed count
  let completedCount = 0;
  if (m1Status === "COMPLETED") completedCount++;
  if (m2Status === "COMPLETED") completedCount++;
  if (m3Status === "COMPLETED") completedCount++;
  if (m3Status === "COMPLETED") {
    const isEnded = typeof window !== "undefined" && localStorage.getItem("obp_final_completed") === "true";
    if (isEnded) completedCount++;
  }

  // Calculate current active mission label
  let currentMissionLabel = "Decrypt Coordinates";
  if (m1Status === "COMPLETED" && m2Status !== "COMPLETED") {
    currentMissionLabel = "Robotics Restoration";
  } else if (m2Status === "COMPLETED" && m3Status !== "COMPLETED") {
    currentMissionLabel = "Memory Recovery";
  } else if (m3Status === "COMPLETED") {
    currentMissionLabel = "Final Archive";
  }

  return (
    <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md">
      {/* Corner Bracket Details */}
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

      {/* Profile Header */}
      <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-4 select-none">
        <Shield className="w-4 h-4 text-cyan-400" />
        <span className="font-orbitron font-bold tracking-wider text-cyan-400 uppercase">
          Agent Profile
        </span>
      </div>

      {/* Avatar */}
      <div className="flex justify-center mb-4 relative select-none">
        <div className="w-16 h-16 rounded-full bg-cyan-950/20 border border-cyan-500/30 flex items-center justify-center relative overflow-hidden group shadow-[0_0_15px_rgba(6,182,212,0.15)]">
          <div className="absolute inset-0 rounded-full border border-cyan-500/10 animate-ping opacity-30" />
          <User className="w-8 h-8 text-cyan-400" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Simplified Profile Telemetry Fields */}
      <div className="space-y-3 font-mono">
        <div>
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider mb-0.5">Agent</span>
          <span className="text-white font-extrabold text-[13px] tracking-wide block">Bhumi</span>
        </div>

        <div>
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider mb-0.5">Current Mission</span>
          <span className="text-cyan-300 font-extrabold text-xs block">{currentMissionLabel}</span>
        </div>

        <div>
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider mb-0.5">Overall Progress</span>
          <span className="text-white font-bold block">
            {completedCount} / 4 Missions Completed
          </span>
        </div>
      </div>
    </div>
  );
}
