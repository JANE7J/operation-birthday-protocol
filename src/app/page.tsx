"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import Background from "@/components/Background";
import TerminalBoot from "@/components/TerminalBoot";
import IntroScreen from "@/components/IntroScreen";
import MissionCard from "@/components/MissionCard";
import GlitchScreen from "@/components/GlitchScreen";
import CustomCursor from "@/components/CustomCursor";
import AudioController from "@/components/AudioController";

// Phase 2 HQ Components
import TopHUD from "@/components/game/HUD/TopHUD";
import BottomStatus from "@/components/game/HUD/BottomStatus";
import PlayerProfile from "@/components/game/Profile/PlayerProfile";
import InventoryPanel from "@/components/game/Inventory/InventoryPanel";
import AuraAssistant from "@/components/game/Assistant/AuraAssistant";
import MissionTerminal from "@/components/game/Missions/MissionTerminal";
import AchievementBadge from "@/components/game/Notification/AchievementBadge";
import SyncScreen from "@/components/game/SyncScreen";
import PhysicsProtocol from "@/components/game/Missions/PhysicsProtocol";
import EngineeringRestorationProtocol from "@/components/game/Missions/EngineeringRestorationProtocol";
import MemoryRecoveryProtocol from "@/components/game/Missions/MemoryRecoveryProtocol";
import FinalArchive from "@/components/game/Missions/FinalArchive";
import MainMenu from "@/components/game/MainMenu";

type GamePhase =
  | "LANDING"
  | "BOOT_SEQUENCE"
  | "INTRO_LOGO"
  | "MAIN_MENU"
  | "MISSION_CARD"
  | "ACCEPTED"
  | "PLAYER_INITIALIZATION"
  | "SYSTEM_SYNC"
  | "HEADQUARTERS"
  | "MISSION_TERMINAL"
  | "PHYSICS_PROTOCOL"
  | "ROBOTICS_PROTOCOL"
  | "MISSION_THREE_LOADING"
  | "MEMORY_PROTOCOL"
  | "FINAL_ARCHIVE_LOADING"
  | "FINAL_ARCHIVE";

