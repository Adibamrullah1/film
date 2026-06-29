"use client";

import { useRef, useImperativeHandle, forwardRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ColorFilters {
  brightness: number; // e.g. 100 (%)
  contrast: number;   // e.g. 100 (%)
  saturation: number; // e.g. 100 (%)
  hueShift: number;   // e.g. 0 (deg)
  sepia?: number;     // e.g. 0 (%)
}

export interface TransformSettings {
  scale: number;      // e.g. 1.0
  posX: number;       // e.g. 0 (px)
  posY: number;       // e.g. 0 (px)
  rotation: number;   // e.g. 0 (deg)
  opacity: number;    // e.g. 1.0
}

export interface CinematicViewProps {
  sceneImage?: string | null;
  activeText?: { content: string; class: string } | null;
  activeSubtitle?: string | null;
  colorFilters?: ColorFilters;
  transformSettings?: TransformSettings;
  isFullscreen?: boolean;
  flashTrigger?: { type: 'white' | 'red'; key: number } | null;
}

export interface CinematicViewHandle {
  showText: (text: string, cssClass: string, duration?: number) => void;
  clearScene: () => void;
  showSubtitle: (text: string, duration: number) => void;
  doFlash: () => void;
  doRedFlash: () => void;
  setSceneImage: (src: string | null) => void;
}

const CinematicView = forwardRef<CinematicViewHandle, CinematicViewProps>(function CinematicView(
  props,
  ref
) {
  const {
    sceneImage = null,
    activeText = null,
    activeSubtitle = null,
    colorFilters = { brightness: 100, contrast: 100, saturation: 100, hueShift: 0, sepia: 0 },
    transformSettings = { scale: 1.0, posX: 0, posY: 0, rotation: 0, opacity: 1.0 },
    isFullscreen = false,
    flashTrigger = null,
  } = props;

  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  // Fallback states for imperative usage
  const [impSceneImage, setImpSceneImage] = useState<string | null>(null);
  const [impText, setImpText] = useState<{ content: string; class: string } | null>(null);
  const [impSubtitle, setImpSubtitle] = useState<string | null>(null);

  // Monitor flashTrigger changes
  useEffect(() => {
    if (!flashTrigger) return;
    const flash = flashRef.current;
    if (!flash) return;

    if (flashTrigger.type === 'white') {
      flash.classList.remove("flash-fade", "flash-red");
      flash.classList.add("flash-active");
      const timeout = setTimeout(() => {
        flash.classList.remove("flash-active");
        flash.classList.add("flash-fade");
      }, 60);
      return () => clearTimeout(timeout);
    } else if (flashTrigger.type === 'red') {
      flash.classList.remove("flash-fade");
      flash.classList.add("flash-active", "flash-red");
      const timeout = setTimeout(() => {
        flash.classList.remove("flash-active");
        flash.classList.add("flash-fade");
      }, 80);
      return () => clearTimeout(timeout);
    }
  }, [flashTrigger]);

  useImperativeHandle(ref, () => ({
    showText(text: string, cssClass: string = "", duration: number = 0) {
      setImpText({ content: text, class: cssClass });
      if (duration > 0) {
        setTimeout(() => {
          setImpText((prev) => (prev?.content === text ? null : prev));
        }, duration);
      }
    },

    clearScene() {
      setImpText(null);
      setImpSceneImage(null);
    },

    showSubtitle(text: string, duration: number) {
      setImpSubtitle(text);
      if (duration > 0) {
        setTimeout(() => {
          setImpSubtitle((prev) => (prev === text ? null : prev));
        }, duration);
      }
    },

    doFlash() {
      const flash = flashRef.current;
      if (!flash) return;
      flash.classList.remove("flash-fade", "flash-red");
      flash.classList.add("flash-active");
      setTimeout(() => {
        flash.classList.remove("flash-active");
        flash.classList.add("flash-fade");
      }, 60);
    },

    doRedFlash() {
      const flash = flashRef.current;
      if (!flash) return;
      flash.classList.remove("flash-fade");
      flash.classList.add("flash-active", "flash-red");
      setTimeout(() => {
        flash.classList.remove("flash-active");
        flash.classList.add("flash-fade");
      }, 80);
    },

    setSceneImage(src: string | null) {
      setImpSceneImage(src);
    },
  }));

  // Resolve values prioritizing props over internal imperative state
  const displayImage = sceneImage !== undefined ? sceneImage : impSceneImage;
  const displayText = activeText !== undefined ? activeText : impText;
  const displaySubtitle = activeSubtitle !== undefined ? activeSubtitle : impSubtitle;

  // Build filter style from color filters
  const filterStyle = `
    brightness(${colorFilters.brightness}%)
    contrast(${colorFilters.contrast}%)
    saturate(${colorFilters.saturation}%)
    hue-rotate(${colorFilters.hueShift}deg)
    sepia(${colorFilters.sepia || 0}%)
  `.trim().replace(/\s+/g, ' ');

  // Build transform style
  const transformStyle = `
    translate(${transformSettings.posX}px, ${transformSettings.posY}px)
    scale(${transformSettings.scale})
    rotate(${transformSettings.rotation}deg)
  `.trim().replace(/\s+/g, ' ');

  return (
    <AnimatePresence>
      <motion.div
        id="container"
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#030303] select-none ${
          isFullscreen ? "fixed inset-0 z-[100] h-screen w-screen" : "h-full w-full max-h-full max-w-full"
        }`}
        style={{ zIndex: isFullscreen ? 100 : 10 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.0 }}
      >
        {/* Widescreen Matte (forced 2.39:1 aspect ratio when not in fullscreen, or standard letterbox overlay) */}
        <div 
          className="absolute overflow-hidden flex items-center justify-center bg-black"
          style={{
            width: '100%',
            height: '100%',
            aspectRatio: '21/9',
            maxHeight: '100%',
            maxWidth: '100%',
          }}
        >
          {/* Scene background image layer */}
          <AnimatePresence mode="wait">
            {displayImage && (
              <motion.div
                key={displayImage}
                className="scene-bg-image"
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 1,
                  backgroundImage: `url(${displayImage})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  filter: filterStyle,
                  transform: transformStyle,
                  opacity: transformSettings.opacity,
                  transition: "filter 0.1s ease, transform 0.1s ease",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: transformSettings.opacity }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
            )}
          </AnimatePresence>

          {/* Dark radial overlay on top of scene image */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              background: "radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.7) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Flash overlay */}
          <div ref={flashRef} className="flash-bg" style={{ zIndex: 12 }} />

          {/* Main scene text container */}
          <div
            ref={sceneContainerRef}
            id="scene-container"
            className="absolute inset-0 flex items-center justify-center"
            style={{ zIndex: 15 }}
          >
            {displayText && (
              <div 
                className={`scene active ${displayText.class}`}
                data-text={displayText.content.replace(/<br\s*\/?>/gi, " ")}
                dangerouslySetInnerHTML={{ __html: displayText.content }}
              />
            )}
          </div>

          {/* Subtitle bar */}
          <div
            ref={subtitleRef}
            className="subtitle-bar"
            style={{
              opacity: displaySubtitle ? 1 : 0,
              transform: "translateX(-50%)",
              transition: "opacity 0.3s ease",
              zIndex: 20,
              bottom: "8%"
            }}
          >
            {displaySubtitle || ""}
          </div>
        </div>

        {/* Cinematic overlays (affect entire container view) */}
        <div className="film-grain" style={{ pointerEvents: "none" }} />
        <div className="sepia-overlay" style={{ pointerEvents: "none" }} />
        <div className="scanline" style={{ pointerEvents: "none" }} />
        <div className="vignette-overlay" style={{ pointerEvents: "none" }} />
        <div className="letterbox-overlay" style={{ pointerEvents: "none" }} />
      </motion.div>
    </AnimatePresence>
  );
});

export default CinematicView;
