"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { useAudio } from "@/hooks/useAudio";
import { 
  Cpu, Shield, Wifi, Battery, Sparkles, Sliders, 
  BookOpen, Volume2, Link, Heart, CheckCircle, HelpCircle
} from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface MemoryRecoveryProtocolProps {
  onComplete: () => void;
  onExit: () => void;
}

// -------------------------------------------------------------
// Procedural Web Audio API Sound Synthesizer (Serene Vibe)
// -------------------------------------------------------------
class MemoryAudio {
  private ctx: AudioContext | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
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
    if (this.droneGain) {
      this.droneGain.gain.setValueAtTime(muted ? 0 : this.volume * 0.1, this.ctx?.currentTime || 0);
    }
  }

  public setVolume(vol: number) {
    this.volume = vol;
    if (this.droneGain) {
      this.droneGain.gain.setValueAtTime(this.isMuted ? 0 : vol * 0.1, this.ctx?.currentTime || 0);
    }
  }

  public startDrone() {
    try {
      this.init();
      if (!this.ctx || this.droneOsc1) return;
      const ctx = this.ctx;

      // Soft base G2 (98Hz)
      this.droneOsc1 = ctx.createOscillator();
      this.droneOsc1.type = "sine";
      this.droneOsc1.frequency.setValueAtTime(98, ctx.currentTime);

      // Major third B2 (123.47Hz)
      this.droneOsc2 = ctx.createOscillator();
      this.droneOsc2.type = "sine";
      this.droneOsc2.frequency.setValueAtTime(123.47, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, ctx.currentTime);

      this.droneGain = ctx.createGain();
      this.droneGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume * 0.1, ctx.currentTime);

      this.droneOsc1.connect(filter);
      this.droneOsc2.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(ctx.destination);

      this.droneOsc1.start();
      this.droneOsc2.start();
    } catch (e) {
      console.warn("Soft drone failed:", e);
    }
  }

  public shiftDroneWarmer(progress: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      // Transition notes from G2/B2 towards C3/E3 (130.81Hz and 164.81Hz) as memories are fixed
      const targetFreq1 = 98 + (130.81 - 98) * (progress / 5);
      const targetFreq2 = 123.47 + (164.81 - 123.47) * (progress / 5);

      if (this.droneOsc1) {
        this.droneOsc1.frequency.exponentialRampToValueAtTime(targetFreq1, now + 2.0);
      }
      if (this.droneOsc2) {
        this.droneOsc2.frequency.exponentialRampToValueAtTime(targetFreq2, now + 2.0);
      }
    } catch (e) {}
  }

  public playSoftChime(frequencies: number[] = [523.25, 659.25, 783.99, 1046.50]) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        const startTime = now + idx * 0.08;
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(this.volume * 0.12, startTime + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.0);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(startTime);
        osc.stop(startTime + 2.1);
      });
    } catch (e) {}
  }

  public playSoftTick() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(700 + Math.random() * 200, ctx.currentTime);
      
      gain.gain.setValueAtTime(this.volume * 0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch (e) {}
  }

  public stopDrone() {
    try {
      if (this.droneOsc1) {
        this.droneOsc1.stop();
        this.droneOsc1.disconnect();
        this.droneOsc1 = null;
      }
      if (this.droneOsc2) {
        this.droneOsc2.stop();
        this.droneOsc2.disconnect();
        this.droneOsc2 = null;
      }
      if (this.droneGain) {
        this.droneGain.disconnect();
        this.droneGain = null;
      }
    } catch (e) {}
  }
}

type Stage = 
  | "LOAD_LOADER"
  | "AURA_INTRO"
  | "RECOVERY_MAP"
  | "REBUILD_LOADING"
  | "REBUILD_KEYWORD"
  | "ENDING";

type FragmentId = 1 | 2 | 3 | 4 | 5;

interface FragmentState {
  1: boolean; // photo
  2: boolean; // text
  3: boolean; // wave
  4: boolean; // timeline
  5: boolean; // stability
}



