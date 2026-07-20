import { useState, useEffect } from "react";
import { soundManager } from "../utils/sounds";

export function useAudio() {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.5);

  useEffect(() => {
    // Read initial state
    setIsMuted(soundManager.getMuted());
    setVolumeState(soundManager.getVolume());
  }, []);

  const toggleMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const setVolume = (v: number) => {
    soundManager.setVolume(v);
    setVolumeState(v);
  };

  return {
    playKeyTick: () => soundManager.playKeyTick(),
    playHoverClick: () => soundManager.playHoverClick(),
    playAcceptMission: () => soundManager.playAcceptMission(),
    playBootSweep: () => soundManager.playBootSweep(),
    playNotificationPing: () => soundManager.playNotificationPing(),
    playXPGain: () => soundManager.playXPGain(),
    playAchievementUnlock: () => soundManager.playAchievementUnlock(),
    playPanelOpen: () => soundManager.playPanelOpen(),
    startHum: () => soundManager.startHum(),
    toggleMute,
    setVolume,
    isMuted,
    volume,
  };
}
