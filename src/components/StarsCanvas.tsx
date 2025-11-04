"use client";

import { useEffect, useRef } from "react";

export default function StarsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const c = canvas.getContext("2d");
    if (!c) return;

    let stopped = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const { innerWidth: w, innerHeight: h } = window;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    // Generate stars
    const starsCount = Math.floor((window.innerWidth * window.innerHeight) / 8000);
    const stars: { x: number; y: number; r: number; base: number; phase: number; speedY: number }[] = [];
    for (let i = 0; i < starsCount; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.6 + 0.3,
        base: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        speedY: 0.01 + Math.random() * 0.02,
      });
    }

    function frame(t: number) {
      if (stopped) return;
      c.clearRect(0, 0, canvas.width, canvas.height);

      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(t * 0.001 * (0.6 + s.r) + s.phase);
        const alpha = Math.max(0.35, Math.min(1, s.base * tw));
        s.y += s.speedY;
        if (s.y > window.innerHeight + 3) s.y = -3;

        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fillStyle = `rgba(255,255,255,${alpha})`;
        c.shadowColor = "rgba(255,255,255,0.6)";
        c.shadowBlur = 8 * s.r;
        c.fill();
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      stopped = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="stars-canvas"
      aria-hidden
    />
  );
}
