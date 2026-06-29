"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import PlayScreen from "@/components/PlayScreen";
import TrailerPlayer from "@/components/TrailerPlayer";
import { useAudioSynth } from "@/hooks/useAudioSynth";
import {
  SFX_EVENTS,
  TRAILER_DURATION,
  getTimelineStateAtTime,
} from "@/utils/timelineData";

export default function TrailerPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const synth = useAudioSynth();
  const isPlayingRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const startOffsetRef = useRef(0);
  const lastTriggeredTimeRef = useRef(-0.1);
  const loopFrameRef = useRef<number | null>(null);
  const droneStartedRef = useRef(false);
  const rainStartedRef = useRef(false);

  const triggerSFX = useCallback(
    (type: string) => {
      if (type === "tick") synth.playTick();
      else if (type === "boom") synth.playBoom();
      else if (type === "brass") synth.playBrassStab();
      else if (type === "heartbeat") synth.playHeartbeat();
      else if (type === "gunshot") synth.playGunshot();
      else if (type === "alarm") synth.playAlarm();
      else if (type === "knock") synth.playKnock();
      else if (type === "riser") synth.playRiser();
    },
    [synth]
  );

  const updateLoop = useCallback(
    (timestamp: number) => {
      if (!isPlayingRef.current) return;
      if (startTimeRef.current === null) startTimeRef.current = timestamp;

      const elapsed = (timestamp - startTimeRef.current) / 1000;
      let newTime = startOffsetRef.current + elapsed;

      if (newTime >= TRAILER_DURATION) {
        newTime = 0;
        startTimeRef.current = timestamp;
        startOffsetRef.current = 0;
        lastTriggeredTimeRef.current = -0.1;
        droneStartedRef.current = false;
        rainStartedRef.current = false;
      }

      const prevTime = lastTriggeredTimeRef.current;

      // Manage continuous sounds
      if (newTime >= 0.5 && newTime < 48 && !droneStartedRef.current) {
        synth.startDrone();
        droneStartedRef.current = true;
      }
      if (newTime >= 48 && droneStartedRef.current) {
        synth.stopDrone();
        droneStartedRef.current = false;
      }
      if (newTime >= 3 && newTime < 48 && !rainStartedRef.current) {
        synth.startRain();
        rainStartedRef.current = true;
      }
      if (newTime >= 48 && rainStartedRef.current) {
        synth.stopRain();
        rainStartedRef.current = false;
      }

      // One-shot SFX triggers
      SFX_EVENTS.forEach((sfx) => {
        if (
          sfx.type !== "flash" &&
          sfx.type !== "red_flash" &&
          sfx.time > prevTime &&
          sfx.time <= newTime
        ) {
          triggerSFX(sfx.type);
        }
      });

      lastTriggeredTimeRef.current = newTime;
      setCurrentTime(newTime);
      loopFrameRef.current = requestAnimationFrame(updateLoop);
    },
    [synth, triggerSFX]
  );

  const handlePlay = useCallback(() => {
    synth.init();
    synth.setVolume("master", 0.9);
    synth.setVolume("drone", 0.85);
    synth.setVolume("rain", 0.8);
    synth.setVolume("sfx", 0.9);
    setIsPlaying(true);
    isPlayingRef.current = true;
    startTimeRef.current = null;
    startOffsetRef.current = 0;
    lastTriggeredTimeRef.current = -0.1;
    droneStartedRef.current = false;
    rainStartedRef.current = false;
    loopFrameRef.current = requestAnimationFrame(updateLoop);
  }, [synth, updateLoop]);

  useEffect(() => {
    return () => {
      if (loopFrameRef.current) cancelAnimationFrame(loopFrameRef.current);
      synth.cleanup();
    };
  }, [synth]);

  const timelineState = getTimelineStateAtTime(currentTime);

  // Compute flash state from SFX events
  const flashType = SFX_EVENTS.find(
    (s) =>
      (s.type === "flash" || s.type === "red_flash") &&
      Math.abs(currentTime - s.time) < 0.08
  )?.type;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      <AnimatePresence>
        {!isPlaying && <PlayScreen onPlay={handlePlay} />}
      </AnimatePresence>

      {isPlaying && (
        <TrailerPlayer
          currentTime={currentTime}
          sceneImage={timelineState.sceneImage}
          activeText={timelineState.activeText}
          subtitle={timelineState.subtitle}
          flashType={flashType as "flash" | "red_flash" | undefined}
          totalDuration={TRAILER_DURATION}
        />
      )}
    </main>
  );
}
