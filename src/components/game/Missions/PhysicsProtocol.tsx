"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { 
  Shield, Cpu, RefreshCw, ChevronRight, Lock, 
  Unlock, Wifi, Battery, FileText, Zap, Award
} from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface PhysicsProtocolProps {
  onComplete: () => void;
  onExit?: () => void;
}

interface ChallengeData {
  id: string;
  layerName: string;
  riddle: string;
  options: string[];
  correctAnswer: string;
  achievementId: string;
  keyword: string;
}

const CHALLENGES: ChallengeData[] = [
  {
    id: "alpha",
    layerName: "Authentication Layer Alpha",
    riddle: "I have the biggest attachment issues in the universe.\nI won't even let light leave.",
    options: ["Neutron Star", "Black Hole", "Pulsar", "Wormhole"],
    correctAnswer: "Black Hole",
    achievementId: "auth_layer_alpha",
    keyword: "GRAVITY"
  },
  {
    id: "beta",
    layerName: "Authentication Layer Beta",
    riddle: "The faster you chase me,\nthe less likely you'll catch me.",
    options: ["Gravity", "Light", "Time", "Wind"],
    correctAnswer: "Light",
    achievementId: "auth_layer_beta",
    keyword: "LIGHT"
  },
  {
    id: "gamma",
    layerName: "Authentication Layer Gamma",
    riddle: "The harder you try to hold me,\nthe faster I leave.",
    options: ["Water", "Sand", "Smoke", "Air"],
    correctAnswer: "Water",
    achievementId: "auth_layer_gamma",
    keyword: "FLOW"
  },
  {
    id: "delta",
    layerName: "Authentication Layer Delta",
    riddle: "I have no beginning,\nno end,\nyet every circle depends on me.",
    options: ["π", "∞", "e", "Zero"],
    correctAnswer: "π",
    achievementId: "auth_layer_delta",
    keyword: "INFINITY"
  },
  {
    id: "omega",
    layerName: "Authentication Layer Omega",
    riddle: "I have no weight.\nYou can see me.\nYou can't touch me.\nI disappear in the dark.",
    options: ["Shadow", "Smoke", "Light", "Wind"],
    correctAnswer: "Shadow",
    achievementId: "auth_layer_omega",
    keyword: "SHADOW"
  }
];

const AURA_DIALOGS: Record<string, string> = {
  alpha: "Scientific authentication initialized.",
  beta: "Interesting...\nThis protocol does not exist inside any classified database.",
  gamma: "These authentication layers appear...\nunusually creative.",
  delta: "I cannot explain why...\nbut these challenges feel intentionally designed.",
  omega: "Agent...\nI believe this archive was never intended for military purposes."
};

type RunStage =
  | "INTRO"
  | "AURA_INTRO"
  | "LAYER_BOOT"
  | "PLAYING"
  | "VERIFYING"
  | "RESULT_SUCCESS"
  | "ANIMATION"
  | "RECONSTRUCTION"
  | "AURA_COMMENT"
  | "RESULT_FAILURE"
  | "MISSION_END";

