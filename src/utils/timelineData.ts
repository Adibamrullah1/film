export interface MediaAsset {
  id: string;
  name: string;
  src: string;
  duration: number; // in seconds
  type: 'video' | 'audio';
  resolution?: string;
  format?: string;
}

export interface VideoClip {
  id: string;
  assetId: string | null; // null for text-only clips
  track: number; // 1 = V1 (Scenes), 2 = V2 (Text Overlays)
  start: number; // in seconds
  end: number; // in seconds
  name: string;
  text?: string;
  cssClass?: string;
}

export interface SubtitleClip {
  start: number; // in seconds
  end: number;
  text: string;
}

export interface SFXEvent {
  time: number; // in seconds
  type: 'tick' | 'boom' | 'brass' | 'heartbeat' | 'gunshot' | 'alarm' | 'knock' | 'riser' | 'flash' | 'red_flash';
}

// Global Trailer Duration
export const TRAILER_DURATION = 60; // seconds

export const MEDIA_ASSETS: MediaAsset[] = [
  { id: 'berlinRuins', name: 'berlin-ruins.png', src: '/scenes/berlin-ruins.png', duration: 8.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'bunkerCorridor', name: 'bunker-corridor.png', src: '/scenes/bunker-corridor.png', duration: 10.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'fuhrerMirror', name: 'fuhrer-mirror.png', src: '/scenes/fuhrer-mirror.png', duration: 10.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'bunkerMap', name: 'bunker-map.png', src: '/scenes/bunker-map.png', duration: 10.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'streetCombat', name: 'street-combat.png', src: '/scenes/street-combat.png', duration: 12.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'bunkerBreach', name: 'bunker-breach.png', src: '/scenes/bunker-breach.png', duration: 10.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'dictatorEyes', name: 'dictator-eyes.png', src: '/scenes/dictator-eyes.png', duration: 8.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'finalStand', name: 'final-stand.png', src: '/scenes/final-stand.png', duration: 12.0, type: 'video', resolution: '1920x1080', format: 'PNG' },
  { id: 'ambientDrone', name: 'Tension Drone', src: 'Synth', duration: 48.0, type: 'audio', format: 'WEBAUDIO' },
  { id: 'ambientRain', name: 'Rain Ambiance', src: 'Synth', duration: 45.0, type: 'audio', format: 'WEBAUDIO' },
];

export const VIDEO_CLIPS_V1: VideoClip[] = [
  // Scene Images on Track 1 (V1)
  { id: 'clip_v1_1', assetId: 'berlinRuins', track: 1, start: 0.0, end: 8.0, name: 'berlin-ruins.png' },
  { id: 'clip_v1_2', assetId: 'bunkerCorridor', track: 1, start: 8.0, end: 12.0, name: 'bunker-corridor.png' },
  { id: 'clip_v1_3', assetId: 'fuhrerMirror', track: 1, start: 12.0, end: 16.0, name: 'fuhrer-mirror.png' },
  { id: 'clip_v1_4', assetId: 'bunkerMap', track: 1, start: 16.0, end: 24.0, name: 'bunker-map.png' },
  // 24 - 26: Black
  { id: 'clip_v1_5', assetId: 'streetCombat', track: 1, start: 26.0, end: 30.0, name: 'street-combat.png' },
  // 30 - 34: Action Montage 1 (cuts)
  { id: 'clip_v1_6', assetId: 'streetCombat', track: 1, start: 30.0, end: 30.8, name: 'street-combat.png' },
  { id: 'clip_v1_7', assetId: 'berlinRuins', track: 1, start: 30.8, end: 31.6, name: 'berlin-ruins.png' },
  { id: 'clip_v1_8', assetId: 'bunkerMap', track: 1, start: 31.6, end: 32.4, name: 'bunker-map.png' },
  { id: 'clip_v1_9', assetId: 'bunkerCorridor', track: 1, start: 32.4, end: 33.2, name: 'bunker-corridor.png' },
  { id: 'clip_v1_10', assetId: 'fuhrerMirror', track: 1, start: 33.2, end: 34.0, name: 'fuhrer-mirror.png' },
  // 34 - 38: Bunker Breach
  { id: 'clip_v1_11', assetId: 'bunkerBreach', track: 1, start: 34.0, end: 38.0, name: 'bunker-breach.png' },
  // 38 - 42: Action Montage 2 (cuts)
  { id: 'clip_v1_12', assetId: 'bunkerBreach', track: 1, start: 38.0, end: 38.6, name: 'bunker-breach.png' },
  { id: 'clip_v1_13', assetId: 'dictatorEyes', track: 1, start: 38.6, end: 39.2, name: 'dictator-eyes.png' },
  { id: 'clip_v1_14', assetId: 'streetCombat', track: 1, start: 39.2, end: 39.8, name: 'street-combat.png' },
  { id: 'clip_v1_15', assetId: 'bunkerCorridor', track: 1, start: 39.8, end: 40.4, name: 'bunker-corridor.png' },
  { id: 'clip_v1_16', assetId: 'berlinRuins', track: 1, start: 40.4, end: 41.0, name: 'berlin-ruins.png' },
  { id: 'clip_v1_17', assetId: 'finalStand', track: 1, start: 41.0, end: 42.0, name: 'final-stand.png' },
  // 42 - 45: Dictator eyes close-up
  { id: 'clip_v1_18', assetId: 'dictatorEyes', track: 1, start: 42.0, end: 45.0, name: 'dictator-eyes.png' },
  // 45 - 48: Fuhrer Mirror (Punch)
  { id: 'clip_v1_19', assetId: 'fuhrerMirror', track: 1, start: 45.0, end: 48.0, name: 'fuhrer-mirror.png' },
  // 48 - 54: Final Stand
  { id: 'clip_v1_20', assetId: 'finalStand', track: 1, start: 48.0, end: 54.0, name: 'final-stand.png' },
  // 54 - 60: Black / Credits
];

