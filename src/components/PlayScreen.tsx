"use client";

import { motion } from "framer-motion";

interface PlayScreenProps {
  onPlay: () => void;
}

export default function PlayScreen({ onPlay }: PlayScreenProps) {
  return (
    <motion.div
      id="play-screen"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{
        background: "linear-gradient(160deg, #0a0804, #030201, #0a0804)",
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Decorative border outer */}
      <div
        className="pointer-events-none absolute"
        style={{
          top: 40,
          left: 40,
          right: 40,
          bottom: 40,
          border: "1px solid rgba(184, 134, 11, 0.15)",
        }}
      />
      {/* Decorative border inner */}
      <div
        className="pointer-events-none absolute"
        style={{
          top: 50,
          left: 50,
          right: 50,
          bottom: 50,
          border: "1px solid rgba(184, 134, 11, 0.08)",
        }}
      />

      {/* Title */}
      <motion.h1
        className="title-font mb-12 text-center"
        style={{
          fontSize: "clamp(1.6rem, 4vw, 3.2rem)",
          color: "var(--color-text)",
          letterSpacing: "14px",
        }}
        animate={{
          y: [0, -8, 0],
          textShadow: [
            "0 0 30px rgba(184, 134, 11, 0.15)",
            "0 0 50px rgba(184, 134, 11, 0.3)",
            "0 0 30px rgba(184, 134, 11, 0.15)",
          ],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        THE FORTY-EIGHTH HOUR
      </motion.h1>

      {/* Play button */}
      <motion.button
        id="play-btn"
        onClick={onPlay}
        className="relative cursor-pointer overflow-hidden border border-solid bg-transparent px-14 py-5 uppercase"
        style={{
          color: "var(--color-text)",
          borderColor: "rgba(184, 134, 11, 0.3)",
          fontFamily: "var(--font-cinzel), serif",
          fontWeight: 400,
          letterSpacing: "8px",
          fontSize: "1.1rem",
        }}
        whileHover={{
          backgroundColor: "rgba(184, 134, 11, 0.1)",
          color: "#fff",
          borderColor: "#b8860b",
          boxShadow:
            "0 0 40px rgba(184, 134, 11, 0.3), 0 0 80px rgba(184, 134, 11, 0.1)",
          letterSpacing: "10px",
        }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        Play Trailer
      </motion.button>

      {/* Disclaimer */}
      <p
        className="mt-12 max-w-[500px] text-center"
        style={{
          fontSize: "0.7rem",
          color: "#444",
          letterSpacing: "2px",
          lineHeight: "1.8",
          fontFamily: "var(--font-montserrat), sans-serif",
          fontWeight: 300,
        }}
      >
        Trailer ini menggunakan Web Audio API untuk efek suara sintetis dan
        animasi kilat.
        <br />
        Harap bersiap untuk efek suara keras dan kilatan cahaya.
      </p>
    </motion.div>
  );
}
