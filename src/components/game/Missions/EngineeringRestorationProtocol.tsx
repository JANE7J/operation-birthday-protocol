"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { 
  Cpu, Wrench, Shield, Wifi, Battery, Power, Eye, 
  Settings, Key, Play, AlertTriangle, CheckCircle, RefreshCw
} from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface EngineeringRestorationProtocolProps {
  onComplete: () => void;
  onExit: () => void;
}

// -------------------------------------------------------------
// Procedural Web Audio API Sound Synthesizer
// -------------------------------------------------------------
class EngineeringAudio {
  private ctx: AudioContext | null = null;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.5;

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
    if (this.humGain) {
      this.humGain.gain.setValueAtTime(muted ? 0 : this.volume * 0.08, this.ctx?.currentTime || 0);
    }
  }

  public setVolume(vol: number) {
    this.volume = vol;
    if (this.humGain) {
      this.humGain.gain.setValueAtTime(this.isMuted ? 0 : vol * 0.08, this.ctx?.currentTime || 0);
    }
  }

  public startHum(frequency: number = 55) {
    try {
      this.init();
      if (!this.ctx || this.humOsc1) return;
      const ctx = this.ctx;

      this.humOsc1 = ctx.createOscillator();
      this.humOsc1.type = "sawtooth";
      this.humOsc1.frequency.setValueAtTime(frequency, ctx.currentTime);

      this.humOsc2 = ctx.createOscillator();
      this.humOsc2.type = "sine";
      this.humOsc2.frequency.setValueAtTime(frequency / 2, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(110, ctx.currentTime);

      this.humGain = ctx.createGain();
      this.humGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume * 0.08, ctx.currentTime);

      this.humOsc1.connect(filter);
      this.humOsc2.connect(filter);
      filter.connect(this.humGain);
      this.humGain.connect(ctx.destination);

      this.humOsc1.start();
      this.humOsc2.start();
    } catch (e) {
      console.warn("Failed to start hum:", e);
    }
  }

  public adjustHumVolumeAndPitch(volMultiplier: number, freq: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      if (this.humOsc1) {
        this.humOsc1.frequency.exponentialRampToValueAtTime(freq, now + 1.2);
      }
      if (this.humOsc2) {
        this.humOsc2.frequency.exponentialRampToValueAtTime(freq / 2, now + 1.2);
      }
      if (this.humGain) {
        this.humGain.gain.exponentialRampToValueAtTime(
          this.isMuted ? 0 : this.volume * 0.08 * volMultiplier,
          now + 1.2
        );
      }
    } catch (e) {}
  }

  public stopHum() {
    try {
      if (this.humOsc1) {
        this.humOsc1.stop();
        this.humOsc1.disconnect();
        this.humOsc1 = null;
      }
      if (this.humOsc2) {
        this.humOsc2.stop();
        this.humOsc2.disconnect();
        this.humOsc2 = null;
      }
      if (this.humGain) {
        this.humGain.disconnect();
        this.humGain = null;
      }
    } catch (e) {}
  }

  public playServo() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(540, ctx.currentTime + 0.3);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.Q.setValueAtTime(4, ctx.currentTime);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.25, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } catch (e) {}
  }

  public playMetalClick() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(1800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.04);

      filter.type = "highpass";
      filter.frequency.setValueAtTime(1200, ctx.currentTime);

      gain.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {}
  }

  public playHydraulic() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const bufferSize = ctx.sampleRate * 0.7;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1200, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.7);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(this.volume * 0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noiseNode.start();
      noiseNode.stop(ctx.currentTime + 0.75);
    } catch (e) {}
  }

  public playPowerStartup() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(70, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(960, ctx.currentTime + 1.0);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 1.0);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.4, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.3);
    } catch (e) {}
  }

  public playScanner() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(2000, ctx.currentTime + 0.5);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.2, ctx.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch (e) {}
  }

  public playRobotVoice() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [300, 220, 440];
      notes.forEach((freq, idx) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const modGain = ctx.createGain();
        const mainGain = ctx.createGain();

        osc1.type = "sine";
        osc1.frequency.setValueAtTime(freq, now + idx * 0.14);

        osc2.type = "sawtooth";
        osc2.frequency.setValueAtTime(75, now + idx * 0.14);

        modGain.gain.setValueAtTime(freq * 0.4, now + idx * 0.14);

        mainGain.gain.setValueAtTime(0, now);
        mainGain.gain.setValueAtTime(0, now + idx * 0.14);
        mainGain.gain.linearRampToValueAtTime(this.volume * 0.18, now + idx * 0.14 + 0.02);
        mainGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.12);

        osc2.connect(modGain);
        modGain.connect(osc1.frequency);
        osc1.connect(mainGain);
        mainGain.connect(ctx.destination);

        osc1.start(now + idx * 0.14);
        osc2.start(now + idx * 0.14);
        osc1.stop(now + idx * 0.14 + 0.13);
        osc2.stop(now + idx * 0.14 + 0.13);
      });
    } catch (e) {}
  }

  public playVault() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(60, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(30, ctx.currentTime + 3.0);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(120, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(70, ctx.currentTime + 3.0);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.7, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 3.1);
    } catch (e) {}
  }
}

type Stage = 
  | "LOAD_LOADER"
  | "AURA_INTRO"
  | "WORKSPACE"
  | "BOOT_SEQUENCE"
  | "FIRST_CONVERSATION"
  | "AUTHENTICATION"
  | "AURA_REFLECT"
  | "ENDING";

type Subsystem = "power" | "vision" | "mobility" | "memory";

interface RepairStates {
  power: boolean;
  vision: boolean;
  mobility: boolean;
  memory: boolean;
}

