import React, { useEffect, useRef } from 'react';
import { Application, Graphics } from 'pixi.js';
import { useGameStore } from '../store/gameStore.js';

export const ElevatorCabin: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { currentFloor, state, lastClimbResult } = useGameStore();
  
  // Audio trigger effect based on state transitions
  useEffect(() => {
    // Dynamically retrieve ambient hum and trigger sounds
    import('../utils/audioSynth.js').then((audio) => {
      if (state === 'IDLE') {
        audio.stopAmbientHum();
      } else {
        const intensity = state === 'GREED_PROTOCOL' ? 0.9 : lastClimbResult?.aiResponse.musicIntensity || 0.4;
        audio.playAmbientHum(intensity);
      }
    });
  }, [state, lastClimbResult]);

  useEffect(() => {
    if (!canvasRef.current) return;

    let active = true;
    const app = new Application();
    let animId: number;
    let ticks = 0;

    // Draw parameters
    const wireframes: Array<{ scale: number; speed: number }> = [];
    const particles: Array<{ x: number; y: number; vy: number; alpha: number; size: number }> = [];

    // Initialize 6 concentric nested rectangles for deep 3D wireframe tunnel effect
    for (let i = 0; i < 6; i++) {
      wireframes.push({
        scale: 0.15 + i * 0.17,
        speed: 0.005
      });
    }

    // Initialize dust/glitch particles
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * 600,
        y: Math.random() * 400,
        vy: 1 + Math.random() * 3,
        alpha: 0.1 + Math.random() * 0.4,
        size: 1 + Math.random() * 2
      });
    }

    app.init({
      canvas: canvasRef.current,
      width: 600,
      height: 400,
      backgroundAlpha: 0,
      antialias: true
    }).then(() => {
      if (!active) {
        app.destroy(true);
        return;
      }

      const stageGraphics = new Graphics();
      app.stage.addChild(stageGraphics);

      // Animation ticker loop
      const tick = () => {
        if (!active) return;
        ticks += 1;
        stageGraphics.clear();

        const w = app.screen.width;
        const h = app.screen.height;
        const cx = w / 2;
        const cy = h / 2;

        // 1. Draw glowing background grid or alerts
        let glowColor = 0x1f2937; // Dark slate default
        if (state === 'GREED_PROTOCOL') {
          // Rapid warning flash
          glowColor = Math.floor(ticks / 10) % 2 === 0 ? 0x991b1b : 0x450a0a;
        } else if (state === 'GAME_OVER') {
          glowColor = 0x450a0a; // Static solid dark crimson
        } else if (lastClimbResult?.aiResponse.lightingColor) {
          // Convert hex color to Pixi numeric hex
          const hexStr = lastClimbResult.aiResponse.lightingColor.replace('#', '');
          glowColor = parseInt(hexStr, 16) || 0x1f2937;
        }

        // 2. Draw Wireframe Depth lines climbing/dropping
        const isClimbing = state === 'ASCENDING';
        const isPlunging = state === 'GAME_OVER';

        stageGraphics.rect(0, 0, w, h);
        stageGraphics.fill({ color: glowColor, alpha: 0.12 });

        // Update and draw each nested tunnel wireframe ring
        wireframes.forEach((ring) => {
          if (isClimbing) {
            ring.scale += 0.015; // Rapidly scaling out
          } else if (isPlunging) {
            ring.scale -= 0.03; // Plunging inward fast
          } else {
            ring.scale += 0.002; // Slow default ambient float
          }

          // Reset ring when it gets too large or small
          if (ring.scale > 1.2) ring.scale = 0.08;
          if (ring.scale < 0.05) ring.scale = 1.1;

          // Wireframe geometry
          const rw = (w - 100) * ring.scale;
          const rh = (h - 80) * ring.scale;
          const rx = cx - rw / 2;
          const ry = cy - rh / 2;

          stageGraphics.rect(rx, ry, rw, rh);
          // High intensity glow if greed is active
          stageGraphics.stroke({
            color: state === 'GREED_PROTOCOL' ? 0xff3b3b : 0xaa3bff,
            width: 1 + ring.scale * 1.5,
            alpha: Math.min(ring.scale, 0.7)
          });
        });

        // 3. Draw descending hydraulic shaft particles
        particles.forEach((p) => {
          if (isClimbing) {
            p.y += p.vy * 5; // fast descent (visual climb effect)
          } else if (isPlunging) {
            p.y -= p.vy * 10; // rapid upward fly (plunge effect)
          } else {
            p.y += p.vy * 0.4; // slow drift
          }

          if (p.y > h) p.y = 0;
          if (p.y < 0) p.y = h;

          stageGraphics.circle(p.x, p.y, p.size);
          stageGraphics.fill({
            color: state === 'GREED_PROTOCOL' ? 0xff8888 : 0xaa3bff,
            alpha: p.alpha
          });
        });

        // 4. Draw elevator metal frame wireframe doors overlay
        stageGraphics.moveTo(cx, 0);
        stageGraphics.lineTo(cx, h);
        stageGraphics.stroke({ color: 0x000000, width: 2, alpha: 0.6 });

        // Left/Right inner panels
        stageGraphics.rect(0, 0, 50, h);
        stageGraphics.rect(w - 50, 0, 50, h);
        stageGraphics.stroke({ color: 0x1f2937, width: 4, alpha: 0.9 });
        stageGraphics.fill({ color: 0x111827, alpha: 0.75 });

        animId = requestAnimationFrame(tick);
      };

      animId = requestAnimationFrame(tick);
    });

    return () => {
      active = false;
      cancelAnimationFrame(animId);
      app.destroy(true);
    };
  }, [state, lastClimbResult]);

  return (
    <div className="relative w-full max-w-[600px] h-[400px] mx-auto bg-black rounded-lg border-2 border-slate-800 shadow-2xl shadow-indigo-950/40 overflow-hidden">
      {/* Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Retro CRT Glitch Filters */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-black/10 to-transparent scanlines opacity-50" />
      <div className="absolute inset-0 pointer-events-none crt-radial-flicker" />

      {/* Floating Tactical Terminal Overlay */}
      <div className="absolute top-4 left-6 right-6 flex justify-between items-start pointer-events-none font-mono text-xs">
        {/* Sector Coordinates */}
        <div className="bg-black/75 px-3 py-1.5 rounded border border-indigo-950 text-indigo-400">
          <div>SYSTEM: ELEVATOR-OS_v4.9</div>
          <div>STATUS: <span className={state === 'GREED_PROTOCOL' || state === 'GAME_OVER' ? 'text-red-500 animate-pulse font-bold' : 'text-emerald-400'}>{state}</span></div>
        </div>

        {/* Floor Panel Indicator */}
        <div className="bg-black/75 px-4 py-2 rounded border border-indigo-950 text-center min-w-[90px]">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest">Floor</div>
          <div className={`text-2xl font-bold ${state === 'GREED_PROTOCOL' ? 'text-red-500 animate-pulse' : 'text-indigo-300'}`}>
            {currentFloor}
          </div>
        </div>
      </div>

      {/* Immersive AI Narrative Text in CRT Style */}
      <div className="absolute bottom-4 left-6 right-6 bg-black/80 px-4 py-2.5 rounded border border-indigo-950 text-left font-mono pointer-events-none text-xs leading-relaxed">
        <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mb-0.5">SYSTEM LOG // NARRATION</div>
        <div className={state === 'GREED_PROTOCOL' ? 'text-red-500 animate-pulse' : 'text-slate-300'}>
          {lastClimbResult?.aiResponse.narrativeText || 'Cabin secured. Awaiting manual pilot command to initiate floor climb.'}
        </div>
      </div>
    </div>
  );
};
