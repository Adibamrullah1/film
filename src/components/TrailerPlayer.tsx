"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { motion, AnimatePresence } from "framer-motion";

interface TrailerPlayerProps {
  currentTime: number;
  sceneImage: string | null;
  activeText: { content: string; class: string } | null;
  subtitle: string | null;
  flashType?: "flash" | "red_flash";
  totalDuration: number;
}

// ── Ken Burns Presets ──────────────────────────────────────────
const KB_PRESETS = [
  { fromScale: 1.18, toScale: 1.0,  fromX: 40,  toX: -25, fromY: 15,  toY: -15 }, // Zoom out + drift left
  { fromScale: 1.0,  toScale: 1.18, fromX: -20, toX: 30,  fromY: -15, toY: 20  }, // Zoom in + drift right
  { fromScale: 1.12, toScale: 1.04, fromX: 0,   toX: 20,  fromY: -35, toY: 0   }, // Pan down
  { fromScale: 1.06, toScale: 1.22, fromX: 30,  toX: -20, fromY: 30,  toY: -25 }, // Zoom in + push up-left
  { fromScale: 1.15, toScale: 1.0,  fromX: -25, toX: 30,  fromY: 0,   toY: 0   }, // Zoom out + pan right
  { fromScale: 1.0,  toScale: 1.14, fromX: 0,   toX: 0,   fromY: 30,  toY: -30 }, // Zoom in + pan up
  { fromScale: 1.1,  toScale: 1.02, fromX: -20, toX: 20,  fromY: -20, toY: 20  }, // Diagonal drift
  { fromScale: 1.08, toScale: 1.16, fromX: 20,  toX: -35, fromY: -10, toY: 10  }, // Zoom in + pan left
];

function getPreset(src: string) {
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
  return KB_PRESETS[h % KB_PRESETS.length];
}

function isActionWindow(t: number) {
  return (
    (t >= 30.0 && t < 34.0) ||
    (t >= 38.0 && t < 42.0) ||
    (t >= 45.0 && t < 48.0)
  );
}

// ─────────────────────────────────────────────────────────────

