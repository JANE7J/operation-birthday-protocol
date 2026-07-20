"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Mission, Achievement, InventoryItem, Dialogue } from "../types/game";
import { INITIAL_MISSIONS } from "../data/missions";
import { GAME_ACHIEVEMENTS } from "../data/achievements";
import { useAudio } from "../hooks/useAudio";

interface SaveData {
  xp: number;
  unlockedAchievements: string[];
  inventory: InventoryItem[];
  missions: Mission[];
}

interface GameContextType {
  xp: number;
  level: number;
  unlockedAchievements: string[];
  inventory: (InventoryItem | null)[];
  missions: Mission[];
  dialogueQueue: Dialogue[];
  activeDialogue: Dialogue | null;
  activeAchievementToast: Achievement | null;
  threatClicks: number;
  isAudioReady: boolean;
  
  // State setters & actions
  addXp: (amount: number) => void;
  unlockAchievement: (id: string) => void;
  addItemToInventory: (item: InventoryItem) => boolean;
  startMission: (id: string) => void;
  completeMission: (id: string) => void;
  setAudioReady: (ready: boolean) => void;
  
  // Dialogue controls
  enqueueDialogue: (dialogue: Dialogue) => void;
  enqueueDialogues: (dialogues: Dialogue[]) => void;
  nextDialogue: () => void;
  skipDialogue: () => void;
  
  // Easter Eggs
  incrementThreatClicks: () => void;
  triggerInventoryEmptyCheck: () => void;
  setAchievementToast: (toast: Achievement | null) => void;
  resetProgress: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { playXPGain, playAchievementUnlock, playNotificationPing } = useAudio();
  const [isAudioReady, setIsAudioReady] = useState(false);

