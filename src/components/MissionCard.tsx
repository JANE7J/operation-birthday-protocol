"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import { ShieldAlert, Cpu, Award, Zap } from "lucide-react";
import AcceptButton from "./AcceptButton";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface MissionCardProps {
  onAccept: () => void;
  isAudioInitialized: boolean;
}

export default function MissionCard({ onAccept, isAudioInitialized }: MissionCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  // Animation variants
  const cardVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.9,
      y: prefersReducedMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1], // premium easeOutQuart
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: prefersReducedMotion ? 0 : -10 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="w-full max-w-lg bg-[#111827]/40 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-6 md:p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden tech-clip"
    >
      {/* Decorative Cyber Grid Background Inside Card */}
      <div className="absolute inset-0 cyber-grid opacity-10 pointer-events-none" />

      {/* Futuristic Schematic SVG in Background (Ref: Robotics & Mechanical Engineering) */}
      <div className="absolute -right-16 -top-16 w-48 h-48 opacity-10 pointer-events-none select-none text-cyan-400">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" className="w-full h-full animate-[spin_40s_linear_infinite]">
          {/* Outer gear */}
          <circle cx="50" cy="50" r="30" strokeWidth="1.5" strokeDasharray="3, 3" />
          <circle cx="50" cy="50" r="25" strokeWidth="0.75" />
          {/* Gear teeth */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 360) / 12;
            return (
              <line
                key={i}
                x1="50"
                y1="16"
                x2="50"
                y2="24"
                strokeWidth="1.5"
                transform={`rotate(${angle} 50 50)`}
              />
            );
          })}
          {/* Inner details */}
          <circle cx="50" cy="50" r="8" strokeWidth="1" />
          <path d="M 50,42 L 50,58 M 42,50 L 58,50" strokeWidth="0.75" />
        </svg>
      </div>

      {/* Cyber Brackets */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-500/40" />
      <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-cyan-500/40" />
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40" />
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40" />

      {/* Header */}
      <div className="border-b border-gray-800 pb-4 mb-6 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-violet-500" />
            <span className="font-orbitron font-bold tracking-[0.2em] text-xs text-violet-400">
              CLASSIFIED UPLINK
            </span>
          </div>
          <span className="text-[10px] font-mono text-cyan-400/60 uppercase tracking-widest bg-cyan-950/20 px-2 py-0.5 border border-cyan-500/10 tech-clip-sm">
            Phase 01_Ready
          </span>
        </div>
        <h2 className="font-orbitron text-2xl md:text-3xl font-extrabold tracking-widest text-white mt-2">
          MISSION BRIEF
        </h2>
      </div>

      {/* Agent details */}
      <div className="space-y-4 font-mono text-xs md:text-sm mb-6 border-b border-gray-800/50 pb-5">
        <motion.div variants={itemVariants} className="flex justify-between items-center py-1">
          <span className="text-gray-400 flex items-center gap-1.5 uppercase font-medium">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" /> Agent Name:
          </span>
          <span className="text-cyan-400 font-bold tracking-wider">BHUMI</span>
        </motion.div>

        <motion.div variants={itemVariants} className="flex flex-col gap-1 py-1">
          <span className="text-gray-400 flex items-center gap-1.5 uppercase font-medium">
            <Award className="w-3.5 h-3.5 text-cyan-400" /> Profession:
          </span>
          <span className="text-white font-medium pl-5 tracking-wide text-right">
            Mechanical & Robotics Engineering
          </span>
        </motion.div>

        <motion.div variants={itemVariants} className="flex justify-between items-center py-1">
          <span className="text-gray-400 flex items-center gap-1.5 uppercase font-medium">
            <Zap className="w-3.5 h-3.5 text-cyan-400" /> Difficulty:
          </span>
          <span className="text-red-500 font-bold tracking-widest uppercase">
            EXTREME
          </span>
        </motion.div>

        <motion.div variants={itemVariants} className="flex justify-between items-center py-1">
          <span className="text-gray-400 flex items-center gap-1.5 uppercase font-medium">
            Status:
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-amber-500 font-bold tracking-wider uppercase">
              PENDING
            </span>
          </span>
        </motion.div>
      </div>

      {/* Warning brief text */}
      <motion.div
        variants={itemVariants}
        className="bg-red-950/10 border-l-2 border-red-500/60 p-4 rounded-r-md mb-8 text-xs md:text-sm font-sans leading-relaxed text-gray-300 relative overflow-hidden"
      >
        {/* Decorative caution stripes */}
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-red-500/20 to-transparent" />
        <p className="font-semibold text-red-400 font-mono mb-1 uppercase tracking-wider">
          SYSTEM_ALERT: SECURITY BREACH
        </p>
        <p className="leading-relaxed">
          An unknown hacker has intercepted a classified object. The object must be recovered. Only qualified engineers may continue. Failure is not recommended.
        </p>
      </motion.div>

      {/* Action Button */}
      <motion.div variants={itemVariants}>
        <AcceptButton onClick={onAccept} isAudioInitialized={isAudioInitialized} />
      </motion.div>
    </motion.div>
  );
}