export default function TrailerPlayer({
  currentTime,
  sceneImage,
  activeText,
  subtitle,
  flashType,
  totalDuration,
}: TrailerPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layerARef    = useRef<HTMLDivElement>(null);
  const layerBRef    = useRef<HTMLDivElement>(null);
  const kbARef       = useRef<HTMLDivElement>(null);
  const kbBRef       = useRef<HTMLDivElement>(null);
  const flashRef     = useRef<HTMLDivElement>(null);

  const prevImageRef   = useRef<string | null>(null);
  const prevFlashRef   = useRef<number>(-99);
  const activeLayerRef = useRef<"A" | "B">("A"); // which layer is currently "front"
  const kbTweenRef     = useRef<gsap.core.Tween | null>(null);

  const inAction = isActionWindow(currentTime);
  const progress = Math.min((currentTime / totalDuration) * 100, 100);

  // ── Initialize first scene on mount ──────────────────────────
  useEffect(() => {
    if (!sceneImage || !kbARef.current || !layerARef.current) return;
    prevImageRef.current = sceneImage;

    // Set background
    kbARef.current.style.backgroundImage = `url(${sceneImage})`;
    layerARef.current.style.opacity = "1";

    // Start Ken Burns
    const p = getPreset(sceneImage);
    gsap.set(kbARef.current, { scale: p.fromScale, x: p.fromX, y: p.fromY });
    kbTweenRef.current = gsap.to(kbARef.current, {
      scale: p.toScale, x: p.toX, y: p.toY,
      duration: 12, ease: "none",
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Scene change: cross-dissolve with Ken Burns on incoming ──
  useEffect(() => {
    if (!sceneImage || sceneImage === prevImageRef.current) return;
    prevImageRef.current = sceneImage;

    const xDuration = inAction ? 0.1 : 0.7;
    const kbDuration = inAction ? 6 : 12;
    const p = getPreset(sceneImage);

    kbTweenRef.current?.kill();

    if (activeLayerRef.current === "A") {
      // Bring B to front
      activeLayerRef.current = "B";
      if (kbBRef.current) {
        kbBRef.current.style.backgroundImage = `url(${sceneImage})`;
        gsap.set(kbBRef.current, { scale: p.fromScale, x: p.fromX, y: p.fromY });
        kbTweenRef.current = gsap.to(kbBRef.current, {
          scale: p.toScale, x: p.toX, y: p.toY,
          duration: kbDuration, ease: "none",
        });
      }
      // Cross-fade
      if (layerBRef.current) gsap.set(layerBRef.current, { zIndex: 2 });
      if (layerARef.current) gsap.set(layerARef.current, { zIndex: 1 });
      gsap.to(layerBRef.current, { opacity: 1, duration: xDuration, ease: "power1.inOut" });
      gsap.to(layerARef.current, { opacity: 0, duration: xDuration, ease: "power1.inOut" });
    } else {
      // Bring A to front
      activeLayerRef.current = "A";
      if (kbARef.current) {
        kbARef.current.style.backgroundImage = `url(${sceneImage})`;
        gsap.set(kbARef.current, { scale: p.fromScale, x: p.fromX, y: p.fromY });
        kbTweenRef.current = gsap.to(kbARef.current, {
          scale: p.toScale, x: p.toX, y: p.toY,
          duration: kbDuration, ease: "none",
        });
      }
      if (layerARef.current) gsap.set(layerARef.current, { zIndex: 2 });
      if (layerBRef.current) gsap.set(layerBRef.current, { zIndex: 1 });
      gsap.to(layerARef.current, { opacity: 1, duration: xDuration, ease: "power1.inOut" });
      gsap.to(layerBRef.current, { opacity: 0, duration: xDuration, ease: "power1.inOut" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneImage]);

  // ── Camera shake on action events ────────────────────────────
  useEffect(() => {
    if (!flashType || !containerRef.current) return;
    const s = flashType === "red_flash" ? 8 : 5;
    const el = containerRef.current;
    gsap.killTweensOf(el, "x,y,rotation");
    gsap.to(el, {
      keyframes: [
        { x: -s,     y: s * 0.5,  rotation: -0.35, duration: 0.04 },
        { x: s,      y: -s * 0.5, rotation: 0.35,  duration: 0.04 },
        { x: -s*0.6, y: s * 0.3,  rotation: -0.2,  duration: 0.04 },
        { x: s*0.4,  y: -s * 0.2, rotation: 0.1,   duration: 0.05 },
        { x: 0,      y: 0,        rotation: 0,      duration: 0.07 },
      ],
      ease: "none",
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flashType, currentTime]);

  // ── Flash overlay ─────────────────────────────────────────────
  useEffect(() => {
    if (!flashType) return;
    const t = currentTime;
    if (Math.abs(t - prevFlashRef.current) < 0.04) return;
    prevFlashRef.current = t;

    const el = flashRef.current;
    if (!el) return;
    const isRed = flashType === "red_flash";
    gsap.killTweensOf(el);
    gsap.set(el, { background: isRed ? "#6b0000" : "#ffffff", opacity: isRed ? 0.88 : 1.0 });
    gsap.to(el, { opacity: 0, duration: 0.55, ease: "power2.out" });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flashType, currentTime]);

  // ── Cleanup ───────────────────────────────────────────────────
  useEffect(() => {
    return () => { kbTweenRef.current?.kill(); };
  }, []);

  const imgFilter = inAction
    ? "brightness(0.68) contrast(1.22) saturate(0.75)"
    : "brightness(0.78) contrast(1.1) saturate(0.88)";

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden bg-black"
      style={{ willChange: "transform" }}
    >
      {/* ═══ SCENE LAYER A ═══ */}
      <div
        ref={layerARef}
        className="absolute inset-0"
        style={{ opacity: 0, zIndex: 2 }}
      >
        <div
          ref={kbARef}
          className="absolute"
          style={{
            inset: "-12%",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: imgFilter,
            willChange: "transform",
          }}
        />
      </div>

      {/* ═══ SCENE LAYER B ═══ */}
      <div
        ref={layerBRef}
        className="absolute inset-0"
        style={{ opacity: 0, zIndex: 1 }}
      >
        <div
          ref={kbBRef}
          className="absolute"
          style={{
            inset: "-12%",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: imgFilter,
            willChange: "transform",
          }}
        />
      </div>

      {/* ═══ COLOR GRADE ═══ */}
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.48) 55%, rgba(0,0,0,0.92) 100%)",
          zIndex: 5,
        }}
      />
      {/* Top/bottom gradient warmth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, rgba(10,5,2,0.35) 0%, transparent 30%, transparent 70%, rgba(3,1,0,0.45) 100%)",
          zIndex: 6,
        }}
      />
      {/* Action: red pulse */}
      {inAction && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.04, 0.12, 0.03, 0.09, 0] }}
          transition={{ duration: 0.25, repeat: Infinity, ease: "linear" }}
          style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(100,0,0,0.5) 0%, transparent 70%)", zIndex: 7 }}
        />
      )}

      {/* ═══ LETTERBOX ═══ */}
      <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ height: "8.5%", background: "#000", zIndex: 15 }} />
      <div className="absolute inset-x-0 bottom-0 pointer-events-none" style={{ height: "10%", background: "#000", zIndex: 15 }} />

      {/* ═══ FILM GRAIN ═══ */}
      <div className="film-grain" style={{ zIndex: 20, pointerEvents: "none" }} />
      <div className="scanline"   style={{ zIndex: 21, pointerEvents: "none" }} />

      {/* ═══ FLASH ═══ */}
      <div
        ref={flashRef}
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: 0, zIndex: 50, background: "#fff", mixBlendMode: "screen" }}
      />

      {/* ═══ TEXT ═══ */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 30 }}>
        <AnimatePresence mode="wait">
          {activeText && (
            <motion.div
              key={activeText.content}
              className={`scene active ${activeText.class}${inAction ? " chroma-action" : ""}`}
              data-text={activeText.content.replace(/<br\s*\/?>/gi, " ")}
              initial={inAction ? { opacity: 0, scale: 1.07, filter: "blur(3px)" } : { opacity: 0, y: 26, filter: "blur(14px)" }}
              animate={inAction ? { opacity: 1, scale: 1.0,  filter: "blur(0px)" } : { opacity: 1, y: 0,  filter: "blur(0px)" }}
              exit  ={inAction ? { opacity: 0, scale: 0.95,  filter: "blur(4px)" } : { opacity: 0, y: -18, filter: "blur(8px)" }}
              transition={{ duration: inAction ? 0.12 : 0.85, ease: [0.4, 0, 0.2, 1] }}
              style={{ position: "relative", transform: "none" }}
              dangerouslySetInnerHTML={{ __html: activeText.content }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* ═══ SUBTITLE ═══ */}
      <AnimatePresence>
        {subtitle && (
          <motion.div
            key={subtitle}
            className="subtitle-bar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4 }}
            style={{ position: "fixed", bottom: "11%", left: "50%", transform: "translateX(-50%)", zIndex: 35, pointerEvents: "none", whiteSpace: "nowrap" }}
          >
            {subtitle}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ PROGRESS BAR ═══ */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{ height: "2px", background: "rgba(255,255,255,0.04)", zIndex: 40 }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "rgba(184,134,11,0.65)",
            transition: "width 0.12s linear",
            boxShadow: "0 0 8px rgba(184,134,11,0.45)",
          }}
        />
      </div>
    </div>
  );
}
