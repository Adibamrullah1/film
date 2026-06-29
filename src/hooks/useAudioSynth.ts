"use client";

import { useRef, useCallback } from "react";

export interface AudioSynth {
  init: () => void;
  playTick: () => void;
  playBoom: () => void;
  playBrassStab: () => void;
  startDrone: () => void;
  stopDrone: () => void;
  playHeartbeat: () => void;
  playGunshot: () => void;
  playAlarm: () => void;
  startRain: () => void;
  stopRain: () => void;
  playKnock: () => void;
  playRiser: () => void;
  setVolume: (track: 'master' | 'drone' | 'rain' | 'sfx', value: number) => void;
  getVolume: (track: 'master' | 'drone' | 'rain' | 'sfx') => number;
  cleanup: () => void;
}

export function useAudioSynth(): AudioSynth {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneNodesRef = useRef<{ osc: OscillatorNode; gain: GainNode }[]>([]);
  const rainNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const rainGainRef = useRef<GainNode | null>(null); // Rain-specific sub-gain

  // Top-level Gain Node Routing for Fairlight Panel Volume Slider Mixing
  const masterVolumeRef = useRef<GainNode | null>(null);
  const droneVolumeRef = useRef<GainNode | null>(null);
  const rainVolumeRef = useRef<GainNode | null>(null);
  const sfxVolumeRef = useRef<GainNode | null>(null);

  // Volumes cache
  const volumesCache = useRef({
    master: 0.8,
    drone: 0.8,
    rain: 0.8,
    sfx: 0.8
  });

  const getCtx = useCallback(() => audioCtxRef.current, []);

  const init = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    // Set up Master Gain
    if (!masterVolumeRef.current) {
      masterVolumeRef.current = ctx.createGain();
      masterVolumeRef.current.gain.value = volumesCache.current.master;
      masterVolumeRef.current.connect(ctx.destination);
    }

    // Set up Sub-Gains connecting to Master
    if (!droneVolumeRef.current) {
      droneVolumeRef.current = ctx.createGain();
      droneVolumeRef.current.gain.value = volumesCache.current.drone;
      droneVolumeRef.current.connect(masterVolumeRef.current);
    }

    if (!rainVolumeRef.current) {
      rainVolumeRef.current = ctx.createGain();
      rainVolumeRef.current.gain.value = volumesCache.current.rain;
      rainVolumeRef.current.connect(masterVolumeRef.current);
    }

    if (!sfxVolumeRef.current) {
      sfxVolumeRef.current = ctx.createGain();
      sfxVolumeRef.current.gain.value = volumesCache.current.sfx;
      sfxVolumeRef.current.connect(masterVolumeRef.current);
    }
  }, []);

  const setVolume = useCallback((track: 'master' | 'drone' | 'rain' | 'sfx', value: number) => {
    volumesCache.current[track] = value;
    const ctx = getCtx();
    if (!ctx) return;

    let targetGain: GainNode | null = null;
    if (track === 'master') targetGain = masterVolumeRef.current;
    else if (track === 'drone') targetGain = droneVolumeRef.current;
    else if (track === 'rain') targetGain = rainVolumeRef.current;
    else if (track === 'sfx') targetGain = sfxVolumeRef.current;

    if (targetGain) {
      targetGain.gain.setValueAtTime(targetGain.gain.value, ctx.currentTime);
      targetGain.gain.exponentialRampToValueAtTime(Math.max(value, 0.0001), ctx.currentTime + 0.05);
    }
  }, [getCtx]);

  const getVolume = useCallback((track: 'master' | 'drone' | 'rain' | 'sfx') => {
    return volumesCache.current[track];
  }, []);

  // Metallic tick — clock of death
  const playTick = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxVolumeRef.current);
    osc.type = "sine";
    osc.frequency.setValueAtTime(900, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.04);
    gain.gain.setValueAtTime(0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
    osc.start(t);
    osc.stop(t + 0.08);

    // Metallic resonance
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(sfxVolumeRef.current);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(2400, t);
    osc2.frequency.exponentialRampToValueAtTime(1800, t + 0.06);
    gain2.gain.setValueAtTime(0.15, t);
    gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc2.start(t);
    osc2.stop(t + 0.1);
  }, [getCtx]);

  // Deep war drum boom
  const playBoom = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;

    // Sub bass
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxVolumeRef.current);
    osc.type = "sine";
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.exponentialRampToValueAtTime(15, t + 1.5);
    gain.gain.setValueAtTime(1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 2);
    osc.start(t);
    osc.stop(t + 2);

    // Distortion layer
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    const dist = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = ((Math.PI + 200) * x) / (Math.PI + 200 * Math.abs(x));
    }
    dist.curve = curve;
    osc2.connect(dist);
    dist.connect(gain2);
    gain2.connect(sfxVolumeRef.current);
    osc2.type = "square";
    osc2.frequency.setValueAtTime(50, t);
    osc2.frequency.exponentialRampToValueAtTime(10, t + 0.8);
    gain2.gain.setValueAtTime(0.3, t);
    gain2.gain.exponentialRampToValueAtTime(0.01, t + 1.2);
    osc2.start(t);
    osc2.stop(t + 1.2);

    // Screen shake
    document.body.classList.add("vibration");
    setTimeout(() => document.body.classList.remove("vibration"), 250);
  }, [getCtx]);

  // Dramatic brass stab
  const playBrassStab = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;
    const freqs = [220, 277, 330, 440];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(sfxVolumeRef.current!);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
      osc.start(t + i * 0.02);
      osc.stop(t + 1.5);
    });
  }, [getCtx]);

  // Dark tension drone
  const startDrone = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !droneVolumeRef.current || droneNodesRef.current.length > 0) return;
    const t = ctx.currentTime;
    const freqs = [55, 82.5, 110];
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 300;
      filter.Q.value = 2;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(droneVolumeRef.current!);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 1.01, t + 4);
      osc.frequency.linearRampToValueAtTime(f * 0.99, t + 8);
      osc.frequency.linearRampToValueAtTime(f, t + 12);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 2);
      osc.start(t);
      droneNodesRef.current.push({ osc, gain });
    });
  }, [getCtx]);

  const stopDrone = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    droneNodesRef.current.forEach(({ osc, gain }) => {
      try {
        gain.gain.setValueAtTime(gain.gain.value, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.stop(t + 0.4);
      } catch {
        /* ignore */
      }
    });
    droneNodesRef.current = [];
  }, [getCtx]);

  // Heartbeat thud
  const playHeartbeat = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;
    [0, 0.15].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(sfxVolumeRef.current!);
      osc.type = "sine";
      osc.frequency.setValueAtTime(60, t + offset);
      osc.frequency.exponentialRampToValueAtTime(20, t + offset + 0.2);
      gain.gain.setValueAtTime(offset === 0 ? 0.8 : 0.5, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, t + offset + 0.3);
      osc.start(t + offset);
      osc.stop(t + offset + 0.3);
    });
  }, [getCtx]);

  // Gunshot impact
  const playGunshot = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noise.connect(noiseGain);
    noiseGain.connect(sfxVolumeRef.current);
    noiseGain.gain.setValueAtTime(0.6, t);
    noise.start(t);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxVolumeRef.current);
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.2);
    gain.gain.setValueAtTime(1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    osc.start(t);
    osc.stop(t + 0.3);
  }, [getCtx]);

  // Siren alarm
  const playAlarm = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxVolumeRef.current);
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.linearRampToValueAtTime(900, t + 0.5);
    osc.frequency.linearRampToValueAtTime(600, t + 1);
    osc.frequency.linearRampToValueAtTime(900, t + 1.5);
    osc.frequency.linearRampToValueAtTime(600, t + 2);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 2);
    osc.start(t);
    osc.stop(t + 2);
  }, [getCtx]);

  // Rain ambiance
  const startRain = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !rainVolumeRef.current || rainNodeRef.current) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;
    const filter2 = ctx.createBiquadFilter();
    filter2.type = "highpass";
    filter2.frequency.value = 200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 2);

    node.connect(filter);
    filter.connect(filter2);
    filter2.connect(gain);
    gain.connect(rainVolumeRef.current);
    node.start();

    rainNodeRef.current = node;
    rainGainRef.current = gain;
  }, [getCtx]);

  const stopRain = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !rainGainRef.current || !rainNodeRef.current) return;
    const t = ctx.currentTime;
    try {
      rainGainRef.current.gain.setValueAtTime(rainGainRef.current.gain.value, t);
      rainGainRef.current.gain.linearRampToValueAtTime(0, t + 0.3);
      const nodeRef = rainNodeRef.current;
      setTimeout(() => {
        try {
          nodeRef.stop();
        } catch {
          /* ignore */
        }
      }, 400);
    } catch {
      /* ignore */
    }
    rainNodeRef.current = null;
    rainGainRef.current = null;
  }, [getCtx]);

  // Door knock
  const playKnock = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxVolumeRef.current);
    osc.type = "triangle";
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.12);
    gain.gain.setValueAtTime(0.8, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    osc.start(t);
    osc.stop(t + 0.25);
  }, [getCtx]);

  // Rising tension
  const playRiser = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || !sfxVolumeRef.current) return;
    const t = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(500, t);
    filter.frequency.exponentialRampToValueAtTime(4000, t + 3);
    filter.Q.value = 1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.3, t + 2.5);
    gain.gain.linearRampToValueAtTime(0, t + 3);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(sfxVolumeRef.current);
    noise.start(t);
  }, [getCtx]);

  // Cleanup all audio
  const cleanup = useCallback(() => {
    stopDrone();
    stopRain();
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        /* ignore */
      }
      audioCtxRef.current = null;
    }
    masterVolumeRef.current = null;
    droneVolumeRef.current = null;
    rainVolumeRef.current = null;
    sfxVolumeRef.current = null;
  }, [stopDrone, stopRain]);

  return {
    init,
    playTick,
    playBoom,
    playBrassStab,
    startDrone,
    stopDrone,
    playHeartbeat,
    playGunshot,
    playAlarm,
    startRain,
    stopRain,
    playKnock,
    playRiser,
    setVolume,
    getVolume,
    cleanup,
  };
}
