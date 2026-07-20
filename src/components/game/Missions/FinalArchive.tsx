"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAudio } from "@/hooks/useAudio";
import { Heart, Search, ZoomIn, ZoomOut, Move } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface FinalArchiveProps {
  onExit: () => void;
}

// -------------------------------------------------------------
// Procedural Soft Piano Synthesizer (Ending Theme)
// -------------------------------------------------------------
class PianoAudio {
  private ctx: AudioContext | null = null;
  private timer: NodeJS.Timeout | null = null;
  private volume: number = 0.5;
  private isMuted: boolean = false;

  constructor(isMuted: boolean = false, volume: number = 0.5) {
    this.isMuted = isMuted;
    this.volume = volume;
  }

  private init() {
    if (!this.ctx && typeof window !== "undefined") {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
  }

  public setVolume(vol: number) {
    this.volume = vol;
  }

  public playPianoNote(freq: number, delay: number = 0, duration: number = 3.5) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime + delay;

      // Soft sine waves with decaying envelope
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      // Overtones
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);

      osc3.type = "triangle";
      osc3.frequency.setValueAtTime(freq * 3, now);

      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      const gain3 = ctx.createGain();
      const masterGain = ctx.createGain();

      gain1.gain.setValueAtTime(this.volume * 0.14, now);
      gain2.gain.setValueAtTime(this.volume * 0.05, now);
      gain3.gain.setValueAtTime(this.volume * 0.02, now);

      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(1.0, now + 0.03); // Quick rise
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration); // Long ring

      // Lowpass filter for cozy warm piano character
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(500, now);

      osc1.connect(gain1);
      osc2.connect(gain2);
      osc3.connect(gain3);

      gain1.connect(filter);
      gain2.connect(filter);
      gain3.connect(filter);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      osc1.stop(now + duration + 0.1);
      osc2.stop(now + duration + 0.1);
      osc3.stop(now + duration + 0.1);
    } catch (e) {}
  }

  public startMelody() {
    this.init();
    let chordIndex = 0;
    
    // Cozy chords (G, C, D, Em)
    const progression = [
      [196.00, 293.66, 392.00, 493.88], // G Major (G3, D4, G4, B4)
      [261.63, 329.63, 392.00, 523.25], // C Major (C4, E4, G4, C5)
      [293.66, 369.99, 440.00, 587.33], // D Major (D4, F#4, A4, D5)
      [164.81, 329.63, 392.00, 493.88]  // E Minor (E3, E4, G4, B4)
    ];

    const tick = () => {
      if (this.isMuted) return;
      const chord = progression[chordIndex];
      chord.forEach((freq, idx) => {
        // Strum notes gently
        this.playPianoNote(freq, idx * 0.18, 4.5);
      });
      chordIndex = (chordIndex + 1) % progression.length;
    };

    tick();
    this.timer = setInterval(tick, 6500); // Repeat every 6.5s
  }

  public stopMelody() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

type EndingScene = 
  | "OWNER_DECRYPT"
  | "AURA_GOODBYE"
  | "DISSOLVE_AND_ASSEMBLE"
  | "SCRAPBOOK_VIEW"
  | "LETTER_VIEW"
  | "OUTRO"
  | "END";

