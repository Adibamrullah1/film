"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TrailerPlayerProps {
  currentTime: number;
  sceneImage: string | null;
  activeText: { content: string; class: string } | null;
  subtitle: string | null;
  flashType?: "flash" | "red_flash";
  totalDuration: number;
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
  const [prevFlashKey, setPrevFlashKey] = useState<number>(0);

  // Trigger flash effect
  useEffect(() => {
    if (!flashType || !flashRef.current) return;
    const flash = flashRef.current;
    flash.classList.remove("flash-fade", "flash-red");
    if (flashType === "flash") {
      flash.classList.add("flash-active");
      setTimeout(() => {
        flash.classList.remove("flash-active");
        flash.classList.add("flash-fade");
      }, 55);
    } else {
      flash.classList.add("flash-active", "flash-red");
      setTimeout(() => {
        flash.classList.remove("flash-active", "flash-red");
        flash.classList.add("flash-fade");
      }, 75);
    }
  }, [flashType, prevFlashKey]);

  // Track time to retrigger flash on same-type
  useEffect(() => {
    if (flashType) setPrevFlashKey((k) => k + 1);
  }, [currentTime]);

  const progress = Math.min((currentTime / totalDuration) * 100, 100);

  return (
    <div className="fixed inset-0 bg-black overflow-hidden">

      {/* ── SCENE BACKGROUND IMAGE ── */}
      <AnimatePresence mode="wait">
        {sceneImage && (
          <motion.div
            key={sceneImage}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
            style={{
              backgroundImage: `url(${sceneImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "brightness(0.78) contrast(1.08) saturate(0.85)",
            }}
          />
        )}
      </AnimatePresence>

      {/* ── CINEMATIC DARK OVERLAY (radial shadow vignette) ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.65) 75%, rgba(0,0,0,0.92) 100%)",
        zIndex: 2,
      }} />

      {/* ── LETTERBOX BARS ── */}
      <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ height: "7%", background: "#000", zIndex: 10 }} />
      <div className="absolute inset-x-0 bottom-0 pointer-events-none" style={{ height: "10%", background: "#000", zIndex: 10 }} />

      {/* ── FILM GRAIN ── */}
      <div className="film-grain" style={{ zIndex: 3, pointerEvents: "none" }} />

      {/* ── SEPIA OVERLAY ── */}
      <div className="sepia-overlay" style={{ zIndex: 4, pointerEvents: "none" }} />

      {/* ── SCANLINE ── */}
      <div className="scanline" style={{ zIndex: 5, pointerEvents: "none" }} />

      {/* ── FLASH OVERLAY ── */}
      <div
        ref={flashRef}
        className="flash-bg"
        style={{ zIndex: 20, pointerEvents: "none" }}
      />

      {/* ── TEXT OVERLAY (Centered cinematic card) ── */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ zIndex: 15, pointerEvents: "none" }}
      >
        <AnimatePresence mode="wait">
          {activeText && (
            <motion.div
              key={activeText.content}
              className={`scene active ${activeText.class}`}
              data-text={activeText.content.replace(/<br\s*\/?>/gi, " ")}
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
              transition={{ duration: 0.75, ease: [0.4, 0, 0.2, 1] }}
              style={{ position: "relative", transform: "none" }}
              dangerouslySetInnerHTML={{ __html: activeText.content }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* ── SUBTITLE BAR ── */}
      <AnimatePresence>
        {subtitle && (
          <motion.div
            key={subtitle}
            className="subtitle-bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: "fixed",
              bottom: "12%",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 25,
              pointerEvents: "none",
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PROGRESS BAR (very thin, bottom edge) ── */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{ height: "2px", background: "rgba(255,255,255,0.06)", zIndex: 30 }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "rgba(184, 134, 11, 0.55)",
            transition: "width 0.1s linear",
          }}
        />
      </div>
    </div>
  );
}
