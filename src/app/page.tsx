"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import PlayScreen from "@/components/PlayScreen";
import TrailerPlayer from "@/components/TrailerPlayer";
import { useAudioSynth } from "@/hooks/useAudioSynth";
import {
  SFX_EVENTS,
  TRAILER_DURATION,
  getTimelineStateAtTime,
} from "@/utils/timelineData";

export default function TrailerPage() {
  // "intro" = PlayScreen visible
  // "fadeout" = PlayScreen fading out, TrailerPlayer not yet shown
  // "playing" = TrailerPlayer fully active
  const [phase, setPhase] = useState<"intro" | "playing">("intro");
  const [currentTime, setCurrentTime] = useState(0);

  const synth = useAudioSynth();

  // All mutable state goes in refs so the rAF loop never captures stale closures
  const isPlayingRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const startOffsetRef = useRef(0);
  const lastTriggeredTimeRef = useRef(-0.1);
  const loopFrameRef = useRef<number | null>(null);
  const droneStartedRef = useRef(false);
  const rainStartedRef = useRef(false);
  const synthRef = useRef(synth);
  synthRef.current = synth;

  // rAF loop — stored in a ref so recursive calls always use the latest version
  const loopRef = useRef<(ts: number) => void>(() => {});
  loopRef.current = (timestamp: number) => {
    if (!isPlayingRef.current) return;
    if (startTimeRef.current === null) startTimeRef.current = timestamp;

    const elapsed = (timestamp - startTimeRef.current) / 1000;
    let t = startOffsetRef.current + elapsed;

    if (t >= TRAILER_DURATION) {
      t = 0;
      startTimeRef.current = timestamp;
      startOffsetRef.current = 0;
      lastTriggeredTimeRef.current = -0.1;
      droneStartedRef.current = false;
      rainStartedRef.current = false;
    }

    const prev = lastTriggeredTimeRef.current;
    const s = synthRef.current;

    // Continuous sounds
    if (t >= 0.5 && t < 48 && !droneStartedRef.current) { s.startDrone(); droneStartedRef.current = true; }
    if (t >= 48 && droneStartedRef.current)               { s.stopDrone();  droneStartedRef.current = false; }
    if (t >= 3   && t < 48 && !rainStartedRef.current)   { s.startRain();  rainStartedRef.current = true; }
    if (t >= 48  && rainStartedRef.current)               { s.stopRain();   rainStartedRef.current = false; }

    // One-shot SFX
    SFX_EVENTS.forEach((sfx) => {
      if (sfx.type !== "flash" && sfx.type !== "red_flash" && sfx.time > prev && sfx.time <= t) {
        const s2 = synthRef.current;
        if (sfx.type === "tick")      s2.playTick();
        else if (sfx.type === "boom") s2.playBoom();
        else if (sfx.type === "brass")     s2.playBrassStab();
        else if (sfx.type === "heartbeat") s2.playHeartbeat();
        else if (sfx.type === "gunshot")   s2.playGunshot();
        else if (sfx.type === "alarm")     s2.playAlarm();
        else if (sfx.type === "knock")     s2.playKnock();
        else if (sfx.type === "riser")     s2.playRiser();
      }
    });

    lastTriggeredTimeRef.current = t;
    setCurrentTime(t);
    loopFrameRef.current = requestAnimationFrame((ts) => loopRef.current(ts));
  };

  const handlePlay = useCallback(() => {
    const s = synthRef.current;
    s.init();
    s.setVolume("master", 0.9);
    s.setVolume("drone", 0.85);
    s.setVolume("rain", 0.8);
    s.setVolume("sfx", 0.9);

    // Start rAF loop immediately (audio + time tracking)
    isPlayingRef.current = true;
    startTimeRef.current = null;
    startOffsetRef.current = 0;
    lastTriggeredTimeRef.current = -0.1;
    droneStartedRef.current = false;
    rainStartedRef.current = false;
    loopFrameRef.current = requestAnimationFrame((ts) => loopRef.current(ts));

    // Switch to playing phase — PlayScreen will exit-animate, TrailerPlayer will mount
    setPhase("playing");
  }, []);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (loopFrameRef.current) cancelAnimationFrame(loopFrameRef.current);
      synthRef.current.cleanup();
    };
  }, []);

  const timelineState = getTimelineStateAtTime(currentTime);

  const flashType = SFX_EVENTS.find(
    (s) => (s.type === "flash" || s.type === "red_flash") && Math.abs(currentTime - s.time) < 0.08
  )?.type;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {/* PlayScreen: shown in "intro" phase, unmounted instantly on play click */}
      {phase === "intro" && <PlayScreen onPlay={handlePlay} />}

      {/* TrailerPlayer: shown immediately when phase switches to "playing" */}
      {phase === "playing" && (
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
