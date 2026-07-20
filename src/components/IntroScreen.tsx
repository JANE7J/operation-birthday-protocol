"use client";

import React, { useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface IntroScreenProps {
  onComplete: () => void;
}

export default function IntroScreen({ onComplete }: IntroScreenProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    // Let the full sequence animate and trigger complete after 6.5s
    const timer = setTimeout(() => {
      onComplete();
    }, 6500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  // Framer Motion Variants for Staggered Tech Lines
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0.2 : 0.8,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 15,
      filter: prefersReducedMotion ? "none" : "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "none",
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: 5.7, duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 bg-[#030712] z-50 flex flex-col items-center justify-center p-6 text-center select-none"
    >
      {/* Decorative Matrix Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.04),transparent_60%)] pointer-events-none" />

      {/* Cybernetic Logo Grid Frame */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col items-center max-w-xl w-full space-y-6 relative"
      >
        {/* Holographic Lock/Alert Icon */}
        <motion.div
          variants={itemVariants}
          className="relative flex items-center justify-center w-16 h-16 rounded-full bg-red-950/20 border border-red-500/30 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.15)] mb-2"
        >
          {/* Pulsing Outer Rings */}
          <div className="absolute inset-0 rounded-full border border-red-500/20 animate-ping opacity-75" />
          <ShieldAlert className="w-8 h-8 animate-pulse" />
        </motion.div>

        {/* CLASSIFIED Header */}
        <motion.h1
          variants={itemVariants}
          className="font-orbitron text-2xl md:text-4xl font-extrabold tracking-[0.4em] text-red-500 uppercase drop-shadow-[0_0_12px_rgba(239,68,68,0.4)]"
        >
          CLASSIFIED
        </motion.h1>

        {/* Tech horizontal lines */}
        <motion.div
          variants={itemVariants}
          className="w-48 h-[1px] bg-gradient-to-r from-transparent via-red-500/50 to-transparent"
        />

        {/* Decrypted logs details */}
        <div className="space-y-3 font-mono text-xs md:text-sm tracking-wide text-gray-300">
          <motion.p
            variants={itemVariants}
            className="text-red-400 font-semibold tracking-wider"
          >
            UNAUTHORIZED ACCESS DETECTED
          </motion.p>

          <motion.p
            variants={itemVariants}
            className="text-cyan-400 font-light flex items-center justify-center space-x-1"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping mr-1" />
            DECRYPTING MISSION FILES...
          </motion.p>

          <motion.p
            variants={itemVariants}
            className="text-emerald-400 font-bold tracking-widest"
          >
            ACCESS GRANTED
          </motion.p>

          {/* Separation Spacer */}
          <motion.div
            variants={itemVariants}
            className="h-2"
          />

          <motion.p
            variants={itemVariants}
            className="text-white text-sm md:text-base font-orbitron font-medium tracking-widest"
          >
            WELCOME, AGENT BHUMI.
          </motion.p>

          <motion.p
            variants={itemVariants}
            className="text-cyan-400/80 font-sans text-xs md:text-sm font-light italic tracking-wider"
          >
            Your mission has been waiting for you.
          </motion.p>
        </div>

        {/* Tech Corner Details */}
        <div className="absolute -top-12 -left-6 w-3 h-3 border-t border-l border-red-500/20" />
        <div className="absolute -top-12 -right-6 w-3 h-3 border-t border-r border-red-500/20" />
        <div className="absolute -bottom-6 -left-6 w-3 h-3 border-b border-l border-red-500/20" />
        <div className="absolute -bottom-6 -right-6 w-3 h-3 border-b border-r border-red-500/20" />
      </motion.div>
    </motion.div>
  );
}
