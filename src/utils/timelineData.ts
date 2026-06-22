import type { AudioSynth } from "@/hooks/useAudioSynth";

export interface TimelineEvent {
  time: number;
  action: (synth: AudioSynth, visual: VisualEngine) => void;
}

export interface VisualEngine {
  showText: (text: string, cssClass: string, duration?: number) => void;
  clearScene: () => void;
  showSubtitle: (text: string, duration: number) => void;
  doFlash: () => void;
  doRedFlash: () => void;
  setSceneImage: (src: string | null) => void;
}

// Scene image paths (from public/scenes/)
const SCENES = {
  berlinRuins: "/scenes/berlin-ruins.png",
  bunkerCorridor: "/scenes/bunker-corridor.png",
  fuhrerMirror: "/scenes/fuhrer-mirror.png",
  bunkerMap: "/scenes/bunker-map.png",
  streetCombat: "/scenes/street-combat.png",
  bunkerBreach: "/scenes/bunker-breach.png",
  dictatorEyes: "/scenes/dictator-eyes.png",
  finalStand: "/scenes/final-stand.png",
};

export function buildTimeline(): TimelineEvent[] {
  return [
    // ============================================================
    // ACT 1: KEHANCURAN BERLIN (0s - 30s)
    // Adegan: Kegelapan → Reruntuhan Berlin yang membara
    // ============================================================

    // Opening drone + heartbeat
    { time: 500, action: (s) => s.startDrone() },
    { time: 1500, action: (s) => s.playHeartbeat() },
    { time: 3500, action: (s) => s.playHeartbeat() },
    { time: 5500, action: (s) => s.playHeartbeat() },

    // Opening statement — text on black
    {
      time: 7000,
      action: (_, v) =>
        v.showText(
          "Setiap perang dimulai<br>dengan satu kebohongan.",
          "title-font fade-slow"
        ),
    },
    { time: 13000, action: (_, v) => v.clearScene() },

    // Transition ticks
    { time: 15000, action: (s) => s.playTick() },
    { time: 17000, action: (s) => s.playTick() },

    // Scene: Ruins of Berlin
    { time: 19000, action: (_, v) => v.setSceneImage(SCENES.berlinRuins) },
    { time: 19500, action: (s) => s.startRain() },
    {
      time: 20000,
      action: (_, v) =>
        v.showSubtitle("Berlin, April 1945. Sebuah kota yang terbakar.", 5000),
    },
    {
      time: 21000,
      action: (_, v) =>
        v.showText(
          "Kekaisaran yang dijanjikan bertahan seribu tahun...",
          "dialogue fade-slow"
        ),
    },
    { time: 29000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 2: DI DALAM BUNKER (30s - 65s)
    // Adegan: Lorong bunker semen → Adolf Hitler & cermin retak
    // ============================================================

    { time: 31000, action: (s) => s.playTick() },
    { time: 33000, action: (s) => s.playTick() },

    // Scene: Bunker corridor
    { time: 35000, action: (_, v) => v.setSceneImage(SCENES.bunkerCorridor) },
    {
      time: 36000,
      action: (_, v) =>
        v.showSubtitle(
          "Bunker bawah tanah Kanselir Reich. Sunyi mendalam.",
          5500
        ),
    },
    {
      time: 37000,
      action: (_, v) =>
        v.showText("...kini tersudut di bawah tanah.", "dialogue fade-slow"),
    },
    { time: 45000, action: (_, v) => v.clearScene() },

    { time: 47000, action: (s) => s.playTick() },
    { time: 49000, action: (s) => s.playTick() },

    // Scene: Fuhrer at mirror
    { time: 51000, action: (_, v) => v.setSceneImage(SCENES.fuhrerMirror) },
    {
      time: 52000,
      action: (_, v) =>
        v.showSubtitle("Sang Fuhrer menatap bayangannya sendiri.", 6000),
    },
    {
      time: 53000,
      action: (_, v) =>
        v.showText(
          "Beberapa pemimpin tidak akan pernah menyerah.",
          "dialogue fade-slow"
        ),
    },
    { time: 61000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 3: KONSPIRASI DAN TIMELINE 48 JAM (65s - 95s)
    // Adegan: Peta strategi militer di war room bunker
    // ============================================================

    { time: 63000, action: (s) => s.playBoom() },

    // Scene: Bunker war map
    { time: 65000, action: (_, v) => v.setSceneImage(SCENES.bunkerMap) },
    {
      time: 66000,
      action: (_, v) =>
        v.showSubtitle(
          "Peta strategi militer dipenuhi coretan merah tanda kepung.",
          6000
        ),
    },
    {
      time: 67000,
      action: (_, v) =>
        v.showText(
          "Musuh di depan gerbang,<br>pengkhianat di dalam dinding.",
          "dialogue fade-slow"
        ),
    },
    { time: 75000, action: (_, v) => v.clearScene() },

    // Door knock sound triggers
    { time: 77000, action: (s) => s.playHeartbeat() },
    { time: 79000, action: (s) => s.playHeartbeat() },
    {
      time: 81000,
      action: (s) => {
        s.playKnock();
        setTimeout(() => s.playKnock(), 400);
        setTimeout(() => s.playKnock(), 700);
      },
    },
    {
      time: 82500,
      action: (_, v) =>
        v.showSubtitle("Ketukan keras pintu darurat. Laporan terakhir.", 5000),
    },
    {
      time: 83000,
      action: (_, v) =>
        v.showText("Hanya ada satu pilihan tersisa.", "dialogue fade-slow"),
    },
    { time: 90000, action: (_, v) => v.clearScene() },

    // Title card: DALAM 48 JAM
    {
      time: 92000,
      action: (s, v) => {
        s.playBrassStab();
        v.showText("DALAM 48 JAM", "propaganda fade-slow", 5500);
      },
    },

    // ============================================================
    // ACT 4: PERTEMPURAN JALANAN BERLIN (95s - 135s)
    // Adegan: Pertempuran parit dan jalanan Berlin yang runtuh
    // ============================================================

    {
      time: 100000,
      action: (s, v) => {
        s.playRiser();
        v.setSceneImage(SCENES.streetCombat);
      },
    },
    {
      time: 102000,
      action: (_, v) =>
        v.showSubtitle("Pertempuran parit dan reruntuhan kota malam hari.", 6000),
    },
    {
      time: 104000,
      action: (_, v) =>
        v.showText(
          "Seluruh dunia menyaksikan keruntuhannya.",
          "dialogue fade-slow"
        ),
    },
    { time: 112000, action: (_, v) => v.clearScene() },

    // Combat visual flash sequence (slower pacing: 2000ms intervals)
    {
      time: 114000,
      action: (s, v) => {
        v.doFlash();
        v.showText("TENTARA MERAH MENYERBU", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 116000,
      action: (s, v) => {
        v.doRedFlash();
        s.playGunshot();
        v.showText("MERIAM DITEMBAKKAN", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 118000,
      action: (s, v) => {
        v.doFlash();
        s.playTick();
        v.showText("PETA DIROBEK", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 120000,
      action: (s, v) => {
        v.doRedFlash();
        s.playGunshot();
        v.showText("TEMBAKAN SENAPAN MESIN", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 122000,
      action: (s, v) => {
        v.doFlash();
        s.playBoom();
        v.showText("GEDUNG RUNTUH", "action-flash fade-fast", 1000);
      },
    },
    { time: 125000, action: (_, v) => v.clearScene() },

    { time: 127000, action: (s) => s.playBoom() },
    {
      time: 129000,
      action: (_, v) =>
        v.showText(
          "Ketika sebuah sejarah ditulis ulang...",
          "dialogue fade-slow"
        ),
    },
    { time: 134000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 5: JEBOLNYA PERTAHANAN BUNKER (135s - 175s)
    // Adegan: Pintu baja bunker diledakkan masuk
    // ============================================================

    { time: 136000, action: (s) => s.playAlarm() },
    { time: 137000, action: (_, v) => v.setSceneImage(SCENES.bunkerBreach) },
    {
      time: 138000,
      action: (_, v) =>
        v.showSubtitle(
          "Pertahanan terakhir bunker Kanselir Reich jebol.",
          6000
        ),
    },
    {
      time: 139000,
      action: (_, v) =>
        v.showText("...tidak ada tempat untuk lari.", "dialogue fade-slow"),
    },
    { time: 147000, action: (_, v) => v.clearScene() },

    // Flash shots 2 (slower combat clips: 2000ms intervals)
    {
      time: 149000,
      action: (s, v) => {
        v.doRedFlash();
        v.showText("BOMBASTIS LEDAKAN", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 151000,
      action: (s, v) => {
        v.doFlash();
        s.playTick();
        v.showText("KACA MEREKAH", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 153000,
      action: (s, v) => {
        v.doRedFlash();
        v.showText("PASUKAN ELIT BERTAHAN", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 155000,
      action: (s, v) => {
        v.doFlash();
        s.playGunshot();
        v.showText("BARET MILITER TERJATUH", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 157000,
      action: (s, v) => {
        v.doRedFlash();
        s.playHeartbeat();
        v.showText("ASAP MEMENUHI LORONG", "action-flash fade-fast", 1000);
      },
    },
    {
      time: 159000,
      action: (s, v) => {
        v.doFlash();
        s.playGunshot();
        v.showText("PERTAHANAN TERAKHIR!", "action-flash fade-fast", 1000);
      },
    },
    { time: 161000, action: (_, v) => v.clearScene() },

    { time: 163000, action: (s) => s.playBoom() },
    {
      time: 165000,
      action: (_, v) =>
        v.showText("Semua kebohongan akan terungkap.", "dialogue fade-slow"),
    },
    { time: 172000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 6: DESPERASI SANG FUHRER (175s - 215s)
    // Adegan: Close-up mata Adolf Hitler penuh amarah & mirror punch
    // ============================================================

    { time: 174000, action: (s) => s.playHeartbeat() },
    { time: 176000, action: (s) => s.playHeartbeat() },

    // Scene: Dictator eyes close-up
    { time: 178000, action: (_, v) => v.setSceneImage(SCENES.dictatorEyes) },
    {
      time: 179000,
      action: (_, v) => v.showSubtitle("Desperasi di mata Sang Fuhrer.", 6000),
    },
    {
      time: 180000,
      action: (_, v) =>
        v.showText("Ini adalah akhir dari Reich...", "dialogue fade-slow"),
    },
    { time: 188000, action: (_, v) => v.clearScene() },

    { time: 190000, action: (s) => s.playTick() },
    { time: 192000, action: (s) => s.playTick() },

    {
      time: 194000,
      action: (s, v) => {
        s.playHeartbeat();
        v.showText(
          "...atau awal dari pembalasan?",
          "title-font heartbeat main-title"
        );
      },
    },
    { time: 202000, action: (_, v) => v.clearScene() },

    // Mirror punch in the bunker
    { time: 204000, action: (_, v) => v.setSceneImage(SCENES.fuhrerMirror) },
    {
      time: 205000,
      action: (s, v) => {
        v.doRedFlash();
        s.playGunshot();
        v.showText("ADOLF MEMUKUL CERMIN", "action-flash fade-fast", 1200);
      },
    },
    {
      time: 207000,
      action: (s, v) => {
        v.doFlash();
        s.playBoom();
        v.showText("KACA HANCUR BERSERAKAN", "action-flash fade-fast", 1200);
      },
    },
    { time: 210000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 7: PERTAHANAN TERAKHIR (215s - 255s)
    // Adegan: Adolf Hitler memandang Berlin terbakar dari bunker
    // ============================================================

    {
      time: 212000,
      action: (s, v) => {
        s.playRiser();
        v.setSceneImage(SCENES.finalStand);
      },
    },
    {
      time: 215000,
      action: (_, v) =>
        v.showSubtitle(
          "Adolf berdiri tegak menghadap kobaran api Berlin.",
          6000
        ),
    },
    {
      time: 216000,
      action: (_, v) =>
        v.showText("Aku tidak akan melarikan diri.", "dialogue fade-slow"),
    },
    { time: 224000, action: (_, v) => v.clearScene() },

    { time: 226000, action: (s) => s.playTick() },
    { time: 228000, action: (s) => s.playTick() },

    {
      time: 230000,
      action: (_, v) =>
        v.showText(
          "Aku adalah takdir itu sendiri.",
          "dialogue fade-slow",
          6000
        ),
    },
    { time: 238000, action: (_, v) => v.clearScene() },

    // High-tension shout
    {
      time: 240000,
      action: (s, v) => {
        v.doRedFlash();
        s.playBoom();
        s.playBrassStab();
        v.showText("HADAPI AKU!", "title-font glitch main-title", 5000);
      },
    },
    { time: 246000, action: (_, v) => v.clearScene() },

    // ============================================================
    // ACT 8: KREDIT DAN PENULIS (255s - 295s)
    // ============================================================

    {
      time: 248000,
      action: (s) => {
        s.stopRain();
        s.stopDrone();
      },
    },
    { time: 250000, action: (s) => s.playTick() },
    { time: 252000, action: (s) => s.playTick() },

    {
      time: 254000,
      action: (_, v) =>
        v.showText("DARI NOVEL KARYA", "small-credit fade-slow", 5000),
    },
    { time: 260000, action: (_, v) => v.clearScene() },

    {
      time: 262000,
      action: (s, v) => {
        s.playBrassStab();
        v.showText(
          "E B A Y \u00A0 E S F A H A N",
          "author-credit fade-slow",
          6000
        );
      },
    },
    { time: 269000, action: (_, v) => v.clearScene() },

    // ============================================================
    // FINALE: TITLE CARD & PENUTUP (295s - end)
    // ============================================================

    { time: 271000, action: (s) => s.playHeartbeat() },
    { time: 273000, action: (s) => s.playHeartbeat() },

    // THE TITLE
    {
      time: 276000,
      action: (s, v) => {
        s.playBoom();
        s.playBrassStab();
        v.showText(
          "THE FORTY-EIGHTH HOUR",
          "title-font main-title glitch fade-slow"
        );
      },
    },

    // Final ticks over title
    { time: 281000, action: (s) => s.playTick() },
    { time: 283000, action: (s) => s.playTick() },
    { time: 286000, action: (_, v) => v.clearScene() },

    {
      time: 288000,
      action: (_, v) => v.showText("COMING SOON", "title-font fade-slow"),
    },
    { time: 293000, action: (_, v) => v.clearScene() },

    {
      time: 295000,
      action: (_, v) => v.showText("2026", "year-text fade-slow", 5000),
    },
    { time: 301000, action: (_, v) => v.clearScene() },
  ];
}
