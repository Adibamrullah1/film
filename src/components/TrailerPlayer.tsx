"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

interface TrailerPlayerProps {
  currentTime: number;
  sceneImage: string | null;
  activeText: { content: string; class: string } | null;
  subtitle: string | null;
  flashType?: "flash" | "red_flash";
  totalDuration: number;
}

// Ken Burns presets: each scene gets a different motion direction
// to make it feel like real camera footage
const KB_PRESETS = [
  // slow zoom in + drift right
  { initialScale: 1.12, finalScale: 1.0,  initialX: "2%",  finalX: "-2%", initialY: "1%",  finalY: "-1%" },
  // slow zoom out + drift left
  { initialScale: 1.0,  finalScale: 1.14, initialX: "-1%", finalX: "2%",  initialY: "-1%", finalY: "1%"  },
  // pan down slow
  { initialScale: 1.1,  finalScale: 1.05, initialX: "0%",  finalX: "1%",  initialY: "-3%", finalY: "0%"  },
  // pan up + zoom in
  { initialScale: 1.08, finalScale: 1.18, initialX: "1%",  finalX: "-1%", initialY: "2%",  finalY: "-2%" },
  // slow zoom in center
  { initialScale: 1.0,  finalScale: 1.12, initialX: "0%",  finalX: "0%",  initialY: "0%",  finalY: "0%"  },
  // diagonal drift
  { initialScale: 1.1,  finalScale: 1.02, initialX: "-2%", finalX: "2%",  initialY: "-2%", finalY: "2%"  },
];

// Assign a preset index based on the image src (deterministic)
function getPresetForImage(src: string): typeof KB_PRESETS[0] {
  let hash = 0;
  for (let i = 0; i < src.length; i++) hash = (hash + src.charCodeAt(i)) % KB_PRESETS.length;
  return KB_PRESETS[hash];
}

// Action montage: detect fast-cut scenes (duration < 1s)
function isActionCut(currentTime: number): boolean {
  // Action montage windows from timeline
  return (
    (currentTime >= 30.0 && currentTime < 34.0) ||
    (currentTime >= 38.0 && currentTime < 42.0) ||
    (currentTime >= 45.0 && currentTime < 48.0)
  );
}

