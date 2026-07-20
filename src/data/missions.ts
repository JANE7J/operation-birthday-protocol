import { Mission } from "../types/game";

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: "decrypt_coords",
    title: "Decrypt Coordinates",
    description: "Intercept and decode the encryption frequencies of the classified object payload to locate its coordinates.",
    difficulty: "EXTREME",
    status: "AVAILABLE",
    rewardXp: 150,
    nextMissionId: "recover_payload",
  },
  {
    id: "recover_payload",
    title: "Payload Recovery",
    description: "Scan physical coordinate quadrants. Locate the hardware module fragments in the real world.",
    difficulty: "EXTREME",
    status: "LOCKED",
    rewardXp: 300,
    nextMissionId: "neural_reconstruction",
  },
  {
    id: "neural_reconstruction",
    title: "Memory Recovery Protocol",
    description: "Reconstruct corrupted memory sectors from the ancient digital archive to identify its owner.",
    difficulty: "EXTREME",
    status: "LOCKED",
    rewardXp: 500,
  },
];
