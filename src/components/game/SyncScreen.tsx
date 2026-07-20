"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAudio } from "@/hooks/useAudio";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface SyncScreenProps {
  onComplete: () => void;
  isAudioInitialized: boolean;
}

const SYNC_MESSAGES = [
  "Synchronizing Player Data...",
  "Loading Mission Assets...",
  "Connecting Robotics Database...",
  "Checking Intelligence Level...",
  "Synchronization Complete."
];

export default function SyncScreen({ onComplete, isAudioInitialized }: SyncScreenProps) {
  const { playKeyTick, playNotificationPing } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [activeMessageIdx, setActiveMessageIdx] = useState(0);

  useEffect(() => {
    const duration = prefersReducedMotion ? 1500 : 4000;
    const intervalTime = 40;
    const totalSteps = duration / intervalTime;
    const increment = 100 / totalSteps;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          if (isAudioInitialized) {
            playNotificationPing();
          }
          setTimeout(() => {
            onComplete();
          }, 600);
          return 100;
        }

        // Cycle through messages based on progress percentage
        const msgIdx = Math.min(
          Math.floor((next / 100) * SYNC_MESSAGES.length),
          SYNC_MESSAGES.length - 1
        );
        if (msgIdx !== activeMessageIdx) {
          setActiveMessageIdx(msgIdx);
          if (isAudioInitialized) {
            playKeyTick();
          }
        }

        // Random key tick sound
        if (isAudioInitialized && Math.random() < 0.25) {
          playKeyTick();
        }

        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [activeMessageIdx, isAudioInitialized, onComplete, prefersReducedMotion]);

  // Compute block loading bar representation
  const blockCount = Math.floor(progress / 10);
  const loadingBlocks = "█".repeat(blockCount) + "░".repeat(10 - blockCount);

  return (
    <div className="fixed inset-0 bg-[#030712] z-50 flex flex-col items-center justify-center p-6 font-mono select-none">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.03),transparent_70%)] pointer-events-none" />

      {/* Cybernetic telemetry frame */}
      <div className="w-full max-w-md p-6 bg-gray-950/40 border border-cyan-500/10 rounded-lg shadow-[0_0_30px_rgba(6,182,212,0.05)] text-cyan-400 relative tech-clip">
        <div className="absolute top-2 left-2 text-[9px] text-cyan-500/30 uppercase tracking-widest font-bold">
          DataSync // SubSystem_4
        </div>

        {/* Dynamic status message */}
        <div className="h-10 flex items-center justify-center text-center mt-4">
          <p className="text-sm md:text-base font-semibold tracking-wider animate-pulse">
            {SYNC_MESSAGES[activeMessageIdx]}
          </p>
        </div>

        {/* Progress Bar Grid */}
        <div className="mt-6 flex flex-col items-center space-y-2">
          {/* Neon loading bar block */}
          <div className="text-xl md:text-2xl font-bold tracking-[0.2em] text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">
            {loadingBlocks}
          </div>

          {/* Numerical percentage display */}
          <div className="text-xs text-cyan-500/60 uppercase font-bold tracking-widest flex items-center space-x-2">
            <span>UPLINK SPEED: 4.8 GB/S</span>
            <span>•</span>
            <span className="text-white drop-shadow-[0_0_5px_#fff]">
              {Math.floor(progress)}%
            </span>
          </div>
        </div>

        {/* Subtle Tech schematic lines */}
        <div className="mt-8 pt-4 border-t border-cyan-500/10 flex justify-between text-[8px] text-cyan-500/30 uppercase font-bold">
          <span>PORT_SYNC: ACTIVE</span>
          <span>PKT_DROP: 0%</span>
        </div>
      </div>
    </div>
  );
}
