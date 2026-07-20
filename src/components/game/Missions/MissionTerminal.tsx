"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { Terminal, Shield, Play, Lock, CheckSquare, Search } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface MissionTerminalProps {
  onDecryptCoordinates: () => void;
  onStartRoboticsRestoration: () => void;
  onStartMissionThree: () => void;
  onStartMissionFour: () => void;
}

type SelectedMissionId = 1 | 2 | 3 | 4;

export default function MissionTerminal({ 
  onDecryptCoordinates, 
  onStartRoboticsRestoration,
  onStartMissionThree,
  onStartMissionFour
}: MissionTerminalProps) {
  const { activeDialogue, unlockedAchievements, unlockAchievement, missions } = useGame();
  const { playHoverClick, playNotificationPing, playAcceptMission } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();

  // Retrieve mission statuses from context
  const m1 = missions.find((m) => m.id === "decrypt_coords");
  const m2 = missions.find((m) => m.id === "recover_payload");
  const m3 = missions.find((m) => m.id === "neural_reconstruction");

  const isM1Complete = m1?.status === "COMPLETED";
  const isM2Complete = m2?.status === "COMPLETED";
  const isM3Complete = m3?.status === "COMPLETED";

  const isM2Available = isM1Complete;
  const isM3Available = isM2Complete;
  const isM4Available = isM3Complete;

  // Determine which mission is currently selected in the hub
  const getActiveMissionId = (): SelectedMissionId => {
    if (!isM1Complete) return 1;
    if (!isM2Complete) return 2;
    if (!isM3Complete) return 3;
    return 4;
  };

  const [selectedMission, setSelectedMission] = useState<SelectedMissionId>(1);
  const [stage, setStage] = useState<"BRIEFING" | "SEARCHING" | "FOUND">("BRIEFING");
  const [searchLogs, setSearchLogs] = useState<string[]>([]);

  // Automatically select the active mission on mount or updates
  useEffect(() => {
    setSelectedMission(getActiveMissionId());
  }, [isM1Complete, isM2Complete, isM3Complete]);

  // Satellite search scan sequence for the first mission (if not yet complete)
  const introFinished = unlockedAchievements.includes("robotics_affinity") && activeDialogue === null;

  useEffect(() => {
    if (introFinished && stage === "BRIEFING" && !isM1Complete && selectedMission === 1) {
      setStage("SEARCHING");
    }
  }, [introFinished, stage, isM1Complete, selectedMission]);

  useEffect(() => {
    if (stage !== "SEARCHING" || isM1Complete) return;

    let logIndex = 0;
    const logs = [
      "Establishing link with quantum satellites...",
      "Scanning global frequency channels...",
      "Analyzing electromagnetic telemetry...",
      "Filtering structural coordinates...",
      "Searching...",
      "Searching...",
    ];

    const timer = setInterval(() => {
      if (logIndex < logs.length) {
        setSearchLogs((prev) => [...prev, logs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(timer);
        setStage("FOUND");
        unlockAchievement("decryptor");
        if (!prefersReducedMotion) {
          playNotificationPing();
        }
      }
    }, prefersReducedMotion ? 100 : 600);

    return () => clearInterval(timer);
  }, [stage, prefersReducedMotion, isM1Complete]);

  // Click handlers
  const handleLaunchMission = (id: SelectedMissionId) => {
    playAcceptMission();
    if (id === 1) {
      onDecryptCoordinates();
    } else if (id === 2) {
      onStartRoboticsRestoration();
    } else if (id === 3) {
      onStartMissionThree();
    } else if (id === 4) {
      onStartMissionFour();
    }
  };

  // Calculate overall progress blocks
  let completedCount = 0;
  if (isM1Complete) completedCount++;
  if (isM2Complete) completedCount++;
  if (isM3Complete) completedCount++;
  if (isM3Complete) {
    const isEnded = typeof window !== "undefined" && localStorage.getItem("obp_final_completed") === "true";
    if (isEnded) completedCount++;
  }
  const progressPercent = completedCount * 25;
  const progressFilled = Math.round(progressPercent / 10);
  const progressEmpty = 10 - progressFilled;
  const progressBarStr = "█".repeat(progressFilled) + "░".repeat(progressEmpty);

  const getMissionStatusIcon = (id: SelectedMissionId) => {
    if (id === 1 && isM1Complete) return <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />;
    if (id === 2 && isM2Complete) return <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />;
    if (id === 3 && isM3Complete) return <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />;
    if (id === 4) {
      const isEnded = typeof window !== "undefined" && localStorage.getItem("obp_final_completed") === "true";
      if (isEnded) return <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />;
    }

    // Active
    const currentActive = getActiveMissionId();
    if (id === currentActive) {
      return <Play className="w-3 h-3 text-cyan-400 fill-cyan-400 animate-pulse" />;
    }

    // Locked
    const isAvailable = id === 1 || (id === 2 && isM2Available) || (id === 3 && isM3Available) || (id === 4 && isM4Available);
    if (!isAvailable) {
      return <Lock className="w-3 h-3 text-gray-700" />;
    }

    return <div className="w-3.5 h-3.5 border border-purple-500/30 rounded-sm" />;
  };

  const isMissionSelectable = (id: SelectedMissionId) => {
    if (id === 1) return true;
    if (id === 2) return isM2Available;
    if (id === 3) return isM3Available;
    if (id === 4) return isM4Available;
    return false;
  };

  return (
    <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md min-h-[380px] flex flex-col justify-between">
      {/* Background decoration */}
      <div className="absolute inset-0 cyber-grid opacity-10 pointer-events-none" />
      <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-cyan-500/30" />
      <div className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-cyan-500/30" />

      {/* Terminal Title */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 mb-3 select-none">
        <div className="flex items-center space-x-2 text-cyan-400">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="font-orbitron font-black tracking-wider uppercase">
            Operation Mission Hub
          </span>
        </div>
        <span className="text-[8.5px] text-cyan-500/40 uppercase font-bold tracking-widest">
          Hub // Main_Console
        </span>
      </div>

      {/* Top Half: Progress Bar & Mission Selector list */}
      <div className="space-y-4">
        {/* Progress Display */}
        <div className="bg-cyan-950/15 border border-cyan-500/10 rounded p-3 select-none">
          <div className="text-[10px] text-cyan-400/80 font-bold uppercase tracking-wider mb-1">
            Operation Birthday Protocol Progress
          </div>
          <div className="text-sm font-black text-cyan-300 tracking-[0.15em] flex items-center space-x-3">
            <span className="text-cyan-400 select-all font-mono">{progressBarStr}</span>
            <span className="text-white font-orbitron">{progressPercent}%</span>
          </div>
        </div>

        {/* Interactive Mission Grid */}
        <div className="grid grid-cols-2 gap-3 select-none">
          {[
            { id: 1, label: "Mission 01 – Physics" },
            { id: 2, label: "Mission 02 – Robotics" },
            { id: 3, label: "Mission 03 – Memory" },
            { id: 4, label: "Final Archive" },
          ].map((m) => {
            const isClickable = isMissionSelectable(m.id as SelectedMissionId);
            const isSelected = selectedMission === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  if (isClickable) {
                    playHoverClick();
                    setSelectedMission(m.id as SelectedMissionId);
                  }
                }}
                disabled={!isClickable}
                className={`p-2.5 border rounded text-left flex items-center space-x-2 transition-all cursor-pointer ${
                  isSelected
                    ? "border-cyan-500 bg-cyan-950/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                    : isClickable
                    ? "border-purple-500/20 bg-gray-950/35 hover:border-purple-500/40 text-gray-300"
                    : "border-gray-900 bg-gray-950/10 text-gray-600 cursor-not-allowed"
                }`}
              >
                <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                  {getMissionStatusIcon(m.id as SelectedMissionId)}
                </div>
                <span className="text-[9.5px] uppercase font-bold tracking-wide truncate">
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-gray-800/60 my-4" />

      {/* Bottom Half: Detail Panel for the Selected Mission */}
      <div className="flex-1 flex flex-col justify-between min-h-[140px]">
        {/* Selected Mission 1 & not complete: Show Sat Search if details clicked */}
        {selectedMission === 1 && !isM1Complete ? (
          <div className="flex-1 flex flex-col justify-between">
            {stage === "BRIEFING" && (
              <div className="space-y-2">
                <div className="text-gray-500 text-[8px] uppercase tracking-wider">[ Signal Scan Awaiting ]</div>
                <div className="font-bold text-white text-[11px] uppercase">Mission 01: Decrypt Coordinates</div>
                <p className="text-gray-400 text-[10px] leading-relaxed">
                  Establishing secure sat-link. Click the scan trigger to begin.
                </p>
                <div className="flex items-center space-x-2 pt-2 text-amber-500 font-bold select-none animate-pulse text-[9px]">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  <span>Awaiting assistant telemetry link...</span>
                </div>
              </div>
            )}

            {stage === "SEARCHING" && (
              <div className="space-y-1 overflow-y-auto max-h-[100px] scrollbar-thin">
                <div className="text-cyan-500/50 text-[8px] uppercase tracking-wider">[ Satellite Band Sweep ]</div>
                {searchLogs.map((log, idx) => (
                  <div key={idx} className="flex items-center space-x-1 font-mono text-[9px]">
                    <span className="text-cyan-500/40">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))}
                <div className="flex items-center space-x-1 animate-pulse text-cyan-300 text-[9px]">
                  <span className="text-cyan-500/40">&gt;</span>
                  <span>Scanning frequencies...</span>
                </div>
              </div>
            )}

            {stage === "FOUND" && (
              <div className="space-y-2 text-center">
                <div className="text-emerald-400 font-bold uppercase tracking-wider text-[9px]">✓ Geolocation Resolved</div>
                <div className="bg-cyan-950/20 border border-cyan-500/25 rounded p-2 text-cyan-300 text-center font-bold tracking-widest text-[10px]">
                  COORDINATES LOCKED // OBP_NODE_01
                </div>
                <p className="text-gray-400 text-[10px]">
                  Secure link decrypted. Stand by to launch decryption authentication.
                </p>
              </div>
            )}

            <div className="mt-4 pt-2 border-t border-cyan-500/10 flex justify-center">
              {stage === "FOUND" ? (
                <button
                  onClick={() => handleLaunchMission(1)}
                  className="w-full max-w-xs py-3.5 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 hover:from-cyan-500 hover:to-violet-500 border-2 border-cyan-500 text-white hover:text-black font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.25)] scale-102 cursor-pointer"
                >
                  Start Mission 01
                </button>
              ) : (
                <div className="text-[9px] text-cyan-500/30 uppercase font-bold tracking-widest select-none py-2">
                  Scanning Satellite Network...
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Normal Mission Hub briefings */
          <div className="flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-[8px] uppercase tracking-wider font-bold">
                  [ Mission Telemetry Brief ]
                </span>
                <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded ${
                  selectedMission === 1 && isM1Complete || selectedMission === 2 && isM2Complete || selectedMission === 3 && isM3Complete
                    ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20"
                    : "bg-cyan-950/40 text-cyan-400 border border-cyan-500/20"
                }`}>
                  {selectedMission === 1 && isM1Complete || selectedMission === 2 && isM2Complete || selectedMission === 3 && isM3Complete
                    ? "RECONSTRUCTED // REVISITABLE"
                    : "ACTIVE // PENDING"}
                </span>
              </div>

              {/* MISSION BRIEFING: What happened & Your goal (strictly simplified) */}
              <div className="bg-gray-950/20 border border-gray-900 rounded p-3 space-y-2 text-left">
                {selectedMission === 1 && (
                  <>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">What happened:</span>
                      <span className="text-gray-300 text-[10px]">An encrypted digital coordinate signal was intercepted nearby.</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">Your goal:</span>
                      <span className="text-gray-300 text-[10px]">Decrypt the telemetry to locate the target database.</span>
                    </div>
                  </>
                )}
                {selectedMission === 2 && (
                  <>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">What happened:</span>
                      <span className="text-gray-300 text-[10px]">A damaged research robot was located offline inside an abandoned bay.</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">Your goal:</span>
                      <span className="text-gray-300 text-[10px]">Repair all 4 damaged subsystems to restore the unit online.</span>
                    </div>
                  </>
                )}
                {selectedMission === 3 && (
                  <>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">What happened:</span>
                      <span className="text-gray-300 text-[10px]">The decrypted database files are corrupted and unreadable.</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">Your goal:</span>
                      <span className="text-gray-300 text-[10px]">Reconstruct all 5 memory sectors using the recovery deck.</span>
                    </div>
                  </>
                )}
                {selectedMission === 4 && (
                  <>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">What happened:</span>
                      <span className="text-gray-300 text-[10px]">All memory sectors are restored, revealing a personal archive.</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-cyan-400 block font-bold uppercase tracking-wider">Your goal:</span>
                      <span className="text-gray-300 text-[10px]">Decipher the final archive to unlock the owner's identity.</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sizable prominent action buttons */}
            <div className="mt-4 pt-2 border-t border-cyan-500/10 flex justify-center">
              <button
                onClick={() => handleLaunchMission(selectedMission)}
                className={`w-full max-w-xs py-3.5 border-2 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all scale-102 cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(6,182,212,0.45)] hover:text-black ${
                  selectedMission === 1
                    ? "bg-cyan-950/20 border-cyan-500 hover:bg-cyan-500"
                    : selectedMission === 2
                    ? "bg-orange-950/20 border-orange-500 hover:bg-orange-500"
                    : selectedMission === 3
                    ? "bg-emerald-950/20 border-emerald-500 hover:bg-emerald-500"
                    : "bg-amber-950/20 border-amber-500 hover:bg-amber-500"
                }`}
              >
                {selectedMission === 1 && isM1Complete && "Revisit Mission 01"}
                {selectedMission === 1 && !isM1Complete && "Start Mission 01"}
                {selectedMission === 2 && isM2Complete && "Revisit Mission 02"}
                {selectedMission === 2 && !isM2Complete && "Restore Robot"}
                {selectedMission === 3 && isM3Complete && "Revisit Mission 03"}
                {selectedMission === 3 && !isM3Complete && "Start Mission 03"}
                {selectedMission === 4 && "Proceed to Final Archive"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
