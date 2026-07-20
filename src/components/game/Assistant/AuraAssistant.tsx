"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { Cpu, ArrowRight, SkipForward } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function AuraAssistant() {
  const { 
    activeDialogue, 
    nextDialogue, 
    skipDialogue, 
    enqueueDialogue, 
    enqueueDialogues, 
    isAudioReady,
    unlockAchievement 
  } = useGame();
  
  const { playKeyTick, playNotificationPing } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Queue initial dialogues upon mount
  useEffect(() => {
    // Stagger slightly so loading screen finishes
    const timer = setTimeout(() => {
      enqueueDialogues([
        {
          id: "aura_01",
          text: "Hi Bhumi! I've connected to the system. I'm AURA, your assistant!",
          speaker: "AURA",
          portraitType: "neutral",
        },
        {
          id: "aura_02",
          text: "I see you are a robotics and mechanical engineer. That's perfect!",
          speaker: "AURA",
          portraitType: "neutral",
        },
        {
          id: "aura_03",
          text: "Our goal is to decrypt and restore an old digital archive.",
          speaker: "AURA",
          portraitType: "neutral",
        },
        {
          id: "aura_04",
          text: "I found a signals node nearby. Click 'Decrypt Coordinates' on the center panel to begin!",
          speaker: "AURA",
          portraitType: "neutral",
        },
      ]);
      
      // Unlock initial dialog achievement
      unlockAchievement("robotics_affinity");
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // 2. Typing effect for current dialogue
  useEffect(() => {
    if (!activeDialogue) {
      setDisplayedText("");
      setIsTyping(false);
      return;
    }

    const fullText = activeDialogue.text;
    setDisplayedText("");
    setIsTyping(true);

    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
    }

    let charIdx = 0;
    const speed = prefersReducedMotion ? 10 : 35; // speed up if reduced motion is requested

    typingTimerRef.current = setInterval(() => {
      if (charIdx < fullText.length) {
        const char = fullText[charIdx];
        setDisplayedText((prev) => prev + char);
        if (isAudioReady) {
          playKeyTick();
        }
        charIdx++;
      } else {
        setIsTyping(false);
        if (typingTimerRef.current) {
          clearInterval(typingTimerRef.current);
        }
      }
    }, speed);

    return () => {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
    };
  }, [activeDialogue, prefersReducedMotion, isAudioReady]);

  // 3. Idle 45s dialog trigger
  const lastActivityTimeRef = useRef<number>(Date.now());
  useEffect(() => {
    const recordActivity = () => {
      lastActivityTimeRef.current = Date.now();
    };

    window.addEventListener("click", recordActivity);
    window.addEventListener("keydown", recordActivity);

    const idleChecker = setInterval(() => {
      const idleTime = Date.now() - lastActivityTimeRef.current;
      if (idleTime >= 45000) {
        // Reset timer to avoid infinite loops
        lastActivityTimeRef.current = Date.now();

        // If AURA is not actively speaking, nudge the agent
        if (!activeDialogue) {
          if (isAudioReady) {
            playNotificationPing();
          }
          enqueueDialogue({
            id: "aura_idle",
            text: "Hey Bhumi! Let's decrypt the coordinates to start our first mission.",
            speaker: "AURA",
            portraitType: "alert",
          });
        }
      }
    }, 5000); // Check every 5 seconds

    return () => {
      window.removeEventListener("click", recordActivity);
      window.removeEventListener("keydown", recordActivity);
      clearInterval(idleChecker);
    };
  }, [activeDialogue, isAudioReady]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isTyping && activeDialogue) {
      // Skip typing effect, show full text
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
      setDisplayedText(activeDialogue.text);
      setIsTyping(false);
    } else {
      nextDialogue();
    }
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    skipDialogue();
  };

  return (
    <div className="w-full bg-[#111827]/40 backdrop-blur-md border border-cyan-500/10 rounded-lg p-5 font-mono text-xs text-left relative overflow-hidden tech-clip shadow-md flex flex-col justify-between h-[300px]">
      
      {/* Corner Bracket Details */}
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-500/30" />
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-500/30" />

      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-gray-800 pb-3 mb-3 select-none">
        <Cpu className="w-4 h-4 text-cyan-400" />
        <span className="font-orbitron font-bold tracking-wider text-cyan-400 uppercase">
          Neural Assistant AURA
        </span>
      </div>

      {/* AURA Portrait & Speech bubbles */}
      <div className="flex-1 flex items-start space-x-4">
        {/* Animated Portrait Vector */}
        <div className="w-14 h-14 rounded bg-cyan-950/20 border border-cyan-500/20 flex items-center justify-center relative overflow-hidden flex-shrink-0 select-none">
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none" />
          
          {/* Glowing Animated Hologram node */}
          <motion.div
            className="w-7 h-7 rounded-full border border-cyan-400 flex items-center justify-center"
            animate={
              prefersReducedMotion
                ? {}
                : {
                    scale: activeDialogue ? [1, 1.15, 1] : 1,
                    rotate: activeDialogue ? 360 : 0,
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

        {/* Dynamic speech bubble */}
        <div className="flex-1 flex flex-col text-left">
          <div className="text-[10px] text-cyan-500/70 font-orbitron uppercase font-bold tracking-wider mb-1">
            {activeDialogue ? activeDialogue.speaker : "SYSTEM_OFFLINE"}
          </div>
          
          <div className="text-gray-300 leading-relaxed text-[11px] h-20 overflow-y-auto pr-1">
            {activeDialogue ? (
              <>
                {displayedText}
                {isTyping && <span className="terminal-cursor animate-cursor-blink ml-0.5" />}
              </>
            ) : (
              <span className="text-gray-500 italic">No incoming transmissions. Standing by.</span>
            )}
          </div>
        </div>
      </div>

      {/* Dialogue navigation footer */}
      {activeDialogue && (
        <div className="flex justify-end space-x-2.5 pt-3 border-t border-gray-800/40">
          <button
            onClick={handleSkip}
            className="flex items-center space-x-1 hover:text-cyan-400 text-gray-500 tracking-wider text-[9px] uppercase font-bold cursor-pointer"
            title="Skip Dialogues"
          >
            <SkipForward className="w-3 h-3" />
            <span>Skip</span>
          </button>
          
          <button
            onClick={handleNext}
            className="flex items-center space-x-1.5 text-cyan-400 hover:text-white bg-cyan-950/20 hover:bg-cyan-500/20 border-2 border-cyan-500 hover:border-cyan-400 rounded-md px-4 py-2 tracking-wider text-[10px] uppercase font-extrabold cursor-pointer transition-all shadow-[0_0_12px_rgba(6,182,212,0.1)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-102"
          >
            <span>{isTyping ? "Skip Typing" : "Next"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
