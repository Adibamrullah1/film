"use client";

import { useState, useEffect, useRef } from "react";
import CinematicView from "./CinematicView";
import type { MediaAsset, VideoClip, SFXEvent, SubtitleClip, TimelineState } from "@/utils/timelineData";
import type { AudioSynth } from "@/hooks/useAudioSynth";
import type { ColorFilters, TransformSettings } from "./CinematicView";

interface DaVinciWorkspaceProps {
  currentTime: number;
  isPlaying: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onPlayPause: () => void;
  onStop: () => void;
  onSeek: (time: number) => void;
  onStepFrame: (frames: number) => void;
  colorFilters: ColorFilters;
  onColorFilterChange: (filters: ColorFilters) => void;
  transformSettings: TransformSettings;
  onTransformChange: (transform: TransformSettings) => void;
  volumes: { master: number; drone: number; rain: number; sfx: number };
  onVolumeChange: (track: 'master' | 'drone' | 'rain' | 'sfx', val: number) => void;
  mediaAssets: MediaAsset[];
  videoClipsV1: VideoClip[];
  videoClipsV2: VideoClip[];
  subtitles: SubtitleClip[];
  sfxEvents: SFXEvent[];
  timelineState: TimelineState;
  synth: AudioSynth;
}

export default function DaVinciWorkspace({
  currentTime,
  isPlaying,
  activeTab,
  onTabChange,
  onPlayPause,
  onStop,
  onSeek,
  onStepFrame,
  colorFilters,
  onColorFilterChange,
  transformSettings,
  onTransformChange,
  volumes,
  onVolumeChange,
  mediaAssets,
  videoClipsV1,
  videoClipsV2,
  subtitles,
  sfxEvents,
  timelineState,
  synth,
}: DaVinciWorkspaceProps) {
  // Deliver tab export simulator states
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderLogs, setRenderLogs] = useState<string[]>([]);
  const [isRenderComplete, setIsRenderComplete] = useState(false);
  const [isFullscreenTrailer, setIsFullscreenTrailer] = useState(false);

  // Inspector Active Tab
  const [inspectorTab, setInspectorTab] = useState<'video' | 'audio' | 'file'>('video');

  // Selected Clip ID on timeline for Inspector focus
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);

  // Dragging states for scrubbers
  const rulerRef = useRef<HTMLDivElement>(null);
  const isDraggingPlayhead = useRef(false);

  // Bounce levels for Fairlight meters
  const [meterLevels, setMeterLevels] = useState({
    master: 0,
    drone: 0,
    rain: 0,
    sfx: 0,
  });

  // Calculate bouncing meters
  useEffect(() => {
    if (!isPlaying) {
      setMeterLevels({ master: 0, drone: 0, rain: 0, sfx: 0 });
      return;
    }

    const interval = setInterval(() => {
      // Base ambient volume bounce
      const droneActive = currentTime >= 0.5 && currentTime < 48;
      const rainActive = currentTime >= 3.0 && currentTime < 48;

      let droneVal = droneActive ? Math.random() * 25 + 40 : 0; // between 40% and 65%
      let rainVal = rainActive ? Math.random() * 20 + 25 : 0;   // between 25% and 45%
      let sfxVal = 0;

      // Detect if an SFX triggered in the last 0.5 seconds
      const recentSFX = sfxEvents.find(sfx => Math.abs(currentTime - sfx.time) < 0.4);
      if (recentSFX) {
        if (recentSFX.type === 'boom' || recentSFX.type === 'brass') {
          sfxVal = Math.random() * 30 + 70; // 70-100%
        } else if (recentSFX.type === 'gunshot') {
          sfxVal = Math.random() * 20 + 80;
        } else if (recentSFX.type === 'heartbeat') {
          sfxVal = Math.random() * 15 + 45;
        } else {
          sfxVal = Math.random() * 15 + 30;
        }
      }

      // Mix master level
      const masterMix = Math.min(100, Math.max(droneVal, rainVal, sfxVal) + (isPlaying ? 5 : 0));

      setMeterLevels({
        master: masterMix * (volumes.master),
        drone: droneVal * (volumes.drone),
        rain: rainVal * (volumes.rain),
        sfx: sfxVal * (volumes.sfx),
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, currentTime, sfxEvents, volumes]);

  // Format timecode: 00:00:SS:FF (at 24fps)
  const formatTimecode = (time: number) => {
    const totalSeconds = Math.floor(time);
    const frames = Math.floor((time % 1) * 24);
    const mm = "00";
    const ss = String(totalSeconds).padStart(2, "0");
    const ff = String(frames).padStart(2, "0");
    return `00:${mm}:${ss}:${ff}`;
  };

  // Click on Timeline ruler to seek
  const handleTimelineScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(pct * 60);
  };

  const handleMouseDown = () => {
    isDraggingPlayhead.current = true;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDraggingPlayhead.current || !rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(pct * 60);
  };

  const handleMouseUp = () => {
    isDraggingPlayhead.current = false;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  };

  // Render Export Simulation
  const handleStartRender = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setRenderLogs(["Job 1 queued: public/trailer.mp4", "Starting render process...", "Initializing encoder: H.264 High Profile..."]);
    
    let currentPct = 0;
    const interval = setInterval(() => {
      currentPct += Math.floor(Math.random() * 8) + 2;
      if (currentPct >= 100) {
        currentPct = 100;
        clearInterval(interval);
        setIsRendering(false);
        setIsRenderComplete(true);
        setRenderLogs(prev => [
          ...prev,
          "Encoding video frame 1440/1440 (100%)",
          "Synthesizing audio waveforms (100%)",
          "Multiplexing audio/video channels...",
          "Render completed in 4.2s.",
          "File saved successfully to: c:/laragon/www/film/public/trailer.mp4"
        ]);
        // Trigger completion sound
        synth.init();
        synth.playBrassStab();
      } else {
        const frame = Math.floor((currentPct / 100) * 1440);
        setRenderLogs(prev => [
          ...prev.slice(-4),
          `Encoding video frame ${frame}/1440 (${currentPct}%)`,
          `Writing synthesized audio channel...`
        ]);
        setRenderProgress(currentPct);
      }
    }, 150);
  };

  const handleFullscreenTrailer = () => {
    setIsFullscreenTrailer(true);
    onSeek(0);
    onPlayPause();
  };

  // Volume Db helper
  const getDbLabel = (value: number) => {
    if (value === 0) return "-inf dB";
    const db = Math.round(20 * Math.log10(value));
    return db === 0 ? "0 dB" : `${db} dB`;
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#161616] text-[#c5c5c5] font-sans overflow-hidden select-none border border-[#111] text-xs">
      
      {/* 1. TOP HEADER MENU BAR */}
      <div className="h-10 bg-[#1e1e1e] border-b border-[#282828] flex items-center justify-between px-3">
        {/* Left menu items */}
        <div className="flex items-center space-x-4">
          {/* DaVinci Logo */}
          <div className="relative w-6 h-6 flex items-center justify-center rounded-full bg-gradient-to-br from-[#1e1b4b] to-[#0f172a] shadow-inner border border-[#333]">
            <div className="absolute w-3.5 h-3.5 rounded-full border border-[#da1884] rotate-0" />
            <div className="absolute w-3.5 h-3.5 rounded-full border border-[#009bde] rotate-45" />
            <div className="absolute w-3.5 h-3.5 rounded-full border border-[#ffb612] rotate-90" />
            <div className="absolute w-1 h-1 rounded-full bg-white z-10" />
          </div>
          <span className="font-bold text-white tracking-widest text-[0.7rem] uppercase mr-2">DaVinci</span>

          {/* Menus */}
          <div className="flex items-center space-x-3 text-[#9c9c9c] text-[0.7rem]">
            {["File", "Edit", "Trim", "Timeline", "Clip", "Effects", "Color", "Fairlight", "Workspace", "Help"].map((m) => (
              <span key={m} className="hover:text-white cursor-pointer px-1.5 py-0.5 rounded hover:bg-[#2e2e2e]">{m}</span>
            ))}
          </div>
        </div>

        {/* Center: Project filename */}
        <div className="flex items-center space-x-2 bg-[#121212] px-4 py-1 rounded-full border border-[#2b2b2b] shadow-inner text-[#d97706] text-[0.7rem] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
          <span className="font-medium">THE FORTY-EIGHTH HOUR - TRAILER.drp</span>
        </div>

        {/* Right side status indicators */}
        <div className="flex items-center space-x-3 text-[#666] text-[0.65rem] font-mono">
          <span className="bg-[#262626] text-[#a3a3a3] px-2 py-0.5 rounded border border-[#333]">GPU Active</span>
          <span className="bg-[#262626] text-[#a3a3a3] px-2 py-0.5 rounded border border-[#333]">24.00 FPS</span>
          <span className="bg-[#262626] text-[#a3a3a3] px-2 py-0.5 rounded border border-[#333]">1920x1080</span>
        </div>
      </div>

      {/* 2. MIDDLE WORKSPACE AREA (conditional tabs render) */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* EDIT & COLOR & FAIRLIGHT: Media Pool, Viewer, Inspector layout */}
        {activeTab !== 'deliver' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Top row: panels */}
            <div className="flex flex-1 border-b border-[#282828] overflow-hidden min-h-[300px]">
              
              {/* Media Pool (Left side) */}
              <div className="w-[260px] bg-[#1a1a1a] border-r border-[#282828] flex flex-col">
                <div className="h-8 bg-[#222] border-b border-[#2d2d2d] flex items-center justify-between px-3">
                  <span className="font-bold text-white tracking-wide uppercase text-[0.65rem]">Media Pool / Bin</span>
                  <span className="text-[#666] text-[0.65rem]">8 Clips</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2.5 space-y-2 bg-[#141414]">
                  {mediaAssets.map((asset) => (
                    <div 
                      key={asset.id} 
                      className={`flex items-center space-x-2.5 p-1.5 rounded cursor-pointer border ${
                        asset.type === 'audio' ? 'hover:bg-emerald-950/20 hover:border-emerald-800/40 border-transparent bg-[#1e1e1e]/60' : 'hover:bg-amber-950/20 hover:border-amber-800/40 border-transparent bg-[#1e1e1e]/60'
                      }`}
                      onDoubleClick={() => {
                        // Play direct preview click
                        synth.init();
                        if (asset.id === 'ambientRain') synth.startRain();
                        else if (asset.id === 'ambientDrone') synth.startDrone();
                        else {
                          synth.playBoom();
                          onSeek(3.0); // jump to first scene image
                        }
                      }}
                    >
                      {/* Thumbnail frame */}
                      <div className="w-14 h-8 bg-black rounded overflow-hidden flex items-center justify-center border border-[#333] relative">
                        {asset.type === 'video' ? (
                          <div 
                            className="w-full h-full bg-cover bg-center" 
                            style={{ backgroundImage: `url(${asset.src})` }}
                          />
                        ) : (
                          <span className="text-emerald-500 font-bold text-[0.6rem]">AUDIO</span>
                        )}
                      </div>
                      {/* Meta info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white truncate text-[0.7rem]">{asset.name}</div>
                        <div className="text-[0.6rem] text-[#666] flex justify-between mt-0.5">
                          <span>{asset.type === 'video' ? 'Video' : 'Audio'}</span>
                          <span>{asset.duration}s</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Viewer Monitor (Center Panel) */}
              <div className="flex-1 bg-[#121212] flex flex-col relative items-center justify-center p-4">
                {/* Widescreen Wires monitor border */}
                <div className="flex-1 w-full max-h-[85%] border border-[#2a2a2a] bg-black rounded shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden flex items-center justify-center relative">
                  <CinematicView 
                    sceneImage={timelineState.sceneImage}
                    activeText={timelineState.activeText}
                    activeSubtitle={timelineState.subtitle}
                    colorFilters={colorFilters}
                    transformSettings={transformSettings}
                    flashTrigger={timelineState.flashTrigger}
                  />
                </div>

                {/* Viewer controls bar */}
                <div className="w-full max-w-[500px] mt-3 flex flex-col items-center">
                  {/* Timecode display */}
                  <div className="text-lg font-mono text-[#d97706] bg-[#0c0c0c] border border-[#242424] px-4 py-1 rounded tracking-widest font-bold shadow-inner text-center">
                    {formatTimecode(currentTime)}
                  </div>

                  {/* Playback Buttons */}
                  <div className="flex items-center space-x-6 mt-2.5">
                    {/* Stop */}
                    <button 
                      onClick={onStop} 
                      className="w-7 h-7 flex items-center justify-center rounded bg-[#202020] hover:bg-[#303030] text-[#a3a3a3] hover:text-white cursor-pointer active:scale-90 transition-all border border-[#2d2d2d]"
                      title="Stop Trailer"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
                    </button>

                    {/* Step back */}
                    <button 
                      onClick={() => onStepFrame(-1)} 
                      className="w-7 h-7 flex items-center justify-center rounded bg-[#202020] hover:bg-[#303030] text-[#a3a3a3] hover:text-white cursor-pointer active:scale-90 transition-all border border-[#2d2d2d]"
                      title="Previous Frame"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
                    </button>

                    {/* Play/Pause */}
                    <button 
                      onClick={onPlayPause} 
                      className={`w-9 h-9 flex items-center justify-center rounded-full text-white cursor-pointer active:scale-95 transition-all shadow-md ${
                        isPlaying ? 'bg-red-700 hover:bg-red-600 shadow-red-950/20' : 'bg-[#d97706] hover:bg-[#ea880a] shadow-amber-950/20'
                      }`}
                      title={isPlaying ? "Pause" : "Play Trailer"}
                    >
                      {isPlaying ? (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                      ) : (
                        <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                      )}
                    </button>

                    {/* Step forward */}
                    <button 
                      onClick={() => onStepFrame(1)} 
                      className="w-7 h-7 flex items-center justify-center rounded bg-[#202020] hover:bg-[#303030] text-[#a3a3a3] hover:text-white cursor-pointer active:scale-90 transition-all border border-[#2d2d2d]"
                      title="Next Frame"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6zm10-12h2v12h-2z"/></svg>
                    </button>

                    {/* Loop Indicator */}
                    <div className="text-[0.6rem] uppercase tracking-wider font-bold text-[#444] px-1.5 py-0.5 bg-[#1a1a1a] rounded border border-[#222]">
                      Loop Active
                    </div>
                  </div>
                </div>
              </div>

              {/* Inspector Panel (Right side) */}
              <div className="w-[300px] bg-[#1a1a1a] border-l border-[#282828] flex flex-col">
                <div className="h-8 bg-[#222] border-b border-[#2d2d2d] flex items-center px-1">
                  {/* Inspector Tabs */}
                  {['video', 'audio', 'file'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setInspectorTab(tab as any)}
                      className={`flex-1 text-center py-1.5 uppercase font-bold text-[0.6rem] tracking-wider border-b-2 cursor-pointer ${
                        inspectorTab === tab 
                          ? 'border-[#d97706] text-white' 
                          : 'border-transparent text-[#666] hover:text-[#999]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-[#141414]">
                  
                  {/* VIDEO TAB CONTENT */}
                  {inspectorTab === 'video' && (
                    <div className="space-y-4">
                      {/* Transform sliders */}
                      <div>
                        <div className="font-bold text-white text-[0.7rem] uppercase tracking-wider mb-3 pb-1 border-b border-[#262626] flex justify-between">
                          <span>Transform Settings</span>
                          <span className="text-[#666] text-[0.6rem]">REALTIME</span>
                        </div>
                        
                        <div className="space-y-3">
                          {/* Scale */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#888] text-[0.65rem]">
                              <span>Scale (Zoom)</span>
                              <span className="text-white font-mono">{transformSettings.scale.toFixed(2)}x</span>
                            </div>
                            <input 
                              type="range" 
                              min="0.5" 
                              max="2.0" 
                              step="0.05"
                              value={transformSettings.scale}
                              onChange={(e) => onTransformChange({ ...transformSettings, scale: parseFloat(e.target.value) })}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>

                          {/* Position X */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#888] text-[0.65rem]">
                              <span>Position X (Horizontal)</span>
                              <span className="text-white font-mono">{transformSettings.posX} px</span>
                            </div>
                            <input 
                              type="range" 
                              min="-200" 
                              max="200" 
                              step="2"
                              value={transformSettings.posX}
                              onChange={(e) => onTransformChange({ ...transformSettings, posX: parseInt(e.target.value) })}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>

                          {/* Position Y */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#888] text-[0.65rem]">
                              <span>Position Y (Vertical)</span>
                              <span className="text-white font-mono">{transformSettings.posY} px</span>
                            </div>
                            <input 
                              type="range" 
                              min="-200" 
                              max="200" 
                              step="2"
                              value={transformSettings.posY}
                              onChange={(e) => onTransformChange({ ...transformSettings, posY: parseInt(e.target.value) })}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>

                          {/* Rotation */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#888] text-[0.65rem]">
                              <span>Rotation Angle</span>
                              <span className="text-white font-mono">{transformSettings.rotation}°</span>
                            </div>
                            <input 
                              type="range" 
                              min="-90" 
                              max="90" 
                              step="1"
                              value={transformSettings.rotation}
                              onChange={(e) => onTransformChange({ ...transformSettings, rotation: parseInt(e.target.value) })}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>

                          {/* Opacity */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#888] text-[0.65rem]">
                              <span>Composite Opacity</span>
                              <span className="text-white font-mono">{Math.round(transformSettings.opacity * 100)}%</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="1.0" 
                              step="0.05"
                              value={transformSettings.opacity}
                              onChange={(e) => onTransformChange({ ...transformSettings, opacity: parseFloat(e.target.value) })}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Video Info Block */}
                      <div className="p-2.5 rounded bg-[#1a1a1a] border border-[#242424] space-y-1">
                        <div className="font-bold text-white text-[0.65rem]">Selected Clip Info:</div>
                        <div className="text-[0.6rem] text-[#666] font-mono leading-relaxed">
                          ID: {selectedClipId || "None (Trailer Global Output)"}
                          <br />
                          Codec: PNG RGB 8-bit
                          <br />
                          Aspect: CinemaScope 2.39:1
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AUDIO TAB CONTENT */}
                  {inspectorTab === 'audio' && (
                    <div className="space-y-4">
                      <div>
                        <div className="font-bold text-white text-[0.7rem] uppercase tracking-wider mb-3 pb-1 border-b border-[#262626]">
                          Track Audio Levels
                        </div>
                        <div className="space-y-4">
                          {/* Master Volume */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[0.65rem] text-[#888]">
                              <span>Master Volume fader</span>
                              <span className="text-[#d97706] font-mono">{getDbLabel(volumes.master)}</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.05"
                              value={volumes.master}
                              onChange={(e) => onVolumeChange('master', parseFloat(e.target.value))}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>

                          {/* SFX Volume */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[0.65rem] text-[#888]">
                              <span>SFX Synthesizer level</span>
                              <span className="text-white font-mono">{getDbLabel(volumes.sfx)}</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.05"
                              value={volumes.sfx}
                              onChange={(e) => onVolumeChange('sfx', parseFloat(e.target.value))}
                              className="w-full accent-[#d97706] bg-[#2a2a2a] h-1 rounded"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FILE TAB CONTENT */}
                  {inspectorTab === 'file' && (
                    <div className="space-y-3 font-mono text-[0.65rem] leading-loose text-[#888]">
                      <div>
                        <span className="text-[#a3a3a3] font-bold">Project Name:</span>
                        <br />
                        THE FORTY-EIGHTH HOUR
                      </div>
                      <div>
                        <span className="text-[#a3a3a3] font-bold">Target Path:</span>
                        <br />
                        c:/laragon/www/film
                      </div>
                      <div>
                        <span className="text-[#a3a3a3] font-bold">Synthesizer Engine:</span>
                        <br />
                        Web Audio API Oscillator Nodes
                      </div>
                      <div>
                        <span className="text-[#a3a3a3] font-bold">Resolution Standard:</span>
                        <br />
                        4K DCI (Scope Filtered 1080p View)
                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>

            {/* Bottom Row Tabs Panels */}
            
            {/* EDIT TAB TIMELINE PANEL */}
            {activeTab === 'edit' && (
              <div className="h-[210px] bg-[#1a1a1a] flex flex-col overflow-hidden">
                {/* Timeline toolbar */}
                <div className="h-7 bg-[#202020] border-b border-[#2d2d2d] flex items-center justify-between px-3 text-[0.65rem]">
                  <div className="flex items-center space-x-3 text-[#999]">
                    {/* Cursor tool */}
                    <button className="text-white bg-[#d97706] p-0.5 rounded cursor-pointer" title="Selection Mode">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/></svg>
                    </button>
                    {/* Blade Tool */}
                    <button className="hover:text-white p-0.5 rounded cursor-pointer" title="Razor tool (Cut)">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.12 14.12L19 19m-4.88-4.88L9 9m5.12 5.12a2.5 2.5 0 11-3.54-3.54 2.5 2.5 0 013.54 3.54z"/></svg>
                    </button>
                    {/* Magnet/Snap */}
                    <button className="hover:text-white p-0.5 rounded text-amber-500 cursor-pointer" title="Snap active">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2A10 10 0 002 12c0 5.52 4.48 10 10 10s10-4.48 10-10A10 10 0 0012 2zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>
                    </button>
                  </div>
                  <div className="text-[#666] font-mono text-[0.65rem]">
                    Sequence Length: 00:01:00:00 (1440 Frames)
                  </div>
                </div>

                {/* Tracks Container */}
                <div className="flex-1 flex overflow-hidden">
                  
                  {/* Track Info Sidebars (Left column) */}
                  <div className="w-[85px] bg-[#1e1e1e] border-r border-[#2d2d2d] flex flex-col justify-between py-1 font-mono text-[0.65rem] text-[#888]">
                    {/* Ruler corner */}
                    <div className="h-6 border-b border-[#2d2d2d]" />

                    {/* V2 Header */}
                    <div className="h-8 flex items-center justify-between px-2 bg-[#1b1b1b] border-b border-[#282828]">
                      <span className="text-[#a3a3a3] font-bold">V2 Text</span>
                      <span className="text-[0.6rem] bg-[#2a2a2a] px-1 text-white rounded">M</span>
                    </div>

                    {/* V1 Header */}
                    <div className="h-8 flex items-center justify-between px-2 bg-[#1b1b1b] border-b border-[#282828]">
                      <span className="text-[#a3a3a3] font-bold">V1 Scene</span>
                      <span className="text-[0.6rem] bg-[#2a2a2a] px-1 text-white rounded">M</span>
                    </div>

                    {/* A1 Header */}
                    <div className="h-8 flex items-center justify-between px-2 bg-[#1b1b1b] border-b border-[#282828]">
                      <span className="text-[#a3a3a3] font-bold">A1 Drone</span>
                      <span className="text-[0.6rem] bg-emerald-900 px-1 text-white rounded">S</span>
                    </div>

                    {/* A2 Header */}
                    <div className="h-8 flex items-center justify-between px-2 bg-[#1b1b1b]">
                      <span className="text-[#a3a3a3] font-bold">A2 SFX</span>
                      <span className="text-[0.6rem] bg-[#2a2a2a] px-1 text-white rounded">M</span>
                    </div>
                  </div>

                  {/* Timeline Tracks Grid (Right scroll column) */}
                  <div className="flex-1 flex flex-col relative overflow-hidden bg-[#141414]">
                    
                    {/* Time Ruler Header */}
                    <div 
                      ref={rulerRef}
                      onClick={handleTimelineScrub}
                      className="h-6 bg-[#1a1a1a] border-b border-[#2d2d2d] relative cursor-ew-resize select-none"
                    >
                      {/* Minute increments */}
                      {[0, 10, 20, 30, 40, 50, 60].map((sec) => (
                        <div 
                          key={sec} 
                          className="absolute top-0 bottom-0 border-l border-[#333] pl-1 pt-0.5 text-[0.6rem] text-[#666] font-mono"
                          style={{ left: `${(sec / 60) * 100}%` }}
                        >
                          00:{String(sec).padStart(2, "0")}
                        </div>
                      ))}

                      {/* Playhead Handle Top */}
                      <div 
                        onMouseDown={handleMouseDown}
                        className="absolute w-[9px] h-3 bg-[#d97706] rounded-t cursor-ew-resize z-50 transform -translate-x-[4px] top-3"
                        style={{ left: `${(currentTime / 60) * 100}%` }}
                      />
                    </div>

                    {/* Track Lanes */}
                    <div className="flex-1 flex flex-col relative py-1 justify-between bg-[#121212]">
                      
                      {/* Vertical Playhead line */}
                      <div 
                        className="absolute top-0 bottom-0 w-[1px] bg-[#d97706] pointer-events-none z-40"
                        style={{ left: `${(currentTime / 60) * 100}%` }}
                      />

                      {/* V2 Lane (Text overlay blocks) */}
                      <div className="h-8 border-b border-[#202020] relative bg-[#181818]/30 flex items-center">
                        {videoClipsV2.map((clip) => (
                          <div
                            key={clip.id}
                            onClick={() => setSelectedClipId(clip.id)}
                            className={`absolute h-6 rounded flex items-center justify-center font-bold px-2 text-[0.6rem] cursor-pointer truncate shadow-sm border ${
                              selectedClipId === clip.id 
                                ? 'bg-pink-700/80 text-white border-pink-400' 
                                : 'bg-[#e24b7a]/30 text-pink-200 border-[#e24b7a]/50 hover:bg-[#e24b7a]/40'
                            }`}
                            style={{
                              left: `${(clip.start / 60) * 100}%`,
                              width: `${((clip.end - clip.start) / 60) * 100}%`,
                            }}
                            title={clip.name}
                          >
                            T: {clip.name}
                          </div>
                        ))}
                      </div>

                      {/* V1 Lane (Scene image blocks) */}
                      <div className="h-8 border-b border-[#202020] relative bg-[#181818]/30 flex items-center">
                        {videoClipsV1.map((clip) => (
                          <div
                            key={clip.id}
                            onClick={() => setSelectedClipId(clip.id)}
                            className={`absolute h-6 rounded flex items-center justify-center font-bold px-2 text-[0.6rem] cursor-pointer truncate shadow-sm border ${
                              selectedClipId === clip.id 
                                ? 'bg-blue-700/80 text-white border-blue-400' 
                                : 'bg-[#2b6cb0]/30 text-blue-200 border-[#2b6cb0]/50 hover:bg-[#2b6cb0]/40'
                            }`}
                            style={{
                              left: `${(clip.start / 60) * 100}%`,
                              width: `${((clip.end - clip.start) / 60) * 100}%`,
                            }}
                            title={clip.name}
                          >
                            {clip.name}
                          </div>
                        ))}
                      </div>

                      {/* A1 Lane (Ambient track blocks) */}
                      <div className="h-8 border-b border-[#202020] relative bg-[#181818]/30 flex items-center">
                        {/* Simulated Drone clip */}
                        <div 
                          className="absolute h-6 rounded bg-emerald-950/20 text-emerald-300 border border-emerald-800/40 flex items-center px-2 text-[0.6rem] select-none"
                          style={{ left: "0.8%", width: "80%" }}
                        >
                          ♫ Tension Drone Synth Block
                        </div>
                      </div>

                      {/* A2 Lane (SFX event markers) */}
                      <div className="h-8 relative bg-[#181818]/30 flex items-center">
                        {sfxEvents.map((sfx, idx) => (
                          <div
                            key={idx}
                            className={`absolute w-[4px] h-[16px] rounded-full transform -translate-x-[2px] cursor-help ${
                              sfx.type === 'boom' || sfx.type === 'brass' ? 'bg-[#ea880a]' : 'bg-[#718096]'
                            }`}
                            style={{ left: `${(sfx.time / 60) * 100}%` }}
                            title={`SFX Trigger: ${sfx.type} at ${sfx.time}s`}
                          />
                        ))}
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* COLOR TAB CONTROLS PANEL */}
            {activeTab === 'color' && (
              <div className="h-[210px] bg-[#1a1a1a] flex flex-col overflow-hidden p-4 border-t border-[#2d2d2d]">
                <div className="text-white font-bold text-[0.7rem] uppercase tracking-wider mb-2 pb-1 border-b border-[#2d2d2d]">
                  DaVinci Primary Color Grading Wheels
                </div>
                
                <div className="flex-1 flex justify-around items-center">
                  
                  {/* Lift Wheel */}
                  <div className="flex flex-col items-center space-y-2">
                    <span className="font-bold text-[0.65rem] text-[#aaa]">LIFT (Shadows)</span>
                    <div className="w-20 h-20 rounded-full border-2 border-[#333] bg-[#0c0c0c] flex items-center justify-center relative shadow-inner">
                      {/* Gradient coloring */}
                      <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-blue-900/10 via-red-900/10 to-yellow-900/10" />
                      {/* Dial knob */}
                      <div 
                        className="w-3.5 h-3.5 rounded-full bg-white border border-[#444] absolute cursor-pointer shadow"
                        style={{
                          left: `${35 + (colorFilters.brightness - 100) * 0.15}px`,
                          top: `${35 + (colorFilters.brightness - 100) * 0.05}px`
                        }}
                      />
                    </div>
                    {/* Slider */}
                    <div className="flex items-center space-x-1.5 text-[0.65rem] font-mono">
                      <span>Lum</span>
                      <input 
                        type="range" 
                        min="50" 
                        max="150"
                        value={colorFilters.brightness}
                        onChange={(e) => onColorFilterChange({ ...colorFilters, brightness: parseInt(e.target.value) })}
                        className="w-16 accent-[#d97706] bg-[#2a2a2a] h-0.5"
                      />
                      <span>{colorFilters.brightness}%</span>
                    </div>
                  </div>

                  {/* Gamma Wheel */}
                  <div className="flex flex-col items-center space-y-2">
                    <span className="font-bold text-[0.65rem] text-[#aaa]">GAMMA (Midtones)</span>
                    <div className="w-20 h-20 rounded-full border-2 border-[#333] bg-[#0c0c0c] flex items-center justify-center relative shadow-inner">
                      <div className="absolute inset-2 rounded-full bg-gradient-to-bl from-teal-900/10 via-purple-900/10 to-red-900/10" />
                      <div 
                        className="w-3.5 h-3.5 rounded-full bg-white border border-[#444] absolute cursor-pointer shadow"
                        style={{
                          left: `${35 + (colorFilters.contrast - 100) * 0.15}px`,
                          top: `${35 + (colorFilters.contrast - 100) * 0.05}px`
                        }}
                      />
                    </div>
                    <div className="flex items-center space-x-1.5 text-[0.65rem] font-mono">
                      <span>Contrast</span>
                      <input 
                        type="range" 
                        min="50" 
                        max="150"
                        value={colorFilters.contrast}
                        onChange={(e) => onColorFilterChange({ ...colorFilters, contrast: parseInt(e.target.value) })}
                        className="w-16 accent-[#d97706] bg-[#2a2a2a] h-0.5"
                      />
                      <span>{colorFilters.contrast}%</span>
                    </div>
                  </div>

                  {/* Gain Wheel */}
                  <div className="flex flex-col items-center space-y-2">
                    <span className="font-bold text-[0.65rem] text-[#aaa]">GAIN (Highlights)</span>
                    <div className="w-20 h-20 rounded-full border-2 border-[#333] bg-[#0c0c0c] flex items-center justify-center relative shadow-inner">
                      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-indigo-900/10 via-green-900/10 to-pink-900/10" />
                      <div 
                        className="w-3.5 h-3.5 rounded-full bg-white border border-[#444] absolute cursor-pointer shadow"
                        style={{
                          left: `${35 + (colorFilters.saturation - 100) * 0.15}px`,
                          top: `${35 + (colorFilters.saturation - 100) * 0.05}px`
                        }}
                      />
                    </div>
                    <div className="flex items-center space-x-1.5 text-[0.65rem] font-mono">
                      <span>Sat</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="200"
                        value={colorFilters.saturation}
                        onChange={(e) => onColorFilterChange({ ...colorFilters, saturation: parseInt(e.target.value) })}
                        className="w-16 accent-[#d97706] bg-[#2a2a2a] h-0.5"
                      />
                      <span>{colorFilters.saturation}%</span>
                    </div>
                  </div>

                  {/* Offset Wheel */}
                  <div className="flex flex-col items-center space-y-2">
                    <span className="font-bold text-[0.65rem] text-[#aaa]">OFFSET (Global Color)</span>
                    <div className="w-20 h-20 rounded-full border-2 border-[#333] bg-[#0c0c0c] flex items-center justify-center relative shadow-inner">
                      <div className="absolute inset-1 rounded-full bg-gradient-to-tr from-cyan-900/10 to-amber-900/10" />
                      <div 
                        className="w-3.5 h-3.5 rounded-full bg-white border border-[#444] absolute cursor-pointer shadow"
                        style={{
                          left: `${35 + (colorFilters.hueShift) * 0.15}px`,
                          top: `${35}px`
                        }}
                      />
                    </div>
                    <div className="flex items-center space-x-1.5 text-[0.65rem] font-mono">
                      <span>Hue Shift</span>
                      <input 
                        type="range" 
                        min="-180" 
                        max="180"
                        value={colorFilters.hueShift}
                        onChange={(e) => onColorFilterChange({ ...colorFilters, hueShift: parseInt(e.target.value) })}
                        className="w-16 accent-[#d97706] bg-[#2a2a2a] h-0.5"
                      />
                      <span>{colorFilters.hueShift}°</span>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* FAIRLIGHT MIXER PANEL */}
            {activeTab === 'fairlight' && (
              <div className="h-[210px] bg-[#1a1a1a] flex flex-col overflow-hidden p-4 border-t border-[#2d2d2d]">
                <div className="text-white font-bold text-[0.7rem] uppercase tracking-wider mb-2 pb-1 border-b border-[#2d2d2d] flex justify-between">
                  <span>Fairlight Audio Mixer Studio</span>
                  <span className="text-emerald-500 font-mono text-[0.65rem]">MONO SYNTH SYNCHRONIZED</span>
                </div>

                <div className="flex-1 flex justify-around items-stretch py-1">
                  
                  {/* Channel: Master */}
                  <div className="w-20 bg-[#121212] border border-[#2d2d2d] rounded p-2 flex flex-col justify-between items-center text-center">
                    <span className="font-bold text-[0.6rem] uppercase text-[#d97706]">Master</span>
                    
                    {/* Bouncing Level DB bars */}
                    <div className="w-3.5 h-20 bg-[#070707] rounded-sm overflow-hidden flex flex-col justify-end border border-[#222] relative my-1">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-500 via-yellow-500 to-red-600 transition-all duration-75"
                        style={{ height: `${meterLevels.master}%` }}
                      />
                    </div>
                    
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05"
                      value={volumes.master}
                      onChange={(e) => onVolumeChange('master', parseFloat(e.target.value))}
                      className="w-12 h-1 accent-[#d97706]"
                    />
                    <span className="text-[0.55rem] font-mono text-gray-500 mt-1">{getDbLabel(volumes.master)}</span>
                  </div>

                  {/* Channel: Drone */}
                  <div className="w-20 bg-[#121212] border border-[#2d2d2d] rounded p-2 flex flex-col justify-between items-center text-center">
                    <span className="font-bold text-[0.6rem] uppercase text-[#a3a3a3]">Drone</span>
                    <div className="w-3.5 h-20 bg-[#070707] rounded-sm overflow-hidden flex flex-col justify-end border border-[#222] relative my-1">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-500 via-yellow-500 to-red-500 transition-all duration-75"
                        style={{ height: `${meterLevels.drone}%` }}
                      />
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05"
                      value={volumes.drone}
                      onChange={(e) => onVolumeChange('drone', parseFloat(e.target.value))}
                      className="w-12 h-1 accent-[#d97706]"
                    />
                    <span className="text-[0.55rem] font-mono text-gray-500 mt-1">{getDbLabel(volumes.drone)}</span>
                  </div>

                  {/* Channel: Rain */}
                  <div className="w-20 bg-[#121212] border border-[#2d2d2d] rounded p-2 flex flex-col justify-between items-center text-center">
                    <span className="font-bold text-[0.6rem] uppercase text-[#a3a3a3]">Rain</span>
                    <div className="w-3.5 h-20 bg-[#070707] rounded-sm overflow-hidden flex flex-col justify-end border border-[#222] relative my-1">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-500 via-yellow-500 to-red-500 transition-all duration-75"
                        style={{ height: `${meterLevels.rain}%` }}
                      />
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05"
                      value={volumes.rain}
                      onChange={(e) => onVolumeChange('rain', parseFloat(e.target.value))}
                      className="w-12 h-1 accent-[#d97706]"
                    />
                    <span className="text-[0.55rem] font-mono text-gray-500 mt-1">{getDbLabel(volumes.rain)}</span>
                  </div>

                  {/* Channel: SFX */}
                  <div className="w-20 bg-[#121212] border border-[#2d2d2d] rounded p-2 flex flex-col justify-between items-center text-center">
                    <span className="font-bold text-[0.6rem] uppercase text-[#a3a3a3]">SFX</span>
                    <div className="w-3.5 h-20 bg-[#070707] rounded-sm overflow-hidden flex flex-col justify-end border border-[#222] relative my-1">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-500 via-yellow-500 to-red-500 transition-all duration-75"
                        style={{ height: `${meterLevels.sfx}%` }}
                      />
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05"
                      value={volumes.sfx}
                      onChange={(e) => onVolumeChange('sfx', parseFloat(e.target.value))}
                      className="w-12 h-1 accent-[#d97706]"
                    />
                    <span className="text-[0.55rem] font-mono text-gray-500 mt-1">{getDbLabel(volumes.sfx)}</span>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* DELIVER TAB: Export Layout */}
        {activeTab === 'deliver' && (
          <div className="flex-1 bg-[#141414] p-6 flex space-x-6 overflow-hidden">
            {/* Left Column: Preset details & Settings */}
            <div className="w-[300px] bg-[#1a1a1a] border border-[#2d2d2d] rounded p-4 flex flex-col justify-between">
              <div>
                <span className="font-bold text-white tracking-widest text-[0.65rem] uppercase">Render Settings</span>
                
                <div className="mt-4 space-y-4">
                  {/* Presets icons list */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 border border-[#d97706] rounded bg-[#d97706]/10 text-center font-bold text-[#d97706]">H.264</div>
                    <div className="p-2 border border-[#333] hover:border-[#555] rounded bg-[#1e1e1e] text-center text-gray-500">YouTube</div>
                    <div className="p-2 border border-[#333] hover:border-[#555] rounded bg-[#1e1e1e] text-center text-gray-500">ProRes</div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[0.6rem] uppercase tracking-wider text-gray-500">Filename</label>
                    <input 
                      type="text" 
                      readOnly 
                      value="the_forty_eighth_hour_trailer.mp4" 
                      className="w-full bg-[#121212] border border-[#2d2d2d] p-2 text-white font-mono rounded text-[0.65rem]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[0.6rem] uppercase tracking-wider text-gray-500">Location</label>
                    <input 
                      type="text" 
                      readOnly 
                      value="c:/laragon/www/film/public/trailer.mp4" 
                      className="w-full bg-[#121212] border border-[#2d2d2d] p-2 text-white font-mono rounded text-[0.65rem]"
                    />
                  </div>

                  <div className="space-y-2 text-[0.65rem] leading-loose text-gray-500">
                    <div>Format: MP4 Container</div>
                    <div>Video Codec: H.264 High Profile</div>
                    <div>Audio: synthesized Web Audio (Merged Mix)</div>
                    <div>Resolution: 1920 x 1080 (CinemaScope 2.39:1 Matting)</div>
                    <div>Frame Rate: 24.00 fps</div>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleStartRender}
                disabled={isRendering}
                className="w-full cursor-pointer py-3 rounded bg-gradient-to-r from-[#d97706] to-[#b55807] hover:from-[#ea880a] hover:to-[#c66108] text-white font-semibold text-[0.75rem] uppercase tracking-widest active:scale-95 disabled:opacity-55 transition-all text-center"
              >
                {isRendering ? "Rendering..." : "Add to Render Queue & Render"}
              </button>
            </div>

            {/* Right Column: Console/Logs and Render Queue Monitor */}
            <div className="flex-1 flex flex-col space-y-4">
              
              {/* Job Status Banner */}
              <div className="bg-[#1a1a1a] border border-[#2d2d2d] rounded p-4 flex justify-between items-center">
                <div>
                  <span className="font-bold text-white text-[0.75rem] block">Job 1: the_forty_eighth_hour_trailer.mp4</span>
                  <span className="text-[0.65rem] text-[#888] mt-1 block">Queue Status: {isRenderComplete ? "Completed" : isRendering ? "In Progress" : "Ready"}</span>
                </div>
                {isRenderComplete && (
                  <span className="text-emerald-500 font-bold bg-emerald-950/20 border border-emerald-800/40 px-3 py-1 rounded">COMPLETED</span>
                )}
              </div>

              {/* Console logs box */}
              <div className="flex-1 bg-[#0c0c0c] border border-[#242424] rounded p-4 font-mono text-[0.65rem] text-[#a3a3a3] overflow-y-auto space-y-1.5">
                <span className="text-gray-600 block mb-2 font-bold uppercase text-[0.60rem]">Resolve Rendering Terminal Logs</span>
                {renderLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed">
                    <span className="text-[#666] mr-2">[{new Date().toLocaleTimeString()}]</span>
                    <span className={log.includes("completed") || log.includes("successfully") ? "text-emerald-500" : log.includes("encoder") ? "text-[#d97706]" : ""}>{log}</span>
                  </div>
                ))}
                {isRendering && (
                  <div className="flex items-center space-x-2 mt-4 text-[#d97706]">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#d97706] animate-ping" />
                    <span>Processing frame segments...</span>
                  </div>
                )}
              </div>

              {/* Large rendering progress indicator */}
              {isRendering && (
                <div className="p-4 bg-[#1a1a1a] border border-[#2d2d2d] rounded space-y-2">
                  <div className="flex justify-between text-[#888]">
                    <span>Total Progress: {renderProgress}%</span>
                    <span>Rendering Frame Rate: 48.2 fps</span>
                  </div>
                  <div className="h-2 bg-[#222] rounded-full overflow-hidden border border-[#2a2a2a]">
                    <div 
                      className="h-full bg-gradient-to-r from-[#d97706] to-[#b45309] transition-all duration-150"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Render Complete Widescreen Watch Modal */}
              {isRenderComplete && (
                <div className="p-5 bg-gradient-to-r from-amber-950/20 to-orange-950/20 border border-amber-800/40 rounded flex flex-col items-center text-center space-y-3">
                  <h3 className="font-bold text-white text-[0.8rem] uppercase tracking-widest">Render Export Successful!</h3>
                  <p className="text-[0.68rem] text-[#aaa] max-w-[500px]">
                    Trailer film 60 detik telah berhasil dirender. Klik tombol di bawah ini untuk melihat trailer secara langsung dalam mode bioskop layar lebar fullscreen dengan efek audio sintesis lengkap.
                  </p>
                  <button
                    onClick={handleFullscreenTrailer}
                    className="cursor-pointer px-6 py-2.5 rounded bg-[#d97706] hover:bg-[#ea880a] text-white font-bold text-[0.75rem] uppercase tracking-widest shadow-lg shadow-amber-950/30 active:scale-95 transition-all"
                  >
                    Play Widescreen Theater Mode (Fullscreen)
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* 3. PAGE TABS SELECTOR BAR (DaVinci Resolve iconic bottom tab bar) */}
      <div className="h-10 bg-[#121212] border-t border-[#262626] flex items-center justify-center relative px-4">
        {/* Left indicators */}
        <div className="absolute left-4 text-[#555] font-mono text-[0.6rem] select-none">
          Project: local-www-film
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center space-x-0.5">
          {[
            { id: 'edit', label: 'EDIT' },
            { id: 'color', label: 'COLOR' },
            { id: 'fairlight', label: 'FAIRLIGHT' },
            { id: 'deliver', label: 'DELIVER' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-5 py-2.5 font-bold tracking-widest text-[0.65rem] border-t-2 cursor-pointer transition-all ${
                activeTab === tab.id
                  ? 'border-[#d97706] bg-[#1a1a1a] text-white font-black shadow-inner'
                  : 'border-transparent text-[#777] hover:text-[#bbb] hover:bg-[#1a1a1a]/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right audio status indicator */}
        <div className="absolute right-4 flex items-center space-x-1.5 text-[#555] text-[0.6rem]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Synth Audio Ready</span>
        </div>
      </div>

      {/* 4. FULLSCREEN bioskop theater mode overlay */}
      {isFullscreenTrailer && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col justify-between">
          {/* Top subtle controls overlay */}
          <div className="absolute top-4 right-4 z-[1010] flex items-center space-x-3 bg-black/60 hover:bg-black/90 p-2.5 rounded border border-[#222] transition-all">
            <span className="font-mono text-[0.7rem] text-gray-500">Widescreen Theater Playback</span>
            <button 
              onClick={() => {
                setIsFullscreenTrailer(false);
                if (isPlaying) onPlayPause();
              }}
              className="cursor-pointer bg-red-800 hover:bg-red-700 text-white font-bold px-3 py-1 rounded text-[0.65rem] uppercase tracking-wider active:scale-95"
            >
              Exit Theater
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <CinematicView 
              sceneImage={timelineState.sceneImage}
              activeText={timelineState.activeText}
              activeSubtitle={timelineState.subtitle}
              colorFilters={colorFilters}
              transformSettings={transformSettings}
              isFullscreen={true}
              flashTrigger={timelineState.flashTrigger}
            />
          </div>

          {/* Timeline progress indicator at the very bottom */}
          <div className="h-1 bg-[#222] w-full relative">
            <div 
              className="h-full bg-[#d97706]"
              style={{ width: `${(currentTime / 60) * 100}%` }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
