"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { Play, RotateCcw, Compass, ArrowRight, ShieldAlert, CheckCircle2, Lock } from "lucide-react";

interface MainMenuProps {
  onContinue: () => void;
  onStartNew: () => void;
  onSelectMission: (phase: string) => void;
}

export default function MainMenu({ onContinue, onStartNew, onSelectMission }: MainMenuProps) {
  const { missions, resetProgress } = useGame();
  const { playHoverClick, playAcceptMission, playBootSweep } = useAudio();
  const [hasSave, setHasSave] = useState(false);
  const [showMissionSelect, setShowMissionSelect] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("obp_save_data");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.xp > 0 || (parsed.unlockedAchievements && parsed.unlockedAchievements.length > 0) || (parsed.missions && parsed.missions.some((m: any) => m.status === "COMPLETED"))) {
            setHasSave(true);
          }
        } catch (e) {
          setHasSave(false);
        }
      }
    }
  }, []);

  const handleHover = () => {
    playHoverClick();
  };

  const handleStartNewClick = () => {
    playAcceptMission();
    resetProgress();
    if (typeof window !== "undefined") {
      localStorage.removeItem("obp_rsu07_repairs");
    }
    onStartNew();
  };

  const handleContinueClick = () => {
    playBootSweep();
    onContinue();
  };

  // Check which missions are completed
  const m1 = missions.find((m) => m.id === "decrypt_coords");
  const m2 = missions.find((m) => m.id === "recover_payload");
  const m3 = missions.find((m) => m.id === "neural_reconstruction");

  const m1Completed = m1?.status === "COMPLETED";
  const m2Completed = m2?.status === "COMPLETED";
  const m3Completed = m3?.status === "COMPLETED";

  const completedMissionsCount = [m1Completed, m2Completed, m3Completed].filter(Boolean).length;

  return (
    <div className="w-full max-w-lg bg-[#111827]/60 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden tech-clip text-left font-mono">
      {/* Decorative Grid */}
      <div className="absolute inset-0 cyber-grid opacity-10 pointer-events-none" />

      {/* Cyber Brackets */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-500/40" />
      <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-cyan-500/40" />
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40" />
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40" />

      {/* Header */}
      <div className="border-b border-gray-800 pb-4 mb-6 relative">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-5 h-5 text-cyan-400 animate-pulse" />
          <span className="font-orbitron font-extrabold tracking-[0.25em] text-xs text-cyan-400">
            CENTRAL INTERFACE
          </span>
        </div>
        <h1 className="font-orbitron text-2xl md:text-3xl font-black text-white tracking-[0.15em] uppercase mt-2">
          BIRTHDAY PROTOCOL
        </h1>
      </div>

      <AnimatePresence mode="wait">
        {!showMissionSelect ? (
          <motion.div
            key="main-buttons"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Continue Journey */}
            <button
              onClick={handleContinueClick}
              onMouseEnter={handleHover}
              disabled={!hasSave}
              className={`w-full py-4.5 px-6 rounded border font-orbitron font-black text-sm tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-between group ${
                hasSave
                  ? "bg-cyan-500 border-white text-black shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] cursor-pointer"
                  : "bg-gray-900/40 border-cyan-500/10 text-gray-600 cursor-not-allowed"
              }`}
            >
              <span className="flex items-center space-x-3">
                <Play className="w-4 h-4" />
                <span>Continue Journey</span>
              </span>
              {hasSave && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>

            {/* Start New Journey */}
            <button
              onClick={handleStartNewClick}
              onMouseEnter={handleHover}
              className="w-full py-4.5 px-6 bg-gray-950/70 hover:bg-cyan-950/20 border border-cyan-500/20 hover:border-cyan-400 text-white font-orbitron font-bold text-sm tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-between group cursor-pointer"
            >
              <span className="flex items-center space-x-3">
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                <span>Start New Journey</span>
              </span>
              <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Mission Select */}
            <button
              onClick={() => {
                playBootSweep();
                setShowMissionSelect(true);
              }}
              onMouseEnter={handleHover}
              className="w-full py-4.5 px-6 bg-gray-950/70 hover:bg-cyan-950/20 border border-cyan-500/20 hover:border-cyan-400 text-white font-orbitron font-bold text-sm tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-between group cursor-pointer"
            >
              <span className="flex items-center space-x-3">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Mission Select</span>
              </span>
              <span className="text-[10px] bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 text-cyan-400 rounded-sm font-bold">
                {completedMissionsCount} unlocked
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="mission-select"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-2">
              Select a completed mission to replay:
            </div>

            <div className="space-y-2.5">
              {!m1Completed && !m2Completed && !m3Completed && (
                <div className="text-[10px] text-gray-500 py-6 text-center border border-dashed border-gray-800 rounded">
                  No completed missions available.
                </div>
              )}

              {/* Mission 1 */}
              {m1Completed && (
                <button
                  onClick={() => onSelectMission("PHYSICS_PROTOCOL")}
                  onMouseEnter={handleHover}
                  className="w-full p-4 rounded border text-left flex items-center justify-between font-mono transition-all duration-300 bg-gray-900 border-cyan-500/40 hover:border-cyan-400 hover:bg-cyan-950/20 text-white cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider">Mission 1: Physics Protocol</div>
                    <div className="text-[9px] text-gray-500">Scientific Authentication Chambers</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </button>
              )}

              {/* Mission 2 */}
              {m2Completed && (
                <button
                  onClick={() => onSelectMission("ROBOTICS_PROTOCOL")}
                  onMouseEnter={handleHover}
                  className="w-full p-4 rounded border text-left flex items-center justify-between font-mono transition-all duration-300 bg-gray-900 border-cyan-500/40 hover:border-cyan-400 hover:bg-cyan-950/20 text-white cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider">Mission 2: Robotics Restoration</div>
                    <div className="text-[9px] text-gray-500">Engineering Bay Operations</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </button>
              )}

              {/* Mission 3 */}
              {m3Completed && (
                <button
                  onClick={() => onSelectMission("MEMORY_PROTOCOL")}
                  onMouseEnter={handleHover}
                  className="w-full p-4 rounded border text-left flex items-center justify-between font-mono transition-all duration-300 bg-gray-900 border-cyan-500/40 hover:border-cyan-400 hover:bg-cyan-950/20 text-white cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider">Mission 3: Memory Protocol</div>
                    <div className="text-[9px] text-gray-500">Decryption Core Reconstruction</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </button>
              )}
            </div>

            <button
              onClick={() => {
                playHoverClick();
                setShowMissionSelect(false);
              }}
              className="w-full mt-4 py-2 border border-gray-800 hover:border-cyan-500/30 text-gray-500 hover:text-white uppercase font-bold text-[9px] text-center rounded transition-all cursor-pointer"
            >
              Back to Main Menu
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
