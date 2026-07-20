"use client";

import React, { useEffect, useState } from "react";
import { Volume2, VolumeX, ShieldAlert, Wifi } from "lucide-react";
import { useAudio } from "../hooks/useAudio";

interface AudioControllerProps {
  isInitialized: boolean;
  onInitialize: () => void;
}

export default function AudioController({ isInitialized, onInitialize }: AudioControllerProps) {
  const { toggleMute, setVolume, startHum, isMuted, volume } = useAudio();
  const [sliderOpen, setSliderOpen] = useState(false);

  // Global click-to-initialize listener
  useEffect(() => {
    if (isInitialized) return;

    const initializeSystem = () => {
      // Trigger Web Audio API
      startHum();
      onInitialize();
    };

    window.addEventListener("click", initializeSystem, { once: true });
    window.addEventListener("keydown", initializeSystem, { once: true });

    return () => {
      window.removeEventListener("click", initializeSystem);
      window.removeEventListener("keydown", initializeSystem);
    };
  }, [isInitialized, onInitialize, startHum]);

  const handleMuteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent triggering other clicks
    toggleMute();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setVolume(parseFloat(e.target.value));
  };

  return (
    <div className="fixed bottom-16 right-6 z-[9990] flex flex-col items-end space-y-2 select-none">
      {/* 1. Global Decrypt Audio Notice (if not yet clicked) */}
      {!isInitialized && (
        <div className="animate-pulse bg-cyan-950/40 border border-cyan-500/30 backdrop-blur-md px-3 py-1.5 rounded text-[10px] tracking-[0.2em] font-mono text-cyan-400 flex items-center space-x-2 shadow-[0_0_15px_rgba(6,182,212,0.1)] mb-1 uppercase font-semibold">
          <ShieldAlert className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
          <span>Click anywhere to establish audio link</span>
        </div>
      )}

      {/* 2. Interactive Audio HUD panel */}
      <div className="flex items-center space-x-3 bg-gray-950/60 border border-gray-800 backdrop-blur-md p-2 rounded-md transition-all duration-300 hover:border-cyan-500/30 shadow-md">
        
        {/* Connection status dots */}
        <div className="flex items-center space-x-1.5 pl-1.5 border-r border-gray-800 pr-3">
          <Wifi className="w-3.5 h-3.5 text-cyan-500/80" />
          <span className="text-[9px] font-mono tracking-widest text-gray-500 font-bold uppercase hidden md:inline">
            SECURE
          </span>
        </div>

        {/* Audio Wave Visualizer (Pulsing bars when unmuted & initialized) */}
        {isInitialized && !isMuted ? (
          <div className="flex items-end justify-center space-x-[2px] h-3.5 w-6 select-none">
            <span className="w-[2px] bg-cyan-400 rounded-full animate-audio-bar-1" />
            <span className="w-[2px] bg-cyan-400 rounded-full animate-audio-bar-2" />
            <span className="w-[2px] bg-cyan-400 rounded-full animate-audio-bar-3" />
            <span className="w-[2px] bg-cyan-400 rounded-full animate-audio-bar-4" />
          </div>
        ) : (
          <div className="flex items-end justify-center space-x-[2px] h-3.5 w-6 opacity-30 select-none">
            <span className="w-[2px] h-[3px] bg-gray-600 rounded-full" />
            <span className="w-[2px] h-[3px] bg-gray-600 rounded-full" />
            <span className="w-[2px] h-[3px] bg-gray-600 rounded-full" />
            <span className="w-[2px] h-[3px] bg-gray-600 rounded-full" />
          </div>
        )}

        {/* Slider Controls Container */}
        <div 
          className="flex items-center space-x-2"
          onMouseEnter={() => setSliderOpen(true)}
          onMouseLeave={() => setSliderOpen(false)}
        >
          {/* Volume Slider (Expands on hover) */}
          <div className={`overflow-hidden transition-all duration-300 flex items-center ${sliderOpen ? 'w-20 opacity-100' : 'w-0 opacity-0'}`}>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className="w-16 h-[2px] bg-gray-800 accent-cyan-400 cursor-pointer"
              title="Volume"
              aria-label="Volume Slider"
            />
          </div>

          {/* Mute Button */}
          <button
            onClick={handleMuteClick}
            className="p-1 rounded hover:bg-gray-800/80 text-gray-400 hover:text-cyan-400 transition-colors focus:outline-none cursor-pointer"
            title={isMuted ? "Unmute" : "Mute"}
            aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>
        </div>
      </div>

      {/* Embedded CSS for custom bar animations */}
      <style jsx global>{`
        @keyframes audio-bar-1 {
          0%, 100% { height: 3px; }
          50% { height: 14px; }
        }
        @keyframes audio-bar-2 {
          0%, 100% { height: 6px; }
          50% { height: 11px; }
        }
        @keyframes audio-bar-3 {
          0%, 100% { height: 4px; }
          50% { height: 15px; }
        }
        @keyframes audio-bar-4 {
          0%, 100% { height: 3px; }
          50% { height: 8px; }
        }
        .animate-audio-bar-1 { animation: audio-bar-1 0.6s ease-in-out infinite; }
        .animate-audio-bar-2 { animation: audio-bar-2 0.8s ease-in-out infinite; }
        .animate-audio-bar-3 { animation: audio-bar-3 0.5s ease-in-out infinite; }
        .animate-audio-bar-4 { animation: audio-bar-4 0.7s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
