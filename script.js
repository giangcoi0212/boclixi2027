(() => {
  'use strict';

  const STORAGE_KEYS = {
    SETTINGS: 'lixi_tet_settings_v4',
    HISTORY: 'lixi_tet_history_v1',
  };

  const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/watch?v=uZrgNnSWN5s&list=RDuZrgNnSWN5s&start_radio=1';

  const DEFAULT_SETTINGS = {
    mode: 'single', // 'single' | 'multi'
    settingsPassword: '2027',
    musicTrack: 'youtube',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    musicVolume: 55,
    prizes: [
      { value: '100000', qty: 1 },
      { value: '50000', qty: 2 },
      { value: '20000', qty: 2 },
      { value: '10000', qty: 19 },
    ],
  };

  const SEAL_WORDS = [
    'Phúc', 'Lộc', 'Thọ', 'Tài',
    'An', 'Khang', 'Xuân', 'Phát',
    'Đạt', 'Cát', 'Tường', 'Hỷ',
  ];

  const ENVELOPE_SUBTITLES = [
    'Vạn Sự Như Ý',
    'An Khang Thịnh Vượng',
    'Tấn Tài Tấn Lộc',
    'Cung Chúc Tân Xuân',
    'Phát Tài Phát Lộc',
    'Sức Khỏe Dồi Dào',
    'May Mắn Cả Năm',
    'Hạnh Phúc Đong Đầy',
    'Công Thành Danh Toại',
    'Tiền Vào Như Nước',
    'Bình An Như Ý',
    'Xuân Sang Đắc Lộc',
  ];

  const NEW_YEAR_WISHES = [
    'Chúc bạn năm mới vạn sự như ý, tỷ sự như mơ, triệu triệu bất ngờ, không chờ cũng đến!',
    'Năm mới chúc bạn sức khỏe dồi dào, tiền vào như nước sông Đà, tiền ra nhỏ giọt như cà phê phin!',
    'Chúc mừng năm mới! Cầu chúc bạn và gia đình luôn an khang thịnh vượng, bình an và hạnh phúc.',
    'Xuân mới lộc mới! Chúc công việc hanh thông, sự nghiệp thăng hoa, đánh đâu thắng đó!',
    'Chúc bạn năm Đinh Mùi 2027 gặp thật nhiều may mắn, cười nhiều hơn mỗi ngày và luôn rực rỡ!',
    'Tân niên đại cát! Chúc túi luôn rủng rỉnh, tình duyên phơi phới, mọi dự định đều thành công mỹ mãn!',
    'Chúc bạn một năm mới tràn đầy năng lượng, bứt phá mọi giới hạn và gặt hái thật nhiều thành tựu!',
    'Lộc xuân gõ cửa! Chúc gia đạo bình an, tài lộc dồi dào, cả năm sung túc đủ đầy!',
  ];

  // State
  let settings = loadSettings();
  let history = loadHistory();
  let envelopes = [];
  let soundEnabled = false;
  let audioCtx = null;
  let singlePicked = false;
  let isRevealing = false;
  let toastTimer = null;

  // DOM Elements
  const gridEl = document.getElementById('envelope-grid');
  const playerNameInput = document.getElementById('player-name');
  const remainingStatusEl = document.getElementById('remaining-status');
  const modeStatusEl = document.getElementById('mode-status');
  const historyCountEl = document.getElementById('history-count');

  const btnShuffle = document.getElementById('btn-shuffle');
  const btnReset = document.getElementById('btn-reset');
  const btnHistory = document.getElementById('btn-history');
  const btnSettings = document.getElementById('btn-settings');
  const btnMusic = document.getElementById('btn-music');
  const btnSound = document.getElementById('btn-sound');
  const btnToggleToolbar = document.getElementById('btn-toggle-toolbar');
  const toolbarDrawerEl = document.getElementById('toolbar-drawer');

  // Music Settings DOM
  const settingMusicTrackEl = document.getElementById('setting-music-track');
  const settingYoutubeUrlEl = document.getElementById('setting-youtube-url');
  const settingMusicVolumeEl = document.getElementById('setting-music-volume');
  const musicVolumeLabelEl = document.getElementById('music-volume-label');
  const customMusicFileEl = document.getElementById('custom-music-file');
  const customMusicNameEl = document.getElementById('custom-music-name');
  const btnSettingsToggleMusic = document.getElementById('btn-settings-toggle-music');

  // YouTube Mini Player DOM
  const ytMiniPlayerEl = document.getElementById('yt-mini-player');
  const ytIframeWrapEl = document.getElementById('yt-iframe-wrap');
  const btnYtMinimize = document.getElementById('btn-yt-minimize');
  const btnYtClose = document.getElementById('btn-yt-close');

  // Suspense Modal
  const suspenseModal = document.getElementById('suspense-modal');
  const suspenseEnvelopeEl = document.getElementById('suspense-envelope');
  const suspenseSealTextEl = document.getElementById('suspense-seal-text');

  // Result Modal
  const resultModal = document.getElementById('result-modal');
  const resultBadgeEl = document.getElementById('result-badge');
  const resultPlayerEl = document.getElementById('result-player');
  const resultAmountEl = document.getElementById('result-amount');
  const resultWishEl = document.getElementById('result-wish');
  const btnCloseResult = document.getElementById('btn-close-result');

  // Password Modal
  const passwordModal = document.getElementById('password-modal');
  const passwordForm = document.getElementById('password-form');
  const settingsPasswordInput = document.getElementById('settings-password-input');
  const passwordErrorEl = document.getElementById('password-error');

  // Settings Modal
  const settingsModal = document.getElementById('settings-modal');
  const settingModeEl = document.getElementById('setting-mode');
  const settingNewPasswordEl = document.getElementById('setting-new-password');
  const prizeListEl = document.getElementById('prize-list');
  const totalEnvelopesPreviewEl = document.getElementById('total-envelopes-preview');
  const totalMoneyPreviewEl = document.getElementById('total-money-preview');
  const btnAddPrize = document.getElementById('btn-add-prize');
  const btnResetDefault = document.getElementById('btn-reset-default');
  const btnSaveSettings = document.getElementById('btn-save-settings');

  // History Modal
  const historyModal = document.getElementById('history-modal');
  const historyListEl = document.getElementById('history-list');
  const historyTotalCountEl = document.getElementById('history-total-count');
  const historyTotalAmountEl = document.getElementById('history-total-amount');
  const btnClearHistory = document.getElementById('btn-clear-history');
  const btnCopyHistory = document.getElementById('btn-copy-history');

  const toastEl = document.getElementById('toast');

  // --- Helpers ---
  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.prizes) && parsed.prizes.length > 0) {
          return parsed;
        }
      }
    } catch (_) {
      // ignore storage errors
    }
    return structuredClone(DEFAULT_SETTINGS);
  }

  function saveSettingsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (_) {
      // ignore
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore
    }
    return [];
  }

  function saveHistoryToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (_) {
      // ignore
    }
  }

  function parseNumericValue(val) {
    const cleaned = String(val).trim().replace(/[.,\sđ₫vndVND]/g, '');
    if (/^\d+$/.test(cleaned)) {
      return Number(cleaned);
    }
    return null;
  }

  function formatPrizeDisplay(val) {
    const num = parseNumericValue(val);
    if (num !== null) {
      return num.toLocaleString('vi-VN') + 'đ';
    }
    return String(val).trim() || 'Lộc Xuân';
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2400);
  }

  // --- Web Audio Synthesizer (no external files required) ---
  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'triangle', delay = 0, gainVal = 0.14) {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playShuffleSound() {
    [330, 392, 440, 523].forEach((f, idx) => {
      playTone(f, 0.09, 'sine', idx * 0.045, 0.08);
    });
  }

  function playWinSound(isBigPrize) {
    const notes = isBigPrize
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      playTone(f, 0.32, 'triangle', idx * 0.08, 0.15);
    });
  }

  // --- Built-in Tết / Spring Background Music Engine ---
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0,
    C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
    C6: 1046.5,
  };

  // Festive Vietnamese Pentatonic Melodies (steps in 8th notes)
  const SPRING_TRACKS = {
    'long-phung-sum-vay': {
      name: 'Long Phụng Sum Vầy',
      bpm: 132,
      percussion: true,
      melody: [
        // "Mừng Tết đến và lộc đến nhà nhà"
        ['G4', 1, 'C3'], ['C5', 1, null], ['C5', 2, 'G3'], ['A4', 1, 'A3'], ['C5', 1, null], ['D5', 1, 'G3'], ['E5', 1, null], ['D5', 2, 'G3'],
        // "Cánh mai vàng cành đào hồng thắm tươi"
        ['E5', 1, 'C3'], ['E5', 1, null], ['D5', 2, 'G3'], ['C5', 1, 'A3'], ['D5', 1, null], ['E5', 1, 'G3'], ['D5', 1, null], ['C5', 2, 'C3'],
        // "Chúc cụ già được sống lâu sống thọ"
        ['A4', 1, 'A3'], ['C5', 1, null], ['C5', 2, 'E3'], ['A4', 1, 'A3'], ['C5', 1, null], ['D5', 1, 'G3'], ['C5', 1, null], ['A4', 2, 'D3'],
        // "Cùng con cháu sang năm lại đón Tết sang"
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 1, 'G3'], ['D5', 1, null], ['E5', 1, 'A3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 1, null], ['G4', 2, 'G3'],

        // "Và kính chúc người người sẽ gặp lành"
        ['G4', 1, 'C3'], ['C5', 1, null], ['C5', 2, 'G3'], ['A4', 1, 'A3'], ['C5', 1, null], ['D5', 1, 'G3'], ['E5', 1, null], ['D5', 2, 'G3'],
        // "Tết sau được nhiều lộc hơn Tết nay"
        ['E5', 1, 'C3'], ['E5', 1, null], ['D5', 2, 'G3'], ['C5', 1, 'A3'], ['D5', 1, null], ['E5', 1, 'G3'], ['D5', 1, null], ['C5', 2, 'C3'],
        // "Tết đến đoàn tụ cùng ở bên bếp hồng"
        ['A4', 1, 'A3'], ['C5', 1, null], ['C5', 1, 'E3'], ['D5', 1, null], ['E5', 1, 'C3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 1, null], ['G4', 2, 'G3'],
        // "Và nồi bánh chưng xanh chờ xuân đang sang"
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 1, 'G3'], ['D5', 1, null], ['E5', 1, 'A3'], ['D5', 1, null], ['C5', 1, 'G3'], ['D5', 1, null], ['C5', 4, 'C3'],

        // "Cánh én nơi nơi, khắp phố người người đi hái lộc"
        ['E5', 1, 'C3'], ['G5', 1, null], ['E5', 1, 'G3'], ['D5', 1, null], ['C5', 1, 'A3'], ['D5', 1, null], ['E5', 1, 'E3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 1, null], ['G4', 2, 'G3'],
        // "Đẹp xinh đất trời, màu áo trắng tung bay cùng muôn ngàn hoa"
        ['A4', 1, 'A3'], ['C5', 1, null], ['D5', 1, 'D3'], ['E5', 1, null], ['G5', 1, 'C3'], ['E5', 1, null], ['D5', 1, 'G3'], ['C5', 1, null], ['D5', 1, 'A3'], ['E5', 1, null], ['D5', 1, 'G3'], ['C5', 1, null], ['A4', 2, 'G3'],
        // "Trong tiếng trống xuân, Long Phụng về đây sum vầy"
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 1, 'G3'], ['D5', 2, 'G3'], ['E5', 1, 'C3'], ['G5', 1, null], ['E5', 1, 'E3'], ['D5', 1, null], ['C5', 1, 'A3'], ['D5', 2, 'G3'],
        // "Phát lộc tài ở khắp nơi phố phường"
        ['E5', 1, 'C3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 1, null], ['C5', 1, 'A3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 2, 'D3'],
        // "Một năm mới an khang bình an bên nhau"
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 1, 'G3'], ['D5', 1, null], ['E5', 1, 'A3'], ['D5', 1, null], ['C5', 1, 'G3'], ['D5', 1, null], ['C5', 4, 'C3'],
      ],
    },
    'xuan-ron-rang': {
      name: 'Xuân Rộn Ràng',
      bpm: 124,
      percussion: true,
      // [note, durationInSteps, bassNote]
      melody: [
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 2, 'G3'], ['E5', 1, 'C3'], ['D5', 1, null], ['C5', 2, 'G3'],
        ['A4', 1, 'A3'], ['C5', 1, null], ['D5', 2, 'E3'], ['C5', 1, 'G3'], ['A4', 1, null], ['G4', 2, 'D3'],
        ['E4', 1, 'C3'], ['G4', 1, null], ['A4', 1, 'G3'], ['C5', 1, null], ['D5', 2, 'A3'], ['E5', 2, 'E3'],
        ['G5', 1, 'C3'], ['E5', 1, null], ['D5', 1, 'G3'], ['C5', 1, null], ['D5', 4, 'G3'],

        ['E5', 1, 'C3'], ['G5', 1, null], ['A5', 2, 'A3'], ['G5', 1, 'E3'], ['E5', 1, null], ['D5', 2, 'G3'],
        ['C5', 1, 'A3'], ['D5', 1, null], ['E5', 2, 'E3'], ['D5', 1, 'G3'], ['C5', 1, null], ['A4', 2, 'D3'],
        ['G4', 1, 'C3'], ['A4', 1, null], ['C5', 1, 'G3'], ['E5', 1, null], ['D5', 1, 'A3'], ['C5', 1, null], ['A4', 1, 'E3'], ['G4', 1, null],
        ['A4', 2, 'G3'], ['G4', 1, null], ['E4', 1, null], ['C5', 4, 'C3'],
      ],
    },
    'khuc-giao-mua': {
      name: 'Khúc Giao Mùa',
      bpm: 92,
      percussion: false,
      melody: [
        ['E5', 2, 'C3'], ['D5', 1, null], ['C5', 1, 'G3'], ['A4', 2, 'A3'], ['G4', 2, 'E3'],
        ['A4', 2, 'D3'], ['C5', 1, null], ['D5', 1, 'G3'], ['E5', 4, 'C3'],
        ['G5', 2, 'C3'], ['E5', 1, null], ['D5', 1, 'G3'], ['C5', 2, 'A3'], ['D5', 2, 'E3'],
        ['C5', 2, 'G3'], ['A4', 2, 'D3'], ['G4', 4, 'G3'],

        ['C5', 2, 'A3'], ['D5', 1, null], ['E5', 1, 'E3'], ['G5', 2, 'C3'], ['A5', 2, 'A3'],
        ['G5', 2, 'E3'], ['E5', 1, null], ['D5', 1, 'G3'], ['C5', 4, 'C3'],
        ['D5', 2, 'D3'], ['C5', 1, null], ['A4', 1, 'G3'], ['G4', 2, 'E3'], ['A4', 2, 'A3'],
        ['C5', 4, 'C3'], ['G4', 2, 'G3'], ['C5', 2, 'C3'],
      ],
    },
  };

  let musicPlaying = false;
  let musicMasterGain = null;
  let musicTimerId = null;
  let musicStepIdx = 0;
  let nextNoteTime = 0;
  let customAudioEl = null;
  let customAudioUrl = null;
  let customAudioName = '';

  // YouTube direct iframe postMessage helper
  let ytAutoplayUnlockBound = false;

  function initYouTubeHandshake() {
    const iframe = document.getElementById('yt-player-iframe');
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        '*'
      );
    } catch (_) {
      // ignore
    }
  }

  function sendYouTubeCommand(func, args = []) {
    const iframe = document.getElementById('yt-player-iframe');
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }),
        '*'
      );
    } catch (_) {
      // ignore
    }
  }

  function bindAutoplayUnlock() {
    if (ytAutoplayUnlockBound) return;
    ytAutoplayUnlockBound = true;
    const unlock = () => {
      if (musicPlaying && (settings.musicTrack || 'youtube') === 'youtube') {
        sendYouTubeCommand('unMute');
        sendYouTubeCommand('setVolume', [Math.round(getMusicVolume() * 100)]);
        sendYouTubeCommand('playVideo');
      }
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      ytAutoplayUnlockBound = false;
    };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });
  }

  function getMusicVolume() {
    const vol = typeof settings.musicVolume === 'number' ? settings.musicVolume : 50;
    return Math.max(0, Math.min(1, vol / 100));
  }

  function ensureMusicMasterGain() {
    const ctx = getAudioContext();
    if (!ctx) return null;
    if (!musicMasterGain) {
      musicMasterGain = ctx.createGain();
      musicMasterGain.gain.setValueAtTime(getMusicVolume() * 0.45, ctx.currentTime);
      musicMasterGain.connect(ctx.destination);
    }
    return musicMasterGain;
  }

  function updateLiveMusicVolume() {
    const vol = getMusicVolume();
    if (musicMasterGain && audioCtx) {
      musicMasterGain.gain.setTargetAtTime(vol * 0.45, audioCtx.currentTime, 0.04);
    }
    if (customAudioEl) {
      customAudioEl.volume = vol;
    }
    if (musicPlaying && (settings.musicTrack || 'youtube') === 'youtube') {
      const pct = Math.round(vol * 100);
      initYouTubeHandshake();
      if (pct <= 0) {
        sendYouTubeCommand('mute');
      } else {
        sendYouTubeCommand('unMute');
        sendYouTubeCommand('setVolume', [pct]);
      }
    }
  }

  // Plucked Dan Tranh / Guzheng-like festive tone
  function schedulePluckNote(freq, startTime, duration, gainLevel = 0.24) {
    const ctx = getAudioContext();
    const master = ensureMusicMasterGain();
    if (!ctx || !master || !freq) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime); // subtle bright harmonic

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4200, freq * 5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 1.6), startTime + duration);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  // Soft warm accompaniment bass/pad
  function scheduleBassNote(freq, startTime, duration) {
    const ctx = getAudioContext();
    const master = ensureMusicMasterGain();
    if (!ctx || !master || !freq) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(master);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  // Gentle festive woodblock / clapper accent
  function scheduleWoodblock(startTime, isAccent) {
    const ctx = getAudioContext();
    const master = ensureMusicMasterGain();
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = isAccent ? 980 : 760;
    osc.frequency.setValueAtTime(baseFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, startTime + 0.045);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(isAccent ? 0.09 : 0.05, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.055);

    osc.connect(gain);
    gain.connect(master);
    osc.start(startTime);
    osc.stop(startTime + 0.06);
  }

  function runMusicScheduler() {
    if (!musicPlaying) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const trackKey = SPRING_TRACKS[settings.musicTrack] ? settings.musicTrack : 'long-phung-sum-vay';
    const track = SPRING_TRACKS[trackKey];
    const stepDuration = 60 / track.bpm / 2; // 8th note duration

    while (nextNoteTime < ctx.currentTime + 0.25) {
      const [noteName, steps, bassName] = track.melody[musicStepIdx];
      const dur = stepDuration * steps;

      if (noteName && NOTE_FREQ[noteName]) {
        schedulePluckNote(NOTE_FREQ[noteName], nextNoteTime, Math.max(0.28, dur * 1.15), 0.24);
      }
      if (bassName && NOTE_FREQ[bassName]) {
        scheduleBassNote(NOTE_FREQ[bassName], nextNoteTime, Math.max(0.45, dur * 1.6));
      }
      if (track.percussion) {
        scheduleWoodblock(nextNoteTime, musicStepIdx % 4 === 0);
      }

      nextNoteTime += dur;
      musicStepIdx = (musicStepIdx + 1) % track.melody.length;
    }
  }

  function updateMusicButtonUI() {
    if (btnMusic) {
      if (musicPlaying) {
        btnMusic.textContent = '🎶 Đang phát nhạc xuân';
        btnMusic.classList.add('btn-music-playing');
      } else {
        btnMusic.textContent = '🎵 Nhạc xuân';
        btnMusic.classList.remove('btn-music-playing');
      }
    }
    if (btnSettingsToggleMusic) {
      btnSettingsToggleMusic.textContent = musicPlaying ? '⏸️ Tắt nhạc' : '▶️ Bật nhạc';
    }
  }

  function isMobileDevice() {
    return (
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
    );
  }

  function parseYouTubeEmbedUrl(rawUrl, startMuted = false) {
    const fallbackId = 'uZrgNnSWN5s';
    let videoId = fallbackId;
    let listId = '';

    try {
      const url = new URL((rawUrl || DEFAULT_YOUTUBE_URL).trim());
      if (url.hostname.includes('youtu.be')) {
        videoId = url.pathname.replace(/^\//, '').split('/')[0] || fallbackId;
      } else if (url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.split('/embed/')[1]?.split('/')[0] || fallbackId;
      } else if (url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.split('/shorts/')[1]?.split('/')[0] || fallbackId;
      } else if (url.searchParams.get('v')) {
        videoId = url.searchParams.get('v');
      }
      listId = url.searchParams.get('list') || '';
    } catch (_) {
      const m = String(rawUrl || '').match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
      if (m) videoId = m[1];
    }

    const params = new URLSearchParams({
      autoplay: '1',
      mute: startMuted ? '1' : '0',
      loop: '1',
      playlist: videoId,
      enablejsapi: '1',
      playsinline: '1',
      fs: '0',
      rel: '0',
    });
    if (window.location.protocol !== 'file:') {
      params.set('origin', window.location.origin);
    }
    // Avoid YouTube Radio Mix (list=RD...) in embed URLs as they can trigger player errors
    if (listId && !listId.startsWith('RD')) {
      params.set('list', listId);
    }
    return {
      videoId,
      watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`,
    };
  }

  function startMusic(isAutoStart = false) {
    stopMusic(true);

    const trackKey = settings.musicTrack || 'youtube';

    if (trackKey === 'youtube') {
      // Trên điện thoại (iOS/Android/Zalo), nhúng YouTube tự phát dễ bị nhảy sang app/toàn màn hình YouTube.
      // Chuyển sang phát nhạc hòa tấu Long Phụng Sum Vầy tích hợp để không bao giờ bị văng khỏi trang!
      if (isMobileDevice()) {
        const ctx = getAudioContext();
        if (ctx) {
          ensureMusicMasterGain();
          updateLiveMusicVolume();
          musicPlaying = true;
          musicStepIdx = 0;
          nextNoteTime = ctx.currentTime + 0.05;
          musicTimerId = setInterval(runMusicScheduler, 80);
          runMusicScheduler();
          updateMusicButtonUI();
        }
        return;
      }

      const yt = parseYouTubeEmbedUrl(settings.youtubeUrl || DEFAULT_YOUTUBE_URL, isAutoStart);
      if (window.location.protocol === 'file:') {
        ytIframeWrapEl.innerHTML = `
          <div class="yt-file-warning">
            <p>Bạn đang mở trang bằng <code>file://</code> nên YouTube chặn phát nhúng (Lỗi 153).</p>
            <p>Bấm nút bên dưới để chuyển sang <strong>http://localhost:8080</strong> (hoặc chạy <strong>chay-web.bat</strong>) là nghe được nhạc YouTube ngay:</p>
            <div class="yt-file-actions">
              <a class="btn btn-sm btn-gold" href="http://localhost:8080">🎵 Mở localhost:8080</a>
              <a class="btn btn-sm btn-outline" href="${escapeAttr(yt.watchUrl)}" target="_blank" rel="noopener">Mở YouTube ↗</a>
            </div>
          </div>
        `;
      } else {
        ytIframeWrapEl.innerHTML = `<iframe id="yt-player-iframe" src="${escapeAttr(yt.embedUrl)}" title="Nhạc Xuân YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
        const iframe = document.getElementById('yt-player-iframe');
        if (iframe) {
          iframe.addEventListener('load', () => {
            initYouTubeHandshake();
            setTimeout(() => {
              initYouTubeHandshake();
              const pct = Math.round(getMusicVolume() * 100);
              if (pct <= 0) {
                sendYouTubeCommand('mute');
              } else {
                sendYouTubeCommand('unMute');
                sendYouTubeCommand('setVolume', [pct]);
              }
              sendYouTubeCommand('playVideo');
            }, 600);
          });
        }
        if (isAutoStart) {
          bindAutoplayUnlock();
        }
      }
      if (window.location.protocol === 'file:') {
        ytMiniPlayerEl.classList.remove('hidden', 'minimized', 'stealth');
        btnYtMinimize.textContent = '▾';
      } else {
        ytMiniPlayerEl.classList.remove('hidden', 'minimized');
        ytMiniPlayerEl.classList.add('stealth');
      }
      musicPlaying = true;
      updateMusicButtonUI();
      return;
    }

    if (trackKey === 'custom') {
      if (!customAudioEl) {
        showToast('Hãy chọn file nhạc từ máy trong mục Cài đặt nhé!');
        return;
      }
      customAudioEl.volume = getMusicVolume();
      customAudioEl.play().then(() => {
        musicPlaying = true;
        updateMusicButtonUI();
      }).catch(() => {
        showToast('Không thể phát file nhạc này.');
      });
      return;
    }

    const ctx = getAudioContext();
    if (!ctx) {
      showToast('Trình duyệt không hỗ trợ phát âm thanh.');
      return;
    }
    ensureMusicMasterGain();
    updateLiveMusicVolume();

    musicPlaying = true;
    musicStepIdx = 0;
    nextNoteTime = ctx.currentTime + 0.05;
    musicTimerId = setInterval(runMusicScheduler, 80);
    runMusicScheduler();
    updateMusicButtonUI();
  }

  function stopMusic(silent = false) {
    musicPlaying = false;
    if (musicTimerId) {
      clearInterval(musicTimerId);
      musicTimerId = null;
    }
    if (customAudioEl) {
      customAudioEl.pause();
    }
    if (ytIframeWrapEl) {
      ytIframeWrapEl.innerHTML = '';
    }
    if (ytMiniPlayerEl) {
      ytMiniPlayerEl.classList.add('hidden');
    }
    if (!silent) {
      updateMusicButtonUI();
    }
  }

  function toggleMusic() {
    if (musicPlaying) {
      stopMusic();
      showToast('Đã tắt nhạc xuân');
    } else {
      startMusic();
      if (musicPlaying) {
        const trackKey = settings.musicTrack || 'youtube';
        let label = 'Long Phụng Sum Vầy (YouTube)';
        if (trackKey === 'custom') {
          label = customAudioName || 'Nhạc của bạn';
        } else if (trackKey !== 'youtube') {
          label = SPRING_TRACKS[trackKey]?.name || 'Long Phụng Sum Vầy';
        }
        showToast(`🎶 Đang phát: ${label}`);
      }
    }
  }

  // --- Game Logic ---
  function buildEnvelopes() {
    const pool = [];
    settings.prizes.forEach((item) => {
      const count = Math.max(0, Math.min(100, Number(item.qty) || 0));
      for (let i = 0; i < count; i++) {
        pool.push(item.value);
      }
    });

    const shuffledPrizes = shuffleArray(pool);
    const shuffledSeals = shuffleArray(SEAL_WORDS);
    const shuffledSubs = shuffleArray(ENVELOPE_SUBTITLES);

    envelopes = shuffledPrizes.map((prize, idx) => ({
      id: idx + 1,
      prize,
      seal: shuffledSeals[idx % shuffledSeals.length],
      subtitle: shuffledSubs[idx % shuffledSubs.length],
      opened: false,
      winner: '',
    }));

    singlePicked = false;
    renderEnvelopes();
    updateStatus();
  }

  function renderEnvelopes(animateShuffle = false) {
    gridEl.innerHTML = '';

    const count = envelopes.length;
    let cols = 4;
    if (count <= 4) cols = Math.max(1, count);
    else if (count <= 6) cols = 3;
    else if (count <= 8) cols = 4;
    else if (count <= 10) cols = 5;
    else if (count <= 18) cols = 6;
    else if (count <= 40) cols = 8;
    else cols = 10;
    gridEl.style.setProperty('--cols', String(cols));
    gridEl.classList.toggle('dense', count > 20);

    envelopes.forEach((env, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'envelope';
      card.dataset.index = index;
      card.setAttribute(
        'aria-label',
        env.opened
          ? `Bao lì xì số ${index + 1} đã mở: ${formatPrizeDisplay(env.prize)}`
          : `Mở bao lì xì số ${index + 1} chữ ${env.seal}`
      );

      if (env.opened) {
        card.classList.add('opened');
        card.disabled = true;
      } else if (settings.mode === 'single' && singlePicked) {
        card.classList.add('locked');
        card.disabled = true;
      }

      if (animateShuffle && !env.opened) {
        card.classList.add('shuffling');
      }

      if (env.opened) {
        card.innerHTML = `
          <div class="envelope-seal"><span>${escapeHtml(env.seal)}</span></div>
          <div class="envelope-revealed-value">${escapeHtml(formatPrizeDisplay(env.prize))}</div>
        `;
      } else {
        card.innerHTML = `
          <div class="envelope-seal"><span>${escapeHtml(env.seal)}</span></div>
          <div class="envelope-label">${escapeHtml(env.subtitle)}</div>
          <div class="envelope-number">BAO SỐ ${index + 1}</div>
        `;
        card.addEventListener('click', () => handlePickEnvelope(index, card));
      }

      gridEl.appendChild(card);
    });
  }

  function updateStatus() {
    const remaining = envelopes.filter((e) => !e.opened).length;
    if (remainingStatusEl) {
      remainingStatusEl.innerHTML = `Còn lại: <strong>${remaining}</strong> / ${envelopes.length} bao lì xì`;
    }
    if (modeStatusEl) {
      modeStatusEl.innerHTML =
        settings.mode === 'single'
          ? 'Chế độ: <strong>Bốc 1 bao duy nhất</strong>'
          : 'Chế độ: <strong>Bốc nhiều lượt</strong>';
    }
    if (historyCountEl) {
      historyCountEl.textContent = history.length;
    }
  }

  function handlePickEnvelope(index, cardEl) {
    const env = envelopes[index];
    if (!env || env.opened || isRevealing) return;
    if (settings.mode === 'single' && singlePicked) return;

    isRevealing = true;
    const playerName = `Lượt #${history.length + 1}`;
    if (settings.mode === 'single') {
      singlePicked = true;
    } else {
      env.opened = true;
      env.winner = playerName;
    }

    cardEl.classList.add('opening');

    const numericVal = parseNumericValue(env.prize);
    const maxNumeric = Math.max(
      0,
      ...envelopes.map((e) => parseNumericValue(e.prize) || 0)
    );
    const isBigPrize = (numericVal !== null && numericVal >= 200000) || (numericVal !== null && numericVal === maxNumeric && maxNumeric > 0);

    // Save to history
    history.unshift({
      id: Date.now(),
      player: playerName,
      prize: env.prize,
      numeric: numericVal,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    });
    saveHistoryToStorage();
    updateStatus();

    // Show suspenseful shaking envelope in the center
    suspenseSealTextEl.textContent = env.seal;
    suspenseEnvelopeEl.classList.remove('burst');
    // Force reflow to restart shake animation cleanly every time
    void suspenseEnvelopeEl.offsetWidth;
    openModal(suspenseModal);

    setTimeout(() => {
      suspenseEnvelopeEl.classList.add('burst');
      playWinSound(isBigPrize);
      launchFireworks(isBigPrize ? 5 : 2);
    }, 1250);

    setTimeout(() => {
      closeModal(suspenseModal);
      suspenseEnvelopeEl.classList.remove('burst');
      isRevealing = false;
      if (settings.mode !== 'single') {
        renderEnvelopes();
      }
      showResultModal(env, playerName, isBigPrize);
    }, 1520);
  }

  function showResultModal(env, playerName, isBigPrize) {
    resultBadgeEl.textContent = isBigPrize ? '🔥 ĐẠI LỘC ĐẦU XUÂN 🔥' : '🎉 CHÚC MỪNG NĂM MỚI 🎉';
    resultPlayerEl.textContent = '';
    resultAmountEl.textContent = formatPrizeDisplay(env.prize);
    const randomWish = NEW_YEAR_WISHES[Math.floor(Math.random() * NEW_YEAR_WISHES.length)];
    resultWishEl.textContent = randomWish;
    openModal(resultModal);
  }

  function shuffleUnopened() {
    const unopened = envelopes.filter((e) => !e.opened);
    if (unopened.length <= 1) {
      showToast('Không đủ bao chưa mở để xáo trộn!');
      return;
    }

    const shuffledPrizes = shuffleArray(unopened.map((e) => e.prize));
    const shuffledSeals = shuffleArray(unopened.map((e) => e.seal));
    let ptr = 0;
    envelopes.forEach((e) => {
      if (!e.opened) {
        e.prize = shuffledPrizes[ptr];
        e.seal = shuffledSeals[ptr];
        ptr++;
      }
    });

    playShuffleSound();
    renderEnvelopes(true);
    showToast('Đã xáo trộn các phong bao lì xì!');
  }

  // --- Modals ---
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  // --- Settings UI ---
  function renderSettingsModal() {
    settingModeEl.value = settings.mode;
    settingNewPasswordEl.value = '';
    settingMusicTrackEl.value = settings.musicTrack || 'youtube';
    settingYoutubeUrlEl.value = settings.youtubeUrl || DEFAULT_YOUTUBE_URL;
    const vol = typeof settings.musicVolume === 'number' ? settings.musicVolume : 55;
    settingMusicVolumeEl.value = vol;
    musicVolumeLabelEl.textContent = `${vol}%`;
    customMusicNameEl.textContent = customAudioName
      ? `Đã chọn: ${customAudioName}`
      : 'Chưa chọn file nào';
    updateMusicButtonUI();

    prizeListEl.innerHTML = '';
    settings.prizes.forEach((item) => addPrizeRow(item.value, item.qty));
    updateSettingsPreview();
  }

  function addPrizeRow(value = '', qty = 1) {
    const row = document.createElement('div');
    row.className = 'prize-row';
    row.innerHTML = `
      <input type="text" class="prize-value-input" placeholder="VD: 50000 hoặc Trà sữa" value="${escapeAttr(value)}" />
      <input type="number" class="prize-qty-input" min="1" max="100" value="${Number(qty) || 1}" title="Số lượng bao" />
      <button type="button" class="btn-remove-row" title="Xóa dòng">✕</button>
    `;

    row.querySelector('.prize-value-input').addEventListener('input', updateSettingsPreview);
    row.querySelector('.prize-qty-input').addEventListener('input', updateSettingsPreview);
    row.querySelector('.btn-remove-row').addEventListener('click', () => {
      row.remove();
      updateSettingsPreview();
    });

    prizeListEl.appendChild(row);
    updateSettingsPreview();
  }

  function collectSettingsFromUI() {
    const rows = Array.from(prizeListEl.querySelectorAll('.prize-row'));
    const prizes = [];
    rows.forEach((row) => {
      const value = row.querySelector('.prize-value-input').value.trim();
      const qty = Math.max(0, Math.min(100, parseInt(row.querySelector('.prize-qty-input').value, 10) || 0));
      if (value && qty > 0) {
        prizes.push({ value, qty });
      }
    });
    const newPass = (settingNewPasswordEl.value || '').trim();
    return {
      mode: settingModeEl.value === 'single' ? 'single' : 'multi',
      settingsPassword: newPass || settings.settingsPassword || '2027',
      musicTrack: settingMusicTrackEl.value || 'youtube',
      youtubeUrl: (settingYoutubeUrlEl.value || '').trim() || DEFAULT_YOUTUBE_URL,
      musicVolume: parseInt(settingMusicVolumeEl.value, 10) || 0,
      prizes,
    };
  }

  function updateSettingsPreview() {
    const draft = collectSettingsFromUI();
    let totalCount = 0;
    let totalMoney = 0;
    draft.prizes.forEach((p) => {
      totalCount += p.qty;
      const num = parseNumericValue(p.value);
      if (num !== null) totalMoney += num * p.qty;
    });
    totalEnvelopesPreviewEl.textContent = totalCount;
    totalMoneyPreviewEl.textContent = totalMoney.toLocaleString('vi-VN') + 'đ';
  }

  // --- History UI ---
  function renderHistoryModal() {
    historyTotalCountEl.textContent = history.length;
    const totalMoney = history.reduce((sum, item) => sum + (item.numeric || 0), 0);
    historyTotalAmountEl.textContent = totalMoney.toLocaleString('vi-VN') + 'đ';

    if (history.length === 0) {
      historyListEl.innerHTML = '<p class="empty-state">Chưa có ai bốc lì xì. Hãy chọn một bao nhé!</p>';
      return;
    }

    historyListEl.innerHTML = history
      .map(
        (item) => `
          <div class="history-item">
            <div class="history-item-left">
              <span class="history-item-name">🧧 ${escapeHtml(item.player)}</span>
              <span class="history-item-time">${escapeHtml(item.time)}</span>
            </div>
            <div class="history-item-prize">${escapeHtml(formatPrizeDisplay(item.prize))}</div>
          </div>
        `
      )
      .join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  // --- Event Listeners ---
  function setToolbarOpen(open) {
    if (!toolbarDrawerEl || !btnToggleToolbar) return;
    toolbarDrawerEl.classList.toggle('hidden', !open);
    btnToggleToolbar.classList.toggle('active', open);
    btnToggleToolbar.setAttribute('aria-expanded', String(open));
  }

  if (btnToggleToolbar && toolbarDrawerEl) {
    btnToggleToolbar.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = toolbarDrawerEl.classList.contains('hidden');
      setToolbarOpen(isHidden);
    });

    document.addEventListener('click', (e) => {
      if (
        !toolbarDrawerEl.classList.contains('hidden') &&
        !toolbarDrawerEl.contains(e.target) &&
        e.target !== btnToggleToolbar
      ) {
        setToolbarOpen(false);
      }
    });
  }

  btnShuffle.addEventListener('click', () => {
    shuffleUnopened();
    setToolbarOpen(false);
  });

  btnReset.addEventListener('click', () => {
    buildEnvelopes();
    playShuffleSound();
    setToolbarOpen(false);
    showToast('Đã đặt lại tất cả phong bao lì xì!');
  });

  if (btnMusic) {
    btnMusic.addEventListener('click', toggleMusic);
  }

  btnYtMinimize.addEventListener('click', () => {
    const isMin = ytMiniPlayerEl.classList.toggle('minimized');
    btnYtMinimize.textContent = isMin ? '▴' : '▾';
  });

  btnYtClose.addEventListener('click', () => {
    stopMusic();
    showToast('Đã tắt nhạc xuân');
  });

  if (btnSound) {
    btnSound.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      btnSound.textContent = soundEnabled ? '🔊' : '🔇';
      showToast(soundEnabled ? 'Đã bật hiệu ứng âm thanh' : 'Đã tắt hiệu ứng âm thanh');
    });
  }

  settingMusicVolumeEl.addEventListener('input', () => {
    const vol = parseInt(settingMusicVolumeEl.value, 10) || 0;
    musicVolumeLabelEl.textContent = `${vol}%`;
    settings.musicVolume = vol;
    updateLiveMusicVolume();
  });

  if (btnSettingsToggleMusic) {
    btnSettingsToggleMusic.addEventListener('click', toggleMusic);
  }

  customMusicFileEl.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    customAudioUrl = URL.createObjectURL(file);
    customAudioName = file.name;
    if (customAudioEl) {
      customAudioEl.pause();
    }
    customAudioEl = new Audio(customAudioUrl);
    customAudioEl.loop = true;
    customAudioEl.volume = getMusicVolume();
    customMusicNameEl.textContent = `Đã chọn: ${file.name}`;
    settingMusicTrackEl.value = 'custom';
    settings.musicTrack = 'custom';
    if (musicPlaying) {
      startMusic();
    }
    showToast(`Đã tải nhạc: ${file.name}`);
  });

  function closeResultModal() {
    if (resultModal.classList.contains('hidden')) return;
    closeModal(resultModal);
    if (settings.mode === 'single') {
      buildEnvelopes();
      renderEnvelopes(true);
    }
  }

  btnCloseResult.addEventListener('click', closeResultModal);

  btnSettings.addEventListener('click', () => {
    setToolbarOpen(false);
    settingsPasswordInput.value = '';
    passwordErrorEl.classList.add('hidden');
    openModal(passwordModal);
    setTimeout(() => settingsPasswordInput.focus(), 50);
  });

  passwordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const expected = settings.settingsPassword || '2027';
    if (settingsPasswordInput.value === expected) {
      closeModal(passwordModal);
      renderSettingsModal();
      openModal(settingsModal);
    } else {
      passwordErrorEl.classList.remove('hidden');
      settingsPasswordInput.select();
    }
  });

  btnAddPrize.addEventListener('click', () => {
    addPrizeRow('50000', 1);
  });

  btnResetDefault.addEventListener('click', () => {
    settings = structuredClone(DEFAULT_SETTINGS);
    renderSettingsModal();
  });

  btnSaveSettings.addEventListener('click', () => {
    const draft = collectSettingsFromUI();
    const totalCount = draft.prizes.reduce((s, p) => s + p.qty, 0);
    if (totalCount === 0) {
      showToast('Vui lòng thêm ít nhất 1 mệnh giá có số lượng > 0!');
      return;
    }
    if (totalCount > 100) {
      showToast('Tối đa 100 bao lì xì nhé!');
      return;
    }
    const prevTrack = settings.musicTrack;
    const prevYtUrl = settings.youtubeUrl;
    settings = draft;
    saveSettingsToStorage();
    updateLiveMusicVolume();
    if (prevTrack !== settings.musicTrack || prevYtUrl !== settings.youtubeUrl) {
      startMusic(false);
    }
    closeModal(settingsModal);
    buildEnvelopes();
    showToast('Đã lưu cài đặt và tạo bộ bao mới!');
  });

  btnHistory.addEventListener('click', () => {
    setToolbarOpen(false);
    renderHistoryModal();
    openModal(historyModal);
  });

  btnClearHistory.addEventListener('click', () => {
    if (history.length === 0) return;
    history = [];
    saveHistoryToStorage();
    updateStatus();
    renderHistoryModal();
    showToast('Đã xóa lịch sử bốc lì xì!');
  });

  btnCopyHistory.addEventListener('click', async () => {
    if (history.length === 0) {
      showToast('Chưa có kết quả để sao chép!');
      return;
    }
    const totalMoney = history.reduce((sum, item) => sum + (item.numeric || 0), 0);
    const lines = [
      '🧧 KẾT QUẢ BỐC LÌ XÌ ĐẦU XUÂN 🧧',
      ...history.map((h, i) => `${i + 1}. ${h.player}: ${formatPrizeDisplay(h.prize)} (${h.time})`),
      `Tổng cộng: ${history.length} bao · ${totalMoney.toLocaleString('vi-VN')}đ`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Đã sao chép kết quả vào bộ nhớ tạm!');
    } catch (_) {
      showToast('Không thể sao chép tự động trên trình duyệt này.');
    }
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close');
      const modal = document.getElementById(targetId);
      if (modal) closeModal(modal);
    });
  });

  resultModal.querySelector('.modal-backdrop').addEventListener('click', closeResultModal);

  [passwordModal, settingsModal, historyModal].forEach((modal) => {
    modal.querySelector('.modal-backdrop').addEventListener('click', () => {
      closeModal(modal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeResultModal();
      closeModal(passwordModal);
      closeModal(settingsModal);
      closeModal(historyModal);
      setToolbarOpen(false);
    }
  });

  // --- Canvas FX: Ambient Blossoms + Celebration Fireworks ---
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const petals = [];
  const sparks = [];

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createPetal(randomY = false) {
    const isMai = Math.random() > 0.4;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -15,
      size: 4 + Math.random() * 6,
      speedY: 0.6 + Math.random() * 1.1,
      speedX: -0.4 + Math.random() * 0.8,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      color: isMai ? '#ffd84d' : '#ff9eb5',
      alpha: 0.45 + Math.random() * 0.45,
    };
  }

  function initPetals() {
    petals.length = 0;
    const count = Math.min(34, Math.max(14, Math.floor(width / 42)));
    for (let i = 0; i < count; i++) {
      petals.push(createPetal(true));
    }
  }

  function launchFireworks(bursts = 3) {
    const colors = ['#ffe47a', '#ff5252', '#ffd700', '#ff9eb5', '#ffffff'];
    for (let b = 0; b < bursts; b++) {
      setTimeout(() => {
        const cx = width * (0.2 + Math.random() * 0.6);
        const cy = height * (0.18 + Math.random() * 0.38);
        const count = 36;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
          const speed = 2.2 + Math.random() * 4.8;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.014 + Math.random() * 0.014,
            size: 2.5 + Math.random() * 3,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
      }, b * 220);
    }
  }

  function animateFX() {
    ctx.clearRect(0, 0, width, height);

    // Draw falling blossoms
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.x += p.speedX + Math.sin(p.angle) * 0.35;
      p.y += p.speedY;
      p.angle += p.spin;

      if (p.y > height + 20) {
        petals[i] = createPetal(false);
        continue;
      }
      if (p.x > width + 20) p.x = -20;
      if (p.x < -20) p.x = width + 20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw firework sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.06; // gravity
      s.vx *= 0.985;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animateFX);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    initPetals();
  });

  // Init
  resizeCanvas();
  initPetals();
  animateFX();
  buildEnvelopes();

  // Tự động phát nhạc khi mở trang qua HTTP/HTTPS
  if (window.location.protocol !== 'file:' && (settings.musicTrack || 'youtube') === 'youtube') {
    if (isMobileDevice()) {
      // Trên điện thoại: đợi lần chạm đầu tiên rồi phát nhạc hòa tấu Long Phụng Sum Vầy (không bao giờ nhảy sang YouTube)
      const startMobileMusic = () => {
        if (!musicPlaying) {
          startMusic(true);
        }
      };
      document.addEventListener('pointerdown', startMobileMusic, { once: true });
    } else {
      startMusic(true);
    }
  }
})();
