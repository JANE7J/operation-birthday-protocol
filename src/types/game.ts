export interface Mission {
  id: string;
  title: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXTREME";
  status: "LOCKED" | "AVAILABLE" | "ACTIVE" | "COMPLETED";
  rewardXp: number;
  nextMissionId?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  unlockedAt?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  acquiredAt: string;
}

export interface Dialogue {
  id: string;
  text: string;
  speaker: string;
  portraitType?: "neutral" | "active" | "alert" | "success";
}