export default function MemoryRecoveryProtocol({ 
  onComplete, 
  onExit 
}: MemoryRecoveryProtocolProps) {
  const { isMuted, volume } = useAudio();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [stage, setStage] = useState<Stage>("LOAD_LOADER");
  const [fragments, setFragments] = useState<FragmentState>({
    1: false,
    2: false,
    3: false,
    4: false,
    5: false
  });

  const [activeFragment, setActiveFragment] = useState<FragmentId | null>(null);
  const [puzzleReady, setPuzzleReady] = useState(false);

  useEffect(() => {
    setPuzzleReady(false);
  }, [activeFragment]);
  const [timeStr, setTimeStr] = useState("");
  
  // Dialogue/Speech box states
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [displayedSpeech, setDisplayedSpeech] = useState("");
  const [isSpeechTyping, setIsSpeechTyping] = useState(false);

  // Transition & keyword states
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);
  const [recoveryPercent, setRecoveryPercent] = useState(0);
  const [isKeywordPause, setIsKeywordPause] = useState(false);

  // Puzzle-specific states
  // 1. Photo focus
  const [photoFocusVal, setPhotoFocusVal] = useState(10);
  const [photoSolved, setPhotoSolved] = useState(false);

  // 2. Text dusting: tracking cleaned word indices
  const [cleanedWords, setCleanedWords] = useState<Record<number, boolean>>({});

  // 3. Colour Trails (Simon Says)
  const [colorSequence, setColorSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [simonGameState, setSimonGameState] = useState<"idle" | "playing_pattern" | "user_input" | "solved" | "error">("idle");
  const [flashColorIdx, setFlashColorIdx] = useState<number | null>(null);

  const startSimonGame = () => {
    setPlayerSequence([]);
    setSimonGameState("playing_pattern");
    setFlashColorIdx(null);

    const sequence = [
      Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 4)
    ];
    setColorSequence(sequence);

    let step = 0;
    const interval = setInterval(() => {
      setFlashColorIdx(sequence[step]);
      if (synthRef.current) {
        const freqs = [261.63, 329.63, 392.00, 523.25];
        synthRef.current.playSoftChime([freqs[sequence[step]]]);
      }
      
      setTimeout(() => {
        setFlashColorIdx(null);
      }, 550);

      step++;
      if (step >= sequence.length) {
        clearInterval(interval);
        setTimeout(() => {
          setSimonGameState("user_input");
        }, 800);
      }
    }, 1000);
  };

  useEffect(() => {
    if (activeFragment === 3 && puzzleReady) {
      startSimonGame();
    }
  }, [activeFragment, puzzleReady]);

  const handleTileClick = (tileIdx: number) => {
    if (simonGameState !== "user_input") return;

    setFlashColorIdx(tileIdx);
    if (synthRef.current) {
      const freqs = [261.63, 329.63, 392.00, 523.25];
      synthRef.current.playSoftChime([freqs[tileIdx]]);
    }
    setTimeout(() => {
      setFlashColorIdx(null);
    }, 250);

    const nextPlayerSeq = [...playerSequence, tileIdx];
    setPlayerSequence(nextPlayerSeq);

    const currentStep = nextPlayerSeq.length - 1;
    if (nextPlayerSeq[currentStep] !== colorSequence[currentStep]) {
      setSimonGameState("error");
      if (synthRef.current) {
        synthRef.current.playSoftChime([150]);
      }
      setTimeout(() => {
        startSimonGame();
      }, 1500);
      return;
    }

    if (nextPlayerSeq.length === colorSequence.length) {
      setSimonGameState("solved");
      if (synthRef.current) {
        synthRef.current.playSoftChime([523.25, 659.25, 783.99, 1046.50]);
      }
      setTimeout(() => {
        triggerMemoryCompletion(3);
      }, 1500);
    }
  };

  // 4. Memory Match Game
  interface MatchCard {
    uniqueId: string;
    id: string;
    emoji: string;
    title: string;
  }
  const MATCH_PAIRS = [
    { id: "rain_walk", emoji: "🌧️", title: "Rain Walk" },
    { id: "lollipop", emoji: "🍭", title: "Lollipop" },
    { id: "biriyani", emoji: "🍗", title: "Biriyani" },
    { id: "gifts", emoji: "🎁", title: "Gifts" }
  ];
  
  const [matchCards, setMatchCards] = useState<MatchCard[]>([]);
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [matchedCardIds, setMatchedCardIds] = useState<string[]>([]);
  const [showAllPreview, setShowAllPreview] = useState(false);
  const [isProcessingMatch, setIsProcessingMatch] = useState(false);
  const [matchSuccessText, setMatchSuccessText] = useState(false);

  const startMatchGame = () => {
    const cards: MatchCard[] = [];
    MATCH_PAIRS.forEach((pair) => {
      cards.push({ ...pair, uniqueId: `${pair.id}_1` });
      cards.push({ ...pair, uniqueId: `${pair.id}_2` });
    });
    
    // Shuffle
    const shuffled = cards.sort(() => Math.random() - 0.5);
    setMatchCards(shuffled);
    setFlippedCardIds([]);
    setMatchedCardIds([]);
    setIsProcessingMatch(false);
    setMatchSuccessText(false);

    // Briefly reveal all cards for 2 seconds
    setShowAllPreview(true);
    setTimeout(() => {
      setShowAllPreview(false);
    }, 2000);
  };

  useEffect(() => {
    if (activeFragment === 4 && puzzleReady) {
      startMatchGame();
    }
  }, [activeFragment, puzzleReady]);

  const handleCardClick = (uniqueId: string) => {
    if (showAllPreview || isProcessingMatch) return;
    if (flippedCardIds.includes(uniqueId) || matchedCardIds.includes(uniqueId)) return;

    const newFlipped = [...flippedCardIds, uniqueId];
    setFlippedCardIds(newFlipped);

    if (synthRef.current) {
      synthRef.current.playSoftTick();
    }

    if (newFlipped.length === 2) {
      setIsProcessingMatch(true);
      const [firstId, secondId] = newFlipped;
      const firstCard = matchCards.find(c => c.uniqueId === firstId);
      const secondCard = matchCards.find(c => c.uniqueId === secondId);

      if (firstCard && secondCard && firstCard.id === secondCard.id) {
        // MATCH
        setTimeout(() => {
          setMatchedCardIds((prev) => {
            const next = [...prev, firstId, secondId];
            if (synthRef.current) {
              synthRef.current.playSoftChime([392.00, 523.25]);
            }
            if (next.length === matchCards.length) {
              setMatchSuccessText(true);
              setTimeout(() => {
                triggerMemoryCompletion(4);
              }, 1200);
            }
            return next;
          });
          setFlippedCardIds([]);
          setIsProcessingMatch(false);
        }, 300);
      } else {
        // NO MATCH
        setTimeout(() => {
          setFlippedCardIds([]);
          setIsProcessingMatch(false);
        }, 700);
      }
    }
  };

  // 5. Click-and-Hold Stabilization
  const [holdTimer, setHoldTimer] = useState(0);
  const [isHoldingCore, setIsHoldingCore] = useState(false);

  const synthRef = useRef<MemoryAudio | null>(null);

  // Initialize Synth & volume Sync
  useEffect(() => {
    if (!synthRef.current) {
      synthRef.current = new MemoryAudio(isMuted, volume);
    }
  }, []);

  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.setMute(isMuted);
      synthRef.current.setVolume(volume);
    }
  }, [isMuted, volume]);

  // Load progress on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("obp_memory_progress");
      if (saved) {
        try {
          setFragments(JSON.parse(saved));
        } catch (e) {
          console.error("Local storage load failed:", e);
        }
      }
    }
  }, []);

  const getFragmentGuidance = (id: FragmentId) => {
    switch (id) {
      case 1:
        return {
          goal: "Restore the blurred memory photo.",
          whatToDo: "Move the slider until the photo is clear."
        };
      case 2:
        return {
          goal: "Decrypt the document text.",
          whatToDo: "Move your cursor over the text to clean the corruption blocks."
        };
      case 3:
        return {
          goal: "Repeat the color sequence.",
          whatToDo: "Watch the flashing pattern and click the colors in the same order."
        };
      case 4:
        return {
          goal: "Recover corrupted memories by matching memory fragments.",
          whatToDo: "Flip cards to find the matching memories."
        };
      case 5:
        return {
          goal: "Stabilize the core.",
          whatToDo: "Press and hold the core button until fully charged."
        };
      default:
        return { goal: "", whatToDo: "" };
    }
  };

  const getAuraPuzzleHelp = () => {
    if (activeFragment === 1) {
      if (photoSolved) return "Perfect! The photograph is crystal clear.";
      if (photoFocusVal > 80) return "Almost there! Keep sliding to focus.";
      return "Slide the dial to clear up the image.";
    }
    if (activeFragment === 2) {
      const wordsCount = Object.keys(cleanedWords).length;
      if (wordsCount === TEXT_WORDS.length) return "Splendid! The document is fully decrypted.";
      if (wordsCount > TEXT_WORDS.length / 2) return "Great! Almost readable now.";
      return "Wipe away the corruption blocks.";
    }
    if (activeFragment === 3) {
      if (simonGameState === "solved") return "Wonderful! The color memory is restored.";
      if (simonGameState === "playing_pattern") return "Watch the flashing pattern carefully...";
      if (simonGameState === "error") return "Oops! Let's watch the pattern again.";
      return "Click the tiles in the correct order.";
    }
    if (activeFragment === 4) {
      const matchedPairs = matchedCardIds.length / 2;
      if (matchedPairs === 4) return "Memory restored successfully.";
      if (matchedPairs === 3) return "Only one pair left.";
      if (matchedPairs > 0) return "Great! Two memories restored.";
      return "Find the matching memories.";
    }
    if (activeFragment === 5) {
      if (holdTimer >= 100) return "Archive core stabilized successfully!";
      if (isHoldingCore) return "Charging... Hold steady!";
      return "Hold down the core to stabilize the connection.";
    }
    return "Decrypting sector...";
  };

  // Save progress
  const saveProgress = (updated: FragmentState) => {
    setFragments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("obp_memory_progress", JSON.stringify(updated));
    }
  };

  // Clock Telemetry
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setTimeStr(
        d.toLocaleTimeString("en-US", {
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
      const tStart = setTimeout(() => {
        if (synthRef.current) {
          synthRef.current.startDrone();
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
    const speed = prefersReducedMotion ? 10 : 35;

    speechTimerRef.current = setInterval(() => {
      if (charIdx < text.length) {
        const char = text[charIdx];
        setDisplayedSpeech((prev) => prev + char);
        if (synthRef.current && Math.random() < 0.3) {
          synthRef.current.playSoftTick();
        }
        charIdx++;
      } else {
        setIsSpeechTyping(false);
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      }
    }, speed);
  };

  const AURA_INTRO_DIALOGUES = [
    { text: "We unlocked the archive, but the memory data is corrupted.", speaker: "AURA" },
    { text: "We need to recover all 5 memory sectors using the reconstruction deck.", speaker: "AURA" },
    { text: "Completing this will fully restore the owner's memories. Let's work together!", speaker: "AURA" }
  ];

  useEffect(() => {
    if (stage === "AURA_INTRO") {
      startDialogueType(AURA_INTRO_DIALOGUES[dialogueIndex].text);
    }
  }, [stage, dialogueIndex]);

  const handleNextDialogue = () => {
    if (isSpeechTyping) {
      if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      setDisplayedSpeech(AURA_INTRO_DIALOGUES[dialogueIndex].text);
      setIsSpeechTyping(false);
      return;
    }

    if (dialogueIndex < AURA_INTRO_DIALOGUES.length - 1) {
      setDialogueIndex((prev) => prev + 1);
    } else {
      setStage("RECOVERY_MAP");
      setDialogueIndex(0);
    }
  };

  const completedCount = () => {
    return Object.values(fragments).filter(Boolean).length;
  };

  // Evolving Theme styling parameters
  const getThemeColor = () => {
    const count = completedCount();
    if (count <= 1) return "#06B6D4"; // Cyan
    if (count <= 3) return "#C084FC"; // Soft Purple
    return "#F59E0B"; // Gold
  };

  const getThemeGlow = () => {
    const count = completedCount();
    if (count <= 1) return "shadow-[0_0_20px_rgba(6,182,212,0.15)] border-cyan-500/10";
    if (count <= 3) return "shadow-[0_0_20px_rgba(192,132,252,0.15)] border-purple-500/20";
    return "shadow-[0_0_20px_rgba(245,158,11,0.15)] border-amber-500/20";
  };

  const getThemeText = () => {
    const count = completedCount();
    if (count <= 1) return "text-cyan-400";
    if (count <= 3) return "text-purple-300";
    return "text-amber-300";
  };

  const getThemeBg = () => {
    const count = completedCount();
    if (count <= 1) return "bg-cyan-950/20";
    if (count <= 3) return "bg-purple-950/20";
    return "bg-amber-950/20";
  };

  // AURA Reflective Dialogue based on recovery progress
  const getAuraStatusText = () => {
    const count = completedCount();
    if (count === 0) return "This archive remains unidentified.";
    if (count === 1) return "Analyzing memory fragments... The data density is sparse.";
    if (count === 2) return "These recovered fragments... They are unusually emotional.";
    if (count === 3) return "I have never encountered archived data structured in this way.";
    if (count === 4) return "Scanning secondary sub-nodes... Owner profile decryption has begun.";
    return "I no longer believe this archive belongs to a research organization. It feels... personal.";
  };

  // -------------------------------------------------------------
  // Cinematic Word Reveal Flow
  // -------------------------------------------------------------
  const KEYWORDS = {
    1: "LAUGHTER",
    2: "COURAGE",
    3: "CURIOSITY",
    4: "KINDNESS",
    5: "FRIENDSHIP"
  };

  const triggerMemoryCompletion = (id: FragmentId) => {
    setActiveFragment(null);
    setStage("REBUILD_LOADING");
    setRecoveryPercent(0);

    // Slowly increment progress bar
    let percent = 0;
    const interval = setInterval(() => {
      percent += 20;
      setRecoveryPercent(percent);
      if (synthRef.current) {
        synthRef.current.playSoftTick();
      }

      if (percent >= 100) {
        clearInterval(interval);
        
        // Show keyword stage
        setTimeout(() => {
          setActiveKeyword(KEYWORDS[id]);
          setStage("REBUILD_KEYWORD");
          setIsKeywordPause(true);
          
          if (synthRef.current) {
            synthRef.current.playSoftChime();
          }

          // Complete fragment in state
          const updated = { ...fragments, [id]: true };
          saveProgress(updated);

          // Evolve drone pitch warmer
          if (synthRef.current) {
            const count = Object.values(updated).filter(Boolean).length;
            synthRef.current.shiftDroneWarmer(count);
          }

          // 3.5 second silence period
          setTimeout(() => {
            setIsKeywordPause(false);
          }, 3500);
        }, 600);
      }
    }, 450);
  };

  const handleFinishKeywordStage = () => {
    setStage("RECOVERY_MAP");
    setActiveKeyword(null);
    
    // Reset specific puzzle states
    setPhotoFocusVal(10);
    setPhotoSolved(false);
    setCleanedWords({});
    setColorSequence([]);
    setPlayerSequence([]);
    setSimonGameState("idle");
    setFlashColorIdx(null);
    setHoldTimer(0);
    setMatchCards([]);
    setFlippedCardIds([]);
    setMatchedCardIds([]);
    setMatchSuccessText(false);

    // Check if all 5 completed, transition to ending
    const allDone = Object.values(fragments).every(Boolean);
    if (allDone) {
      setTimeout(() => {
        setStage("ENDING");
      }, 1000);
    }
  };

  // -------------------------------------------------------------
  // Photo Focus Slider Puzzle (Fragment 1)
  // -------------------------------------------------------------
  const handlePhotoSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (photoSolved) return;
    const val = parseInt(e.target.value);
    setPhotoFocusVal(val);

    if (synthRef.current && Math.random() < 0.15) {
      synthRef.current.playSoftTick();
    }

    if (val >= 96) {
      setPhotoSolved(true);
      if (synthRef.current) {
        synthRef.current.playSoftChime([392, 493.88, 587.33]); // G chord
      }
      setTimeout(() => {
        triggerMemoryCompletion(1);
      }, 1500);
    }
  };

  // -------------------------------------------------------------
  // Text Dusting Sweep Puzzle (Fragment 2)
  // -------------------------------------------------------------
  const TEXT_WORDS = [
    "We", "sat", "by", "the", "lake", "for", "hours.",
    "Nobody", "spoke.", "We", "didn't", "need", "to.",
    "We", "were", "just...", "happy."
  ];

  const handleWordDust = (idx: number) => {
    if (cleanedWords[idx]) return;
    
    setCleanedWords((prev) => {
      const next = { ...prev, [idx]: true };
      if (synthRef.current) {
        synthRef.current.playSoftTick();
      }

      // Check if all words are cleaned
      if (Object.keys(next).length === TEXT_WORDS.length) {
        if (synthRef.current) {
          synthRef.current.playSoftChime([440, 554.37, 659.25]); // A chord
        }
        setTimeout(() => {
          triggerMemoryCompletion(2);
        }, 1500);
      }
      return next;
    });
  };

  // -------------------------------------------------------------
  // Colour Trails (Simon Says) - Handled dynamically in state
  // -------------------------------------------------------------

  // -------------------------------------------------------------
  const STAGES_NODES = [
    { id: 1, label: "01: First Meeting", x: 45, y: 35 },
    { id: 2, label: "02: Shared Secrets", x: 135, y: 75 },
    { id: 3, label: "03: Through the Rain", x: 105, y: 155 },
    { id: 4, label: "04: A Quiet Promise", x: 215, y: 125 },
    { id: 5, label: "05: Into the Light", x: 265, y: 45 }
  ];

  // -------------------------------------------------------------
  // Memory Match Concentration Puzzle (Fragment 4) - Handled in state
  // -------------------------------------------------------------

  // -------------------------------------------------------------
  // Click-and-Hold Stabilization Puzzle (Fragment 5)
  // -------------------------------------------------------------
  const stabilizationTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isHoldingCore) {
      stabilizationTimerRef.current = setInterval(() => {
        setHoldTimer((prev) => {
          const next = prev + 5;
          if (synthRef.current && Math.random() < 0.25) {
            synthRef.current.playSoftTick();
          }

          if (next >= 100) {
            if (stabilizationTimerRef.current) clearInterval(stabilizationTimerRef.current);
            setIsHoldingCore(false);
            if (synthRef.current) {
              synthRef.current.playSoftChime([587.33, 739.99, 880]); // D chord
            }
            setTimeout(() => {
              triggerMemoryCompletion(5);
            }, 1200);
            return 100;
          }
          return next;
        });
      }, 200);
    } else {
      if (stabilizationTimerRef.current) {
        clearInterval(stabilizationTimerRef.current);
      }
      setHoldTimer(0);
    }

    return () => {
      if (stabilizationTimerRef.current) clearInterval(stabilizationTimerRef.current);
    };
  }, [isHoldingCore]);

  // Clean ambient drone on unmount
  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.stopDrone();
      }
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between w-full h-full relative bg-[#030712] font-mono text-xs text-left select-none overflow-hidden">
      
      {/* 1. LOAD LOADER STAGE */}
      <AnimatePresence>
        {stage === "LOAD_LOADER" && (
          <motion.div 
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center select-none"
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-[#a78bfa]/50 text-xs font-bold tracking-[0.4em] uppercase animate-pulse">
                ARCHIVE RECOVERY DIVISION
              </h2>
              <h1 className="font-orbitron text-lg md:text-xl font-bold text-white tracking-[0.2em] uppercase">
                Loading Memory Reconstruction Engine...
              </h1>
              <div className="w-48 h-[1px] bg-purple-500/20 rounded mt-6 animate-pulse" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. HUD HEADER */}
      <header className="w-full bg-[#111827]/40 backdrop-blur-md border-b border-gray-900 px-6 py-3.5 flex flex-col md:flex-row justify-between items-center z-40 relative">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#a78bfa]/40 to-transparent" />

        <div className="flex items-center space-x-2.5">
          <Heart className="w-4 h-4 text-purple-400 animate-pulse" />
          <div className="flex flex-col text-left">
            <span className="font-orbitron font-extrabold text-[9px] tracking-[0.25em] text-purple-400">
              MEMORY DECRYPT // ARCHIVE_03
            </span>
            <span className="font-orbitron font-black text-xs tracking-[0.15em] text-white">
              MEMORY RECOVERY PROTOCOL
            </span>
          </div>
        </div>

        {stage === "RECOVERY_MAP" && (
          <div className="flex items-center space-x-3 px-4 py-1 bg-purple-950/20 border border-purple-500/10 rounded font-orbitron font-bold text-[10px] text-purple-300 tracking-wider">
            <span>SECTORS RECOVERED:</span>
            <span className="text-white tracking-widest drop-shadow-[0_0_5px_rgba(167,139,250,0.5)]">
              {completedCount()} / 5
            </span>
          </div>
        )}

        <div className="flex items-center space-x-6 text-xs text-purple-400">
          <div className="flex items-center space-x-1.5" title="Network Link">
            <Wifi className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-purple-300/80">SECURE LINK</span>
          </div>
          <div className="flex items-center space-x-1.5" title="Archive Capacity">
            <Battery className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-[9px] uppercase font-bold text-purple-300/80">100% SECURE</span>
          </div>
          <button 
            onClick={onExit}
            className="px-2.5 py-1 text-[9px] text-purple-300 hover:text-white bg-purple-950/20 hover:bg-purple-600/20 border border-purple-500/20 hover:border-purple-400 rounded uppercase font-bold transition-all cursor-pointer"
          >
            Suspend Archive
          </button>
          <div className="bg-purple-950/20 border border-purple-500/15 rounded px-2 py-0.5 text-[10px] font-bold text-white tracking-widest">
            {timeStr || "00:00:00"}
          </div>
        </div>
      </header>

      {/* 3. DIALOGUE INTRO STAGE */}
      {stage === "AURA_INTRO" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black/40 relative z-20">
          <div className="absolute inset-0 cyber-grid opacity-5 pointer-events-none" />
          
          <div className="w-full max-w-lg bg-gray-950/70 border border-purple-500/10 rounded-lg p-6 flex flex-col justify-between min-h-[220px] shadow-lg relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-purple-500/40 uppercase tracking-widest font-bold">
              TRANSMISSION UPLINK
            </div>
            
            <div className="flex items-start space-x-4 mt-4">
              <div className="w-16 h-16 rounded bg-purple-950/20 border border-purple-500/20 flex items-center justify-center flex-shrink-0 relative overflow-hidden select-none">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none" />
                <motion.div
                  className="w-7 h-7 rounded-full border border-purple-400 flex items-center justify-center shadow-[0_0_8px_#c084fc]"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 3.0, repeat: Infinity }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
                </motion.div>
              </div>

              <div className="flex-1 flex flex-col text-left">
                <span className="text-[10px] text-purple-400 font-orbitron uppercase font-bold tracking-wider mb-1">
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
                onClick={handleNextDialogue}
                className="px-5 py-2.5 bg-purple-950/20 hover:bg-purple-500/20 border-2 border-purple-500 hover:border-purple-400 text-purple-300 font-orbitron font-extrabold uppercase tracking-widest text-[10px] rounded transition-all cursor-pointer shadow-[0_0_12px_rgba(167,139,250,0.15)] hover:shadow-[0_0_20px_rgba(167,139,250,0.35)] scale-102"
              >
                {isSpeechTyping ? "Skip Typing" : dialogueIndex < AURA_INTRO_DIALOGUES.length - 1 ? "Next" : "Assist AURA"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. WORKSPACE STAGE */}
      {activeFragment !== null && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black/40 z-20">
          <div className="w-full max-w-xl bg-gray-950/80 border border-purple-500/10 rounded-lg p-6 min-h-[350px] flex flex-col justify-between shadow-xl relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-purple-500/40 uppercase tracking-widest font-bold">
              tactile restoration deck
            </div>

            {activeFragment !== null && !puzzleReady && !fragments[activeFragment] && (
              <motion.div
                key="guidance-overlay"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-between space-y-4 mt-4"
              >
                <div className="space-y-4 text-left border-l-2 border-purple-500 pl-4 font-mono">
                  <div className="text-[10px] text-purple-500/50 uppercase tracking-[0.2em] font-bold">
                    Sector Guidance // SECTOR_0{activeFragment}
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    <span className="text-gray-300 text-xs">{getFragmentGuidance(activeFragment).goal}</span>
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    <span className="text-gray-300 text-xs">{getFragmentGuidance(activeFragment).whatToDo}</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-center space-x-3">
                  <button
                    onClick={() => setActiveFragment(null)}
                    className="flex-1 py-3.5 bg-gray-950/20 hover:bg-gray-800/20 border border-gray-800 text-gray-400 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => {
                      if (synthRef.current) synthRef.current.playSoftTick();
                      setPuzzleReady(true);
                    }}
                    className="flex-1 py-3.5 bg-purple-950/20 hover:bg-purple-500/20 border-2 border-purple-500 text-white font-orbitron font-black tracking-[0.2em] uppercase rounded text-xs transition-all cursor-pointer shadow-[0_0_15px_rgba(167,139,250,0.25)] scale-102"
                  >
                    Start
                  </button>
                </div>
              </motion.div>
            )}

            {/* AURA Help Bar */}
            {activeFragment !== null && puzzleReady && (
              <div className="w-full bg-purple-950/20 border border-purple-500/10 rounded p-3 flex items-center space-x-3 mt-4">
                <div className="w-8 h-8 rounded bg-purple-950/40 border border-purple-500/30 flex items-center justify-center flex-shrink-0 relative overflow-hidden select-none">
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none" />
                  <motion.div
                    className="w-4 h-4 rounded-full border border-purple-400 flex items-center justify-center"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 3.0, repeat: Infinity }}
                  >
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                  </motion.div>
                </div>
                <div className="flex-1 text-left min-w-0 font-mono">
                  <span className="text-[8px] text-purple-400 font-orbitron uppercase font-bold tracking-wider block mb-0.5">AURA Assistant</span>
                  <p className="text-gray-200 text-[10px] italic leading-normal font-sans">
                    "{getAuraPuzzleHelp()}"
                  </p>
                </div>
              </div>
            )}

            {/* A. PHOTO FOCUS WORKSPACE */}
            {activeFragment === 1 && (puzzleReady || fragments[1]) && (
              <div className="flex-1 flex flex-col justify-between mt-4">
                {/* Goal / What to do details */}
                <div className="bg-purple-950/20 border border-purple-500/10 rounded p-3 text-left space-y-2 font-mono text-[10px] text-purple-300">
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    Restore the blurred memory photo.
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    Move the slider until the photo is clear.
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-4 space-y-4">
                  {/* Photo drawing */}
                  <div 
                    className="w-48 h-36 bg-black/60 rounded border border-purple-500/10 relative overflow-hidden flex items-center justify-center select-none"
                    style={{
                      boxShadow: "inset 0 0 10px rgba(0,0,0,0.8)"
                    }}
                  >
                    {/* SVG Graphic (obscured photo layout) */}
                    <svg className="w-full h-full" viewBox="0 0 200 150">
                      {/* Sunset Sky backdrop */}
                      <defs>
                        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.2" />
                        </radialGradient>

                        {/* Dynamic Blur Filter */}
                        <filter id="photo-blur">
                          <feGaussianBlur stdDeviation={(100 - photoFocusVal) / 8} />
                        </filter>
                      </defs>

                      <g filter="url(#photo-blur)">
                        <rect width="200" height="150" fill="url(#sun-glow)" />

                        {/* Tree Silhouette */}
                        <path d="M 150,150 L 150,100 C 150,80 135,70 145,50 C 155,30 185,40 180,60 C 175,70 160,80 160,100 Z" fill="#1e1b4b" />
                        
                        {/* Two figures under the tree silhouette */}
                        <circle cx="105" cy="112" r="6" fill="#1e1b4b" />
                        <path d="M 105,118 C 98,118 95,130 95,150 L 115,150 C 115,130 112,118 105,118 Z" fill="#1e1b4b" />
                        
                        <circle cx="120" cy="116" r="5" fill="#1e1b4b" />
                        <path d="M 120,121 C 115,121 112,132 112,150 L 128,150 C 128,132 125,121 120,121 Z" fill="#1e1b4b" />
                      </g>
                    </svg>

                    {/* Glitch Overlay (Noise line sweeps) */}
                    {!photoSolved && (
                      <div 
                        className="absolute inset-0 bg-[#06B6D4]/5 pointer-events-none"
                        style={{
                          opacity: (100 - photoFocusVal) / 100,
                          backgroundImage: "repeating-linear-gradient(transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)"
                        }}
                      />
                    )}

                    {photoSolved && (
                      <div className="absolute inset-0 bg-yellow-500/5 animate-pulse pointer-events-none" />
                    )}
                  </div>

                  {/* Slider */}
                  <div className="w-full max-w-xs flex flex-col space-y-1.5">
                    <input 
                      type="range"
                      min="10"
                      max="100"
                      value={photoFocusVal}
                      onChange={handlePhotoSliderChange}
                      disabled={photoSolved}
                      className="w-full h-1.5 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <div className="flex justify-between text-[8px] text-gray-500 uppercase tracking-widest font-bold">
                      <span>Coarse Blur</span>
                      <span className={photoSolved ? "text-emerald-400 font-bold" : "text-purple-300"}>
                        {photoSolved ? "Focused" : `${photoFocusVal}%`}
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveFragment(null)}
                  className="w-full py-3 border border-purple-500/20 bg-purple-950/10 hover:bg-purple-950/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                >
                  Return to Archive
                </button>
              </div>
            )}

            {/* B. TEXT DUSTING WORKSPACE */}
            {activeFragment === 2 && (puzzleReady || fragments[2]) && (
              <div className="flex-1 flex flex-col justify-between mt-4">
                {/* Goal / What to do details */}
                <div className="bg-purple-950/20 border border-purple-500/10 rounded p-3 text-left space-y-2 font-mono text-[10px] text-purple-300">
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    Decrypt the document text.
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    Move your cursor over the text to clean the corruption blocks.
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-5">
                  <div className="max-w-md w-full bg-black/60 border border-purple-500/10 rounded p-4 min-h-[90px] flex flex-wrap gap-x-1.5 gap-y-2 justify-center items-center font-mono leading-relaxed select-none relative overflow-hidden">
                    
                    {/* Glowing brush overlay in background */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_var(--x,50%)_var(--y,50%),rgba(192,132,252,0.06)_0%,transparent_50%)] pointer-events-none" />

                    {TEXT_WORDS.map((word, idx) => {
                      const isClean = cleanedWords[idx];
                      
                      // Glitch symbol replacement generator
                      const glitchedWord = word.split("").map(() => ["#", "%", "*", "&", "@", "?", "!"][Math.floor(Math.random() * 7)]).join("");

                      return (
                        <span
                          key={idx}
                          onMouseEnter={() => handleWordDust(idx)}
                          onTouchStart={() => handleWordDust(idx)}
                          className={`text-xs px-1 py-0.5 rounded cursor-cell transition-all duration-500 ${isClean ? "text-amber-300 bg-amber-500/5 shadow-[0_0_5px_rgba(245,158,11,0.2)]" : "text-purple-500/50 hover:text-purple-300"}`}
                        >
                          {isClean ? word : glitchedWord}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <button 
                  onClick={() => setActiveFragment(null)}
                  className="w-full py-3 border border-purple-500/20 bg-purple-950/10 hover:bg-purple-950/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                >
                  Return to Archive
                </button>
              </div>
            )}

            {/* C. COLOUR TRAILS WORKSPACE */}
            {activeFragment === 3 && (puzzleReady || fragments[3]) && (
              <div className="flex-1 flex flex-col justify-between mt-4">
                {/* Goal / What to do details */}
                <div className="bg-purple-950/20 border border-purple-500/10 rounded p-3 text-left space-y-2 font-mono text-[10px] text-purple-300">
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    Repeat the color sequence.
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    Watch the flashing pattern and click the colors in the same order.
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3.5 w-44 h-44">
                    {/* Red Tile */}
                    <button
                      disabled={simonGameState !== "user_input"}
                      onClick={() => handleTileClick(0)}
                      className={`rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        flashColorIdx === 0
                          ? "bg-red-500 border-white shadow-[0_0_20px_rgba(239,68,68,0.85)] scale-98"
                          : "bg-red-950/30 border-red-500/20 hover:border-red-500/40 active:scale-95"
                      }`}
                    />
                    {/* Blue Tile */}
                    <button
                      disabled={simonGameState !== "user_input"}
                      onClick={() => handleTileClick(1)}
                      className={`rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        flashColorIdx === 1
                          ? "bg-blue-500 border-white shadow-[0_0_20px_rgba(59,130,246,0.85)] scale-98"
                          : "bg-blue-950/30 border-blue-500/20 hover:border-blue-500/40 active:scale-95"
                      }`}
                    />
                    {/* Green Tile */}
                    <button
                      disabled={simonGameState !== "user_input"}
                      onClick={() => handleTileClick(2)}
                      className={`rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        flashColorIdx === 2
                          ? "bg-green-500 border-white shadow-[0_0_20px_rgba(16,185,129,0.85)] scale-98"
                          : "bg-green-950/30 border-green-500/20 hover:border-green-500/40 active:scale-95"
                      }`}
                    />
                    {/* Yellow Tile */}
                    <button
                      disabled={simonGameState !== "user_input"}
                      onClick={() => handleTileClick(3)}
                      className={`rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        flashColorIdx === 3
                          ? "bg-yellow-500 border-white shadow-[0_0_20px_rgba(245,158,11,0.85)] scale-98"
                          : "bg-yellow-950/30 border-yellow-500/20 hover:border-yellow-500/40 active:scale-95"
                      }`}
                    />
                  </div>

                  <div className="text-[9px] font-bold tracking-widest text-center select-none uppercase font-mono h-4">
                    {simonGameState === "playing_pattern" && (
                      <span className="text-purple-400 animate-pulse">Playing pattern...</span>
                    )}
                    {simonGameState === "user_input" && (
                      <span className="text-emerald-400 font-extrabold animate-pulse">Repeat sequence!</span>
                    )}
                    {simonGameState === "error" && (
                      <span className="text-red-500 font-extrabold animate-bounce">Incorrect sequence!</span>
                    )}
                    {simonGameState === "solved" && (
                      <span className="text-emerald-400 font-extrabold uppercase">Reconstructed!</span>
                    )}
                  </div>
                </div>

                <button 
                  onClick={() => setActiveFragment(null)}
                  className="w-full py-3 border border-purple-500/20 bg-purple-950/10 hover:bg-purple-950/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                >
                  Return to Archive
                </button>
              </div>
            )}

            {/* D. MEMORY MATCH WORKSPACE */}
            {activeFragment === 4 && (puzzleReady || fragments[4]) && (
              <div className="flex-1 flex flex-col justify-between mt-4 relative">
                {/* Goal / What to do details */}
                <div className="bg-purple-950/20 border border-purple-500/10 rounded p-3 text-left space-y-2 font-mono text-[10px] text-purple-300">
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    Recover corrupted memories by matching memory fragments.
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    Flip cards to find the matching memories.
                  </div>
                </div>

                {/* Grid container: absolute centering of the success banner overlay if solved */}
                <div className="flex-1 flex flex-col items-center justify-center py-4 relative min-h-[220px]">
                  {matchSuccessText && (
                    <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center rounded border border-emerald-500/30 z-30 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
                      <div className="flex items-center space-x-2 text-emerald-400 font-orbitron font-black text-xs tracking-widest uppercase animate-pulse">
                        <CheckCircle className="w-5 h-5 animate-bounce" />
                        <span>✓ Memory Restored</span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-2.5 w-full max-w-sm aspect-[4/2]">
                    {matchCards.map((card) => {
                      const isFlipped = showAllPreview || flippedCardIds.includes(card.uniqueId) || matchedCardIds.includes(card.uniqueId);
                      const isMatched = matchedCardIds.includes(card.uniqueId);

                      return (
                        <button
                          key={card.uniqueId}
                          disabled={showAllPreview || isProcessingMatch || isMatched || flippedCardIds.includes(card.uniqueId)}
                          onClick={() => handleCardClick(card.uniqueId)}
                          className="relative w-full h-[85px] focus:outline-none group cursor-pointer"
                          style={{ perspective: "1000px" }}
                        >
                          <div
                            style={{
                              transformStyle: "preserve-3d",
                              transition: "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                            }}
                            className="w-full h-full relative"
                          >
                            {/* Card Back (Face Down) */}
                            <div
                              style={{ backfaceVisibility: "hidden" }}
                              className="absolute inset-0 bg-gray-900 border border-purple-500/20 rounded flex items-center justify-center text-purple-500/40 group-hover:border-purple-500/50 hover:shadow-[0_0_12px_rgba(168,85,247,0.25)] transition-all duration-300"
                            >
                              <span className="text-lg font-orbitron font-extrabold select-none">?</span>
                            </div>

                            {/* Card Front (Face Up) */}
                            <div
                              style={{
                                backfaceVisibility: "hidden",
                                transform: "rotateY(180deg)",
                              }}
                              className={`absolute inset-0 border rounded flex flex-col items-center justify-center p-1 bg-gray-950/90 text-purple-200 transition-all duration-300 ${
                                isMatched
                                  ? "border-emerald-500/60 bg-emerald-950/15 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]"
                                  : "border-purple-500 bg-purple-950/10 shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                              }`}
                            >
                              <span className="text-2xl select-none mb-0.5">{card.emoji}</span>
                              <span className="text-[7.5px] font-orbitron font-extrabold tracking-wider uppercase text-center truncate w-full select-none">
                                {card.title}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button 
                  onClick={() => setActiveFragment(null)}
                  className="w-full py-3 border border-purple-500/20 bg-purple-950/10 hover:bg-purple-950/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                >
                  Return to Archive
                </button>
              </div>
            )}

            {/* E. CORE STABILIZATION BREATHING CORE */}
            {activeFragment === 5 && (puzzleReady || fragments[5]) && (
              <div className="flex-1 flex flex-col justify-between mt-4">
                {/* Goal / What to do details */}
                <div className="bg-purple-950/20 border border-purple-500/10 rounded p-3 text-left space-y-2 font-mono text-[10px] text-purple-300">
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">Goal</span>
                    Stabilize the core.
                  </div>
                  <div>
                    <span className="font-bold text-white block uppercase text-[10px] tracking-wide mb-0.5">What to do</span>
                    Press and hold the core button until fully charged.
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-4 space-y-4">
                  {/* Glowing Core Orb */}
                  <div 
                    onMouseDown={() => setIsHoldingCore(true)}
                    onMouseUp={() => setIsHoldingCore(false)}
                    onTouchStart={() => setIsHoldingCore(true)}
                    onTouchEnd={() => setIsHoldingCore(false)}
                    className="w-24 h-24 rounded-full bg-purple-950/20 border border-purple-500/30 flex items-center justify-center cursor-pointer relative overflow-hidden select-none active:scale-95 transition-all"
                    style={{
                      boxShadow: "0 0 20px rgba(167,139,250,0.1)"
                    }}
                  >
                    <motion.div
                      className="w-12 h-12 rounded-full bg-purple-500 shadow-[0_0_15px_#a78bfa] flex items-center justify-center text-[8px] font-bold text-white font-orbitron uppercase text-center"
                      animate={prefersReducedMotion ? {} : {
                        scale: isHoldingCore ? [1, 1.25, 1] : [1, 1.1, 1]
                      }}
                      transition={{
                        duration: isHoldingCore ? 1.0 : 2.5,
                        repeat: Infinity
                      }}
                    >
                      {isHoldingCore ? "HOLD" : "STABIL"}
                    </motion.div>

                    {/* Expanding light ripples on holding */}
                    {isHoldingCore && (
                      <div className="absolute inset-0 border border-purple-400 rounded-full animate-ping opacity-60" />
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="w-full max-w-xs flex flex-col space-y-1">
                    <div className="bg-gray-900 h-1.5 rounded overflow-hidden">
                      <div className="bg-purple-500 h-full transition-all duration-200" style={{ width: `${holdTimer}%` }} />
                    </div>
                    <div className="flex justify-between text-[7px] text-gray-500 uppercase tracking-widest font-bold font-mono">
                      <span>Stabilization progress</span>
                      <span>{holdTimer}%</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveFragment(null)}
                  className="w-full py-3 border border-purple-500/20 bg-purple-950/10 hover:bg-purple-950/20 rounded uppercase text-xs font-bold text-center cursor-pointer transition-all"
                >
                  Return to Archive
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* 5. REBUILD PROGRESS LOAD STAGE */}
      {stage === "REBUILD_LOADING" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black z-30 font-mono text-purple-400">
          <div className="w-full max-w-md bg-gray-950/80 border border-purple-500/25 rounded-lg p-6 space-y-4 shadow-lg text-center relative tech-clip">
            <h3 className="font-orbitron font-bold text-white uppercase tracking-wider text-xs">
              Rebuilding Memory Sector
            </h3>
            
            <div className="space-y-2 border-t border-purple-500/10 pt-4 mt-2">
              <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold">
                <span>RECONSTRUCTING DATA INDEXES...</span>
                <span>{recoveryPercent}%</span>
              </div>
              <div className="bg-gray-900 h-2 rounded overflow-hidden">
                <div className="bg-purple-500 h-full" style={{ width: `${recoveryPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. REBUILD KEYWORD (3.5s silent pause) STAGE */}
      {stage === "REBUILD_KEYWORD" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black z-30 font-mono">
          <div className="w-full max-w-sm bg-gray-950/80 border border-amber-500/20 rounded-lg p-8 space-y-6 text-center relative tech-clip select-none shadow-[0_0_30px_rgba(245,158,11,0.08)]">
            <div className="absolute top-2 left-2 text-[8px] text-amber-500/30 uppercase tracking-widest font-bold">
              [ Sector reconstruction success ]
            </div>

            <div className="py-6 space-y-4">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Recovered Keyword:</span>
              <motion.h1 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-2xl font-black text-amber-400 tracking-[0.3em] font-orbitron uppercase drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]"
              >
                {activeKeyword}
              </motion.h1>
            </div>

            <div className="flex justify-center border-t border-gray-900 pt-4 mt-2 h-10 items-center">
              {isKeywordPause ? (
                <div className="flex items-center space-x-2 text-gray-600 font-bold text-[8.5px] uppercase tracking-widest animate-pulse">
                  <span className="w-1.5 h-1.5 bg-gray-600 rounded-full animate-ping" />
                  <span>Absorbing memory fragment...</span>
                </div>
              ) : (
                <button
                  onClick={handleFinishKeywordStage}
                  className="px-5 py-1.5 bg-amber-950/20 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400 text-amber-400 font-orbitron font-bold uppercase tracking-widest text-[9.5px] rounded transition-all cursor-pointer tech-clip-sm"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. MAP VIEW ORBITAL SECTOR GRID */}
      {stage === "RECOVERY_MAP" && (
        <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-y-auto lg:overflow-hidden relative z-20">
          
          {/* LEFT SIDEBAR: Visual Evolving Archive Core & Status (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-gray-950/40 border border-gray-900 rounded-lg p-5 relative overflow-hidden shadow-md">
            
            {/* Background elements */}
            <div className="absolute inset-0 bg-black/40 pointer-events-none" />

            <div className="absolute inset-0 opacity-5 pointer-events-none cyber-grid" />

            {/* Central Holographic Archive representation */}
            <div className="flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
              
              {/* Floating Orbit Node SVG */}
              <svg className="w-64 h-64" viewBox="0 0 200 200">
                {/* Evolving Core Circles (shifting colors) */}
                <circle cx="100" cy="100" r="50" fill="none" stroke={getThemeColor()} strokeWidth="1" opacity="0.1" />
                <circle cx="100" cy="100" r="35" fill="none" stroke={getThemeColor()} strokeWidth="1.5" opacity="0.2" className="animate-pulse" />
                
                {/* Core particle nodes */}
                <circle cx="100" cy="100" r="15" fill={getThemeColor()} opacity="0.3" style={{ filter: `drop-shadow(0 0 8px ${getThemeColor()})` }} />

                {/* Nodes orbiting in SVG */}
                {STAGES_NODES.map((node, index) => {
                  const id = (index + 1) as FragmentId;
                  const isDone = fragments[id];
                  // Calculate orbital position
                  const angle = (index * 2 * Math.PI) / 5;
                  const radius = 68;
                  const cx = 100 + radius * Math.cos(angle);
                  const cy = 100 + radius * Math.sin(angle);

                  return (
                    <g 
                      key={id} 
                      className="cursor-pointer group"
                      onClick={() => !isDone && setActiveFragment(id)}
                    >
                      <circle 
                        cx={cx} cy={cy} r="10" 
                        fill={isDone ? "#f59e0b" : "#1f2937"} 
                        stroke={isDone ? "#f59e0b" : getThemeColor()} 
                        strokeWidth="1.5" 
                        opacity="0.85"
                        style={{
                          filter: isDone ? "drop-shadow(0 0 5px #f59e0b)" : "none"
                        }}
                      />
                      <circle 
                        cx={cx} cy={cy} r="6" 
                        fill={isDone ? "transparent" : getThemeColor()} 
                        opacity={isDone ? 0 : 0.6}
                      />
                      {/* Node index */}
                      <text 
                        x={cx} y={cy + 3.5} 
                        fill={isDone ? "#000" : "#fff"} 
                        fontSize="8" 
                        fontWeight="bold" 
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {id}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-4 px-3 py-1 bg-black/85 border border-purple-500/10 rounded flex items-center space-x-1.5 font-bold uppercase tracking-wider text-[9px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                <span>ARCHIVE PROFILE CODE: SECT-78</span>
                <span className="text-gray-500">|</span>
                <span className="text-purple-300">
                  {completedCount() * 20}% RECOVERED
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Status Monitor and selectors (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            {/* AURA DIALOG MONITOR */}
            <div className={`flex-1 bg-gray-950/80 border rounded-lg p-5 relative shadow-md flex flex-col justify-between min-h-[160px] tech-clip ${getThemeGlow()}`}>
              <div className="absolute top-2 left-2 text-[8px] text-purple-500/40 uppercase tracking-widest font-bold font-mono">
                AI status telemetry
              </div>

              <div className="flex-1 flex flex-col justify-center space-y-4 mt-4 font-mono pr-2">
                <div className="flex items-center space-x-2 border-b border-gray-900 pb-2 mb-1 select-none">
                  <div className="w-3 h-3 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-purple-300 font-bold uppercase tracking-wider text-[10px]">AURA Status:</span>
                </div>
                
                <p className="text-gray-300 leading-relaxed text-[10.5px] italic text-left h-24 overflow-y-auto scrollbar-thin">
                  &gt; "{getAuraStatusText()}"
                </p>
              </div>
            </div>

            {/* SECTORS GRID PANEL */}
            <div className="bg-gray-950/60 border border-purple-500/10 rounded-lg p-5 relative shadow-md">
              <div className="absolute top-2 left-2 text-[8px] text-purple-500/40 uppercase tracking-widest font-bold font-mono">
                sectors index
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <button
                  onClick={() => !fragments[1] && setActiveFragment(1)}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1 transition-all cursor-pointer ${fragments[1] ? "border-amber-500/20 bg-amber-500/[0.02]" : "border-purple-500/10 hover:border-purple-500/30"}`}
                >
                  <Sliders className={`w-4 h-4 ${fragments[1] ? "text-amber-400" : "text-purple-400"}`} />
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Photo focus</div>
                    <div className={`text-[7.5px] font-bold ${fragments[1] ? "text-amber-400" : "text-purple-500"}`}>
                      {fragments[1] ? "RECONSTRUCTED" : "LOCKED"}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => !fragments[2] && setActiveFragment(2)}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1 transition-all cursor-pointer ${fragments[2] ? "border-amber-500/20 bg-amber-500/[0.02]" : "border-purple-500/10 hover:border-purple-500/30"}`}
                >
                  <BookOpen className={`w-4 h-4 ${fragments[2] ? "text-amber-400" : "text-purple-400"}`} />
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Text recovery</div>
                    <div className={`text-[7.5px] font-bold ${fragments[2] ? "text-amber-400" : "text-purple-500"}`}>
                      {fragments[2] ? "RECONSTRUCTED" : "LOCKED"}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => !fragments[3] && setActiveFragment(3)}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1 transition-all cursor-pointer ${fragments[3] ? "border-amber-500/20 bg-amber-500/[0.02]" : "border-purple-500/10 hover:border-purple-500/30"}`}
                >
                  <Cpu className={`w-4 h-4 ${fragments[3] ? "text-amber-400" : "text-purple-400"}`} />
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Colour Trails</div>
                    <div className={`text-[7.5px] font-bold ${fragments[3] ? "text-amber-400" : "text-purple-500"}`}>
                      {fragments[3] ? "RECONSTRUCTED" : "LOCKED"}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => !fragments[4] && setActiveFragment(4)}
                  className={`p-3 border rounded text-left flex flex-col justify-between space-y-1 transition-all cursor-pointer ${fragments[4] ? "border-amber-500/20 bg-amber-500/[0.02]" : "border-purple-500/10 hover:border-purple-500/30"}`}
                >
                  <Link className={`w-4 h-4 ${fragments[4] ? "text-amber-400" : "text-purple-400"}`} />
                  <div>
                    <div className="text-[10px] font-orbitron font-bold text-white uppercase">Memory Timeline</div>
                    <div className={`text-[7.5px] font-bold ${fragments[4] ? "text-amber-400" : "text-purple-500"}`}>
                      {fragments[4] ? "RECONSTRUCTED" : "LOCKED"}
                    </div>
                  </div>
                </button>
              </div>

              {/* Fragment 5 (appears after 4 are complete) */}
              {fragments[1] && fragments[2] && fragments[3] && fragments[4] && (
                <button
                  onClick={() => !fragments[5] && setActiveFragment(5)}
                  className={`w-full py-4.5 mt-5 border-2 rounded text-center flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(167,139,250,0.1)] hover:shadow-[0_0_30px_rgba(167,139,250,0.3)] scale-102 ${fragments[5] ? "border-amber-500/20 bg-amber-500/[0.02] text-amber-400" : "border-purple-500 bg-purple-950/20 text-purple-300 hover:border-purple-400 hover:text-white"}`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="font-orbitron font-black text-xs uppercase tracking-wider">
                    {fragments[5] ? "Archive Stabilized" : "Initialize Core Stabilization"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 8. ENDING STAGE */}
      {stage === "ENDING" && (
        <div className="flex-1 flex items-center justify-center p-6 bg-black z-30 font-mono text-purple-400">
          <div className="w-full max-w-lg bg-gray-950/80 border border-purple-500/25 rounded-lg p-6 space-y-6 shadow-[0_0_30px_rgba(167,139,250,0.1)] text-center relative tech-clip">
            <div className="absolute top-2 left-2 text-[8px] text-purple-500/40 uppercase tracking-widest font-bold animate-pulse">
              Archive decryption finalized
            </div>

            <div className="space-y-4">
              <h2 className="text-[#F59E0B] font-extrabold uppercase select-none tracking-widest text-[10px] border-b border-amber-500/20 pb-1.5 flex items-center justify-center space-x-1">
                <span>Archive Reconstruction Complete</span>
              </h2>

              <div className="bg-purple-950/15 border border-purple-500/30 rounded p-4 text-purple-300 space-y-3 relative">
                <div className="text-left font-bold tracking-[0.1em] font-mono text-[10.5px] space-y-1.5">
                  <div>&gt; Aligning decrypted memory sectors... SUCCESS</div>
                  <div>&gt; Scanning Owner Information... 100%</div>
                  <div className="text-red-400 font-bold">&gt; OWNER DATA STATUS: CORRUPTED</div>
                  <div className="text-white font-orbitron font-extrabold uppercase text-center py-2 text-xs">
                    ██████████ SCAN COMPLETED
                  </div>
                  <div>&gt; Re-building archive identity files...</div>
                  <div className="text-amber-400 font-bold">&gt; UNEXPECTED PERSONAL ARCHIVE DETECTED</div>
                  <div className="text-white font-bold">&gt; MISSION 04 AVAILABLE</div>
                </div>
              </div>

              <p className="text-[10px] text-gray-300 text-center font-sans italic max-w-[340px] mx-auto leading-relaxed">
                The ancient digital archive has been stabilized, but the owner's identity is obscured behind core corruption blocks... the truth awaits.
              </p>
            </div>

            <div className="flex justify-center border-t border-purple-500/10 pt-4 mt-2">
              <button
                onClick={onComplete}
                className="w-full max-w-sm py-4.5 bg-gradient-to-r from-amber-500/20 to-purple-500/20 hover:from-amber-500 hover:to-purple-500 border-2 border-purple-400 text-white hover:text-black font-orbitron font-black tracking-[0.25em] uppercase transition-all duration-300 rounded shadow-[0_0_25px_rgba(167,139,250,0.45)] cursor-pointer text-xs md:text-sm scale-102 tech-clip"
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