export default function EngineeringRestorationProtocol({ 
  onComplete, 
  onExit 
}: EngineeringRestorationProtocolProps) {
  const { isMuted, volume } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();

  // Sub-stage control
  const [stage, setStage] = useState<Stage>("LOAD_LOADER");
  const [repairs, setRepairs] = useState<RepairStates>({
    power: false,
    vision: false,
    mobility: false,
    memory: false
  });

  const [activeSubsystem, setActiveSubsystem] = useState<Subsystem | null>(null);
  const [puzzleReady, setPuzzleReady] = useState(false);

  useEffect(() => {
    setPuzzleReady(false);
  }, [activeSubsystem]);

  // Time & Telemetry States
  const [timeStr, setTimeStr] = useState("");
  const [pulseActive, setPulseActive] = useState<Subsystem | null>(null);
  
  // Dialogue Box States
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [displayedSpeech, setDisplayedSpeech] = useState("");
  const [isSpeechTyping, setIsSpeechTyping] = useState(false);

  // 1. Circuit Repair Wires
  const [circuitAngles, setCircuitAngles] = useState<number[]>([0, 0, 90, 180, 0, 180]);
  const [circuitSolved, setCircuitSolved] = useState(false);
  const [powerSuccessText, setPowerSuccessText] = useState(false);

  const startCircuitPuzzle = () => {
    const initialAngles = [
      0, // index 0 (fixed)
      [90, 180, 270][Math.floor(Math.random() * 3)], // index 1 (avoid correct 0)
      [0, 90, 180, 270][Math.floor(Math.random() * 4)], // index 2
      [0, 90, 180, 270][Math.floor(Math.random() * 4)], // index 3
      [0, 90, 270][Math.floor(Math.random() * 3)], // index 4 (avoid correct 180)
      180 // index 5 (fixed)
    ];
    setCircuitAngles(initialAngles);
    setCircuitSolved(false);
    setPowerSuccessText(false);
  };

  useEffect(() => {
    if (activeSubsystem === "power" && puzzleReady) {
      startCircuitPuzzle();
    }
  }, [activeSubsystem, puzzleReady]);

  const isWirePowered = (idx: number) => {
    if (idx === 0) return true;
    if (idx === 1) return circuitAngles[1] === 0;
    if (idx === 4) return circuitAngles[1] === 0 && circuitAngles[4] === 180;
    if (idx === 5) return circuitAngles[1] === 0 && circuitAngles[4] === 180;
    return false;
  };
  
  // 2. Vision Mirrors: mirror 1, mirror 2 (slash direction)
  const [mirrors, setMirrors] = useState<Record<string, "/" | "\\">>({
    mirror1: "/", // cell (2, 0)
    mirror2: "\\" // cell (2, 2)
  });

  // 3. Mobility Gears Placement status
  const [placedGears, setPlacedGears] = useState({
    small: false,
    medium: false,
    large: false
  });

  // 4. Memory diagnostic state
  const [memoryDiagProgress, setMemoryDiagProgress] = useState(0);
  const [memoryDiagLogs, setMemoryDiagLogs] = useState<string[]>([]);
  const [isMemoryRunning, setIsMemoryRunning] = useState(false);

  // Audio Synthesizer reference
  const synthRef = useRef<EngineeringAudio | null>(null);

  // -------------------------------------------------------------
  // Initializer & VolumeSync
  // -------------------------------------------------------------
  useEffect(() => {
    if (!synthRef.current) {
      synthRef.current = new EngineeringAudio(isMuted, volume);
    }
  }, []);

  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.setMute(isMuted);
      synthRef.current.setVolume(volume);
    }
  }, [isMuted, volume]);

  // Load repairs from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("obp_rsu07_repairs");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setRepairs(parsed);
          // Sync snapped gears if mobility was already completed
          if (parsed.mobility) {
            setPlacedGears({ small: true, medium: true, large: true });
          }
        } catch (e) {
          console.error("Local storage load failed:", e);
        }
      }
    }
  }, []);

  // Save repairs to localStorage
  const saveRepairs = (updated: RepairStates) => {
    setRepairs(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("obp_rsu07_repairs", JSON.stringify(updated));
    }
  };

  // Clock Telemetry
  useEffect(() => {
    const timer = setInterval(() => {
      const date = new Date();
      setTimeStr(
        date.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // Loader Stage Trigger
  // -------------------------------------------------------------
  useEffect(() => {
    if (stage === "LOAD_LOADER") {
      // Start ambient mechanical hum
      const tStart = setTimeout(() => {
        if (synthRef.current) {
          synthRef.current.startHum(55);
          synthRef.current.playHydraulic();
        }
      }, 500);

      const tEnd = setTimeout(() => {
        setStage("AURA_INTRO");
      }, 3500);

      return () => {
        clearTimeout(tStart);
        clearTimeout(tEnd);
      };
    }
  }, [stage]);

  // -------------------------------------------------------------
  // Dialogue Speech Typer
  // -------------------------------------------------------------
  const speechTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startDialogueType = (text: string) => {
    if (speechTimerRef.current) clearInterval(speechTimerRef.current);
    setDisplayedSpeech("");
    setIsSpeechTyping(true);

    let charIdx = 0;
    const speed = prefersReducedMotion ? 10 : 30;

    speechTimerRef.current = setInterval(() => {
      if (charIdx < text.length) {
        const char = text[charIdx];
        setDisplayedSpeech((prev) => prev + char);
        if (synthRef.current && Math.random() < 0.65) {
          synthRef.current.playMetalClick();
        }
        charIdx++;
      } else {
        setIsSpeechTyping(false);
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      }
    }, speed);
  };

  // Dialogue Lists
  const AURA_INTRO_DIALOGUES = [
    { text: "Hi Bhumi! I've located a damaged research robot offline in this bay.", speaker: "AURA" },
    { text: "We need to repair its 4 systems to turn it back online.", speaker: "AURA" },
    { text: "Restoring the robot will unlock the encrypted archive key. Let's start!", speaker: "AURA" }
  ];

  const ROBOT_FIRST_CONV = [
    { text: "System restoration complete.", speaker: "RSU-07" },
    { text: "...", speaker: "RSU-07" },
    { text: "Engineering Support Unit...", speaker: "RSU-07" },
    { text: "RSU-07 online.", speaker: "RSU-07" },
    { text: "...", speaker: "RSU-07" },
    { text: "Authentication key detected.", speaker: "RSU-07" },
    { text: "...", speaker: "RSU-07" },
    { text: "I have been waiting.", speaker: "RSU-07" },
    { text: "Waiting?", speaker: "AURA" },
    { text: "...", speaker: "RSU-07" },
    { text: "Waiting for someone.", speaker: "RSU-07" }
  ];

  const AURA_REFLECT_DIALOGUES = [
    { text: "This archive...", speaker: "AURA" },
    { text: "...", speaker: "AURA" },
    { text: "None of this makes sense.", speaker: "AURA" },
    { text: "The architecture...", speaker: "AURA" },
    { text: "The robot...", speaker: "AURA" },
    { text: "The authentication...", speaker: "AURA" },
    { text: "...", speaker: "AURA" },
    { text: "It feels...", speaker: "AURA" },
    { text: "...", speaker: "AURA" },
    { text: "Personal.", speaker: "AURA" },
    { text: "I do not believe this archive was created for military purposes.", speaker: "AURA" }
  ];

  // Trigger dialogue type on index changes
  useEffect(() => {
    if (stage === "AURA_INTRO") {
      startDialogueType(AURA_INTRO_DIALOGUES[dialogueIndex].text);
    } else if (stage === "FIRST_CONVERSATION") {
      startDialogueType(ROBOT_FIRST_CONV[dialogueIndex].text);
      if (ROBOT_FIRST_CONV[dialogueIndex].speaker === "RSU-07" && synthRef.current) {
        synthRef.current.playRobotVoice();
      }
    } else if (stage === "AURA_REFLECT") {
      startDialogueType(AURA_REFLECT_DIALOGUES[dialogueIndex].text);
    }
  }, [stage, dialogueIndex]);

  const handleNextDialogue = () => {
    if (isSpeechTyping) {
      if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      if (stage === "AURA_INTRO") setDisplayedSpeech(AURA_INTRO_DIALOGUES[dialogueIndex].text);
      if (stage === "FIRST_CONVERSATION") setDisplayedSpeech(ROBOT_FIRST_CONV[dialogueIndex].text);
      if (stage === "AURA_REFLECT") setDisplayedSpeech(AURA_REFLECT_DIALOGUES[dialogueIndex].text);
      setIsSpeechTyping(false);
      return;
    }

    let limit = 0;
    if (stage === "AURA_INTRO") limit = AURA_INTRO_DIALOGUES.length;
    if (stage === "FIRST_CONVERSATION") limit = ROBOT_FIRST_CONV.length;
    if (stage === "AURA_REFLECT") limit = AURA_REFLECT_DIALOGUES.length;

    if (dialogueIndex < limit - 1) {
      setDialogueIndex((prev) => prev + 1);
    } else {
      if (stage === "AURA_INTRO") {
        setStage("WORKSPACE");
      } else if (stage === "FIRST_CONVERSATION") {
        setStage("AUTHENTICATION");
      } else if (stage === "AURA_REFLECT") {
        setStage("ENDING");
      }
      setDialogueIndex(0);
    }
  };

  // -------------------------------------------------------------
  // Haptic & Visual Feedback Helpers
  // -------------------------------------------------------------
  const triggerSuccessFeedback = (sys: Subsystem) => {
    setPulseActive(sys);
    setTimeout(() => setPulseActive(null), 1000);

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
    if (synthRef.current) {
      synthRef.current.playPowerStartup();
    }
  };

  // -------------------------------------------------------------
  // Puzzle 1: Power Core Logic
  // -------------------------------------------------------------
  const handleRotateWire = (idx: number) => {
    if (idx === 0 || idx === 5) return;
    if (circuitSolved) return;

    if (synthRef.current) {
      synthRef.current.playServo();
    }

    setCircuitAngles((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] + 90) % 360;

      const isPathComplete = next[1] === 0 && next[4] === 180;
      if (isPathComplete) {
        setCircuitSolved(true);
        setPowerSuccessText(true);

        if (synthRef.current) {
          synthRef.current.playPowerStartup();
          synthRef.current.adjustHumVolumeAndPitch(1.3, 60);
        }

        setTimeout(() => {
          const updated = { ...repairs, power: true };
          saveRepairs(updated);
          setActiveSubsystem(null);
          triggerSuccessFeedback("power");
        }, 1200);
      }
      return next;
    });
  };

  // -------------------------------------------------------------
  // Puzzle 2: Vision Laser Logic
  // -------------------------------------------------------------
  const toggleMirror = (id: string) => {
    if (repairs.vision) return;
    if (synthRef.current) {
      synthRef.current.playServo();
      synthRef.current.playMetalClick();
    }

    setMirrors((prev) => {
      const next = { ...prev, [id]: prev[id] === "/" ? "\\" : "/" as "/" | "\\" };
      if (next.mirror1 === "\\" && next.mirror2 === "/") {
        setTimeout(() => {
          const updated = { ...repairs, vision: true };
          saveRepairs(updated);
          setActiveSubsystem(null);
          triggerSuccessFeedback("vision");
        }, 800);
      }
      return next;
    });
  };

  const laserBeamPoints = () => {
    const pts = ["0,50"];
    
    if (mirrors.mirror1 === "\\") {
      pts.push("250,50");
      if (mirrors.mirror2 === "/") {
        pts.push("250,250");
        pts.push("50,250");
      } else {
        pts.push("250,250");
        pts.push("300,250");
      }
    } else {
      pts.push("250,50");
      pts.push("250,0");
    }
    return pts.join(" ");
  };

  // -------------------------------------------------------------
  // Puzzle 3: Mobility Gears Logic
  // -------------------------------------------------------------
  const handleGearDrop = (gearType: "small" | "medium" | "large") => {
    if (repairs.mobility) return;

    const socketEl = document.getElementById(`socket-${gearType}`);
    const gearEl = document.getElementById(`gear-${gearType}`);

    if (socketEl && gearEl) {
      const sRect = socketEl.getBoundingClientRect();
      const gRect = gearEl.getBoundingClientRect();
      const dist = Math.hypot(
        (sRect.left + sRect.width / 2) - (gRect.left + gRect.width / 2),
        (sRect.top + sRect.height / 2) - (gRect.top + gRect.height / 2)
      );

      if (dist < 45) {
        if (synthRef.current) {
          synthRef.current.playMetalClick();
          synthRef.current.playServo();
        }
        setPlacedGears((prev) => {
          const next = { ...prev, [gearType]: true };
          const allPlaced = next.small && next.medium && next.large;
          if (allPlaced) {
            setTimeout(() => {
              const updated = { ...repairs, mobility: true };
              saveRepairs(updated);
              setActiveSubsystem(null);
              triggerSuccessFeedback("mobility");
            }, 800);
          }
          return next;
        });
      }
    }
  };

  // -------------------------------------------------------------
  // Puzzle 4: Memory Diagnostic Logic
  // -------------------------------------------------------------
  const runMemoryDiagnostic = () => {
    if (isMemoryRunning || repairs.memory) return;
    setIsMemoryRunning(true);
    setMemoryDiagProgress(0);
    setMemoryDiagLogs(["Establishing sector interface..."]);

    if (synthRef.current) {
      synthRef.current.playScanner();
    }

    const steps = [
      { p: 15, log: "Scanning boot sectors..." },
      { p: 35, log: "Verifying block check: Sector 01 OK." },
      { p: 55, log: "Verifying block check: Sector 02 OK." },
      { p: 75, log: "Verifying block check: Sector 03 UNREADABLE." },
      { p: 90, log: "Verifying block check: Sector 04 CORRUPTED." },
      { p: 100, log: "CRITICAL FAIL: Diagnostic database has been cleared." }
    ];

    let currentStep = 0;
    const runStep = () => {
      if (currentStep < steps.length) {
        setTimeout(() => {
          const stepData = steps[currentStep];
          setMemoryDiagProgress(stepData.p);
          setMemoryDiagLogs((prev) => [...prev, stepData.log]);
          if (synthRef.current) {
            synthRef.current.playMetalClick();
          }
          currentStep++;
          runStep();
        }, 700);
      } else {
        setTimeout(() => {
          setIsMemoryRunning(false);
          const updated = { ...repairs, memory: true };
          saveRepairs(updated);
          if (synthRef.current) {
            synthRef.current.adjustHumVolumeAndPitch(0.7, 45);
          }
        }, 1000);
      }
    };

    runStep();
  };

  // -------------------------------------------------------------
  // Robot Boot Sequence Transition
  // -------------------------------------------------------------
  const handleInitiateBoot = () => {
    setStage("BOOT_SEQUENCE");
    if (synthRef.current) {
      synthRef.current.playPowerStartup();
    }
    setTimeout(() => {
      setStage("FIRST_CONVERSATION");
    }, 4500);
  };

  // -------------------------------------------------------------
  // Authentication Scene Transition
  // -------------------------------------------------------------
  const [authProgress, setAuthProgress] = useState(0);
  const [vaultOpen, setVaultOpen] = useState(false);

  useEffect(() => {
    if (stage === "AUTHENTICATION") {
      let progress = 0;
      const t = setInterval(() => {
        progress += 10;
        setAuthProgress(progress);
        if (synthRef.current) {
          synthRef.current.playScanner();
        }

        if (progress >= 100) {
          clearInterval(t);
          setTimeout(() => {
            setVaultOpen(true);
            if (synthRef.current) {
              synthRef.current.playVault();
            }
            
            setTimeout(() => {
              setStage("AURA_REFLECT");
            }, 3500);
          }, 1000);
        }
      }, 3500 / 10);
      return () => clearInterval(t);
    }
  }, [stage]);

  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.stopHum();
      }
      if (speechTimerRef.current) clearInterval(speechTimerRef.current);
    };
  }, []);

  const getSubsystemGuidance = (sys: Subsystem) => {
    switch (sys) {
      case "power":
        return {
          goal: "Restore power to the robot.",
          how: "Rotate the wire pieces until electricity reaches the robot."
        };
      case "vision":
        return {
          goal: "Repair the Vision System.",
          how: "Rotate the mirrors until the laser reaches the sensor."
        };
      case "mobility":
        return {
          goal: "Repair the Mobility System.",
          how: "Drag the gears to the matching sockets."
        };
      case "memory":
        return {
          goal: "Stabilize the Memory Core.",
          how: "Run the diagnostic scanning."
        };
      default:
        return { goal: "", how: "" };
    }
  };

  const totalCompletionPercent = () => {
    let p = 0;
    if (repairs.power) p += 25;
    if (repairs.vision) p += 25;
    if (repairs.mobility) p += 25;
    if (repairs.memory) p += 25;
    return p;
  };

  return (
    <div className="flex-1 flex flex-col justify-between w-full h-full relative bg-[#030712] font-mono text-xs text-left select-none overflow-hidden">
      
      {/* Laser overlay lines */}
      <div className="absolute inset-0 bg-[#f97316]/5 pointer-events-none z-10 animate-[pulse_0.2s_infinite] opacity-30" />

      {/* 1. LOAD LOADER STAGE */}
      <AnimatePresence>
        {stage === "LOAD_LOADER" && (
          <motion.div 
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center select-none"
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
          >
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-[#f97316] text-xs font-bold tracking-[0.3em] uppercase animate-pulse">
                RESEARCH DIVISION
              </h2>
              <h1 className="font-orbitron text-lg md:text-2xl font-black text-white tracking-[0.2em] uppercase">
                Engineering Restoration Bay
              </h1>
              <div className="flex items-center space-x-2 pt-6">
                <span className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-ping" />
                <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                  Loading Systems...
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. HUD HEADER */}
      <header className="w-full bg-[#111827]/60 backdrop-blur-md border-b border-orange-500/10 px-6 py-3.5 flex flex-col md:flex-row justify-between items-center z-40 space-y-3 md:space-y-0 relative">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-orange-500/10 via-orange-500/80 to-cyan-500/10" />

        <div className="flex items-center space-x-2.5">
          <Wrench className="w-4.5 h-4.5 text-orange-500 animate-pulse" />
          <div className="flex flex-col text-left">
            <span className="font-orbitron font-extrabold text-[9px] tracking-[0.25em] text-orange-500">
              RESEARCH DIVISION // BAY-7
            </span>
            <span className="font-orbitron font-black text-xs tracking-[0.15em] text-white">
              ROBOTICS RESTORATION PROTOCOL
            </span>
          </div>
        </div>

        {stage === "WORKSPACE" && (
          <div className="flex items-center space-x-3 px-4 py-1 bg-orange-950/20 border border-orange-500/20 rounded font-orbitron font-bold text-[10px] text-orange-400 tracking-wider">
            <span>RESTORATION:</span>
            <span className="text-white uppercase tracking-widest drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]">
              {totalCompletionPercent()}%
            </span>
          </div>
        )}

        <div className="flex items-center space-x-6 text-xs font-mono text-orange-500">
          <div className="flex items-center space-x-1.5" title="Hardware link Status">
            <Wifi className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
            <span className="text-[9px] text-orange-400 font-bold uppercase tracking-wider">SECURE</span>
          </div>
          <div className="flex items-center space-x-1.5" title="Chamber Pressure">
            <Battery className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-[9px] text-orange-400/80 uppercase font-bold">100% CAP</span>
          </div>
          <button 
            onClick={onExit}
            className="px-2.5 py-1 text-[9px] hover:text-white bg-orange-950/20 hover:bg-orange-600/20 border border-orange-500/20 hover:border-orange-400 rounded uppercase font-bold transition-all cursor-pointer"
          >
            Exit Bay
          </button>
          <div className="bg-orange-950/20 border border-orange-500/15 rounded px-2 py-0.5 text-[10px] font-bold text-white tracking-widest">
            {timeStr || "00:00:00"}
          </div>
        </div>
      </header>

      {/* 3. DIALOGUE MODE */}
      {(stage === "AURA_INTRO" || stage === "FIRST_CONVERSATION" || stage === "AURA_REFLECT") && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black/60 relative z-20">
          <div className="absolute inset-0 cyber-grid opacity-10 pointer-events-none" />
          
          <div className="w-full max-w-lg bg-gray-950/80 border border-orange-500/20 rounded-lg p-6 flex flex-col justify-between min-h-[220px] shadow-lg relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-orange-500/40 uppercase tracking-widest font-bold font-mono">
              TRANSMISSION UPLINK
            </div>
            
            <div className="flex items-start space-x-4 mt-4">
              <div className="w-16 h-16 rounded bg-orange-950/20 border border-orange-500/20 flex items-center justify-center flex-shrink-0 relative overflow-hidden select-none">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none" />
                
                {((stage === "AURA_INTRO") || 
                  (stage === "FIRST_CONVERSATION" && ROBOT_FIRST_CONV[dialogueIndex]?.speaker === "AURA") || 
                  (stage === "AURA_REFLECT")) ? (
                  <motion.div
                    className="w-8 h-8 rounded-full border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_10px_#06B6D4]"
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ duration: 3.5, repeat: Infinity }}
                  >
                    <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_5px_#06B6D4] animate-pulse" />
                  </motion.div>
                ) : (
                  <motion.div
                    className="w-8 h-8 border border-orange-500 bg-orange-950/40 flex items-center justify-center"
                    animate={{ rotate: [0, 90, 180, 270, 360] }}
                    transition={{ duration: 4.0, repeat: Infinity, ease: "linear" }}
                  >
                    <div className="w-3.5 h-3.5 bg-orange-500 shadow-[0_0_6px_#f97316] rounded-full" />
                  </motion.div>
                )}
              </div>

              <div className="flex-1 flex flex-col text-left font-mono">
                <span className="text-[10px] text-orange-500 font-orbitron uppercase font-bold tracking-wider mb-1">
                  {stage === "AURA_INTRO" 
                    ? AURA_INTRO_DIALOGUES[dialogueIndex].speaker 
                    : stage === "FIRST_CONVERSATION" 
                      ? ROBOT_FIRST_CONV[dialogueIndex].speaker 
                      : AURA_REFLECT_DIALOGUES[dialogueIndex].speaker
                  }
                </span>
                
                <p className="text-gray-200 leading-relaxed text-xs h-24 overflow-y-auto pr-1">
                  {displayedSpeech}
                  {isSpeechTyping && <span className="terminal-cursor animate-cursor-blink ml-0.5" />}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-900 mt-4">
              <button
                onClick={handleNextDialogue}
                className="px-5 py-2.5 bg-orange-950/20 hover:bg-orange-500/20 border-2 border-orange-500 hover:border-orange-400 text-orange-400 font-orbitron font-extrabold uppercase tracking-widest text-[10px] rounded transition-all cursor-pointer shadow-[0_0_12px_rgba(249,115,22,0.15)] hover:shadow-[0_0_20px_rgba(249,115,22,0.35)] scale-102"
              >
                {isSpeechTyping ? "Skip Typing" : dialogueIndex < (stage === "AURA_INTRO" ? AURA_INTRO_DIALOGUES.length : stage === "FIRST_CONVERSATION" ? ROBOT_FIRST_CONV.length : AURA_REFLECT_DIALOGUES.length) - 1 ? "Next" : stage === "AURA_INTRO" ? "Examine Unit" : "Continue"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. WORKSPACE STAGE */}
      {stage === "WORKSPACE" && (
        <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-y-auto lg:overflow-hidden relative z-20">
          
          {/* LEFT AREA: Robot Visualizer & Background environment details */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-gray-950/40 border border-orange-500/5 rounded-lg p-5 relative overflow-hidden shadow-md">
            
            <div className="absolute inset-0 bg-black/40 pointer-events-none" />

            {repairs.power && (
              <div className="absolute inset-0 bg-orange-500/[0.02] transition-opacity duration-1000" />
            )}

            <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" stroke="#f97316" strokeWidth="0.5" fill="none">
              <path d="M 0,100 L 200,100 L 250,150 L 500,150" />
              <path d="M 100,0 L 100,300 L 120,320" />
              
              <line 
                x1="50" y1="420" x2="600" y2="420" 
                strokeDasharray={repairs.mobility ? "10,10" : "none"} 
                className={repairs.mobility ? "animate-conveyor" : ""}
                strokeWidth="3"
                stroke={repairs.mobility ? "#06B6D4" : "#ef4444"}
              />
            </svg>

            <div className="absolute top-4 left-4 flex space-x-3 opacity-60">
              <div className={`w-14 h-10 border rounded p-1 transition-all duration-1000 bg-black/80 flex flex-col justify-between ${repairs.vision ? "border-cyan-500/40" : "border-red-500/20"}`}>
                <div className="text-[6px] text-gray-500">MON-01</div>
                {repairs.vision ? (
                  <div className="w-full h-4 bg-cyan-950/40 overflow-hidden flex items-center justify-center">
                    <div className="w-full h-[1px] bg-cyan-400 animate-scan-beam" />
                  </div>
                ) : (
                  <div className="text-[7px] text-red-500 text-center font-bold">OFFLINE</div>
                )}
              </div>

              <div className={`w-14 h-10 border rounded p-1 transition-all duration-1000 bg-black/80 flex flex-col justify-between ${repairs.vision ? "border-cyan-500/40" : "border-red-500/20"}`}>
                <div className="text-[6px] text-gray-500">MON-02</div>
                {repairs.vision ? (
                  <div className="w-full h-4 bg-cyan-950/40 flex flex-col justify-around p-0.5">
                    <div className="h-0.5 bg-cyan-500/60 rounded" style={{ width: "80%" }} />
                    <div className="h-0.5 bg-cyan-500/60 rounded" style={{ width: "40%" }} />
                  </div>
                ) : (
                  <div className="text-[7px] text-red-500 text-center font-bold">OFFLINE</div>
                )}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
              
              {pulseActive && (
                <motion.div 
                  className={`absolute rounded-full border-4 pointer-events-none ${pulseActive === "power" ? "border-orange-500" : "border-cyan-500"}`}
                  initial={{ width: 50, height: 50, opacity: 1 }}
                  animate={{ width: 450, height: 450, opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              )}

              <svg className="w-56 h-56 drop-shadow-[0_0_20px_rgba(249,115,22,0.15)]" viewBox="0 0 200 220" fill="none">
                <ellipse cx="100" cy="205" rx="45" ry="8" fill="rgba(0,0,0,0.6)" />
                <rect x="94" y="58" width="12" height="15" fill="#4b5563" />
                <path d="M 60,95 L 45,115" stroke="#ef4444" strokeWidth="2" />
                <path d="M 57,98 L 40,105" stroke="#9ca3af" strokeWidth="1.5" />
                
                <AnimatePresence>
                  {repairs.mobility ? (
                    <motion.g
                      key="active-arm"
                      initial={{ opacity: 0, x: -15, y: -10, rotate: -20 }}
                      animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                      transition={{ duration: 0.8 }}
                    >
                      <line x1="57" y1="95" x2="35" y2="120" stroke="#f3f4f6" strokeWidth="10" strokeLinecap="round" />
                      <circle cx="35" cy="120" r="7" fill="#f97316" />
                      <line x1="35" y1="120" x2="45" y2="155" stroke="#f3f4f6" strokeWidth="8" strokeLinecap="round" />
                      <path d="M 40,155 L 45,165 M 50,155 L 47,165" stroke="#4b5563" strokeWidth="3" />
                    </motion.g>
                  ) : (
                    <g key="detached-arm" opacity="0.3">
                      <g transform="translate(10, 160) rotate(70)">
                        <line x1="0" y1="0" x2="30" y2="0" stroke="#d1d5db" strokeWidth="8" strokeLinecap="round" />
                        <circle cx="30" cy="0" r="6" fill="#6b7280" />
                        <line x1="30" y1="0" x2="55" y2="5" stroke="#d1d5db" strokeWidth="6" strokeLinecap="round" />
                      </g>
                    </g>
                  )}
                </AnimatePresence>

                <line x1="143" y1="95" x2="160" y2="125" stroke="#f3f4f6" strokeWidth="10" strokeLinecap="round" />
                <circle cx="160" cy="125" r="7" fill="#4b5563" />
                <line x1="160" y1="125" x2="150" y2="155" stroke="#f3f4f6" strokeWidth="8" strokeLinecap="round" />
                <path d="M 145,155 L 148,165 M 155,155 L 152,165" stroke="#4b5563" strokeWidth="3" />

                <rect x="58" y="70" width="84" height="90" rx="14" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="2" />
                <rect x="66" y="80" width="68" height="72" rx="8" fill="#d1d5db" />
                
                <polygon points="100,85 106,93 94,93" fill="#f97316" />

                <circle cx="100" cy="115" r="18" fill="#1f2937" stroke="#4b5563" strokeWidth="2.5" />
                {repairs.power && (
                  <motion.circle 
                    cx="100" cy="115" r="14" 
                    fill="url(#reactor-glow-panel)"
                    animate={prefersReducedMotion ? {} : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 2.0, repeat: Infinity }}
                  />
                )}

                <rect x="74" y="24" width="52" height="38" rx="8" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="1.5" />
                <rect x="79" y="29" width="42" height="28" rx="5" fill="#111827" />

                {repairs.vision ? (
                  <g>
                    <ellipse cx="91" cy="43" rx="5" ry="3" fill="#06B6D4" className="animate-pulse" />
                    <ellipse cx="109" cy="43" rx="5" ry="3" fill="#06B6D4" className="animate-pulse" />
                    <polygon points="91,43 109,43 140,200 60,200" fill="rgba(6,182,212,0.06)" className="pointer-events-none" />
                  </g>
                ) : (
                  <g>
                    <circle cx="91" cy="43" r="1.5" fill="#ef4444" />
                    <circle cx="109" cy="43" r="1.5" fill="#ef4444" />
                  </g>
                )}

                <rect x="88" y="160" width="24" height="25" fill="#4b5563" />
                <path d="M 70,185 L 130,185 L 140,205 L 60,205 Z" fill="#374151" />

                <defs>
                  <radialGradient id="reactor-glow-panel">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="60%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>
              </svg>

              <div className="mt-4 px-3 py-1 bg-black/85 border border-orange-500/30 rounded flex items-center space-x-1.5 font-bold uppercase tracking-wider text-[9px] font-mono">
                <span className={`w-1.5 h-1.5 rounded-full ${repairs.power && repairs.vision && repairs.mobility ? "bg-cyan-500 animate-pulse" : "bg-red-500 animate-ping"}`} />
                <span>UNIT CODE: RSU-07</span>
                <span className="text-gray-500">|</span>
                <span className={repairs.power && repairs.vision && repairs.mobility ? "text-cyan-400" : "text-red-400"}>
                  {repairs.power && repairs.vision && repairs.mobility ? "SYSTEMS ONLINE" : "OFFLINE"}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT AREA: Restoration console */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            {/* WORKSTATION ACTIVE WINDOW */}
            <div className="flex-1 bg-gray-950/80 border border-orange-500/10 rounded-lg p-5 relative shadow-md flex flex-col justify-between min-h-[360px] tech-clip">
              <div className="absolute top-2 left-2 text-[8px] text-orange-500/40 uppercase tracking-widest font-bold font-mono">
                {activeSubsystem ? `${activeSubsystem} workstation` : "control deck"}
              </div>

              <AnimatePresence mode="wait">
                {!activeSubsystem && (
                  <motion.div 
                    key="no-sys"
                    className="flex-1 flex flex-col justify-center space-y-4 text-center mt-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Settings className="w-10 h-10 text-orange-500/40 mx-auto animate-spin" style={{ animationDuration: "12s" }} />
                    <div className="space-y-2">
                      <h3 className="font-orbitron font-bold text-white uppercase tracking-wider text-xs">
                        Repair Console Uplink
                      </h3>
                      <p className="text-gray-400 text-[10px] leading-relaxed max-w-[280px] mx-auto">
                        Restore all four primary security loops to bypass the hardware block. Select a module below to begin repairs.
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeSubsystem && !puzzleReady && !repairs[activeSubsystem] && (
                  <motion.div
                    key="guidance-overlay"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col justify-between space-y-4 mt-4"
                  >
                    <div className="space-y-4 text-left border-l-2 border-orange-500 pl-4 font-mono">
                      <div className="text-[10px] text-orange-500/50 uppercase tracking-[0.2em] font-bold">
                        Subsystem Guidance // {activeSubsystem.toUpperCase()}
                      </div>
                      <div>
                        <span className="text-[9px] text-orange-500/50 block uppercase tracking-wider font-bold">Goal:</span>
                        <span className="text-gray-300 text-xs">{getSubsystemGuidance(activeSubsystem).goal}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-orange-500/50 block uppercase tracking-wider font-bold">How:</span>
                        <span className="text-gray-300 text-xs">{getSubsystemGuidance(activeSubsystem).how}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-orange-500/50 block uppercase tracking-wider font-bold">Ready?</span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-center space-x-3">
                      <button
                        onClick={() => setActiveSubsystem(null)}
                        className="flex-1 py-3.5 bg-gray-950/20 hover:bg-gray-800/20 border border-gray-800 text-gray-400 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => {
                          if (synthRef.current) synthRef.current.playMetalClick();
                          setPuzzleReady(true);
                        }}
                        className="flex-1 py-3.5 bg-orange-950/20 hover:bg-orange-500/20 border-2 border-orange-500 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.25)] scale-102"
                      >
                        Start
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeSubsystem === "power" && (puzzleReady || repairs.power) && (
                  <motion.div 
                    key="power-sys"
                    className="flex-1 flex flex-col justify-between space-y-3 mt-4 relative"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Goal / What to do details */}
                    <div className="bg-orange-950/20 border border-orange-500/10 rounded p-3 text-left space-y-1 font-mono text-[9px] text-orange-300">
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">Goal</span> Restore power to the robot.</div>
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">How</span> Rotate the wire pieces until electricity reaches the robot.</div>
                    </div>

                    <div className="flex items-center justify-center p-3 relative h-48 bg-black/60 rounded border border-orange-500/5">
                      {powerSuccessText && (
                        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center rounded border border-orange-500/30 z-30 shadow-[0_0_30px_rgba(249,115,22,0.25)]">
                          <div className="flex items-center space-x-2 text-orange-400 font-orbitron font-black text-xs tracking-widest uppercase">
                            <CheckCircle className="w-5 h-5 animate-bounce" stroke="#f97316" />
                            <span>✓ Power Restored</span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-3 w-60 h-32 relative">
                        {circuitAngles.map((angle, idx) => {
                          const isFixed = idx === 0 || idx === 5;
                          const isPowered = isWirePowered(idx);
                          
                          return (
                            <button
                              key={idx}
                              disabled={isFixed || circuitSolved}
                              onClick={() => handleRotateWire(idx)}
                              className={`relative w-full h-full bg-gray-950/40 border rounded flex items-center justify-center transition-all ${
                                isFixed
                                  ? "border-orange-500/15 cursor-default"
                                  : "border-orange-500/10 hover:border-orange-500/30 hover:bg-orange-950/5 active:scale-95 cursor-pointer"
                              }`}
                            >
                              <svg className="w-12 h-12" viewBox="0 0 48 48">
                                <g
                                  style={{
                                    transform: `rotate(${angle}deg)`,
                                    transformOrigin: "24px 24px",
                                    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                                  }}
                                >
                                  {/* Render line/bend based on tile index */}
                                  {(idx === 0 || idx === 3 || idx === 5) && (
                                    <>
                                      <line x1="0" y1="24" x2="48" y2="24" stroke="#2a1208" strokeWidth="5.5" strokeLinecap="round" />
                                      {isPowered && (
                                        <line 
                                          x1="0" y1="24" x2="48" y2="24" 
                                          stroke="#f97316" strokeWidth="5.5" strokeLinecap="round"
                                          style={{ filter: "drop-shadow(0 0 5px #f97316)" }}
                                          className="animate-pulse"
                                        />
                                      )}
                                    </>
                                  )}

                                  {idx === 2 && (
                                    <>
                                      <line x1="24" y1="0" x2="24" y2="48" stroke="#2a1208" strokeWidth="5.5" strokeLinecap="round" />
                                      {isPowered && (
                                        <line 
                                          x1="24" y1="0" x2="24" y2="48" 
                                          stroke="#f97316" strokeWidth="5.5" strokeLinecap="round"
                                          style={{ filter: "drop-shadow(0 0 5px #f97316)" }}
                                          className="animate-pulse"
                                        />
                                      )}
                                    </>
                                  )}

                                  {(idx === 1 || idx === 4) && (
                                    <>
                                      <path d="M 0,24 L 24,24 L 24,48" fill="none" stroke="#2a1208" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                                      {isPowered && (
                                        <path 
                                          d="M 0,24 L 24,24 L 24,48" fill="none" 
                                          stroke="#f97316" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"
                                          style={{ filter: "drop-shadow(0 0 5px #f97316)" }}
                                          className="animate-pulse"
                                        />
                                      )}
                                    </>
                                  )}
                                </g>
                              </svg>

                              {/* Fixed label visual indicators for start/end */}
                              {idx === 0 && (
                                <span className="absolute top-1 left-1.5 text-[6px] font-bold text-orange-500/40 uppercase tracking-widest">
                                  SRC
                                </span>
                              )}
                              {idx === 5 && (
                                <span className="absolute top-1 right-1.5 text-[6px] font-bold text-orange-500/40 uppercase tracking-widest">
                                  CORE
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button 
                      onClick={() => setActiveSubsystem(null)}
                      className="w-full py-3 bg-orange-950/20 hover:bg-orange-600/20 border border-orange-500/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                    >
                      Back to Deck
                    </button>
                  </motion.div>
                )}

                {activeSubsystem === "vision" && (puzzleReady || repairs.vision) && (
                  <motion.div 
                    key="vision-sys"
                    className="flex-1 flex flex-col justify-between space-y-3 mt-4"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Goal / What to do details */}
                    <div className="bg-orange-950/20 border border-orange-500/10 rounded p-3 text-left space-y-1 font-mono text-[9px] text-orange-300">
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">Goal</span> Repair the Vision System.</div>
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">How</span> Rotate the mirrors until the laser reaches the sensor.</div>
                    </div>

                    <div className="flex items-center justify-center p-3 relative h-48 bg-black/60 rounded border border-orange-500/5">
                      <svg className="w-40 h-40" viewBox="0 0 300 300">
                        <line x1="100" y1="0" x2="100" y2="300" stroke="#1f2937" strokeWidth="1" />
                        <line x1="200" y1="0" x2="200" y2="300" stroke="#1f2937" strokeWidth="1" />
                        <line x1="0" y1="100" x2="300" y2="100" stroke="#1f2937" strokeWidth="1" />
                        <line x1="0" y1="200" x2="300" y2="200" stroke="#1f2937" strokeWidth="1" />

                        <rect x="5" y="40" width="15" height="20" fill="#f97316" />
                        
                        <circle cx="50" cy="250" r="14" fill="#374151" stroke={repairs.vision ? "#06B6D4" : "#4b5563"} strokeWidth="2" />
                        <circle cx="50" cy="250" r="6" fill={repairs.vision ? "#06B6D4" : "#1f2937"} />

                        <polyline 
                          points={laserBeamPoints()} 
                          fill="none" 
                          stroke={repairs.vision ? "#06B6D4" : "#ef4444"} 
                          strokeWidth="3.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                          className={prefersReducedMotion ? "" : "animate-pulse"}
                          style={{ filter: repairs.vision ? "drop-shadow(0 0 5px #06B6D4)" : "drop-shadow(0 0 5px #ef4444)" }}
                        />

                        <g className="cursor-pointer" onClick={() => toggleMirror("mirror1")}>
                          <circle cx="250" cy="50" r="16" fill="#1e293b" stroke="#f97316" strokeWidth="1" />
                          <line 
                            x1={mirrors.mirror1 === "/" ? "238" : "238"} 
                            y1={mirrors.mirror1 === "/" ? "62" : "38"} 
                            x2={mirrors.mirror1 === "/" ? "262" : "262"} 
                            y2={mirrors.mirror1 === "/" ? "38" : "62"} 
                            stroke="#fff" 
                            strokeWidth="3.5" 
                          />
                        </g>

                        <g className="cursor-pointer" onClick={() => toggleMirror("mirror2")}>
                          <circle cx="250" cy="250" r="16" fill="#1e293b" stroke="#f97316" strokeWidth="1" />
                          <line 
                            x1={mirrors.mirror2 === "/" ? "238" : "238"} 
                            y1={mirrors.mirror2 === "/" ? "62" : "38"} 
                            x2={mirrors.mirror2 === "/" ? "262" : "262"} 
                            y2={mirrors.mirror2 === "/" ? "38" : "62"} 
                            stroke="#fff" 
                            strokeWidth="3.5" 
                          />
                        </g>
                      </svg>
                    </div>

                    <button 
                      onClick={() => setActiveSubsystem(null)}
                      className="w-full py-3 bg-orange-950/20 hover:bg-orange-600/20 border border-orange-500/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                    >
                      Back to Deck
                    </button>
                  </motion.div>
                )}

                {activeSubsystem === "mobility" && (puzzleReady || repairs.mobility) && (
                  <motion.div 
                    key="mobility-sys"
                    className="flex-1 flex flex-col justify-between space-y-3 mt-4"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Goal / What to do details */}
                    <div className="bg-orange-950/20 border border-orange-500/10 rounded p-3 text-left space-y-1 font-mono text-[9px] text-orange-300">
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">Goal</span> Repair the Mobility System.</div>
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">How</span> Drag the gears to the matching sockets.</div>
                    </div>

                    <div id="mobility-board" className="relative h-44 bg-black/60 rounded border border-orange-500/5 flex flex-col justify-between p-3 overflow-hidden">
                      <div className="flex justify-around items-center h-20">
                        <div 
                          id="socket-small" 
                          className={`w-10 h-10 rounded-full border-2 border-dashed flex items-center justify-center relative ${placedGears.small ? "border-cyan-500 bg-cyan-950/20" : "border-gray-500"}`}
                        >
                          <span className="text-[7px] text-gray-500">SM</span>
                          {placedGears.small && (
                            <div className="absolute inset-0 rounded-full border-2 border-cyan-500 flex items-center justify-center bg-cyan-950/40">
                              <CheckCircle className="w-4 h-4 text-cyan-400" />
                            </div>
                          )}
                        </div>

                        <div 
                          id="socket-medium" 
                          className={`w-14 h-14 rounded-full border-2 border-dashed flex items-center justify-center relative ${placedGears.medium ? "border-cyan-500 bg-cyan-950/20" : "border-gray-500"}`}
                        >
                          <span className="text-[7px] text-gray-500">MED</span>
                          {placedGears.medium && (
                            <div className="absolute inset-0 rounded-full border-2 border-cyan-500 flex items-center justify-center bg-cyan-950/40">
                              <CheckCircle className="w-5 h-5 text-cyan-400" />
                            </div>
                          )}
                        </div>

                        <div 
                          id="socket-large" 
                          className={`w-18 h-18 rounded-full border-2 border-dashed flex items-center justify-center relative ${placedGears.large ? "border-cyan-500 bg-cyan-950/20" : "border-gray-500"}`}
                        >
                          <span className="text-[7px] text-gray-500">LG</span>
                          {placedGears.large && (
                            <div className="absolute inset-0 rounded-full border-2 border-cyan-500 flex items-center justify-center bg-cyan-950/40">
                              <CheckCircle className="w-6 h-6 text-cyan-400" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="h-14 border-t border-gray-900 pt-2 flex justify-around items-center relative z-20">
                        {!placedGears.small ? (
                          <motion.div
                            id="gear-small"
                            drag
                            dragMomentum={false}
                            dragElastic={0.1}
                            onDragEnd={() => handleGearDrop("small")}
                            className="w-8 h-8 rounded-full bg-orange-600 border border-white flex items-center justify-center cursor-grab text-[7px] font-bold text-white select-none z-30 touch-none"
                            style={{ filter: "drop-shadow(0 0 5px rgba(249,115,22,0.3))" }}
                          >
                            SM
                          </motion.div>
                        ) : <div className="w-8" />}

                        {!placedGears.medium ? (
                          <motion.div
                            id="gear-medium"
                            drag
                            dragMomentum={false}
                            dragElastic={0.1}
                            onDragEnd={() => handleGearDrop("medium")}
                            className="w-11 h-11 rounded-full bg-orange-600 border border-white flex items-center justify-center cursor-grab text-[8px] font-bold text-white select-none z-30 touch-none"
                            style={{ filter: "drop-shadow(0 0 5px rgba(249,115,22,0.3))" }}
                          >
                            MED
                          </motion.div>
                        ) : <div className="w-11" />}

                        {!placedGears.large ? (
                          <motion.div
                            id="gear-large"
                            drag
                            dragMomentum={false}
                            dragElastic={0.1}
                            onDragEnd={() => handleGearDrop("large")}
                            className="w-14 h-14 rounded-full bg-orange-600 border border-white flex items-center justify-center cursor-grab text-[9px] font-bold text-white select-none z-30 touch-none"
                            style={{ filter: "drop-shadow(0 0 5px rgba(249,115,22,0.3))" }}
                          >
                            LG
                          </motion.div>
                        ) : <div className="w-14" />}
                      </div>
                    </div>

                    <button 
                      onClick={() => setActiveSubsystem(null)}
                      className="w-full py-3 bg-orange-950/20 hover:bg-orange-600/20 border border-orange-500/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                    >
                      Back to Deck
                    </button>
                  </motion.div>
                )}

                {activeSubsystem === "memory" && (puzzleReady || repairs.memory) && (
                  <motion.div 
                    key="memory-sys"
                    className="flex-1 flex flex-col justify-between space-y-3 mt-4"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Goal / What to do details */}
                    <div className="bg-orange-950/20 border border-orange-500/10 rounded p-3 text-left space-y-1 font-mono text-[9px] text-orange-300">
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">Goal</span> Stabilize the Memory Core.</div>
                      <div><span className="font-bold text-white block uppercase text-[9px] tracking-wider mb-0.5">How</span> Run the diagnostic scanning.</div>
                    </div>

                    <div className="h-44 bg-black/60 rounded border border-orange-500/5 p-3 flex flex-col justify-between overflow-hidden">
                      <div className="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[8px] text-orange-400 leading-normal scrollbar-thin">
                        {memoryDiagLogs.map((log, idx) => (
                          <div key={idx} className="flex items-start space-x-1">
                            <span className="text-orange-500/50">&gt;</span>
                            <span className={log.includes("CRITICAL") || log.includes("FAIL") ? "text-red-400 font-bold" : "text-orange-400/90"}>{log}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-2 pt-2 border-t border-gray-900 flex items-center justify-between">
                        <div className="flex-1 bg-gray-900 h-2 rounded overflow-hidden mr-3">
                          <motion.div 
                            className="bg-orange-500 h-full"
                            style={{ width: `${memoryDiagProgress}%` }}
                          />
                        </div>
                        <span className="text-[8px] font-bold font-mono text-gray-500 w-6 text-right">
                          {memoryDiagProgress}%
                        </span>
                      </div>
                    </div>

                    {!repairs.memory ? (
                      <button 
                        onClick={runMemoryDiagnostic}
                        disabled={isMemoryRunning}
                        className={`w-full py-3 border rounded uppercase text-xs font-bold text-center cursor-pointer transition-all ${isMemoryRunning ? "bg-orange-950/10 border-gray-800 text-gray-500" : "bg-orange-950/20 hover:bg-orange-600/20 border-orange-500"}`}
                      >
                        {isMemoryRunning ? "Analyzing..." : "Initiate Sector Rebuild"}
                      </button>
                    ) : (
                      <button 
                        onClick={() => setActiveSubsystem(null)}
                        className="w-full py-3 bg-orange-950/20 hover:bg-orange-600/20 border border-orange-500/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                      >
                        Back to Deck
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RESTORATION INDEX PANEL */}
            <div className="bg-gray-950/60 border border-orange-500/10 rounded-lg p-5 relative shadow-md">
              <div className="absolute top-2 left-2 text-[8px] text-orange-500/40 uppercase tracking-widest font-bold font-mono">
                subsystems array
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <button
                  onClick={() => setActiveSubsystem("power")}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1.5 transition-all cursor-pointer ${activeSubsystem === "power" ? "border-orange-400 bg-orange-950/20" : repairs.power ? "border-cyan-500/25 hover:border-cyan-400" : "border-orange-500/10 hover:border-orange-500/30"}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Power className={`w-4 h-4 ${repairs.power ? "text-cyan-400" : "text-orange-500"}`} />
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${repairs.power ? "bg-cyan-950 text-cyan-400" : "bg-red-950 text-red-400"}`}>
                      {repairs.power ? "CYAN" : "RED"}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Power Core</div>
                    <div className="text-[7.5px] text-gray-500">Reactors circuit alignment</div>
                  </div>
                </button>

                <button
                  onClick={() => setActiveSubsystem("vision")}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1.5 transition-all cursor-pointer ${activeSubsystem === "vision" ? "border-orange-400 bg-orange-950/20" : repairs.vision ? "border-cyan-500/25 hover:border-cyan-400" : "border-orange-500/10 hover:border-orange-500/30"}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Eye className={`w-4 h-4 ${repairs.vision ? "text-cyan-400" : "text-orange-500"}`} />
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${repairs.vision ? "bg-cyan-950 text-cyan-400" : "bg-red-950 text-red-400"}`}>
                      {repairs.vision ? "CYAN" : "RED"}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Vision System</div>
                    <div className="text-[7.5px] text-gray-500">Laser lenses refraction</div>
                  </div>
                </button>

                <button
                  onClick={() => setActiveSubsystem("mobility")}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1.5 transition-all cursor-pointer ${activeSubsystem === "mobility" ? "border-orange-400 bg-orange-950/20" : repairs.mobility ? "border-cyan-500/25 hover:border-cyan-400" : "border-orange-500/10 hover:border-orange-500/30"}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Settings className={`w-4 h-4 ${repairs.mobility ? "text-cyan-400" : "text-orange-500 animate-spin"}`} style={{ animationDuration: "8s" }} />
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${repairs.mobility ? "bg-cyan-950 text-cyan-400" : "bg-red-950 text-red-400"}`}>
                      {repairs.mobility ? "CYAN" : "RED"}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Mobility</div>
                    <div className="text-[7.5px] text-gray-500">Joints gear configuration</div>
                  </div>
                </button>

                <button
                  onClick={() => setActiveSubsystem("memory")}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1.5 transition-all cursor-pointer ${activeSubsystem === "memory" ? "border-orange-400 bg-orange-950/20" : repairs.memory ? "border-cyan-500/25 hover:border-cyan-400" : "border-orange-500/10 hover:border-orange-500/30"}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Cpu className={`w-4 h-4 ${repairs.memory ? "text-cyan-400" : "text-orange-500"}`} />
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${repairs.memory ? "bg-cyan-950 text-cyan-400" : "bg-red-950 text-red-400"}`}>
                      {repairs.memory ? "COMPLETE" : "RED"}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Memory Core</div>
                    <div className="text-[7.5px] text-gray-500">Initiate diagnostic scan</div>
                  </div>
                </button>
              </div>

              {repairs.power && repairs.vision && repairs.mobility && repairs.memory && (
                <motion.button
                  onClick={handleInitiateBoot}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full py-4.5 mt-5 bg-gradient-to-r from-orange-500/20 to-cyan-500/20 hover:from-orange-500 hover:to-cyan-500 border-2 border-orange-400 text-white hover:text-black font-orbitron font-black tracking-[0.25em] uppercase transition-all duration-300 rounded shadow-[0_0_25px_rgba(249,115,22,0.5)] cursor-pointer text-xs md:text-sm scale-102 tech-clip"
                >
                  Initialize RSU-07 Boot
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. ROBOT BOOT SEQUENCE STAGE */}
      {stage === "BOOT_SEQUENCE" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black z-30 font-mono text-cyan-400">
          <div className="w-full max-w-md bg-gray-950/80 border border-cyan-500/25 rounded-lg p-6 space-y-4 shadow-[0_0_30px_rgba(6,182,212,0.15)] relative tech-clip">
            <h3 className="text-center font-bold tracking-[0.3em] font-orbitron text-xs text-white uppercase">
              Initializing RSU-07 Core
            </h3>
            
            <div className="space-y-1.5 text-xs text-cyan-400/90 leading-relaxed max-h-[140px] overflow-hidden pr-2">
              <div>• Checking Power Loop: <span className="text-emerald-400 font-bold">100% STABLE</span></div>
              <div>• Calibration Optical Matrix: <span className="text-emerald-400 font-bold">LOCKED</span></div>
              <div>• Testing Actuators calibration: <span className="text-emerald-400 font-bold">CALIBRATED</span></div>
              <div>• Checking Memory Grid: <span className="text-amber-500 font-bold">SECTOR CORRUPTION IN FILE LIST</span></div>
              <div className="text-white animate-pulse">• Boot Handshake Bypass: <span className="text-emerald-400 font-bold">ACTIVE</span></div>
            </div>

            <div className="space-y-1 text-center border-t border-cyan-500/10 pt-4 mt-2">
              <div className="text-lg font-bold tracking-widest text-cyan-400">
                █████████████ 100%
              </div>
              <div className="text-[9px] text-gray-500">BOOT SEQUENCE COMPLETED</div>
            </div>
          </div>
        </div>
      )}

      {/* 6. AUTHENTICATION BIOMETRIC SCENE */}
      {stage === "AUTHENTICATION" && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 bg-black z-30 font-mono text-orange-400">
          <div className="w-full max-w-lg bg-gray-950/80 border border-orange-500/20 rounded-lg p-6 space-y-6 shadow-lg text-center relative tech-clip">
            <h2 className="font-orbitron font-bold text-white uppercase tracking-wider text-xs">
              Hardware Biometric Uplink
            </h2>
            
            <div className="flex flex-col md:flex-row items-center justify-around space-y-4 md:space-y-0">
              <div className="w-36 h-36 bg-black/60 border border-orange-500/15 rounded flex items-center justify-center relative overflow-hidden">
                <svg className="w-28 h-28" viewBox="0 0 100 100" fill="none">
                  <path 
                    d="M 25,60 C 25,60 18,50 18,35 C 18,25 22,25 22,35 C 22,45 28,45 28,25 C 28,15 34,15 34,25 C 34,35 40,35 40,20 C 40,10 46,10 46,20 C 46,30 52,30 52,22 C 52,15 58,15 58,22 C 58,35 66,45 66,55 C 66,70 55,85 45,85 C 35,85 25,75 25,60 Z" 
                    stroke={authProgress >= 100 ? "#06B6D4" : "#f97316"} 
                    strokeWidth="2" 
                    fill={authProgress >= 100 ? "rgba(6,182,212,0.1)" : "rgba(249,115,22,0.05)"}
                  />

                  {authProgress < 100 && (
                    <motion.line 
                      x1="5" y1="10" x2="95" y2="10" 
                      stroke="#f97316" 
                      strokeWidth="2.5"
                      animate={{ y: [0, 80, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                    />
                  )}
                </svg>

                <div className={`absolute inset-0 rounded border-2 transition-all duration-500 ${authProgress >= 100 ? "border-cyan-500 shadow-[0_0_15px_#06B6D4]" : "border-transparent"}`} />
              </div>

              <div className="w-36 h-36 bg-black/60 border border-orange-500/15 rounded flex items-center justify-center relative overflow-hidden">
                <svg className="w-36 h-36" viewBox="0 0 100 100">
                  <motion.rect 
                    x="0" y="0" width="50" height="100" 
                    fill="#374151" 
                    stroke="#1f2937" 
                    animate={vaultOpen ? { x: -44 } : { x: 0 }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                  />
                  <motion.rect 
                    x="50" y="0" width="50" height="100" 
                    fill="#374151" 
                    stroke="#1f2937" 
                    animate={vaultOpen ? { x: 44 } : { x: 0 }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                  />
                  <motion.circle 
                    cx="50" cy="50" r="14" 
                    fill="#1f2937" 
                    stroke="#f97316" 
                    strokeWidth="1.5"
                    animate={vaultOpen ? { rotate: -185, opacity: 0 } : { rotate: 0 }}
                    transition={{ duration: 1.5 }}
                  />
                </svg>
              </div>
            </div>

            <div className="space-y-2 border-t border-orange-500/10 pt-4 mt-2">
              <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold">
                <span>AUTHENTICATING CODES...</span>
                <span>{authProgress}%</span>
              </div>
              <div className="bg-gray-900 h-2 rounded overflow-hidden">
                <div className="bg-orange-500 h-full" style={{ width: `${authProgress}%` }} />
              </div>
              
              <div className="font-bold text-center text-xs text-white uppercase font-orbitron tracking-wider pt-2">
                {authProgress >= 100 ? "Legacy Authentication Accepted" : "Reading Secure Hardware Token..."}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. ENDING DECRYPTING PROGRESS SCREEN */}
      {stage === "ENDING" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black z-30 font-mono text-cyan-400">
          <div className="w-full max-w-lg bg-gray-950/80 border border-cyan-500/25 rounded-lg p-6 space-y-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] text-center relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-cyan-500/40 uppercase tracking-widest font-bold animate-pulse">
              SECURE DECRYPT COMPLETE
            </div>

            <div className="space-y-4">
              <h2 className="text-[#f97316] font-extrabold uppercase select-none tracking-widest text-[10px] border-b border-orange-500/20 pb-1.5 flex items-center justify-center space-x-1">
                <span>Recovering Archive Fragment...</span>
              </h2>

              <div className="bg-cyan-950/15 border border-cyan-500/30 rounded p-4 text-cyan-400 space-y-3 relative">
                <div className="text-left font-bold tracking-[0.1em] font-mono text-[10.5px] space-y-1.5">
                  <div>&gt; Reading archive indices... SUCCESS</div>
                  <div>&gt; Extracting secondary memory node... 100%</div>
                  <div className="text-white font-orbitron font-extrabold uppercase text-center py-2 text-xs">
                    ██████████ 71% INTEGRITY
                  </div>
                  <div>&gt; Processing archive structures...</div>
                  <div className="text-orange-400 font-bold">&gt; UNEXPECTED ARCHIVE STRUCTURE DETECTED</div>
                  <div>&gt; Re-aligning telemetry coordinates...</div>
                  <div className="text-white font-bold">&gt; MISSION 03 AVAILABLE</div>
                </div>
              </div>

              <p className="text-[10px] text-gray-300 text-center font-sans italic max-w-[340px] mx-auto leading-relaxed">
                The vault door has been breached. Bhumi, the archive structure does not match a military database... it feels deeply personal.
              </p>
            </div>

            <div className="flex justify-center border-t border-cyan-500/10 pt-4 mt-2">
              <button
                onClick={onComplete}
                className="w-full max-w-xs py-4.5 bg-gradient-to-r from-orange-500/20 to-cyan-500/20 hover:from-orange-500 hover:to-cyan-500 border-2 border-cyan-400 text-white hover:text-black font-orbitron font-extrabold tracking-[0.25em] uppercase transition-all duration-300 rounded shadow-[0_0_20px_rgba(6,182,212,0.2)] cursor-pointer text-xs tech-clip"
              >
                Complete Protocol
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