export default function TrailerPlayer({
  currentTime,
  sceneImage,
  activeText,
  subtitle,
  flashType,
  totalDuration,
}: TrailerPlayerProps) {
  const flashRef = useRef<HTMLDivElement>(null);
  const shakeRef = useRef<HTMLDivElement>(null);
  const prevFlashTimeRef = useRef<number>(-99);

  // Track scene changes for transition type
  const prevSceneRef = useRef<string | null>(null);
  const [displayedScene, setDisplayedScene] = useState<string | null>(sceneImage);
  const [sceneKey, setSceneKey] = useState(0);

  // Camera shake accumulator
  const [shakeIntensity, setShakeIntensity] = useState(0);

  // Update scene when it changes
  useEffect(() => {
    if (sceneImage !== prevSceneRef.current) {
      prevSceneRef.current = sceneImage;
      setDisplayedScene(sceneImage);
      setSceneKey((k) => k + 1);
    }
  }, [sceneImage]);

  // Camera shake on booms and gunshots
  useEffect(() => {
    if (!flashType) return;
    setShakeIntensity(flashType === "red_flash" ? 8 : 5);
    const t = setTimeout(() => setShakeIntensity(0), 200);
    return () => clearTimeout(t);
  }, [flashType, currentTime]);

  // Flash effect
  useEffect(() => {
    if (!flashType) return;
    const now = currentTime;
    if (Math.abs(now - prevFlashTimeRef.current) < 0.05) return;
    prevFlashTimeRef.current = now;

    const flash = flashRef.current;
    if (!flash) return;
    flash.style.transition = "none";
    flash.style.opacity = flashType === "red_flash" ? "0.85" : "1";
    flash.style.background = flashType === "red_flash" ? "#6b0000" : "#fff";
    requestAnimationFrame(() => {
      flash.style.transition = "opacity 0.6s cubic-bezier(0.1, 0.9, 0.2, 1)";
      flash.style.opacity = "0";
    });
  }, [flashType, currentTime]);

  const inAction = isActionCut(currentTime);
  const progress = Math.min((currentTime / totalDuration) * 100, 100);

  // Compute Ken Burns params for current scene
  const kb = useMemo(() => {
    if (!displayedScene) return KB_PRESETS[0];
    return getPresetForImage(displayedScene);
  }, [displayedScene]);

  // Clip duration drives KB animation speed
  const kbDuration = inAction ? 0.8 : 10;

  // Shake transform
  const shakeX = shakeIntensity > 0 ? `${(Math.random() - 0.5) * shakeIntensity}px` : "0px";
  const shakeY = shakeIntensity > 0 ? `${(Math.random() - 0.5) * shakeIntensity}px` : "0px";

  return (
    <div
      ref={shakeRef}
      className="fixed inset-0 overflow-hidden bg-black"
      style={{
        transform: shakeIntensity > 0 ? `translate(${shakeX}, ${shakeY})` : "none",
      }}
    >
      {/* ── SCENE LAYER with Ken Burns ── */}
      <AnimatePresence mode="crossfade">
        {displayedScene && (
          <motion.div
            key={sceneKey}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: {
                duration: inAction ? 0.12 : 0.7,
                ease: inAction ? "linear" : [0.4, 0, 0.2, 1],
              },
            }}
          >
            {/* Ken Burns inner layer */}
            <motion.div
              className="absolute"
              style={{
                inset: "-10%",
                backgroundImage: `url(${displayedScene})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: inAction
                  ? "brightness(0.72) contrast(1.18) saturate(0.8)"
                  : "brightness(0.75) contrast(1.1) saturate(0.88)",
              }}
              initial={{
                scale: kb.initialScale,
                x: kb.initialX,
                y: kb.initialY,
              }}
              animate={{
                scale: kb.finalScale,
                x: kb.finalX,
                y: kb.finalY,
              }}
              transition={{
                duration: kbDuration,
                ease: "linear",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CINEMATIC GRADE OVERLAY ── */}
      {/* Base color grade — dark vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.92) 100%)",
          zIndex: 5,
        }}
      />
      {/* Sepia/warm tone grade */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(160deg, rgba(20,12,5,0.25) 0%, rgba(5,3,2,0.1) 100%)",
          mixBlendMode: "multiply",
          zIndex: 6,
        }}
      />

      {/* ── LETTERBOX BARS ── */}
      <div
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{ height: "8%", background: "#000", zIndex: 20 }}
      />
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{ height: "10%", background: "#000", zIndex: 20 }}
      />

      {/* ── FILM GRAIN ── */}
      <div className="film-grain" style={{ zIndex: 10, pointerEvents: "none" }} />

      {/* ── SCANLINE ── */}
      <div className="scanline" style={{ zIndex: 11, pointerEvents: "none" }} />

      {/* ── MOTION BLUR on action cuts ── */}
      {inAction && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backdropFilter: "blur(0.4px)",
            zIndex: 12,
          }}
        />
      )}

      {/* ── FLASH OVERLAY ── */}
      <div
        ref={flashRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0,
          zIndex: 50,
          background: "#fff",
        }}
      />

      {/* ── TEXT OVERLAY ── */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ zIndex: 30, pointerEvents: "none" }}
      >
        <AnimatePresence mode="wait">
          {activeText && (
            <motion.div
              key={activeText.content}
              className={`scene active ${activeText.class}`}
              data-text={activeText.content.replace(/<br\s*\/?>/gi, " ")}
              initial={
                inAction
                  ? { opacity: 0, scale: 1.08, filter: "blur(2px)" }
                  : { opacity: 0, y: 22, filter: "blur(10px)" }
              }
              animate={
                inAction
                  ? { opacity: 1, scale: 1.0, filter: "blur(0px)" }
                  : { opacity: 1, y: 0, filter: "blur(0px)" }
              }
              exit={
                inAction
                  ? { opacity: 0, scale: 0.95, filter: "blur(3px)" }
                  : { opacity: 0, y: -14, filter: "blur(6px)" }
              }
              transition={{
                duration: inAction ? 0.15 : 0.8,
                ease: [0.4, 0, 0.2, 1],
              }}
              style={{ position: "relative", transform: "none" }}
              dangerouslySetInnerHTML={{ __html: activeText.content }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* ── SUBTITLE ── */}
      <AnimatePresence>
        {subtitle && (
          <motion.div
            key={subtitle}
            className="subtitle-bar"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "fixed",
              bottom: "11%",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 35,
              pointerEvents: "none",
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PROGRESS BAR ── */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{ height: "2px", background: "rgba(255,255,255,0.04)", zIndex: 40 }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "rgba(184, 134, 11, 0.6)",
            transition: "width 0.1s linear",
          }}
        />
      </div>
    </div>
  );
}
