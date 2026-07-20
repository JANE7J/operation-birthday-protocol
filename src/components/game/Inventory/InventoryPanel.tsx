"use client";

import React from "react";
import { motion } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { CheckSquare, Play, Square, Lock } from "lucide-react";

export default function InventoryPanel() {
  const { missions } = useGame();

  // Retrieve individual mission statuses
  const m1 = missions.find((m) => m.id === "decrypt_coords");
  const m2 = missions.find((m) => m.id === "recover_payload");
  const m3 = missions.find((m) => m.id === "neural_reconstruction");

  const m1Status = m1?.status || "LOCKED";
  const m2Status = m2?.status || "LOCKED";
  const m3Status = m3?.status || "LOCKED";

  // Final Archive status
  const isFinalArchiveAvailable = m3Status === "COMPLETED";

  // Helper to determine status type
  const getMissionState = (id: number) => {
    if (id === 1) {
      if (m1Status === "COMPLETED") return "completed";
      return "active";
    }
    if (id === 2) {
      if (m2Status === "COMPLETED") return "completed";
      if (m1Status === "COMPLETED") return "active";
      return "locked";
    }
    if (id === 3) {
      if (m3Status === "COMPLETED") return "completed";
      if (m2Status === "COMPLETED") return "active";
      return "locked";
    }
    if (id === 4) {
      if (isFinalArchiveAvailable) return "active";
      return "locked";
    }
    return "locked";
  };

  const checklistItems = [
    {
      id: 1,
      name: "Mission 01 – Physics",
      state: getMissionState(1),
    },
    {
      id: 2,
      name: "Mission 02 – Robotics",
      state: getMissionState(2),
    },
    {
      id: 3,
      name: "Mission 03 – Memory Recovery",
      state: getMissionState(3),
    },
    {
      id: 4,
      name: "Final Archive",
      state: getMissionState(4),
    },
  ];

  return (
    <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md">
      {/* Corner Bracket Details */}
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-4 select-none">
        <span className="font-orbitron font-black tracking-wider text-cyan-400 uppercase text-[11px]">
          Mission Progress
        </span>
      </div>

      {/* Checklist List */}
      <div className="space-y-3.5 my-2 select-none">
        {checklistItems.map((item) => {
          let icon = null;
          let textClass = "";

          if (item.state === "completed") {
            icon = (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="text-emerald-400 flex items-center justify-center"
              >
                <CheckSquare className="w-4.5 h-4.5" />
              </motion.div>
            );
            textClass = "text-emerald-400 font-bold line-through opacity-75";
          } else if (item.state === "active") {
            icon = (
              <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="text-cyan-400 flex items-center justify-center"
              >
                <Play className="w-4 h-4 fill-cyan-400" />
              </motion.div>
            );
            textClass = "text-cyan-300 font-black tracking-wide";
          } else {
            icon = (
              <div className="text-gray-700 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            );
            textClass = "text-gray-600";
          }

          return (
            <div
              key={item.id}
              className={`flex items-center space-x-3.5 p-2.5 rounded transition-all duration-300 ${
                item.state === "active"
                  ? "bg-cyan-950/20 border border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.05)]"
                  : "bg-gray-950/20 border border-gray-900/30"
              }`}
            >
              <div className="flex-shrink-0 w-5 flex items-center justify-center">
                {icon}
              </div>
              <div className={`text-[10.5px] uppercase tracking-wide truncate ${textClass}`}>
                {item.name}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
