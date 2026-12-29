/**
 * SharedAudio - Trình phát MP3 dùng chung cho Global Success Online
 * - Ưu tiên MP3 từ audio/lop5/manifest.json (phát qua 1 <audio> duy nhất để ổn định trên mobile)
 * - Tự tính độ sâu thư mục (depth = 3 cho exercises/lop5/u{i}/, 2 cho games/, 0 cho gốc)
 * - Fallback sang window.speechSynthesis khi thiếu file hoặc bị chặn autoplay
 */
(function (global) {
  const MANIFEST_REL = "audio/lop5/manifest.json";

  let player = null;
  let unlocked = false;
  let manifestCache = null;
  let manifestPromise = null;
  let currentToken = 0;

  function slugKey(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 60);
  }

  function detectDepth() {
    if (global.GameBridge && typeof global.GameBridge.getExerciseDepth === "function") {
      const p = String(global.location.pathname || "").replace(/\\/g, "/");
      if (/\/exercises\/lop\d+\/u\d+\//.test(p)) return 3;
      if (/\/games\//.test(p)) return 2;
      return 0;
    }
    const p = String(global.location.pathname || "").replace(/\\/g, "/");
    if (/\/exercises\/lop\d+\/u\d+\//.test(p)) return 3;
    if (/\/games\//.test(p)) return 2;
    return 0;
  }

  function resolveUrl(relPath, depth = detectDepth()) {
    if (!relPath) return "";
    if (/^(https?:|data:|blob:|\/|\.\.\/)/i.test(relPath)) return relPath;
    if (global.GameBridge && typeof global.GameBridge.resolveAssetPath === "function") {
      return global.GameBridge.resolveAssetPath(relPath, depth);
    }
    return "../".repeat(Math.max(0, depth)) + relPath.replace(/^\.?\//, "");
  }

  function ensurePlayer() {
    if (!player) {
      player = new Audio();
      player.preload = "auto";
      player.playsInline = true;
      player.setAttribute("playsinline", "");
      player.setAttribute("webkit-playsinline", "");
    }
    return player;
  }

  function unlock() {
    if (unlocked) return;
    const el = ensurePlayer();
    const prevMuted = el.muted;
    el.muted = true;
    const p = el.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        el.pause();
        el.currentTime = 0;
        el.muted = prevMuted;
        unlocked = true;
      }).catch(() => {
        el.muted = prevMuted;
      });
    } else {
      el.muted = prevMuted;
    }
  }

  async function loadManifest(depth = detectDepth()) {
    if (manifestCache) return manifestCache;
    if (manifestPromise) return manifestPromise;

    const url = resolveUrl(MANIFEST_REL, depth);
    manifestPromise = fetch(url, { cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        manifestCache = data && typeof data === "object" ? data : {};
        return manifestCache;
      })
      .catch(() => {
        manifestCache = {};
        return manifestCache;
      })
      .finally(() => {
        manifestPromise = null;
      });

    return manifestPromise;
  }

  function getManifestPath(unit, key) {
    if (!manifestCache) return "";
    const uKey = String(unit || "").startsWith("u") ? String(unit) : `u${unit}`;
    const unitMap = manifestCache[uKey];
    if (!unitMap || typeof unitMap !== "object") return "";
    if (key && unitMap[key]) return unitMap[key];
    const slug = slugKey(key);
    return slug && unitMap[slug] ? unitMap[slug] : "";
  }

  function stop() {
    currentToken += 1;
    if (player) {
      try {
        player.pause();
        player.currentTime = 0;
      } catch (_) {}
    }
    try {
      global.speechSynthesis?.cancel();
    } catch (_) {}
  }

  function playHtmlAudio(src, token) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(false);
        return;
      }
      const el = ensurePlayer();
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(ok);
      };
      const onEnded = () => done(true);
      const onError = () => done(false);
      const cleanup = () => {
        el.removeEventListener("ended", onEnded);
        el.removeEventListener("error", onError);
      };

      el.addEventListener("ended", onEnded, { once: true });
      el.addEventListener("error", onError, { once: true });

      try {
        el.pause();
        el.src = src;
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (token !== currentToken) done(false);
          }).catch(() => done(false));
        }
      } catch (_) {
        done(false);
      }
    });
  }

  function speakTts(text, token, rate = 0.92) {
    return new Promise((resolve) => {
      if (!text || !("speechSynthesis" in global)) {
        resolve(false);
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-US";
        utter.rate = rate;
        utter.onend = () => resolve(token === currentToken);
        utter.onerror = () => resolve(false);
        global.speechSynthesis.speak(utter);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function speak(text, mp3Candidates = [], options = {}) {
    unlock();
    const token = ++currentToken;
    const depth = options.depth ?? detectDepth();
    try { global.speechSynthesis?.cancel(); } catch (_) {}

    const candidates = (Array.isArray(mp3Candidates) ? mp3Candidates : [])
      .filter(Boolean)
      .map((src) => resolveUrl(src, depth));

    for (const src of candidates) {
      if (token !== currentToken) return "cancelled";
      const ok = await playHtmlAudio(src, token);
      if (ok) return "mp3";
    }

    if (text && options.allowTts !== false && token === currentToken) {
      const okTts = await speakTts(text, token, options.rate ?? 0.92);
      if (okTts) return "tts";
    }
    return "none";
  }

  async function playUnitAudio(unit, key, fallbackText = "", options = {}) {
    unlock();
    const depth = options.depth ?? detectDepth();
    await loadManifest(depth);

    const uNum = String(unit || "").replace(/^u/i, "");
    const relFromManifest = getManifestPath(uNum, key || fallbackText);
    const slug = slugKey(key || fallbackText);
    const candidates = [
      relFromManifest,
      key ? `audio/lop5/u${uNum}/${key}.mp3` : "",
      slug ? `audio/lop5/u${uNum}/${slug}.mp3` : "",
      ...(Array.isArray(options.extraCandidates) ? options.extraCandidates : [])
    ];

    return speak(fallbackText || key, candidates, { ...options, depth });
  }

  // Mở khóa audio ở cú chạm đầu tiên trên điện thoại/máy tính bảng
  global.addEventListener("pointerdown", unlock, { once: true, passive: true });
  global.addEventListener("touchstart", unlock, { once: true, passive: true });

  global.SharedAudio = Object.freeze({
    loadManifest,
    resolveUrl,
    unlock,
    stop,
    speak,
    playUnitAudio
  });
})(window);