"use client";

import { useRef, useImperativeHandle, forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface CinematicViewHandle {
  showText: (text: string, cssClass: string, duration?: number) => void;
  clearScene: () => void;
  showSubtitle: (text: string, duration: number) => void;
  doFlash: () => void;
  doRedFlash: () => void;
  setSceneImage: (src: string | null) => void;
}

const CinematicView = forwardRef<CinematicViewHandle>(function CinematicView(
  _props,
  ref
) {
  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const [sceneImage, setSceneImageState] = useState<string | null>(null);
  const [imageKey, setImageKey] = useState(0);

  useImperativeHandle(ref, () => ({
    showText(text: string, cssClass: string = "", duration: number = 0) {
      const container = sceneContainerRef.current;
      if (!container) return;
      container.innerHTML = "";

      const el = document.createElement("div");
      el.className = `scene active ${cssClass}`;
      if (cssClass.includes("glitch")) {
        el.setAttribute("data-text", text.replace(/<br\s*\/?>/gi, " "));
      }
      el.innerHTML = text;
      container.appendChild(el);

      if (duration > 0) {
        setTimeout(() => {
          el.classList.remove("active");
        }, duration);
      }
    },

    clearScene() {
      const container = sceneContainerRef.current;
      if (container) container.innerHTML = "";
    },

    showSubtitle(text: string, duration: number) {
      const sub = subtitleRef.current;
      if (!sub) return;
      sub.innerHTML = text;
      sub.style.opacity = "1";
      setTimeout(() => {
        sub.style.opacity = "0";
      }, duration);
    },

    doFlash() {
      const flash = flashRef.current;
      if (!flash) return;
      flash.classList.remove("fade", "red-flash");
      flash.classList.add("active");
      setTimeout(() => {
        flash.classList.remove("active");
        flash.classList.add("fade");
      }, 60);
    },

    doRedFlash() {
      const flash = flashRef.current;
      if (!flash) return;
      flash.classList.remove("fade");
      flash.classList.add("active", "red-flash");
      setTimeout(() => {
        flash.classList.remove("active");
        flash.classList.add("fade");
      }, 80);
    },

    setSceneImage(src: string | null) {
      setSceneImageState(src);
      setImageKey((k) => k + 1);
    },
  }));

  return (
    <AnimatePresence>
      <motion.div
        id="container"
        className="relative flex h-screen w-screen flex-col items-center justify-center"
        style={{ zIndex: 10 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.5 }}
      >
        {/* Scene background image layer */}
        <AnimatePresence mode="wait">
          {sceneImage && (
            <motion.div
              key={imageKey}
              className="scene-bg-image"
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 1,
                backgroundImage: `url(${sceneImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 0.45, scale: 1.0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            />
          )}
        </AnimatePresence>

        {/* Dark overlay on top of scene image */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2,
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.75) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Cinematic layers */}
        <div className="film-grain" />
        <div className="sepia-overlay" />
        <div className="scanline" />
        <div className="vignette-overlay" />
        <div className="letterbox-overlay" />

        {/* Flash overlay */}
        <div ref={flashRef} className="flash-bg" />

        {/* Main scene container */}
        <div
          ref={sceneContainerRef}
          id="scene-container"
          className="relative flex h-full w-full items-center justify-center"
          style={{ zIndex: 15 }}
        />

        {/* Subtitle bar */}
        <div
          ref={subtitleRef}
          className="subtitle-bar"
          style={{ opacity: 0, transition: "opacity 0.8s ease", zIndex: 20 }}
        />
      </motion.div>
    </AnimatePresence>
  );
});

export default CinematicView;