export default function Home() {
  const { isAudioReady, setAudioReady, unlockAchievement, completeMission, addItemToInventory } = useGame();
  const [phase, setPhase] = useState<GamePhase>("LANDING");
  const [isAudioInitialized, setIsAudioInitialized] = useState(false);

  // Phase 1 Landing experience: Wait 1 second on black screen, then boot
  useEffect(() => {
    if (phase === "LANDING") {
      const timer = setTimeout(() => {
        setPhase("BOOT_SEQUENCE");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Transition from Accept Glitch -> Player Initialization after 2 seconds
  useEffect(() => {
    if (phase === "ACCEPTED") {
      const timer = setTimeout(() => {
        setPhase("PLAYER_INITIALIZATION");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Transition from Mission Decrypting Loader -> Physics Protocol after 3 seconds
  useEffect(() => {
    if (phase === "MISSION_TERMINAL") {
      const timer = setTimeout(() => {
        setPhase("PHYSICS_PROTOCOL");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Transition from Mission 03 Loader -> Memory Protocol after 3 seconds
  useEffect(() => {
    if (phase === "MISSION_THREE_LOADING") {
      const timer = setTimeout(() => {
        setPhase("MEMORY_PROTOCOL");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Transition from Final Archive Loader -> Final Archive after 3.5 seconds
  useEffect(() => {
    if (phase === "FINAL_ARCHIVE_LOADING") {
      const timer = setTimeout(() => {
        setPhase("FINAL_ARCHIVE");
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Audio system initialized by user interaction click
  const handleAudioInitialize = () => {
    setIsAudioInitialized(true);
    setAudioReady(true);
  };

  return (
    <main className="relative flex flex-col min-h-screen w-full bg-[#030712] overflow-hidden select-none">
      
      {/* 1. Canvas Background with grid & glow (Hidden during black screens and load syncing) */}
      {phase !== "LANDING" && 
       phase !== "ACCEPTED" && 
       phase !== "PLAYER_INITIALIZATION" && 
       phase !== "SYSTEM_SYNC" && 
       phase !== "MISSION_TERMINAL" && (
        <Background />
      )}

      {/* 2. Custom Glowing Cursor Trail (Desktop Only, disabled on loading/blackouts) */}
      {phase !== "LANDING" && 
       phase !== "ACCEPTED" && 
       phase !== "PLAYER_INITIALIZATION" && 
       phase !== "SYSTEM_SYNC" && 
       phase !== "MISSION_TERMINAL" && (
        <CustomCursor />
      )}

      {/* 3. Corner Audio Controller (Muted on intro/landing/glitch/syncs) */}
      {phase !== "LANDING" && 
       phase !== "ACCEPTED" && 
       phase !== "PLAYER_INITIALIZATION" && 
       phase !== "SYSTEM_SYNC" && 
       phase !== "MISSION_TERMINAL" && (
        <AudioController
          isInitialized={isAudioInitialized}
          onInitialize={handleAudioInitialize}
        />
      )}

      {/* 4. Achievements slide-in notifier */}
      {(phase === "HEADQUARTERS" || phase === "PHYSICS_PROTOCOL" || phase === "ROBOTICS_PROTOCOL" || phase === "MEMORY_PROTOCOL") && <AchievementBadge />}

      {/* 5. Master Game Flow Stages */}
      <AnimatePresence mode="wait">
        {/* Phase: LANDING (Plain Black) */}
        {phase === "LANDING" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-50"
          />
        )}

        {/* Phase: BOOT SEQUENCE (Typewriter BIOS) */}
        {phase === "BOOT_SEQUENCE" && (
          <motion.div
            key="boot"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(5px)" }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="flex-1 flex items-center justify-center p-4 z-10"
          >
            <TerminalBoot
              onComplete={() => setPhase("INTRO_LOGO")}
              isAudioInitialized={isAudioInitialized}
            />
          </motion.div>
        )}

        {/* Phase: INTRO LOGO (Classified text lines) */}
        {phase === "INTRO_LOGO" && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex items-center justify-center p-4 z-10"
          >
            <IntroScreen onComplete={() => setPhase("MAIN_MENU")} />
          </motion.div>
        )}

        {/* Phase: MAIN_MENU (Dashboard with Continue / Start New / Select Mission options) */}
        {phase === "MAIN_MENU" && (
          <motion.div
            key="main_menu"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(5px)" }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex items-center justify-center p-4 z-10"
          >
            <MainMenu
              onContinue={() => setPhase("HEADQUARTERS")}
              onStartNew={() => setPhase("MISSION_CARD")}
              onSelectMission={(targetPhase) => setPhase(targetPhase as GamePhase)}
            />
          </motion.div>
        )}

        {/* Phase: MISSION CARD (Classified Brief details) */}
        {phase === "MISSION_CARD" && (
          <motion.div
            key="mission"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 flex items-center justify-center p-4 z-10"
          >
            <MissionCard
              onAccept={() => setPhase("ACCEPTED")}
              isAudioInitialized={isAudioInitialized}
            />
          </motion.div>
        )}

        {/* Phase: ACCEPTED (Glitch & Blackout) */}
        {phase === "ACCEPTED" && (
          <motion.div
            key="accepted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[9999]"
          >
            <GlitchScreen />
          </motion.div>
        )}

        {/* Phase: PLAYER_INITIALIZATION & SYSTEM_SYNC (Loading database) */}
        {(phase === "PLAYER_INITIALIZATION" || phase === "SYSTEM_SYNC") && (
          <motion.div
            key="sync"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-50"
          >
            <SyncScreen
              isAudioInitialized={isAudioInitialized}
              onComplete={() => {
                setPhase("HEADQUARTERS");
                // Unlock first boot sync achievement
                unlockAchievement("system_sync");
              }}
            />
          </motion.div>
        )}

        {/* Phase: HEADQUARTERS (Main game engine dashboard UI) */}
        {phase === "HEADQUARTERS" && (
          <motion.div
            key="hq"
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "none" }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 flex flex-col justify-between w-full h-screen z-10"
          >
            <TopHUD />

            {/* Dashboard Columns Grid Layout */}
            <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch overflow-y-auto lg:overflow-hidden select-none">
              
              {/* Left Sidebar (Player Profile + Inventory Slots) */}
              <div className="lg:col-span-1 flex flex-col space-y-6 justify-start">
                <PlayerProfile />
                <InventoryPanel />
              </div>

              {/* Center Panel (Active Mission Console) */}
              <div className="lg:col-span-2 flex flex-col justify-stretch">
                <MissionTerminal 
                  onDecryptCoordinates={() => setPhase("MISSION_TERMINAL")} 
                  onStartRoboticsRestoration={() => setPhase("ROBOTICS_PROTOCOL")}
                  onStartMissionThree={() => setPhase("MISSION_THREE_LOADING")}
                  onStartMissionFour={() => setPhase("FINAL_ARCHIVE_LOADING")}
                />
              </div>

              {/* Right Sidebar (AI Assistant AURA dialog) */}
              <div className="lg:col-span-1 flex flex-col justify-start">
                <AuraAssistant />
              </div>
            </div>

            <BottomStatus />
          </motion.div>
        )}

        {/* Phase: MISSION_TERMINAL (Decrypting black screen riser loader) */}
        {phase === "MISSION_TERMINAL" && (
          <motion.div
            key="mission_loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono select-none"
          >
            {/* Pulsing Glitch line overlay */}
            <div className="absolute inset-0 bg-[#06B6D4]/5 pointer-events-none animate-[pulse_0.15s_infinite]" />

            <div className="flex flex-col items-center space-y-4">
              {/* Decrypting details */}
              <h2 className="text-cyan-400 text-sm md:text-base font-bold tracking-[0.3em] uppercase animate-pulse">
                Decrypting Coordinate Signal Payload...
              </h2>
              
              {/* Final screen text */}
              <h1 className="font-orbitron text-xl md:text-3xl font-extrabold text-white tracking-[0.2em] uppercase">
                Loading Mission One...
                <span className="terminal-cursor animate-cursor-blink ml-1" />
              </h1>
            </div>
          </motion.div>
        )}

        {/* Phase: PHYSICS_PROTOCOL (Scientific Authentication workstation) */}
        {phase === "PHYSICS_PROTOCOL" && (
          <motion.div
            key="physics_protocol"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex flex-col justify-between w-full h-screen z-10"
          >
            <PhysicsProtocol
              onComplete={() => {
                completeMission("decrypt_coords");
                setPhase("HEADQUARTERS");
              }}
              onExit={() => {
                setPhase("HEADQUARTERS");
              }}
            />
          </motion.div>
        )}

        {/* Phase: ROBOTICS_PROTOCOL (Robotics Engineering Restoration bay) */}
        {phase === "ROBOTICS_PROTOCOL" && (
          <motion.div
            key="robotics_protocol"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex flex-col justify-between w-full h-screen z-10"
          >
            <EngineeringRestorationProtocol
              onComplete={() => {
                completeMission("recover_payload");
                setPhase("HEADQUARTERS");
              }}
              onExit={() => {
                setPhase("HEADQUARTERS");
              }}
            />
          </motion.div>
        )}

        {/* Phase: MISSION_THREE_LOADING (Cinematic loader for Mission 03) */}
        {phase === "MISSION_THREE_LOADING" && (
          <motion.div
            key="mission_three_loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono select-none"
          >
            <div className="absolute inset-0 bg-[#a78bfa]/5 pointer-events-none animate-[pulse_0.15s_infinite]" />
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-[#a78bfa] text-xs font-bold tracking-[0.4em] uppercase animate-pulse">
                INITIALIZING CORE RECONSTRUCTION...
              </h2>
              <h1 className="font-orbitron text-lg md:text-xl font-bold text-white tracking-[0.2em] uppercase">
                Memory Recovery Protocol
              </h1>
              
              <div className="w-64 bg-gray-950/80 border border-purple-500/25 p-4 rounded text-purple-400 text-left space-y-2 mt-4 text-[10px]">
                <div className="font-bold border-b border-purple-500/20 pb-1 uppercase">Transmission Status:</div>
                <div>• Secondary memory node: <span className="text-emerald-400 font-bold">DECRYPTED</span></div>
                <div>• Loading Reconstruction Engine...</div>
                <div className="text-white text-center animate-pulse pt-2 uppercase font-bold">READY</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Phase: MEMORY_PROTOCOL (Tactile Memory Recovery workstation) */}
        {phase === "MEMORY_PROTOCOL" && (
          <motion.div
            key="memory_protocol"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex flex-col justify-between w-full h-screen z-10"
          >
            <MemoryRecoveryProtocol
              onComplete={() => {
                unlockAchievement("memory_restoration_expert");
                addItemToInventory({
                  id: "recovered_archive_fragment",
                  name: "Recovered Archive Fragment",
                  description: "All five memory sectors successfully decrypted. The archive owner remains unidentified.",
                  icon: "Sparkles",
                  acquiredAt: new Date().toISOString()
                });
                completeMission("neural_reconstruction");
                setPhase("HEADQUARTERS");
              }}
              onExit={() => {
                setPhase("HEADQUARTERS");
              }}
            />
          </motion.div>
        )}

        {/* Phase: FINAL_ARCHIVE_LOADING (Cinematic loader for Mission 04) */}
        {phase === "FINAL_ARCHIVE_LOADING" && (
          <motion.div
            key="final_archive_loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono select-none"
          >
            <div className="absolute inset-0 bg-amber-500/5 pointer-events-none animate-[pulse_0.15s_infinite]" />
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-[#f59e0b] text-xs font-bold tracking-[0.4em] uppercase animate-pulse">
                DECRYPTING CORE FILES...
              </h2>
              <h1 className="font-orbitron text-lg md:text-xl font-bold text-white tracking-[0.2em] uppercase">
                Owner Data Resolution
              </h1>
              
              <div className="w-64 bg-gray-950/80 border border-amber-500/25 p-4 rounded text-amber-400 text-left space-y-2 mt-4 text-[10px]">
                <div className="font-bold border-b border-amber-500/20 pb-1 uppercase">Decryption logs:</div>
                <div>• Reconstructed keywords: <span className="text-emerald-400 font-bold">VERIFIED</span></div>
                <div>• Archive Integrity: <span className="text-emerald-400 font-bold">100%</span></div>
                <div>• Owner data: <span className="text-red-400 font-bold">CORRUPTED</span></div>
                <div className="text-white text-center animate-pulse pt-2 uppercase font-bold">Opening final archive...</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Phase: FINAL_ARCHIVE (Emotional ending experience) */}
        {phase === "FINAL_ARCHIVE" && (
          <motion.div
            key="final_archive"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="flex-1 flex flex-col justify-between w-full h-screen z-10"
          >
            <FinalArchive 
              onExit={() => {
                setPhase("HEADQUARTERS");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
