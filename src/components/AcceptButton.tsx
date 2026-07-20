"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useAudio } from "../hooks/useAudio";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface AcceptButtonProps {
  onClick: () => void;
  isAudioInitialized: boolean;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export default function AcceptButton({ onClick, isAudioInitialized }: AcceptButtonProps) {
  const { playHoverClick, playAcceptMission } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [rippleId, setRippleId] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 1. Trigger ripple visual effect (if motion is enabled)
    if (!prefersReducedMotion) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setRipples((prev) => [...prev, { id: rippleId, x, y }]);
      setRippleId((prev) => prev + 1);
    }

    // 2. Play accept sound
    if (isAudioInitialized) {
      playAcceptMission();
    }

    // 3. Trigger callback after a slight delay to allow sound and ripple to register
    setTimeout(() => {
      onClick();
    }, 600);
  };

  const handleHover = () => {
    if (isAudioInitialized) {
      playHoverClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      onMouseEnter={handleHover}
      className="relative group w-full py-4 bg-cyan-950/20 hover:bg-cyan-500/20 border border-cyan-500 text-white font-orbitron font-bold text-sm tracking-[0.25em] uppercase transition-all duration-300 tech-clip shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-gray-950"
    >
      {/* Decorative Outer Cybernetic Bracket */}
      <span className="absolute -top-[1px] -left-[1px] w-2 h-2 border-t border-l border-white group-hover:w-4 group-hover:h-4 transition-all duration-300" />
      <span className="absolute -bottom-[1px] -right-[1px] w-2 h-2 border-b border-r border-white group-hover:w-4 group-hover:h-4 transition-all duration-300" />

      {/* Button Content */}
      <span className="relative z-10 flex items-center justify-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-cyan-400 animate-pulse group-hover:rotate-12 transition-transform duration-300" />
        <span>Accept Mission</span>
      </span>

      {/* Pulsing Hover Background Glow */}
      <AnimatePresence>
        {!prefersReducedMotion && (
          <motion.span
            className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            animate={{
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ backgroundSize: "200% 200%" }}
          />
        )}
      </AnimatePresence>

      {/* Interactive Ripple Elements */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-cyan-400/40 pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: "300px",
            height: "300px",
            animation: "ripple-expand 0.6s cubic-bezier(0.1, 0.8, 0.3, 1) forwards",
          }}
          onAnimationEnd={() => {
            // Remove ripple from list
            setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
          }}
        />
      ))}

      {/* Inline Ripple CSS Animation styles */}
      <style jsx global>{`
        @keyframes ripple-expand {
          0% {
            width: 0px;
            height: 0px;
            opacity: 0.8;
          }
          100% {
            width: 500px;
            height: 500px;
            opacity: 0;
          }
        }
      `}</style>
    </button>
  );
}
