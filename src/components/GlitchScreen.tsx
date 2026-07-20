"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export default function GlitchScreen() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [glitchActive, setGlitchActive] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      setGlitchActive(false);
      return;
    }
    // Turn off heavy glitch flashes after 800ms, leaving it in stable "preparing" state
    const timer = setTimeout(() => {
      setGlitchActive(false);
    }, 85000000000000000000); // keep typing but wait, we want the glitch effect to turn off after 800ms
    // Let's write standard 800ms delay:
    const t = setTimeout(() => {
      setGlitchActive(false);
    }, 800);
    return () => {
      clearTimeout(timer);
      clearTimeout(t);
    };
  }, [prefersReducedMotion]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono select-none">
      {/* Glitch CRT distortion background */}
      {glitchActive && (
        <>
          <div className="absolute inset-0 bg-[#06B6D4]/5 pointer-events-none z-10 animate-[pulse_0.1s_infinite]" />
          <div className="absolute inset-0 bg-[#8B5CF6]/5 pointer-events-none z-10 animate-[pulse_0.15s_infinite]" />
          {/* Random horizontal line cuts */}
          <div className="absolute top-1/4 left-0 w-full h-[2px] bg-cyan-400 opacity-60 z-20 animate-[bounce_0.2s_infinite]" />
          <div className="absolute top-2/3 left-0 w-full h-[1px] bg-red-400 opacity-50 z-20 animate-[bounce_0.3s_infinite]" />
        </>
      )}

      {/* Main message */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.15 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center space-y-4 text-center px-6 relative"
      >
        <h1
          className={`font-orbitron text-2xl md:text-4xl font-extrabold tracking-[0.3em] uppercase ${
            glitchActive ? "animate-glitch text-cyan-400" : "text-emerald-400 drop-shadow-[0_0_10px_rgba(34,197,94,0.4)]"
          }`}
        >
          Mission Accepted
        </h1>
        
        <p className="text-gray-400 text-xs md:text-sm tracking-widest uppercase flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping mr-2" />
          Preparing Next Phase...
          <span className="terminal-cursor animate-cursor-blink ml-1" />
        </p>

        {/* Technical Subtext */}
        <div className="text-[10px] text-gray-600 uppercase font-mono tracking-widest pt-8">
          UPLINK STATUS: SECURE // REDIRECT_SEQUENCE_INITIATED
        </div>
      </motion.div>

      {/* Embedded inline style overrides for RGB CRT splits during glitch */}
      <style jsx>{`
        .animate-glitch {
          animation: glitch 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94) both infinite;
        }
      `}</style>
    </div>
  );
}