  // Core Game State
  const [xp, setXp] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [inventory, setInventory] = useState<(InventoryItem | null)[]>(Array(12).fill(null));
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);

  // Dialog Queue State
  const [dialogueQueue, setDialogueQueue] = useState<Dialogue[]>([]);
  const [activeDialogue, setActiveDialogue] = useState<Dialogue | null>(null);

  // Notifications State
  const [activeAchievementToast, setActiveAchievementToast] = useState<Achievement | null>(null);
  
  // Easter Egg counters
  const [threatClicks, setThreatClicks] = useState(0);

  // Derived Level (1 level per 250 XP)
  const level = Math.floor(xp / 250) + 1;

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("obp_save_data");
      if (saved) {
        try {
          const parsed: SaveData = JSON.parse(saved);
          if (typeof parsed.xp === "number") setXp(parsed.xp);
          if (Array.isArray(parsed.unlockedAchievements)) setUnlockedAchievements(parsed.unlockedAchievements);
          if (Array.isArray(parsed.inventory)) {
            // Fill 12 items
            const fullInv = Array(12).fill(null);
            parsed.inventory.forEach((item, idx) => {
              if (idx < 12) fullInv[idx] = item;
            });
            setInventory(fullInv);
          }
          if (Array.isArray(parsed.missions)) {
            // Merge saved mission statuses back into initial database
            const mergedMissions = INITIAL_MISSIONS.map(m => {
              const savedMission = parsed.missions.find(sm => sm.id === m.id);
              return savedMission ? { ...m, status: savedMission.status } : m;
            });
            setMissions(mergedMissions);
          }
        } catch (e) {
          console.error("Failed to load saved progress:", e);
        }
      }
    }
  }, []);

  // 2. Auto-save on state changes
  useEffect(() => {
    if (typeof window !== "undefined" && xp > 0 || unlockedAchievements.length > 0) {
      const activeItems = inventory.filter((item): item is InventoryItem => item !== null);
      const saveData: SaveData = {
        xp,
        unlockedAchievements,
        inventory: activeItems,
        missions,
      };
      localStorage.setItem("obp_save_data", JSON.stringify(saveData));
    }
  }, [xp, unlockedAchievements, inventory, missions]);

  // Actions
  const addXp = (amount: number) => {
    setXp((prev) => {
      const nextXp = prev + amount;
      const oldLvl = Math.floor(prev / 250) + 1;
      const newLvl = Math.floor(nextXp / 250) + 1;
      
      if (isAudioReady) {
        playXPGain();
      }

      if (newLvl > oldLvl) {
        // level up notification logic if wanted
      }
      return nextXp;
    });
  };

  const unlockAchievement = (id: string) => {
    if (unlockedAchievements.includes(id)) return;

    const ach = GAME_ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach) return;

    setUnlockedAchievements((prev) => [...prev, id]);
    setActiveAchievementToast(ach);

    if (isAudioReady) {
      playAchievementUnlock();
    }

    // Award XP
    addXp(ach.xpReward);
  };

  const addItemToInventory = (item: InventoryItem): boolean => {
    let placed = false;
    setInventory((prev) => {
      const nextInv = [...prev];
      const emptyIdx = nextInv.findIndex((s) => s === null);
      if (emptyIdx !== -1) {
        nextInv[emptyIdx] = item;
        placed = true;
        if (isAudioReady) {
          playNotificationPing();
        }
      }
      return nextInv;
    });
    return placed;
  };

  const startMission = (id: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: "ACTIVE" as const } : m))
    );
  };

  const completeMission = (id: string) => {
    const mission = missions.find((m) => m.id === id);
    if (!mission || mission.status === "COMPLETED") return;

    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          return { ...m, status: "COMPLETED" as const };
        }
        if (m.id === mission.nextMissionId) {
          return { ...m, status: "AVAILABLE" as const };
        }
        return m;
      })
    );

    // Award reward XP
    addXp(mission.rewardXp);
  };

  // Dialogue Controls
  const enqueueDialogue = (dialogue: Dialogue) => {
    setDialogueQueue((prev) => {
      const nextQ = [...prev, dialogue];
      if (!activeDialogue) {
        setActiveDialogue(dialogue);
        return nextQ.slice(1);
      }
      return nextQ;
    });
  };

  const enqueueDialogues = (dialogues: Dialogue[]) => {
    setDialogueQueue((prev) => {
      const nextQ = [...prev, ...dialogues];
      if (!activeDialogue && nextQ.length > 0) {
        setActiveDialogue(nextQ[0]);
        return nextQ.slice(1);
      }
      return nextQ;
    });
  };

  const nextDialogue = () => {
    setDialogueQueue((prev) => {
      if (prev.length > 0) {
        setActiveDialogue(prev[0]);
        return prev.slice(1);
      } else {
        setActiveDialogue(null);
        return [];
      }
    });
  };

  const skipDialogue = () => {
    setActiveDialogue(null);
    setDialogueQueue([]);
  };

  // Easter Eggs
  const incrementThreatClicks = () => {
    setThreatClicks((prev) => {
      const nextClicks = prev + 1;
      if (nextClicks === 5) {
        unlockAchievement("curious_mind");
      }
      return nextClicks;
    });
  };

  const triggerInventoryEmptyCheck = () => {
    const activeItems = inventory.filter((item) => item !== null);
    if (activeItems.length === 0 && isAudioReady) {
      playNotificationPing();
    }
  };

  const resetProgress = () => {
    setXp(0);
    setUnlockedAchievements([]);
    setInventory(Array(12).fill(null));
    setMissions(INITIAL_MISSIONS);
    setActiveDialogue(null);
    setDialogueQueue([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("obp_save_data");
      localStorage.removeItem("obp_rsu07_repairs");
      localStorage.removeItem("obp_memory_progress");
      localStorage.removeItem("obp_final_completed");
    }
  };

  const setAudioReady = (ready: boolean) => {
    setIsAudioReady(ready);
  };

  return (
    <GameContext.Provider
      value={{
        xp,
        level,
        unlockedAchievements,
        inventory,
        missions,
        dialogueQueue,
        activeDialogue,
        activeAchievementToast,
        threatClicks,
        isAudioReady,
        addXp,
        unlockAchievement,
        addItemToInventory,
        startMission,
        completeMission,
        enqueueDialogue,
        enqueueDialogues,
        nextDialogue,
        skipDialogue,
        incrementThreatClicks,
        triggerInventoryEmptyCheck,
        setAchievementToast: setActiveAchievementToast,
        resetProgress,
        setAudioReady,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
