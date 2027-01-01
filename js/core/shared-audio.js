(function () {
  "use strict";

  const CACHE_PREFIX = "GS_AUDIO_MANIFEST_lop";
  const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24h

  const manifestDataByGrade = {};
  const manifestPromiseByGrade = {};
  let activeAudio = null;
  let audioMode = "mp3";
  let lastPlayKey = "";
  let lastPlayAt = 0;

  function parseGrade(gradeOverride) {
    if (gradeOverride !== undefined && gradeOverride !== null && gradeOverride !== "") {
      const m = String(gradeOverride).match(/([1-5])/);
      if (m) return Number(m[1]);
    }
    const pathMatch = window.location.pathname.match(/\/lop([1-5])\//i);
    if (pathMatch) return Number(pathMatch[1]);
    return 1;
  }

  function getCacheKey(grade) {
    return `${CACHE_PREFIX}${grade}`;
  }

  function getRepoRootUrl() {
    const url = new URL(window.location.href);
    const markers = ["/exercises/", "/audio/", "/js/"];
    for (const marker of markers) {
      const idx = url.pathname.indexOf(marker);
      if (idx !== -1) {
        url.pathname = url.pathname.slice(0, idx + 1);
        url.search = "";
        url.hash = "";
        return url;
      }
    }
    url.pathname = "/";
    url.search = "";
    url.hash = "";
    return url;
  }

  function normalizeKey(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/['’]/g, "_")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function normalizeUnit(unitOverride) {
    if (unitOverride === undefined || unitOverride === null || unitOverride === "") {
      return detectUnitKey();
    }
    const raw = String(unitOverride).trim().toLowerCase();
    if (/^\d+$/.test(raw)) return `u${raw}`;
    return raw;
  }

  function detectUnitKey() {
    const path = window.location.pathname.toLowerCase();
    const reviewMatch = path.match(/review([1-4])/);
    if (reviewMatch) return `review${reviewMatch[1]}`;
    const unitMatch = path.match(/\/u(\d+)[/-]/);
    if (unitMatch) return `u${unitMatch[1]}`;
    return null;
  }

  function readCachedManifest(grade) {
    try {
      const raw = window.localStorage.getItem(getCacheKey(grade));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data || Date.now() - parsed.ts > CACHE_TTL_MS) {
        return null;
      }
      return parsed.data;
    } catch (_) {
      return null;
    }
  }

  function writeCachedManifest(grade, data) {
    try {
      window.localStorage.setItem(
        getCacheKey(grade),
        JSON.stringify({ ts: Date.now(), data })
      );
    } catch (_) {}
  }

  async function loadManifest(_unitOrGrade, gradeOverride) {
    const grade = parseGrade(gradeOverride !== undefined ? gradeOverride : _unitOrGrade);
    if (manifestDataByGrade[grade]) return manifestDataByGrade[grade];
    if (manifestPromiseByGrade[grade]) return manifestPromiseByGrade[grade];

    if (window.location.protocol === "file:") {
      manifestDataByGrade[grade] = readCachedManifest(grade) || {};
      return manifestDataByGrade[grade];
    }

    const cached = readCachedManifest(grade);
    const root = getRepoRootUrl();
    const manifestUrl = new URL(`audio/lop${grade}/manifest.json`, root).toString();

    manifestPromiseByGrade[grade] = fetch(manifestUrl, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === "object") {
          manifestDataByGrade[grade] = data;
          writeCachedManifest(grade, data);
          return data;
        }
        manifestDataByGrade[grade] = cached || {};
        return manifestDataByGrade[grade];
      })
      .catch(() => {
        manifestDataByGrade[grade] = cached || {};
        return manifestDataByGrade[grade];
      })
      .finally(() => {
        delete manifestPromiseByGrade[grade];
      });

    return manifestPromiseByGrade[grade];
  }

  function resolveMp3Url(keyOrText, unitOverride, gradeOverride) {
    const grade = parseGrade(gradeOverride);
    const manifestData = manifestDataByGrade[grade];
    if (!manifestData) return null;

    const unit = normalizeUnit(unitOverride);
    const key = normalizeKey(keyOrText);
    if (!key) return null;

    const root = getRepoRootUrl();

    if (unit && manifestData[unit] && manifestData[unit][key]) {
      return new URL(manifestData[unit][key], root).toString();
    }

    return null;
  }

  function stopCurrent() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function speakTts(text) {
    if (!("speechSynthesis" in window) || !text) return Promise.resolve(false);
    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-US";
        utter.rate = 0.92;
        utter.volume = 0.7;
        utter.onend = () => resolve(true);
        utter.onerror = () => resolve(false);
        window.speechSynthesis.speak(utter);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function play(keyOrText, options = {}) {
    const {
      unit = null,
      grade = null,
      fallbackText = typeof keyOrText === "string" ? keyOrText : "",
      allowTts = false,
    } = options;

    const resolvedGrade = parseGrade(grade);
    const resolvedUnit = normalizeUnit(unit);
    const key = normalizeKey(keyOrText);
    const dedupeKey = `${resolvedGrade}:${resolvedUnit || ""}:${key}`;
    const now = Date.now();
    if (key && dedupeKey === lastPlayKey && now - lastPlayAt < 250) {
      return false;
    }
    lastPlayKey = dedupeKey;
    lastPlayAt = now;

    stopCurrent();
    await loadManifest(null, resolvedGrade);

    const mp3Url = resolveMp3Url(keyOrText, resolvedUnit, resolvedGrade);
    if (mp3Url) {
      let failReason = "";
      const played = await new Promise((resolve) => {
        const audio = new Audio(mp3Url);
        audio.volume = 0.8;
        activeAudio = audio;
        audio.onended = () => {
          if (activeAudio === audio) activeAudio = null;
          resolve(true);
        };
        audio.onerror = () => {
          if (activeAudio === audio) activeAudio = null;
          failReason = "audio.onerror";
          resolve(false);
        };
        audio.play().catch((err) => {
          if (activeAudio === audio) activeAudio = null;
          failReason = (err && err.message) || "play() rejected";
          resolve(false);
        });
      });
      if (played) return true;
      console.warn("[audio-warn]", {
        grade: resolvedGrade,
        unit: resolvedUnit,
        key,
        mp3Url,
        reason: failReason || "playback failed",
      });
    } else {
      console.warn("[audio-warn]", {
        grade: resolvedGrade,
        unit: resolvedUnit,
        key,
        mp3Url: null,
        reason: "missing in manifest",
      });
    }

    if (allowTts === true && fallbackText) {
      return speakTts(fallbackText);
    }
    return false;
  }

  function playUnitAudio(unit, key, text, options = {}) {
    const target = key || text;
    if (!target) return Promise.resolve(false);
    return play(target, {
      unit,
      grade: options.grade,
      fallbackText: text || key || "",
      allowTts: options.allowTts,
    }).catch(() => false);
  }

  function setMode(mode) {
    if (mode) audioMode = String(mode);
  }

  function clearCache(gradeOverride) {
    if (gradeOverride !== undefined && gradeOverride !== null && gradeOverride !== "") {
      const grade = parseGrade(gradeOverride);
      delete manifestDataByGrade[grade];
      try {
        window.localStorage.removeItem(getCacheKey(grade));
      } catch (_) {}
      return;
    }

    for (const k of Object.keys(manifestDataByGrade)) {
      delete manifestDataByGrade[k];
    }
    try {
      const toRemove = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) {
          toRemove.push(key);
        }
      }
      for (const key of toRemove) {
        window.localStorage.removeItem(key);
      }
    } catch (_) {}
  }

  const initialGrade = parseGrade();
  loadManifest(null, initialGrade).catch(() => {});

  window.SharedAudio = {
    grade: initialGrade,
    cacheKey: getCacheKey(initialGrade),
    ttsEnabled: false,
    allowTts: false,
    getMode: () => audioMode,
    setMode,
    loadManifest,
    resolveMp3Url,
    play,
    playUnitAudio,
    stop: stopCurrent,
    clearCache,
  };

  window.playSmartAudio = function (textOrKey, opts) {
    const options =
      opts && typeof opts === "object" ? Object.assign({}, opts) : {};
    if (options.allowTts === undefined) {
      options.allowTts = true;
    }
    return window.SharedAudio.play(textOrKey, options).catch(() => false);
  };
})();
