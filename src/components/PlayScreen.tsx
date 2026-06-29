"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PlayScreenProps {
  onPlay: () => void;
}

const LOADING_STEPS = [
  "Menyiapkan adegan...",
  "Memuat sinematografi...",
  "Mengaktifkan audio sintetis...",
  "Mengoptimalkan kualitas gambar...",
  "Siap.",
];

export default function PlayScreen({ onPlay }: PlayScreenProps) {
  const [progress, setProgress] = useState(0);
  const [logIdx, setLogIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 14 + 4;
        if (next >= 100) {
          clearInterval(iv);
          setReady(true);
          setLogIdx(LOADING_STEPS.length - 1);
          return 100;
        }
        const step = Math.min(
          Math.floor((next / 100) * (LOADING_STEPS.length - 1)),
          LOADING_STEPS.length - 2
        );
        setLogIdx(step);
        return next;
      });
    }, 220);
    return () => clearInterval(iv);
  }, []);

  const handleClick = () => {
    if (exiting) return;
    setExiting(true);
    // Tunggu exit animation selesai, lalu switch phase
    setTimeout(() => {
      onPlay();
    }, 1000);
  };

  return (
    <motion.div
      id="play-screen"
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
      style={{ background: "linear-gradient(160deg, #0a0804, #030201, #0a0804)" }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Decorative frame */}
      <div className="pointer-events-none absolute" style={{ top: 40, left: 40, right: 40, bottom: 40, border: "1px solid rgba(184,134,11,0.15)" }} />
      <div className="pointer-events-none absolute" style={{ top: 50, left: 50, right: 50, bottom: 50, border: "1px solid rgba(184,134,11,0.07)" }} />

      {/* Title */}
      <motion.h1
        className="title-font mb-2 text-center"
        style={{
          fontSize: "clamp(1.6rem, 4vw, 3.2rem)",
          color: "var(--color-text)",
          letterSpacing: "14px",
        }}
        animate={{
          y: [0, -6, 0],
          textShadow: [
            "0 0 30px rgba(184,134,11,0.15)",
            "0 0 50px rgba(184,134,11,0.35)",
            "0 0 30px rgba(184,134,11,0.15)",
          ],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        THE FORTY-EIGHTH HOUR
      </motion.h1>

      <p className="mb-14" style={{ color: "#555", fontSize: "0.7rem", letterSpacing: "6px", fontFamily: "var(--font-montserrat)", fontWeight: 300 }}>
        OFFICIAL TRAILER
      </p>

      {/* Progress area */}
      <div className="w-[320px] space-y-4">
        <div className="h-[1px] bg-[#1a1a1a] w-full overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progress}%`, background: "rgba(184,134,11,0.45)" }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={logIdx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ color: "#444", fontSize: "0.65rem", letterSpacing: "3px", fontFamily: "var(--font-montserrat)", fontWeight: 300, textAlign: "center" }}
          >
            {LOADING_STEPS[logIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Play button */}
      <AnimatePresence>
        {ready && (
          <motion.button
            id="play-btn"
            onClick={handleClick}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            disabled={exiting}
            className="mt-14 relative cursor-pointer overflow-hidden border border-solid bg-transparent px-14 py-5 uppercase"
            style={{
              color: "var(--color-text)",
              borderColor: "rgba(184,134,11,0.3)",
              fontFamily: "var(--font-cinzel), serif",
              fontWeight: 400,
              letterSpacing: "8px",
              fontSize: "1.1rem",
            }}
            whileHover={!exiting ? {
              backgroundColor: "rgba(184,134,11,0.1)",
              color: "#fff",
              borderColor: "#b8860b",
              boxShadow: "0 0 40px rgba(184,134,11,0.3), 0 0 80px rgba(184,134,11,0.1)",
              letterSpacing: "10px",
            } : {}}
            whileTap={!exiting ? { scale: 0.97 } : {}}
          >
            Putar Trailer
          </motion.button>
        )}
      </AnimatePresence>

      {/* Warning */}
      <p className="mt-10 max-w-[420px] text-center" style={{ fontSize: "0.62rem", color: "#333", letterSpacing: "2px", lineHeight: "1.9", fontFamily: "var(--font-montserrat)", fontWeight: 300 }}>
        Trailer ini mengandung efek suara keras dan kilatan cahaya.
        <br />Harap sesuaikan volume Anda sebelum memulai.
      </p>
    </motion.div>
  );
}
