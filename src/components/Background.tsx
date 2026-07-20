"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Parallax spring coordinates
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 45, stiffness: 200, mass: 1 };
  const gridX = useSpring(mouseX, springConfig);
  const gridY = useSpring(mouseY, springConfig);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate relative shift from center (-15px to 15px)
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseX, mouseY, prefersReducedMotion]);

  // Particle simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle structure
    interface Particle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      alpha: number;
      alphaSpeed: number;
      color: string;
    }

    const particles: Particle[] = [];
    const maxParticles = prefersReducedMotion ? 15 : 60;

    const colors = [
      "rgba(6, 182, 212, 0.4)", // Cyan
      "rgba(139, 92, 246, 0.3)", // Purple
      "rgba(255, 255, 255, 0.2)", // Subtle white
    ];

    // Seed initial particles
    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.5 - 0.1, // Floating upwards
        alpha: Math.random() * 0.8 + 0.2,
        alphaSpeed: Math.random() * 0.005 + 0.002,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Render loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Fade in/out cycle
        p.alpha += p.alphaSpeed;
        if (p.alpha > 0.8 || p.alpha < 0.2) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        // Boundary reset
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
        }

        // Draw particle with glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${p.alpha})`);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [prefersReducedMotion]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#030712] z-0 select-none pointer-events-none">
      {/* 1. Moving Cyber Grid (Controlled by Mouse Parallax) */}
      <motion.div
        className="absolute inset-[-40px] cyber-grid opacity-30"
        style={{
          x: gridX,
          y: gridY,
        }}
      />

      {/* 2. Soft Ambient Glowing Blobs */}
      <div className="absolute inset-0 flex justify-around items-center opacity-40">
        <div className="w-[40vw] h-[40vw] max-w-[500px] bg-cyan-500/10 blur-[120px] rounded-full animate-pulse-slow absolute left-1/4 top-1/4" />
        <div className="w-[35vw] h-[35vw] max-w-[450px] bg-violet-600/10 blur-[130px] rounded-full animate-pulse-slow absolute right-1/4 bottom-1/4" />
      </div>

      {/* 3. HTML5 Canvas Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* 4. Subtle Ambient Vignette */}
      <div className="absolute inset-0 hologram-vignette" />

      {/* 5. Scanlines Overlay and Light bar */}
      <div className="scanlines" />
      <div className="scanline-light animate-scanline" />
    </div>
  );
}