export default function FinalArchive({ onExit }: FinalArchiveProps) {
  const { isMuted, volume } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [scene, setScene] = useState<EndingScene>("OWNER_DECRYPT");

  useEffect(() => {
    if (scene === "END" && typeof window !== "undefined") {
      localStorage.setItem("obp_final_completed", "true");
    }
  }, [scene]);
  const [displayedSpeech, setDisplayedSpeech] = useState("");
  const [isSpeechTyping, setIsSpeechTyping] = useState(false);
  const [auraDialogueIndex, setAuraDialogueIndex] = useState(0);

  // Zoom/Pan State for Scrapbook
  const [zoomScale, setZoomScale] = useState(1.0);
  
  // Custom synth ref
  const pianoRef = useRef<PianoAudio | null>(null);

  // Dynamic Google Font Injection
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Reenie+Beanie&family=Architects+Daughter&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Initialize Synth
  useEffect(() => {
    if (!pianoRef.current) {
      pianoRef.current = new PianoAudio(isMuted, volume);
    }
  }, []);

  // Update volume
  useEffect(() => {
    if (pianoRef.current) {
      pianoRef.current.setMute(isMuted);
      pianoRef.current.setVolume(volume);
    }
  }, [isMuted, volume]);

  // -------------------------------------------------------------
  // Scene 1: Terminals Scanning (0s - 3s)
  // -------------------------------------------------------------
  useEffect(() => {
    if (scene === "OWNER_DECRYPT") {
      const timer = setTimeout(() => {
        setScene("AURA_GOODBYE");
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [scene]);

  // -------------------------------------------------------------
  // Scene 2: AURA dialogues Typer
  // -------------------------------------------------------------
  const speechTimerRef = useRef<NodeJS.Timeout | null>(null);

  const AURA_FINAL_DIALOGUES = [
    { text: "...", speaker: "AURA" },
    { text: "I understand now.", speaker: "AURA" },
    { text: "This archive...", speaker: "AURA" },
    { text: "...", speaker: "AURA" },
    { text: "It was never created for a research organization.", speaker: "AURA" },
    { text: "It was never classified.", speaker: "AURA" },
    { text: "It was never a military operation.", speaker: "AURA" },
    { text: "It was created...", speaker: "AURA" },
    { text: "...", speaker: "AURA" },
    { text: "For someone important.", speaker: "AURA" },
    { text: "The archive has been fully restored.", speaker: "AURA" },
    { text: "Opening final archive.", speaker: "AURA" }
  ];

  const startAuraSpeechType = (text: string) => {
    if (speechTimerRef.current) clearInterval(speechTimerRef.current);
    setDisplayedSpeech("");
    setIsSpeechTyping(true);

    let charIdx = 0;
    const speed = prefersReducedMotion ? 12 : 45;

    speechTimerRef.current = setInterval(() => {
      if (charIdx < text.length) {
        const char = text[charIdx];
        setDisplayedSpeech((prev) => prev + char);
        charIdx++;
      } else {
        setIsSpeechTyping(false);
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      }
    }, speed);
  };

  useEffect(() => {
    if (scene === "AURA_GOODBYE") {
      startAuraSpeechType(AURA_FINAL_DIALOGUES[auraDialogueIndex].text);
    }
  }, [scene, auraDialogueIndex]);

  const handleNextAuraSpeech = () => {
    if (isSpeechTyping) {
      if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      setDisplayedSpeech(AURA_FINAL_DIALOGUES[auraDialogueIndex].text);
      setIsSpeechTyping(false);
      return;
    }

    if (auraDialogueIndex < AURA_FINAL_DIALOGUES.length - 1) {
      setAuraDialogueIndex((prev) => prev + 1);
    } else {
      // Fade out AURA, transition to Scene 3 (Cyberpunk Dissolve & Scrapbook Assembly)
      setScene("DISSOLVE_AND_ASSEMBLE");
      if (pianoRef.current) {
        pianoRef.current.startMelody();
      }
    }
  };

  // -------------------------------------------------------------
  // Scene 3: Dissolve Cyberpunk & Assemble Scrapbook (Takes 7s)
  // -------------------------------------------------------------
  useEffect(() => {
    if (scene === "DISSOLVE_AND_ASSEMBLE") {
      const timer = setTimeout(() => {
        setScene("SCRAPBOOK_VIEW");
      }, 7500);
      return () => clearTimeout(timer);
    }
  }, [scene]);

  // Clean ambient audio loop on unmount
  useEffect(() => {
    return () => {
      if (pianoRef.current) {
        pianoRef.current.stopMelody();
      }
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between w-full h-full relative bg-[#030712] font-mono text-xs text-left select-none overflow-hidden transition-all duration-[3000ms]"
      style={{
        backgroundColor: (scene === "SCRAPBOOK_VIEW" || scene === "LETTER_VIEW") ? "#faf7f2" : "#030712"
      }}
    >
      
      {/* Dynamic DOM Paper Grain overlay for Scene 4/5 */}
      {(scene === "SCRAPBOOK_VIEW" || scene === "LETTER_VIEW") && (
        <>
          <div className="absolute inset-0 bg-[#fbf9f4] opacity-80 pointer-events-none z-0" />
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.035] z-10">
            <filter id="paper-grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
              <feDiffuseLighting in="noise" lightingColor="#fff" surfaceScale="2" result="light">
                <feDistantLight azimuth="45" elevation="60" />
              </feDiffuseLighting>
              <feBlend mode="multiply" in="SourceGraphic" in2="light" />
            </filter>
            <rect width="100%" height="100%" filter="url(#paper-grain)" />
          </svg>
          {/* Subtle gold vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(217,119,6,0.03)_100%)] pointer-events-none z-10" />
          
          {/* Warm floating dust particles (slow motion) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-amber-400/25 blur-[1px]"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`
                }}
                animate={{
                  y: [0, -40, 0],
                  x: [0, Math.random() * 20 - 10, 0],
                  opacity: [0.1, 0.4, 0.1]
                }}
                transition={{
                  duration: 8 + Math.random() * 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 1: OWNER DECRYPT STAGE */}
      {/* ----------------------------------------------------------- */}
      {scene === "OWNER_DECRYPT" && (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#020617] text-white p-6 relative">
          <div className="flex flex-col space-y-4 max-w-sm w-full font-mono text-[11px] text-left">
            <span className="text-cyan-500/50 animate-pulse font-bold">[ SYSTEM TERMINAL UNIFIED ]</span>
            <div className="space-y-1.5 pt-2 border-t border-cyan-950/40">
              <div className="flex justify-between">
                <span>&gt; Decrypting Archive Owner...</span>
                <span className="text-emerald-400 font-bold">100%</span>
              </div>
              <div className="w-full bg-gray-900 h-1.5 rounded overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.2, ease: "easeInOut" }}
                  className="bg-cyan-500 h-full shadow-[0_0_8px_#06b6d4]"
                />
              </div>
            </div>
            <div className="space-y-1 mt-2 text-cyan-400/80">
              <div>&gt; Scanning data structures... OK</div>
              <div>&gt; Recovering signature files... OK</div>
              <div>&gt; Verifying personal fragments... OK</div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 2: AURA REFLECTION goodbye STAGE */}
      {/* ----------------------------------------------------------- */}
      {scene === "AURA_GOODBYE" && (
        <div className="flex-1 flex items-center justify-center bg-[#020617] text-white p-6 relative">
          <div className="w-full max-w-lg bg-gray-950/60 border border-cyan-500/10 rounded-lg p-6 flex flex-col justify-between min-h-[220px] shadow-lg relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-cyan-500/30 uppercase tracking-widest font-bold">
              [ SECURE AUDIO TRANSCRIPTION ]
            </div>

            <div className="flex items-start space-x-5 mt-4">
              <div className="w-16 h-16 rounded bg-cyan-950/20 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none" />
                <motion.div
                  className="w-7 h-7 rounded-full border border-cyan-400 flex items-center justify-center shadow-[0_0_8px_#22d3ee]"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3.5, repeat: Infinity }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                </motion.div>
              </div>

              <div className="flex-1 flex flex-col text-left">
                <span className="text-[10px] text-cyan-400 font-orbitron uppercase font-bold tracking-wider mb-1">
                  AURA
                </span>
                <p className="text-gray-300 leading-relaxed text-xs h-24 overflow-y-auto pr-1">
                  {displayedSpeech}
                  {isSpeechTyping && <span className="terminal-cursor animate-cursor-blink ml-0.5" />}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-900 mt-4">
              <button
                onClick={handleNextAuraSpeech}
                className="px-5 py-1.5 bg-cyan-950/20 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 font-orbitron font-bold uppercase tracking-widest text-[9px] rounded transition-all cursor-pointer tech-clip-sm"
              >
                {isSpeechTyping ? "Skip" : auraDialogueIndex < AURA_FINAL_DIALOGUES.length - 1 ? "Next" : "Reveal Archive"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 3: DISSOLVE CYBERPUNK & CINEMATIC SCRAPBOOK ASSEMBLY */}
      {/* ----------------------------------------------------------- */}
      {scene === "DISSOLVE_AND_ASSEMBLE" && (
        <div className="flex-1 flex items-center justify-center bg-black p-6 relative">
          
          {/* Cyberpunk HUD slowly fading out */}
          <motion.div 
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 5.5, ease: "easeOut" }}
            className="absolute inset-0 pointer-events-none z-10"
          >
            <div className="absolute top-4 left-6 text-[8px] text-cyan-500/40 uppercase font-bold">TERMINAL DISCONNECTING...</div>
            <div className="absolute inset-0 border border-cyan-500/5 m-4" />
          </motion.div>

          {/* Warm background fading in */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 7.0 }}
            className="absolute inset-0 bg-[#faf7f2] pointer-events-none"
          />

          {/* Floating components drifting and assembling in center */}
          <div className="relative w-80 h-[480px] max-w-sm z-20 flex items-center justify-center">
            
            {/* 1. Polaroid Scrap (from top-left) */}
            <motion.div
              initial={{ x: -280, y: -260, rotate: -40, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 0.95 }}
              transition={{ duration: 7.0, ease: "easeOut" }}
              className="absolute w-36 h-40 bg-white shadow-lg p-2 flex flex-col justify-between border border-gray-100/50"
              style={{ top: "10%", left: "5%" }}
            >
              <div className="w-full h-28 bg-[#1e1b4b]/15 rounded" />
              <div className="h-4 bg-gray-100 rounded w-2/3 mt-2" />
            </motion.div>

            {/* 2. Paper scrap (from bottom-left) */}
            <motion.div
              initial={{ x: -260, y: 320, rotate: 30, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 0.9 }}
              transition={{ duration: 6.5, ease: "easeOut" }}
              className="absolute w-28 h-32 bg-[#fffcf5] shadow-md p-3 border border-amber-950/5 flex flex-col space-y-1.5"
              style={{ bottom: "15%", left: "2%" }}
            >
              <div className="h-2 bg-amber-900/10 rounded w-full" />
              <div className="h-2 bg-amber-900/10 rounded w-4/5" />
              <div className="h-2 bg-amber-900/10 rounded w-5/6" />
            </motion.div>

            {/* 3. Pressed Flower SVG shape (from top-right) */}
            <motion.div
              initial={{ x: 300, y: -300, rotate: 55, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 0.8 }}
              transition={{ duration: 7.2, ease: "easeOut" }}
              className="absolute text-amber-600/35"
              style={{ top: "5%", right: "8%" }}
            >
              <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C11.5 5 9.5 7 8 8C6.5 9 4.5 7.5 4 8.5C3.5 9.5 5 11 6 12C4.5 12.5 3 14 3.5 15C4 16 5.5 15 7 15.5C7.5 17 8.5 19 9.5 18.5C10.5 18 10.5 16 11 14.5C11.5 16 12.5 17.5 13.5 17C14.5 16.5 13.5 15 14 13.5C15.5 14 17 14.5 17.5 13.5C18 12.5 16.5 11.5 15.5 11C16.5 9.5 18 8 17.5 7C17 6 15.5 7.5 14.5 8.5C14 7 13.5 5 12 5Z" />
              </svg>
            </motion.div>

            {/* 4. Polaroid photo skeleton 2 (from bottom-right) */}
            <motion.div
              initial={{ x: 280, y: 280, rotate: -25, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 0.95 }}
              transition={{ duration: 6.8, ease: "easeOut" }}
              className="absolute w-32 h-36 bg-white shadow-md p-2 flex flex-col justify-between border border-gray-100/50"
              style={{ bottom: "8%", right: "5%" }}
            >
              <div className="w-full h-24 bg-[#1e1b4b]/10 rounded" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mt-1.5" />
            </motion.div>

            {/* Main scrapbook card fading in to take over the layout */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 7.0, ease: "easeInOut" }}
              className="absolute inset-0 bg-white/45 rounded-lg shadow-xl overflow-hidden border border-amber-900/5"
            >
              <div className="w-full h-full bg-[#1e1b4b]/5 animate-pulse flex items-center justify-center text-amber-800/40 text-[9px] uppercase tracking-widest font-bold">
                Assembling memories...
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 4: THE SCRAPBOOK CARD VIEW (Zoom & Pan) */}
      {/* ----------------------------------------------------------- */}
      {scene === "SCRAPBOOK_VIEW" && (
        <div className="flex-1 flex flex-col items-center justify-center p-4 relative z-20 overflow-hidden">
          
          {/* Custom zoom & instructions header */}
          <div className="w-full max-w-lg mb-4 flex justify-between items-center bg-[#faf7f2]/90 backdrop-blur-sm border border-amber-900/10 rounded px-4 py-2 font-mono text-[9px] text-amber-900 font-bold uppercase tracking-wider shadow-sm z-30 select-none">
            <span className="flex items-center space-x-1.5">
              <Move className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
              <span>Click & Drag to inspect the archive card</span>
            </span>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setZoomScale(prev => Math.max(prev - 0.25, 0.75))}
                className="p-1 hover:bg-amber-900/10 rounded border border-amber-900/20 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3 h-3 text-amber-800" />
              </button>
              <span className="font-bold">{Math.round(zoomScale * 100)}%</span>
              <button 
                onClick={() => setZoomScale(prev => Math.min(prev + 0.25, 2.0))}
                className="p-1 hover:bg-amber-900/10 rounded border border-amber-900/20 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3 h-3 text-amber-800" />
              </button>
            </div>
          </div>

          {/* Inspectable viewport */}
          <div className="w-full flex-1 flex items-center justify-center max-h-[520px] relative select-none">
            
            {/* Scrapbook Container */}
            <motion.div
              drag
              dragConstraints={{ left: -220, right: 220, top: -220, bottom: 220 }}
              style={{ scale: zoomScale }}
              whileTap={{ cursor: "grabbing" }}
              className="w-[340px] h-[500px] md:w-[380px] md:h-[560px] bg-white rounded-lg shadow-2xl overflow-hidden border border-amber-900/10 relative flex-shrink-0 cursor-grab active:cursor-grabbing transition-transform duration-200"
            >
              {/* Scrapbook Image exactly as provided */}
              <img 
                src="/scrapbook.png" 
                alt="Scrapbook Card" 
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            </motion.div>
          </div>

          {/* Action button */}
          <div className="mt-6 z-30 select-none pb-4">
            <motion.button
              onClick={() => setScene("LETTER_VIEW")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-3 bg-amber-900 hover:bg-amber-950 text-white font-orbitron font-extrabold tracking-[0.25em] uppercase text-xs rounded shadow-lg transition-colors cursor-pointer border border-amber-800/30"
            >
              Open Final Letter
            </motion.button>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 5: HANDWRITTEN LETTER VIEW */}
      {/* ----------------------------------------------------------- */}
      {scene === "LETTER_VIEW" && (
        <div className="flex-1 w-full h-full overflow-y-auto z-20 select-text py-12 px-4 flex flex-col items-center justify-start min-h-0">
          
          {/* Folded Paper Transition wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateX: 35, rotateY: 15 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="w-full max-w-lg bg-[#fdfcf7] rounded-lg border border-amber-900/15 p-8 md:p-12 shadow-2xl relative select-text my-auto"
            style={{
              transformStyle: "preserve-3d",
              perspective: 1000
            }}
          >
            {/* Paper letter folds shadows */}
            <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-amber-950/[0.04] shadow-[0_1px_4px_rgba(139,92,26,0.06)] pointer-events-none" />
            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-amber-950/[0.04] shadow-[1px_0_4px_rgba(139,92,26,0.06)] pointer-events-none" />

            {/* Handwritten content using Caveat */}
            <div 
              className="text-amber-950 font-medium leading-[1.75] text-[18px] md:text-[21px] text-left whitespace-pre-line"
              style={{
                fontFamily: "'Caveat', cursive",
                letterSpacing: "0.02em"
              }}
            >
              <p className="font-bold text-[24px] md:text-[28px] text-amber-900 border-b border-amber-900/10 pb-2 mb-6">
                Dear Bhumi,
              </p>
              
              <p className="mb-4">
                Happy Birthday!
              </p>

              <p className="mb-4">
                I wanted to make something special for you, so I built this little archive to bring back some of the best moments we've shared. Looking back, we really have made so many memories together.
              </p>

              <p className="mb-4">
                Like our endless walks in Amritapuri. Remember that rainy evening when we wandered around with no real destination, just getting drenched, laughing, hunting for food, and finally finding a cozy spot to eat? It was simple, but it's one of my favorite memories.
              </p>

              <p className="mb-4">
                And of course, our little lollipop tradition. Ever since our first year, you've kept giving me lollipops for no reason at all, and it somehow became a constant part of our friendship all the way until now.
              </p>

              <p className="mb-4">
                Then there are all the thoughtful gifts you've given me, and all the small moments that made these years so bright. By the way, you still owe me that famous chicken biriyani... I'm still waiting! One day you'll finally have to keep that promise.
              </p>

              <p className="mb-4">
                You have grown so much, Bhumi. Through every challenge, you've become stronger, wiser, and even more wonderful. I'm so grateful to have you in my life.
              </p>

              <p className="mb-6">
                Never stop being the wonderful person you are.
              </p>

              <p className="mb-2">
                Happy Birthday, Bhumi.
              </p>

              <p className="text-right text-[22px] md:text-[25px] font-bold text-amber-900 mt-6 select-none">
                Love,
                <br />
                Jullu ❤️
              </p>
            </div>

            {/* Bottom complete tag */}
            <div className="mt-12 pt-6 border-t border-amber-900/10 text-center select-none">
              <span className="text-[10px] text-emerald-600 font-mono uppercase font-bold tracking-[0.25em] block mb-6">
                ✦ MISSION COMPLETE ✦
              </span>

              <button
                onClick={() => setScene("OUTRO")}
                className="px-6 py-2 bg-amber-900 hover:bg-amber-950 text-white font-orbitron font-extrabold tracking-widest uppercase text-[10px] rounded shadow-md transition-colors cursor-pointer"
              >
                Close Letter
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 6: FAREWELL OUTRO (Black screen connection term) */}
      {/* ----------------------------------------------------------- */}
      {scene === "OUTRO" && (
        <div className="flex-1 flex flex-col items-center justify-center bg-black text-white p-6 relative">
          
          <div className="max-w-md w-full text-center space-y-4 font-mono text-[11px]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0, duration: 1.5 }}
              className="text-gray-400 select-none"
            >
              Connection Terminated.
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3.5, duration: 1.8 }}
              className="text-gray-200 font-bold select-none"
            >
              ...
              <br />
              But friendship wasn't.
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 6.0, duration: 1.5 }}
              className="text-red-500 font-bold select-none text-[15px] pt-4"
            >
              ♡
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 9.0, duration: 1.5 }}
            className="absolute bottom-10"
          >
            <button
              onClick={() => setScene("END")}
              className="px-5 py-2 border border-gray-800 hover:border-gray-400 text-gray-500 hover:text-white rounded uppercase tracking-widest text-[9px] font-bold transition-all cursor-pointer"
            >
              Complete Archive Restored
            </button>
          </motion.div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SCENE 7: END STAGE (Complete black screen) */}
      {/* ----------------------------------------------------------- */}
      {scene === "END" && (
        <div className="flex-1 flex flex-col items-center justify-center bg-black text-white p-6 relative select-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 7.0, times: [0, 0.25, 0.75, 1.0], ease: "easeInOut" }}
            onAnimationComplete={onExit}
            className="flex flex-col items-center space-y-4 max-w-sm text-center font-mono text-[10.5px] text-gray-400"
          >
            <p>Thank you for playing.</p>
            <p>The archive has been successfully restored.</p>
            <p>No more missions remain.</p>
            <p className="text-gray-600">♡</p>
            
            <h1 className="text-white text-lg font-orbitron font-extrabold uppercase tracking-[0.4em] pt-8 animate-pulse">
              END
            </h1>
          </motion.div>
        </div>
      )}

    </div>
  );
}
