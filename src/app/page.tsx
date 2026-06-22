"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import PlayScreen from "@/components/PlayScreen";
import CinematicView, {
  type CinematicViewHandle,
} from "@/components/CinematicView";
import { useAudioSynth } from "@/hooks/useAudioSynth";
import { buildTimeline } from "@/utils/timelineData";

export default function TrailerPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const cinematicRef = useRef<CinematicViewHandle>(null);
  const synth = useAudioSynth();
  const timeoutIdsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const handlePlay = useCallback(() => {
    synth.init();
    setIsPlaying(true);

    // Build timeline and schedule all events
    const timeline = buildTimeline();

    // Small delay to let the play screen animate out
    setTimeout(() => {
      const visual = cinematicRef.current;
      if (!visual) return;

      timeline.forEach(({ time, action }) => {
        const id = setTimeout(() => {
          action(synth, visual);
        }, time);
        timeoutIdsRef.current.push(id);
      });
    }, 1500);
  }, [synth]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach(clearTimeout);
      synth.cleanup();
    };
  }, [synth]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#030303]">
      {/* Cinematic view (always mounted, fades in) */}
      <CinematicView ref={cinematicRef} />

      {/* Play screen overlay */}
      <AnimatePresence>{!isPlaying && <PlayScreen onPlay={handlePlay} />}</AnimatePresence>
    </main>
  );
}