export const VIDEO_CLIPS_V2: VideoClip[] = [
  // Text Overlay Cards on Track 2 (V2)
  { id: 'clip_v2_1', assetId: null, track: 2, start: 0.5, end: 2.5, name: 'Intro Text', text: 'Setiap perang dimulai<br>dengan satu kebohongan.', cssClass: 'title-font fade-slow' },
  { id: 'clip_v2_2', assetId: null, track: 2, start: 3.5, end: 7.5, name: 'Dialogue 1', text: 'Kekaisaran yang dijanjikan bertahan seribu tahun...', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_3', assetId: null, track: 2, start: 8.5, end: 11.5, name: 'Dialogue 2', text: '...kini tersudut di bawah tanah.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_4', assetId: null, track: 2, start: 12.5, end: 15.5, name: 'Dialogue 3', text: 'Beberapa pemimpin tidak akan pernah menyerah.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_5', assetId: null, track: 2, start: 16.5, end: 19.5, name: 'Dialogue 4', text: 'Musuh di depan gerbang,<br>pengkhianat di dalam dinding.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_6', assetId: null, track: 2, start: 20.5, end: 23.5, name: 'Dialogue 5', text: 'Hanya ada satu pilihan tersisa.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_7', assetId: null, track: 2, start: 24.0, end: 25.8, name: 'Promo Title', text: 'DALAM 48 JAM', cssClass: 'propaganda fade-slow' },
  { id: 'clip_v2_8', assetId: null, track: 2, start: 26.5, end: 29.5, name: 'Dialogue 6', text: 'Seluruh dunia menyaksikan keruntuhannya.', cssClass: 'dialogue fade-slow' },
  
  // Action Montage 1 Text Overlays
  { id: 'clip_v2_9', assetId: null, track: 2, start: 30.0, end: 30.8, name: 'Action 1', text: 'TENTARA MERAH MENYERBU', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_10', assetId: null, track: 2, start: 30.8, end: 31.6, name: 'Action 2', text: 'MERIAM DITEMBAKKAN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_11', assetId: null, track: 2, start: 31.6, end: 32.4, name: 'Action 3', text: 'PETA DIROBEK', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_12', assetId: null, track: 2, start: 32.4, end: 33.2, name: 'Action 4', text: 'TEMBAKAN SENAPAN MESIN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_13', assetId: null, track: 2, start: 33.2, end: 34.0, name: 'Action 5', text: 'GEDUNG RUNTUH', cssClass: 'action-flash fade-fast' },

  { id: 'clip_v2_14', assetId: null, track: 2, start: 34.5, end: 37.5, name: 'Dialogue 7', text: '...tidak ada tempat untuk lari.', cssClass: 'dialogue fade-slow' },
  
  // Action Montage 2 Text Overlays
  { id: 'clip_v2_15', assetId: null, track: 2, start: 38.0, end: 38.6, name: 'Action 6', text: 'BOMBASTIS LEDAKAN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_16', assetId: null, track: 2, start: 38.6, end: 39.2, name: 'Action 7', text: 'KACA MEREKAH', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_17', assetId: null, track: 2, start: 39.2, end: 39.8, name: 'Action 8', text: 'PASUKAN ELIT BERTAHAN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_18', assetId: null, track: 2, start: 39.8, end: 40.4, name: 'Action 9', text: 'BARET MILITER TERJATUH', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_19', assetId: null, track: 2, start: 40.4, end: 41.0, name: 'Action 10', text: 'ASAP MEMENUHI LORONG', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_20', assetId: null, track: 2, start: 41.0, end: 42.0, name: 'Action 11', text: 'PERTAHANAN TERAKHIR!', cssClass: 'action-flash fade-fast' },

  { id: 'clip_v2_21', assetId: null, track: 2, start: 42.5, end: 44.8, name: 'Dialogue 8', text: 'Ini adalah akhir dari Reich...', cssClass: 'dialogue fade-slow' },
  
  // Mirror punch text overlays
  { id: 'clip_v2_22', assetId: null, track: 2, start: 45.0, end: 46.2, name: 'Punch 1', text: 'ADOLF MEMUKUL CERMIN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_23', assetId: null, track: 2, start: 46.2, end: 47.8, name: 'Punch 2', text: 'KACA HANCUR BERSERAKAN', cssClass: 'action-flash fade-fast' },
  { id: 'clip_v2_24', assetId: null, track: 2, start: 45.2, end: 47.8, name: 'Dialogue 9', text: '...atau awal dari pembalasan?', cssClass: 'dialogue fade-slow' },

  { id: 'clip_v2_25', assetId: null, track: 2, start: 48.5, end: 51.5, name: 'Dialogue 10', text: 'Aku tidak akan melarikan diri.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_26', assetId: null, track: 2, start: 52.0, end: 53.8, name: 'Dialogue 11', text: 'Aku adalah takdir itu sendiri.', cssClass: 'dialogue fade-slow' },
  { id: 'clip_v2_27', assetId: null, track: 2, start: 52.0, end: 53.8, name: 'Title Shout', text: 'HADAPI AKU!', cssClass: 'title-font glitch main-title' },
  
  // Credit sequence text overlays
  { id: 'clip_v2_28', assetId: null, track: 2, start: 54.5, end: 55.8, name: 'Author Header', text: 'DARI NOVEL KARYA', cssClass: 'small-credit fade-slow' },
  { id: 'clip_v2_29', assetId: null, track: 2, start: 56.0, end: 57.5, name: 'Author Credit', text: 'E B A Y \u00A0 E S F A H A N', cssClass: 'author-credit fade-slow' },
  { id: 'clip_v2_30', assetId: null, track: 2, start: 57.6, end: 59.0, name: 'Main Title Card', text: 'THE FORTY-EIGHTH HOUR', cssClass: 'title-font main-title glitch fade-slow' },
  { id: 'clip_v2_31', assetId: null, track: 2, start: 59.0, end: 59.9, name: 'Date Card', text: 'COMING SOON 2026', cssClass: 'title-font fade-slow' },
];

export const SUBTITLES: SubtitleClip[] = [
  { start: 3.0, end: 8.0, text: 'Berlin, April 1945. Sebuah kota yang terbakar.' },
  { start: 8.0, end: 12.0, text: 'Bunker bawah tanah Kanselir Reich. Sunyi mendalam.' },
  { start: 12.0, end: 16.0, text: 'Sang Fuhrer menatap bayangannya sendiri.' },
  { start: 16.0, end: 20.0, text: 'Peta strategi militer dipenuhi coretan merah tanda kepung.' },
  { start: 20.0, end: 24.0, text: 'Ketukan keras pintu darurat. Laporan terakhir.' },
  { start: 26.0, end: 30.0, text: 'Pertempuran parit dan reruntuhan kota malam hari.' },
  { start: 34.0, end: 38.0, text: 'Pertahanan terakhir bunker Kanselir Reich jebol.' },
  { start: 42.0, end: 45.0, text: 'Desperasi di mata Sang Fuhrer.' },
  { start: 45.0, end: 48.0, text: 'Adolf memukul cermin.' },
  { start: 48.0, end: 54.0, text: 'Adolf berdiri tegak menghadap kobaran api Berlin.' },
];

export const SFX_EVENTS: SFXEvent[] = [
  // Intro Heartbeats & Drone
  { time: 0.5, type: 'heartbeat' },
  { time: 1.5, type: 'heartbeat' },
  { time: 2.5, type: 'heartbeat' },
  
  // Act 1
  { time: 3.0, type: 'tick' },
  { time: 5.0, type: 'tick' },
  { time: 7.0, type: 'tick' },
  
  // Act 2
  { time: 8.0, type: 'tick' },
  { time: 10.0, type: 'tick' },
  { time: 12.0, type: 'tick' },
  { time: 14.0, type: 'tick' },
  
  // Act 3
  { time: 16.0, type: 'boom' },
  { time: 18.0, type: 'heartbeat' },
  { time: 20.0, type: 'heartbeat' },
  { time: 21.0, type: 'knock' },
  { time: 21.4, type: 'knock' },
  { time: 21.7, type: 'knock' },
  
  // ACT 4: DALAM 48 JAM Riser
  { time: 24.0, type: 'brass' },
  { time: 26.0, type: 'riser' },
  
  // ACT 5: Action Cuts 1
  { time: 30.0, type: 'flash' },
  { time: 30.8, type: 'red_flash' },
  { time: 30.8, type: 'gunshot' },
  { time: 31.6, type: 'flash' },
  { time: 31.6, type: 'tick' },
  { time: 32.4, type: 'red_flash' },
  { time: 32.4, type: 'gunshot' },
  { time: 33.2, type: 'flash' },
  { time: 33.2, type: 'boom' },
  
  // ACT 6: Breach Alarm
  { time: 34.0, type: 'alarm' },
  
  // Action Cuts 2
  { time: 38.0, type: 'red_flash' },
  { time: 38.0, type: 'boom' },
  { time: 38.6, type: 'flash' },
  { time: 38.6, type: 'tick' },
  { time: 39.2, type: 'red_flash' },
  { time: 39.8, type: 'flash' },
  { time: 39.8, type: 'gunshot' },
  { time: 40.4, type: 'red_flash' },
  { time: 40.4, type: 'heartbeat' },
  { time: 41.0, type: 'flash' },
  { time: 41.0, type: 'gunshot' },
  
  // Act 7: Dictator eyes and mirror punch
  { time: 42.0, type: 'heartbeat' },
  { time: 43.5, type: 'heartbeat' },
  { time: 45.0, type: 'red_flash' },
  { time: 45.0, type: 'gunshot' },
  { time: 46.2, type: 'flash' },
  { time: 46.2, type: 'boom' },
  
  // Act 8: Final stand & credits
  { time: 48.0, type: 'riser' },
  { time: 52.0, type: 'red_flash' },
  { time: 52.0, type: 'boom' },
  { time: 52.0, type: 'brass' },
  
  // Credits
  { time: 54.0, type: 'tick' },
  { time: 55.0, type: 'tick' },
  { time: 56.0, type: 'brass' },
  { time: 57.6, type: 'boom' },
  { time: 57.6, type: 'brass' },
  { time: 58.0, type: 'tick' },
  { time: 59.0, type: 'tick' },
];

export interface TimelineState {
  sceneImage: string | null;
  activeText: { content: string; class: string } | null;
  subtitle: string | null;
  flashTrigger?: { type: 'white' | 'red'; key: number } | null;
}

export function getTimelineStateAtTime(time: number): TimelineState {
  // Find scene image from Track 1 (V1)
  const activeV1Clip = VIDEO_CLIPS_V1.find(clip => time >= clip.start && time < clip.end);
  let sceneImage: string | null = null;
  if (activeV1Clip && activeV1Clip.assetId) {
    const asset = MEDIA_ASSETS.find(a => a.id === activeV1Clip.assetId);
    sceneImage = asset ? asset.src : null;
  }

  // Find text overlays from Track 2 (V2)
  // Support multiple text overlays by taking the latest one or matching track criteria
  const activeV2Clip = VIDEO_CLIPS_V2.find(clip => time >= clip.start && time < clip.end);
  const activeText = activeV2Clip && activeV2Clip.text ? {
    content: activeV2Clip.text,
    class: activeV2Clip.cssClass || ''
  } : null;

  // Find subtitle
  const activeSubtitleClip = SUBTITLES.find(sub => time >= sub.start && time < sub.end);
  const subtitle = activeSubtitleClip ? activeSubtitleClip.text : null;

  return {
    sceneImage,
    activeText,
    subtitle
  };
}