export default function PhysicsProtocol({ onComplete, onExit }: PhysicsProtocolProps) {
  const { 
    xp, 
    level, 
    unlockAchievement, 
    isAudioReady,
    addItemToInventory
  } = useGame();
  
  const { 
    playKeyTick, 
    playHoverClick, 
    playNotificationPing, 
    playXPGain, 
    playBootSweep,
    playAcceptMission
  } = useAudio();

  const prefersReducedMotion = usePrefersReducedMotion();

  // Navigation and flow state
  const [stage, setStage] = useState<RunStage>("INTRO");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isEndingFade, setIsEndingFade] = useState(false);

  // Verification telemetry text states
  const [verifyingProgress, setVerifyingProgress] = useState(0);
  const [verifyingText, setVerifyingText] = useState("");

  // Reconstruction loading progress states
  const [reconstructProgress, setReconstructProgress] = useState(0);
  const [reconstructPercent, setReconstructPercent] = useState(0);

  // Dialogue typing states
  const [auraText, setAuraText] = useState("");
  const [isAuraTyping, setIsAuraTyping] = useState(false);
  const [riddleText, setRiddleText] = useState("");
  const [isRiddleTyping, setIsRiddleTyping] = useState(false);

  // Time stamp state
  const [timeStr, setTimeStr] = useState("");

  // Hacking tracker for hidden achievement
  const [retriesMap, setRetriesMap] = useState<Record<string, number>>({
    alpha: 0,
    beta: 0,
    gamma: 0,
    delta: 0,
    omega: 0
  });

  // Track recovered keywords
  const [recoveredKeywords, setRecoveredKeywords] = useState<string[]>([]);

  // Timers ref for cleanup
  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const auraTypingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const riddleTypingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const activeChallenge = CHALLENGES[currentIdx];

  // Helper to add timers to clean up on unmount
  const addTimer = (timer: NodeJS.Timeout) => {
    timersRef.current.push(timer);
  };

  // Custom warning tone synthesizer (Web Audio API)
  const playWarningTone = () => {
    if (!isAudioReady || typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.4);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.warn("Could not play warning tone:", e);
    }
  };

  // Clock telemetry updater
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

  // Clear typing intervals helpers
  const clearAuraTyping = () => {
    if (auraTypingIntervalRef.current) {
      clearInterval(auraTypingIntervalRef.current);
      auraTypingIntervalRef.current = null;
    }
  };

  const clearRiddleTyping = () => {
    if (riddleTypingIntervalRef.current) {
      clearInterval(riddleTypingIntervalRef.current);
      riddleTypingIntervalRef.current = null;
    }
  };

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      clearAuraTyping();
      clearRiddleTyping();
    };
  }, []);

  // 1. Stage Controller Logic
  useEffect(() => {
    if (stage === "INTRO") {
      if (isAudioReady) {
        playBootSweep();
      }
      const t = setTimeout(() => {
        setStage("AURA_INTRO");
      }, 2500);
      addTimer(t);
    } 
    else if (stage === "AURA_INTRO") {
      typeAuraText(
        "Agent Bhumi,\n\nThe encrypted archive is protected by a scientific authentication protocol.\n\nFive security layers remain.\nComplete them to recover the first classified fragment."
      );
    }
    else if (stage === "LAYER_BOOT") {
      if (isAudioReady) {
        playBootSweep();
      }
      setSelectedOption(null);
    }
    else if (stage === "PLAYING") {
      typeRiddleText(activeChallenge.riddle);
      typeAuraText("Read the riddle and choose the correct answer.");
    }
    else if (stage === "VERIFYING") {
      typeAuraText("Checking your answer...");
      runVerificationSequence();
    }
    else if (stage === "RESULT_SUCCESS") {
      typeAuraText("Perfect! You got it.");
    }
    else if (stage === "RESULT_FAILURE") {
      typeAuraText("Oops, that's not quite right. Let's try again!");
    }
    else if (stage === "ANIMATION") {
      // Allow the environmental animation to play for a fixed time before moving to fragment reconstruction
      const animDuration = activeChallenge.id === "omega" ? 3500 : 2500;
      const t = setTimeout(() => {
        setStage("RECONSTRUCTION");
      }, animDuration);
      addTimer(t);
    }
    else if (stage === "RECONSTRUCTION") {
      runReconstructionSequence();
    }
    else if (stage === "AURA_COMMENT") {
      typeAuraText(AURA_DIALOGS[activeChallenge.id]);
    }
  }, [stage, currentIdx]);

  // AURA Dialogue typewriter generator
  const typeAuraText = (text: string) => {
    clearAuraTyping();
    setAuraText("");
    setIsAuraTyping(true);

    let idx = 0;
    const speed = prefersReducedMotion ? 10 : 30;

    auraTypingIntervalRef.current = setInterval(() => {
      if (idx < text.length) {
        const char = text[idx];
        setAuraText((prev) => prev + char);
        if (isAudioReady && Math.random() < 0.8) {
          playKeyTick();
        }
        idx++;
      } else {
        setIsAuraTyping(false);
        clearAuraTyping();
      }
    }, speed);
  };

  // Riddle Console typewriter generator
  const typeRiddleText = (text: string) => {
    clearRiddleTyping();
    setRiddleText("");
    setIsRiddleTyping(false);

    let idx = 0;
    const speed = prefersReducedMotion ? 10 : 25;

    riddleTypingIntervalRef.current = setInterval(() => {
      if (idx < text.length) {
        const char = text[idx];
        setRiddleText((prev) => prev + char);
        if (isAudioReady && Math.random() < 0.75) {
          playKeyTick();
        }
        idx++;
      } else {
        setIsRiddleTyping(false);
        clearRiddleTyping();
      }
    }, speed);
  };

  // Verification Loader Sequence Simulation
  const runVerificationSequence = () => {
    setVerifyingProgress(0);
    setVerifyingText("Verifying answer...");
    
    let step = 0;
    const intervalTime = 120;
    const totalSteps = 12; // fills the 12 blocks

    const timer = setInterval(() => {
      step++;
      setVerifyingProgress(step);
      
      if (isAudioReady) {
        playKeyTick();
      }

      if (step === 4) {
        setVerifyingText("Cross-checking Scientific Database...");
      } else if (step === 8) {
        setVerifyingText("Authenticating...");
      } else if (step >= totalSteps) {
        clearInterval(timer);
        
        // Finalize state check
        const isCorrect = selectedOption === activeChallenge.correctAnswer;
        const resultTimer = setTimeout(() => {
          if (isCorrect) {
            setStage("RESULT_SUCCESS");
          } else {
            setStage("RESULT_FAILURE");
            playWarningTone();
          }
        }, 600);
        addTimer(resultTimer);
      }
    }, intervalTime);
  };

  // Reconstruction Progress bar loader
  const runReconstructionSequence = () => {
    setReconstructProgress(0);
    const startPercent = currentIdx * 20;
    const endPercent = (currentIdx + 1) * 20;
    setReconstructPercent(startPercent);

    if (isAudioReady) {
      playNotificationPing();
    }

    const duration = 2200;
    const steps = 10;
    const intervalTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const ratio = step / steps;
      setReconstructProgress(ratio);
      setReconstructPercent(Math.round(startPercent + ratio * 20));

      if (isAudioReady && Math.random() < 0.5) {
        playKeyTick();
      }

      if (step >= steps) {
        clearInterval(timer);
        
        // Successfully breached, update keyword array
        if (!recoveredKeywords.includes(activeChallenge.keyword)) {
          setRecoveredKeywords((prev) => [...prev, activeChallenge.keyword]);
        }

        // Trigger Achievement & XP
        unlockAchievement(activeChallenge.achievementId);

        const nextStageTimer = setTimeout(() => {
          setStage("AURA_COMMENT");
        }, 1200);
        addTimer(nextStageTimer);
      }
    }, intervalTime);
  };

  // Option select trigger
  const handleOptionSelect = (option: string) => {
    if (stage !== "PLAYING") return;
    if (isAudioReady) {
      playHoverClick();
    }
    setSelectedOption(option);
    typeAuraText("Nice! Click 'Submit Answer' to verify.");
  };

  // Submit candidate response
  const handleVerifySubmit = () => {
    if (!selectedOption || stage !== "PLAYING") return;
    if (isAudioReady) {
      playAcceptMission();
    }
    setStage("VERIFYING");
  };

  // Failure retry trigger
  const handleRetryLayer = () => {
    // Record retry attempt for current layer
    setRetriesMap((prev) => ({
      ...prev,
      [activeChallenge.id]: prev[activeChallenge.id] + 1
    }));
    if (isAudioReady) {
      playAcceptMission();
    }
    setStage("LAYER_BOOT");
  };

  // Next Layer transition trigger
  const handleNextLayer = () => {
    if (isAudioReady) {
      playAcceptMission();
    }
    if (currentIdx < CHALLENGES.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setStage("LAYER_BOOT");
    } else {
      // Completed last challenge! Check if perfect run (0 retries in any challenge)
      const totalRetries = Object.values(retriesMap).reduce((a, b) => a + b, 0);
      
      if (totalRetries === 0) {
        // Special case: quiet respectful acknowledgement
        setStage("MISSION_END");
        typeAuraText(
          "...\n\nRemarkable.\nNo authentication retries detected.\n\nResearch Division Classification:\nPHYSICS PRODIGY\n\nAchievement Unlocked."
        );
        unlockAchievement("physics_prodigy");
      } else {
        setStage("MISSION_END");
        typeAuraText(
          "Scanning recovered fragment...\n...\nUnexpected archive detected.\nRecovered data appears incomplete.\nSearching for additional classified fragments...\nSignal Found.\n\nMISSION 02 AVAILABLE"
        );
      }

      // Add actual item to inventory on completion
      addItemToInventory({
        id: "memory_fragment_alpha",
        name: "Memory Fragment Alpha",
        description: "The first decrypted memory fragment from the Research Division. Decrypted using physics principles.",
        icon: "Cpu",
        acquiredAt: new Date().toISOString()
      });
    }
  };

  // Proceeds to next phase (robotic authentication)
  const handleProceedToMissionTwo = () => {
    if (isAudioReady) {
      playAcceptMission();
    }
    setIsEndingFade(true);
    const t = setTimeout(() => {
      onComplete();
    }, 2500);
    addTimer(t);
  };

  // Blocks drawing calculation helpers
  const getBlockLoader = (val: number, max: number = 10) => {
    const blocksCount = Math.min(max, Math.floor(val));
    return "█".repeat(blocksCount) + "░".repeat(max - blocksCount);
  };

  const getPercentBlockLoader = (progressRatio: number, max: number = 10) => {
    const blocksCount = Math.floor(progressRatio * max);
    return "█".repeat(blocksCount) + "░".repeat(max - blocksCount);
  };

  // Custom styles for environmental animations based on current challenge
  const renderEnvironmentalOverlay = () => {
    if (stage !== "ANIMATION") return null;

    if (activeChallenge.id === "alpha") {
      // Black Hole expansion
      return (
        <motion.div 
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-transparent"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
        >
          {/* Gravitational center singularity */}
          <motion.div 
            className="w-10 h-10 rounded-full bg-black border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.8)]"
            initial={{ scale: 0.1 }}
            animate={{ scale: [1, 2, 80], opacity: [1, 1, 1] }}
            transition={{ duration: 2.2, ease: "easeIn" }}
          />
        </motion.div>
      );
    }

    if (activeChallenge.id === "beta") {
      // Light streaks
      return (
        <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden flex flex-col justify-around">
          {[...Array(6)].map((_, idx) => (
            <motion.div
              key={idx}
              className="h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent w-full shadow-[0_0_15px_#22d3ee]"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ 
                duration: 1.2, 
                ease: "easeInOut",
                delay: idx * 0.15,
                repeat: 1
              }}
            />
          ))}
          {[...Array(6)].map((_, idx) => (
            <motion.div
              key={idx + 6}
              className="h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent w-full shadow-[0_0_15px_#a78bfa]"
              initial={{ x: "100%" }}
              animate={{ x: "-100%" }}
              transition={{ 
                duration: 1.2, 
                ease: "easeInOut",
                delay: idx * 0.2,
                repeat: 1
              }}
            />
          ))}
        </div>
      );
    }

    if (activeChallenge.id === "gamma") {
      // Water ripples
      return (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-cyan-950/5">
          {[...Array(4)].map((_, idx) => (
            <motion.div
              key={idx}
              className="absolute rounded-full border-2 border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
              initial={{ width: 0, height: 0, opacity: 0.8 }}
              animate={{ width: "150vmax", height: "150vmax", opacity: 0 }}
              transition={{ 
                duration: 2.0, 
                ease: "easeOut",
                delay: idx * 0.4
              }}
            />
          ))}
        </div>
      );
    }

    if (activeChallenge.id === "delta") {
      // Pi orbital lines rotating
      return (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          {[...Array(3)].map((_, idx) => (
            <motion.div
              key={idx}
              className="absolute rounded-full border border-dashed border-cyan-400/30"
              style={{
                width: `${300 + idx * 200}px`,
                height: `${300 + idx * 200}px`,
              }}
              animate={{ rotate: idx % 2 === 0 ? 360 : -360 }}
              transition={{
                duration: 6 - idx * 1.5,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
          <motion.div 
            className="absolute font-mono text-cyan-400/20 text-[20vw] select-none pointer-events-none font-bold"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.1, opacity: [0, 0.4, 0] }}
            transition={{ duration: 2.5 }}
          >
            π
          </motion.div>
        </div>
      );
    }

    if (activeChallenge.id === "omega") {
      // Shadow blackout fading to spot reveal
      return (
        <motion.div 
          className="fixed inset-0 z-50 pointer-events-none bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.95, 0.95] }}
          transition={{ duration: 3.2, times: [0, 0.3, 1] }}
        />
      );
    }

    return null;
  };

  return (
    <div className="flex-1 flex flex-col justify-between w-full h-full relative">
      
      {/* 1. Full-screen Environmental Reaction Effect Overlay */}
      {renderEnvironmentalOverlay()}

      {/* 2. Fail / Error Screen Shake and Red Glitch Overlay */}
      <AnimatePresence>
        {stage === "RESULT_FAILURE" && (
          <motion.div 
            className="fixed inset-0 z-[60] bg-red-950/20 border-4 border-red-500/60 pointer-events-none flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 1, 0.3, 1, 0],
              x: [0, -10, 10, -5, 5, 0],
              y: [0, 5, -5, 10, -10, 0]
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="absolute inset-0 bg-red-900/5 animate-[pulse_0.1s_infinite] pointer-events-none" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Global Ending Blackout Screen Transition */}
      <AnimatePresence>
        {isEndingFade && (
          <motion.div 
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center font-mono select-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
          >
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-cyan-400 text-sm font-bold tracking-[0.3em] uppercase animate-pulse">
                Synchronizing Mission Vector...
              </h2>
              <h1 className="font-orbitron text-xl md:text-3xl font-extrabold text-white tracking-[0.2em] uppercase">
                Returning to Mission Hub...
                <span className="terminal-cursor animate-cursor-blink ml-1" />
              </h1>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Full screen Research chamber initial booting Sequence Overlay */}
      <AnimatePresence>
        {stage === "INTRO" && (
          <motion.div 
            className="fixed inset-0 z-50 bg-[#030712] flex flex-col items-center justify-center font-mono select-none"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Grid overlay */}
            <div className="absolute inset-0 cyber-grid opacity-15" />
            
            <div className="w-full max-w-md p-8 bg-gray-950/50 border border-cyan-500/25 rounded-lg shadow-[0_0_40px_rgba(6,182,212,0.1)] text-cyan-400 relative tech-clip">
              <div className="absolute top-2 left-2 text-[8px] text-cyan-500/40 uppercase tracking-widest font-bold">
                SYSTEM // DIVISION_INIT
              </div>
              <div className="space-y-4 text-center mt-6">
                <h3 className="font-orbitron font-extrabold text-xs text-cyan-500 tracking-[0.3em] uppercase">
                  Research Division
                </h3>
                <h1 className="font-orbitron font-black text-lg md:text-xl text-white tracking-[0.2em] uppercase">
                  Physics Authentication Chamber
                </h1>
                
                <div className="flex items-center justify-center space-x-2 pt-4">
                  <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
                  <span className="text-cyan-400 font-bold uppercase tracking-widest text-[11px] animate-pulse">
                    Initializing...
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Main Chamber Mini-HUD Header */}
      <header className="w-full bg-[#111827]/40 backdrop-blur-md border-b border-cyan-500/10 px-6 py-3.5 flex flex-col md:flex-row justify-between items-center z-40 select-none space-y-3 md:space-y-0 relative">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-cyan-500/10 via-cyan-500/80 to-violet-500/10" />

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2.5">
            <Cpu className="w-4.5 h-4.5 text-cyan-400 animate-pulse" />
            <div className="flex flex-col text-left">
              <span className="font-orbitron font-extrabold text-[9px] tracking-[0.25em] text-cyan-500">
                RESEARCH DIVISION
              </span>
              <span className="font-orbitron font-black text-xs tracking-[0.15em] text-white">
                PHYSICS AUTHENTICATION CHAMBER
              </span>
            </div>
          </div>
          {onExit && (
            <button 
              onClick={onExit}
              className="px-2.5 py-1 text-[9px] text-cyan-400 hover:text-white bg-cyan-950/20 hover:bg-cyan-600/20 border border-cyan-500/20 hover:border-cyan-400 rounded uppercase font-bold transition-all cursor-pointer shadow-[0_0_8px_rgba(6,182,212,0.15)] scale-102"
            >
              Suspend Mission
            </button>
          )}
        </div>

        {/* Dynamic header tracker showing which layer is processing */}
        {stage !== "INTRO" && stage !== "AURA_INTRO" && stage !== "MISSION_END" && (
          <div className="flex items-center space-x-3 px-4 py-1 bg-cyan-950/20 border border-cyan-500/20 rounded font-orbitron font-bold text-[10px] text-cyan-300 tracking-wider">
            <span>ACTIVE LAYER:</span>
            <span className="text-white uppercase tracking-widest drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">
              {activeChallenge.id}
            </span>
          </div>
        )}

        <div className="flex items-center space-x-6 text-xs font-mono text-cyan-400">
          <div className="flex items-center space-x-1.5" title="Sat Link Status">
            <Wifi className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">SECURE</span>
          </div>
          <div className="flex items-center space-x-1.5" title="Shield Telemetry">
            <Battery className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[9px] text-cyan-400/80 uppercase font-bold">100%</span>
          </div>
          <div className="bg-cyan-950/20 border border-cyan-500/15 rounded px-2 py-0.5 text-[10px] font-bold text-white tracking-widest">
            {timeStr || "00:00:00"}
          </div>
        </div>
      </header>

      {/* 6. Dynamic Workstation Three-Column Layout */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch overflow-y-auto lg:overflow-hidden select-none">
        
        {/* LEFT COLUMN: Memory Core reconstruction Status & Keywords */}
        <div className="lg:col-span-1 flex flex-col space-y-6 justify-start">
          
          {/* Memory Core reconstruction Panel */}
          <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md">
            <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
            <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

            <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-4">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className="font-orbitron font-bold tracking-wider text-cyan-400 uppercase">
                Memory Core Status
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                <span>Core Reconstruction:</span>
                <span className="text-white drop-shadow-[0_0_3px_#06B6D4]">
                  {stage === "RECONSTRUCTION" ? reconstructPercent : currentIdx * 20}%
                </span>
              </div>

              {/* Progress bar block render */}
              <div className="bg-gray-950/80 border border-cyan-500/10 rounded p-3 text-center">
                <div className="text-lg font-bold tracking-widest text-cyan-400 font-mono drop-shadow-[0_0_5px_rgba(6,182,212,0.3)]">
                  {stage === "RECONSTRUCTION" 
                    ? getPercentBlockLoader(reconstructProgress) 
                    : getBlockLoader(currentIdx * 2)
                  }
                </div>
              </div>

              <div className="text-[9px] text-cyan-500/40 text-center leading-relaxed">
                DECRYPTING CLASSIFIED HANDSHAKE NODES...
              </div>
            </div>
          </div>

          {/* Recovered Scientific Keywords Panel */}
          <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md flex-1">
            <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
            <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

            <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-4">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span className="font-orbitron font-bold tracking-wider text-cyan-400 uppercase">
                Recovered Data
              </span>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {CHALLENGES.map((ch) => {
                const isRecovered = recoveredKeywords.includes(ch.keyword);
                return (
                  <div 
                    key={ch.id}
                    className={`flex items-center justify-between border-b pb-2 transition-colors ${
                      isRecovered 
                        ? "border-emerald-500/20 text-emerald-400" 
                        : "border-gray-900/40 text-gray-500"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      {isRecovered ? (
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-gray-700" />
                      )}
                      <span className="text-[10px] tracking-wider font-bold">NODE {ch.id.toUpperCase()}:</span>
                    </div>
                    <span className="font-orbitron font-extrabold tracking-widest text-[10px]">
                      {isRecovered ? ch.keyword : "██████"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CENTER PANEL: Main Interactive Workstation Console */}
        <div className="lg:col-span-2 flex flex-col justify-stretch">
          
          <div className="flex-1 w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-6 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md flex flex-col justify-between min-h-[350px]">
            <div className="absolute inset-0 cyber-grid opacity-10 pointer-events-none" />
            <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-cyan-500/30" />
            <div className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-cyan-500/30" />

            {/* Terminal Title Header */}
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4 select-none">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Shield className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="font-orbitron font-bold tracking-wider uppercase">
                  Authentication Console
                </span>
              </div>
              <span className="text-[9px] text-cyan-500/40 uppercase font-bold tracking-widest animate-pulse">
                UPLINK // ACTIVE_DECRYPT
              </span>
            </div>

            {/* Main Interactive Screen Content */}
            <div className="flex-1 flex flex-col justify-center py-2 relative">
              <AnimatePresence mode="wait">
                
                {/* Stage: AURA Introduction dialogue blocker */}
                {stage === "AURA_INTRO" && (
                  <motion.div
                    key="aura_intro_content"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6 text-center px-4"
                  >
                    <div className="inline-block p-3 rounded-full bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 animate-pulse">
                      <Cpu className="w-7 h-7" />
                    </div>
                    <div className="space-y-4 max-w-sm mx-auto text-left border-l-2 border-cyan-500 pl-4 font-mono">
                      <div>
                        <span className="text-[9px] text-cyan-500/50 block uppercase tracking-wider font-bold">What happened:</span>
                        <span className="text-gray-300 text-xs">An encrypted digital coordinate signal was intercepted nearby.</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-cyan-500/50 block uppercase tracking-wider font-bold">Your goal:</span>
                        <span className="text-gray-300 text-xs">Decrypt the telemetry to locate the target database.</span>
                      </div>
                    </div>

                    <div className="pt-3 flex justify-center">
                      <button
                        onClick={() => {
                          if (isAudioReady) playAcceptMission();
                          setStage("LAYER_BOOT");
                        }}
                        className="w-full max-w-xs py-4 px-6 bg-cyan-950/20 hover:bg-cyan-500/20 border-2 border-cyan-500 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all cursor-pointer tech-clip shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_35px_rgba(6,182,212,0.55)] scale-102"
                      >
                        Begin Decryption
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Layer Boot / Guidance screen */}
                {stage === "LAYER_BOOT" && (
                  <motion.div
                    key="layer_boot"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6 text-center px-4"
                  >
                    <div className="border border-dashed border-cyan-500/25 p-6 rounded-lg w-full max-w-xs bg-cyan-950/5 relative mx-auto">
                      <div className="absolute inset-0 border border-cyan-500/10 rounded-lg animate-ping opacity-30" />
                      <div className="text-[10px] text-cyan-500/50 font-bold uppercase tracking-[0.2em] mb-1">
                        Node Synchronizing
                      </div>
                      <h2 className="font-orbitron font-black text-white text-sm tracking-[0.2em] uppercase">
                        {activeChallenge.layerName}
                      </h2>
                    </div>

                    {/* Goal / What to do Card */}
                    <div className="text-left bg-cyan-950/20 border border-cyan-500/10 rounded p-4 space-y-3.5 font-mono text-[11px] text-cyan-300 max-w-md mx-auto">
                      <div>
                        <span className="font-bold text-white block uppercase text-[11px] tracking-wide mb-0.5">Goal</span>
                        Unlock this security layer.
                      </div>
                      <div>
                        <span className="font-bold text-white block uppercase text-[11px] tracking-wide mb-0.5">What to do</span>
                        Read the riddle and choose the correct answer.
                      </div>
                    </div>

                    <div className="pt-2 flex justify-center">
                      <button
                        onClick={() => {
                          if (isAudioReady) playAcceptMission();
                          setStage("PLAYING");
                        }}
                        className="w-full max-w-xs py-4 px-6 bg-cyan-950/20 hover:bg-cyan-500/20 border-2 border-cyan-500 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all cursor-pointer tech-clip shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_35px_rgba(6,182,212,0.55)] scale-102"
                      >
                        Start
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Active playing screen */}
                {stage === "PLAYING" && (
                  <motion.div
                    key="playing_screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    {/* The riddle question card layout */}
                    <div className="mb-5 bg-cyan-950/10 border border-cyan-500/10 rounded p-4 text-cyan-400 min-h-[90px] flex items-center relative tech-clip-sm">
                      <div className="absolute top-1 left-2 text-[8px] text-cyan-500/35 uppercase tracking-widest font-bold">
                        Riddle Telemetry
                      </div>
                      <p className="text-[11px] font-bold tracking-wide leading-relaxed pl-2 mt-2 w-full text-white whitespace-pre-line font-mono">
                        {riddleText}
                        {isRiddleTyping && <span className="terminal-cursor animate-cursor-blink ml-0.5" />}
                      </p>
                    </div>

                    {/* Answer Options Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {activeChallenge.options.map((opt) => {
                        const isSelected = selectedOption === opt;
                        
                        // Drift animation on selection for Layer Alpha (Black Hole)
                        const isDrifting = (stage as string) === "ANIMATION" && activeChallenge.id === "alpha";
                        
                        return (
                          <motion.button
                            key={opt}
                            disabled={isRiddleTyping}
                            onClick={() => handleOptionSelect(opt)}
                            animate={isDrifting ? { x: 0, y: 0, scale: 0.8, opacity: 0.2 } : {}}
                            transition={{ duration: 1.5, ease: "easeInOut" }}
                            className={`py-3.5 px-4 rounded text-left font-orbitron font-extrabold text-[11px] tracking-widest uppercase transition-all duration-300 border cursor-pointer relative group flex items-center justify-between ${
                              isSelected 
                                ? "bg-cyan-500 text-black border-white shadow-[0_0_20px_rgba(6,182,212,0.4)]" 
                                : "bg-gray-900/60 hover:bg-cyan-950/20 text-gray-300 hover:text-white border-cyan-500/20 hover:border-cyan-400/80 hover:shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                            }`}
                          >
                            <span>{opt}</span>
                            <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${
                              isSelected ? "text-black translate-x-0.5" : "text-cyan-500/40 group-hover:text-cyan-400 group-hover:translate-x-0.5"
                            }`} />
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Stage: Verification sequence loading page */}
                {stage === "VERIFYING" && (
                  <motion.div
                    key="verifying_screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 text-center"
                  >
                    <div className="p-4 bg-cyan-950/15 border border-cyan-500/20 rounded-lg max-w-sm mx-auto space-y-4 relative">
                      <h4 className="text-cyan-400 font-bold uppercase tracking-[0.2em] text-[10px] animate-pulse">
                        {verifyingText}
                      </h4>
                      
                      {/* Blocks verification animation */}
                      <div className="text-xl md:text-2xl font-bold tracking-widest text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)] font-mono select-none">
                        {getBlockLoader(verifyingProgress, 12)}
                      </div>

                      <div className="text-[8px] text-cyan-500/30 uppercase tracking-widest font-bold">
                        CROSS-CHECKING CRYPTO_TELEMETRY HASH
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Verification Access Granted / Success details */}
                {stage === "RESULT_SUCCESS" && (
                  <motion.div
                    key="success_result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4"
                  >
                    <div className="inline-block p-4 rounded-full bg-emerald-950/20 border border-emerald-500/40 text-emerald-400 animate-pulse">
                      <Unlock className="w-8 h-8" />
                    </div>
                    <h2 className="font-orbitron font-black text-white text-base md:text-lg tracking-[0.3em] uppercase">
                      Access Granted
                    </h2>
                    <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest leading-relaxed">
                      Answer verified. Security layer bypassed.
                    </p>
                    <div className="pt-3">
                      <button
                        onClick={() => setStage("ANIMATION")}
                        className="px-8 py-3.5 bg-emerald-950/20 hover:bg-emerald-500/20 border-2 border-emerald-500 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs md:text-sm transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.55)] scale-102"
                      >
                        Restore Fragment
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Verification failed / Access Denied */}
                {stage === "RESULT_FAILURE" && (
                  <motion.div
                    key="failure_result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4"
                  >
                    <div className="inline-block p-4 rounded-full bg-red-950/20 border border-red-500/40 text-red-500">
                      <Lock className="w-8 h-8 animate-bounce" />
                    </div>
                    <h2 className="font-orbitron font-black text-red-500 text-base md:text-lg tracking-[0.3em] uppercase">
                      Authentication Failed
                    </h2>
                    <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest leading-relaxed">
                      Incorrect answer. Resetting security layer...
                    </p>
                    <div className="pt-3">
                      <button
                        onClick={handleRetryLayer}
                        className="px-8 py-3.5 bg-red-950/20 hover:bg-red-500/20 border-2 border-red-500 text-white hover:text-black hover:bg-red-500 font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs md:text-sm transition-all cursor-pointer flex items-center space-x-2 mx-auto shadow-[0_0_20px_rgba(239,68,68,0.35)] hover:shadow-[0_0_35px_rgba(239,68,68,0.55)] scale-102"
                      >
                        <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                        <span>Retry Layer</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Environmental animations running text display */}
                {stage === "ANIMATION" && (
                  <motion.div
                    key="animating_screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-3"
                  >
                    <h3 className="font-orbitron font-bold text-cyan-400 text-xs tracking-wider animate-pulse uppercase">
                      Decrypting Node Signals...
                    </h3>
                    <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                      Analyzing local environmental data anomalies...
                    </p>
                  </motion.div>
                )}

                {/* Stage: Fragment Reconstruction Progress Display */}
                {stage === "RECONSTRUCTION" && (
                  <motion.div
                    key="reconstructing_screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 text-center max-w-sm mx-auto"
                  >
                    <div className="p-5 bg-cyan-950/15 border border-cyan-500/20 rounded-lg relative overflow-hidden">
                      <div className="absolute top-1.5 left-2 text-[8px] text-cyan-500/35 uppercase tracking-widest font-bold">
                        Fragment Reconstruction
                      </div>
                      
                      <div className="space-y-3.5 mt-2">
                        <div className="flex justify-between text-[10px] text-cyan-400 font-bold uppercase tracking-widest">
                          <span>Recovering Memory Fragment:</span>
                          <span className="text-white drop-shadow-[0_0_4px_#fff]">
                            {reconstructPercent}%
                          </span>
                        </div>

                        {/* Progress Bar blocks */}
                        <div className="text-xl md:text-2xl font-bold tracking-widest text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)] font-mono">
                          {getPercentBlockLoader(reconstructProgress)}
                        </div>

                        <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest flex items-center justify-center space-x-1.5 pt-1.5 border-t border-cyan-500/10">
                          <Zap className="w-3.5 h-3.5 animate-pulse" />
                          <span>EXTRACTED KEYWORD: {activeChallenge.keyword}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Stage: AURA commentary screen */}
                {stage === "AURA_COMMENT" && (
                  <motion.div
                    key="aura_comment_screen"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4"
                  >
                    <div className="inline-block p-3 rounded-full bg-cyan-950/20 border border-cyan-500/25 text-cyan-400 animate-pulse">
                      <Cpu className="w-6 h-6" />
                    </div>
                    <h3 className="font-orbitron font-bold text-xs text-white uppercase tracking-widest">
                      Memory Fragment Partially Restored
                    </h3>
                    <p className="text-[11px] text-gray-300 leading-relaxed font-sans max-w-sm mx-auto italic">
                      "Authentication parameters verified successfully. Classified telemetry remains protected."
                    </p>
                    <div className="pt-3">
                      <button
                        onClick={handleNextLayer}
                        className="px-8 py-3.5 bg-cyan-950/20 hover:bg-cyan-500/20 border-2 border-cyan-500 hover:border-white text-white hover:text-black font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs md:text-sm transition-all cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_35px_rgba(6,182,212,0.55)] scale-102"
                      >
                        {currentIdx < CHALLENGES.length - 1 ? "Bypass Next Layer" : "Complete Protocol"}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage: Mission Completed Ending Section */}
                {stage === "MISSION_END" && (
                  <motion.div
                    key="mission_end_details"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4 max-w-sm mx-auto"
                  >
                    <div className="inline-block p-4 rounded-full bg-emerald-950/20 border border-emerald-500/40 text-emerald-400 animate-pulse">
                      <Award className="w-9 h-9" />
                    </div>
                    
                    <div className="space-y-1">
                      <h2 className="font-orbitron font-black text-white text-sm md:text-base tracking-[0.2em] uppercase">
                        Physics Authentication Complete
                      </h2>
                      <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">
                        Encrypted Memory Fragment Alpha Restored
                      </h3>
                    </div>

                    <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                      The core remains fragmented. Telemetry scans indicate an additional classified intelligence signature nearby.
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={handleProceedToMissionTwo}
                        className="w-full py-4.5 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500 hover:to-cyan-500 border-2 border-emerald-500 hover:border-white text-white hover:text-black font-orbitron font-extrabold tracking-[0.25em] uppercase transition-all duration-300 rounded shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(16,185,129,0.6)] cursor-pointer text-[11px] tech-clip"
                      >
                        Complete Protocol
                      </button>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Panel Card Footer Details */}
            <div className="mt-4 pt-3 border-t border-cyan-500/10 min-h-[45px] flex items-center justify-between select-none">
              
              {/* Reset/Retry display if playing */}
              {stage === "PLAYING" ? (
                <>
                  <div className="flex items-center space-x-1.5 text-[10px] text-cyan-500/60 uppercase font-bold tracking-widest">
                    <span>SELECTION STATE:</span>
                    <span className={selectedOption ? "text-white font-black animate-pulse" : "text-cyan-500/30"}>
                      {selectedOption ? "LOCKED" : "EMPTY"}
                    </span>
                  </div>
                  
                  <button
                    disabled={!selectedOption || isRiddleTyping}
                    onClick={handleVerifySubmit}
                    className={`px-4 py-2 text-[10px] font-orbitron font-black tracking-widest uppercase transition-all rounded border tech-clip-sm ${
                      selectedOption && !isRiddleTyping
                        ? "bg-cyan-500 hover:bg-cyan-400 text-black border-white cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.35)]"
                        : "bg-gray-900/40 text-cyan-500/20 border-cyan-500/5 cursor-not-allowed"
                    }`}
                  >
                    Submit Answer
                  </button>
                </>
              ) : (
                <div className="w-full text-center text-[9px] text-cyan-500/30 font-bold uppercase tracking-widest">
                  RESEARCH DIVISION // COGNITIVE INTEGRITY PORT
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Holographic AURA Assistant Dialogue Panel */}
        <div className="lg:col-span-1 flex flex-col justify-start">
          
          <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md flex flex-col justify-between h-[300px]">
            <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
            <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

            <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-3">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className="font-orbitron font-bold tracking-wider text-cyan-400 uppercase">
                AURA Communications
              </span>
            </div>

            <div className="flex-1 flex items-start space-x-4">
              {/* Holographic animated portrait */}
              <div className="w-14 h-14 rounded bg-cyan-950/20 border border-cyan-500/20 flex items-center justify-center relative overflow-hidden flex-shrink-0 select-none">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none" />
                
                <motion.div
                  className="w-7 h-7 rounded-full border border-cyan-400 flex items-center justify-center"
                  animate={
                    prefersReducedMotion
                      ? {}
                      : {
                          scale: isAuraTyping ? [1, 1.2, 1] : 1,
                          rotate: isAuraTyping ? 360 : 0,
                        }
                  }
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#06B6D4] animate-pulse" />
                </motion.div>
              </div>

              {/* Speech balloon */}
              <div className="flex-1 flex flex-col text-left">
                <div className="text-[10px] text-cyan-500/70 font-orbitron uppercase font-bold tracking-wider mb-1">
                  AURA UPLINK
                </div>
                
                <div className="text-gray-300 leading-relaxed text-[10.5px] h-20 overflow-y-auto pr-1 whitespace-pre-line scrollbar-thin">
                  {auraText ? (
                    <>
                      {auraText}
                      {isAuraTyping && <span className="terminal-cursor animate-cursor-blink ml-0.5" />}
                    </>
                  ) : (
                    <span className="text-gray-500 italic">Standing by. Waiting for authentication query...</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-800/40">
              <span className="text-[8px] text-cyan-500/40 uppercase font-bold tracking-wider">
                Encryption Node Link: Secured
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* 7. Bottom Status Telemetry Footer Bar */}
      <footer className="w-full bg-[#111827]/40 backdrop-blur-md border-t border-cyan-500/10 px-6 py-3.5 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-cyan-400 z-40 select-none space-y-3 md:space-y-0 relative">
        <div className="flex items-center space-x-2">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-gray-400 uppercase tracking-widest font-medium">Archive Decryption Status:</span>
          <span className="text-white font-black tracking-wider uppercase">
            Active // Mission_01
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-gray-400 uppercase tracking-widest font-medium">Access Rank:</span>
          <span className="text-cyan-400 font-extrabold tracking-widest uppercase">
            Cadet (LVL {level})
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-gray-400 uppercase tracking-widest font-medium">Session XP:</span>
          <span className="text-emerald-400 font-black tracking-widest">
            {xp} XP
          </span>
        </div>

        <div className="absolute bottom-1 left-2 w-1.5 h-1.5 border-b border-l border-cyan-500/20" />
        <div className="absolute bottom-1 right-2 w-1.5 h-1.5 border-b border-r border-cyan-500/20" />
      </footer>

    </div>
  );
}
