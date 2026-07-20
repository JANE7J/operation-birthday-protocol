"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useAudio } from "../hooks/useAudio";

interface TerminalBootProps {
  onComplete: () => void;
  isAudioInitialized: boolean;
}

const BOOT_LOGS = [
  "Initializing Quantum Core [V9.82.1]...",
  "Loading Neural Interface Drivers...",
  "Connecting Secure Quantum Uplink...",
  "Verifying Identity Signature...",
  "Checking Intercepted Mission Files...",
  "Decrypting Files (AES-512-GCM)...",
  "DECRYPTION STATUS: SUCCESS.",
  "Welcome, Agent Bhumi.",
  "SYSTEM READY.",
];

export default function TerminalBoot({ onComplete, isAudioInitialized }: TerminalBootProps) {
  const { playKeyTick, playBootSweep } = useAudio();
  const [completedLines, setCompletedLines] = useState<string[]>([]);
  const [currentLineText, setCurrentLineText] = useState("");
  const [lineIndex, setLineIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll terminal to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [completedLines, currentLineText]);

  useEffect(() => {
    if (lineIndex >= BOOT_LOGS.length) {
      // Finished all lines, trigger boot sweep sound and finish sequence
      if (isAudioInitialized) {
        playBootSweep();
      }
      const timeout = setTimeout(() => {
        onComplete();
      }, 1000);
      return () => clearTimeout(timeout);
    }

    const currentLine = BOOT_LOGS[lineIndex];
    let charIndex = 0;
    setCurrentLineText("");

    // Typing interval
    const typingInterval = setInterval(() => {
      if (charIndex < currentLine.length) {
        setCurrentLineText((prev) => prev + currentLine[charIndex]);
        if (isAudioInitialized) {
          playKeyTick();
        }
        charIndex++;
      } else {
        clearInterval(typingInterval);
        // Wait briefly after line finishes, then add to completed list and proceed
        setTimeout(() => {
          setCompletedLines((prev) => [...prev, currentLine]);
          setLineIndex((prev) => prev + 1);
        }, 300 + Math.random() * 200); // realistic diagnostic delay
      }
    }, 45); // typing speed (ms per char)

    return () => clearInterval(typingInterval);
  }, [lineIndex, onComplete, isAudioInitialized]);

  return (
    <div className="w-full max-w-2xl h-[450px] bg-black/60 backdrop-blur-md border border-cyan-500/20 rounded-md p-6 font-mono text-xs md:text-sm text-cyan-400 shadow-[0_0_40px_rgba(6,182,212,0.1)] flex flex-col justify-between overflow-hidden relative tech-clip">
      {/* Decorative Corner Tech Details */}
      <div className="absolute top-0 right-0 w-24 h-[1px] bg-cyan-500/50" />
      <div className="absolute top-0 right-0 w-[1px] h-12 bg-cyan-500/50" />
      <div className="absolute bottom-0 left-0 w-24 h-[1px] bg-cyan-500/50" />
      <div className="absolute bottom-0 left-0 w-[1px] h-12 bg-cyan-500/50" />

      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3 mb-4 select-none">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest text-cyan-500 font-orbitron font-semibold">
            Diagnostic Uplink
          </span>
        </div>
        <span className="text-[9px] text-cyan-500/50 uppercase font-bold tracking-widest">
          SYS_SEC_V4.2 // PORT_8080
        </span>
      </div>

      {/* Terminal Output Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-cyan-500/25 scrollbar-track-transparent text-left"
      >
        {/* System Meta Information */}
        <div className="text-cyan-500/40 text-[10px] leading-relaxed mb-4 border-b border-cyan-500/5 pb-2">
          OPERATOR: B_HUMI // IP: 192.168.4.12 // LOCAL_T: 2026-07-13
          <br />
          HARDWARE: QUANTUM_GRID_INTERFACE_NODE
          <br />
          AUTHENTICATION STATUS: TEMPORARY_BYPASS_GRANTED
        </div>

        {/* Completed Lines */}
        {completedLines.map((line, idx) => {
          const isSuccess = line.includes("SUCCESS") || line.includes("READY");
          return (
            <div
              key={idx}
              className={`leading-relaxed ${
                isSuccess ? "text-emerald-400 font-bold" : "text-cyan-400/90"
              }`}
            >
              <span className="text-cyan-500/50 mr-2">&gt;</span>
              {line}
            </div>
          );
        })}

        {/* Current Typing Line */}
        {lineIndex < BOOT_LOGS.length && (
          <div className="leading-relaxed text-cyan-300">
            <span className="text-cyan-500/50 mr-2">&gt;</span>
            {currentLineText}
            <span className="terminal-cursor animate-cursor-blink" />
          </div>
        )}
      </div>

      {/* Terminal Footer */}
      <div className="mt-4 pt-3 border-t border-cyan-500/10 flex items-center justify-between text-[10px] text-cyan-500/30 font-bold select-none">
        <span>STATUS: DECRYPTING...</span>
        <span>BYTE_COUNT: 489.12 KB</span>
      </div>
    </div>
  );
}
