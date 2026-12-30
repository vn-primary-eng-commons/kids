/**
 * GameBridge - Cầu nối chuẩn hóa dữ liệu Unit / Studio <-> Mini-Games Iframe
 * Hỗ trợ đầy đủ tất cả các khối Lớp 1–5 và tất cả các Unit
 *  - Schema câu hỏi thống nhất: { id, type, text, options, correct, answer, audio, image, unit }
 *  - Adapter tự động cho dữ liệu unit1.js..unit20.js, Studio, game mẫu cũ
 *  - Quản lý game tự tạo từ Game Studio (localStorage)
 *  - Kho media cục bộ IndexedDB (ảnh/audio dung lượng lớn không làm tràn localStorage)
 */
(function (global) {
  const ACTIVE_PAYLOAD_KEY = "gs_active_game_payload_v1";
  const CUSTOM_GAMES_KEY = "gs_custom_games_v1";
  const STUDIO_SETS_KEY = "gs_studio_sets_v1";
  const IDB_NAME = "gs_media_db_v1";
  const IDB_STORE = "media";
  const IDB_PREFIX = "idb:";
  const LETTERS = ["A", "B", "C", "D"];

  const GAME_TEMPLATES = Object.freeze([
    {
      id: "race-game",
      title: "Treasure Hunt (Board Game)",
      shortTitle: "Treasure Hunt",
      icon: "🏴‍☠️",
      file: "games/race-game.html",
      category: "sentence",
      skillLabel: "Mẫu câu & Ngữ pháp",
      players: "2 Đội (Mèo & Chuột)",
      description: "Đổ xúc xắc, vượt thử thách kho báu với trắc nghiệm, điền từ, sắp xếp câu và Đúng/Sai."
    },
    {
      id: "supermarket-quiz",
      title: "Supermarket Quiz (4 Đội Bấm Chuông)",
      shortTitle: "Supermarket Quiz",
      icon: "🛒",
      file: "games/supermarket-quiz.html",
      category: "both",
      skillLabel: "Từ vựng & Mẫu câu",
      players: "4 Đội thi đấu",
      description: "Bấm chuông giành quyền trả lời cho 4 đội, hỗ trợ trắc nghiệm, Đúng/Sai & điền khuyết."
    },
    {
      id: "memory-match",
      title: "Memory Match (Lật Thẻ Hình - Chữ)",
      shortTitle: "Memory Match",
      icon: "🃏",
      file: "games/memory-match.html",
      category: "vocab",
      skillLabel: "Từ vựng & Phát âm",
      players: "2 Đội (Team A & B)",
      description: "Lật cặp thẻ từ vựng - nghĩa / hình ảnh, tự động đọc phát âm tiếng Anh."
    },
    {
      id: "music-box",
      title: "Music Box (Passing The Ball)",
      shortTitle: "Music Box",
      icon: "🎵",
      file: "games/music-box.html",
      category: "both",
      skillLabel: "Hoạt náo lớp học",
      players: "Cả lớp",
      description: "Phát nhạc ngẫu nhiên dừng 5–15 giây để học sinh chuyền bóng và trả lời câu hỏi."
    }
  ]);

  /* ================== MEDIA / PATH HELPERS ================== */

  function isIdbRef(ref) {
    return typeof ref === "string" && ref.startsWith(IDB_PREFIX);
  }

  function resolveAssetPath(ref, depthOrSubdir = 1) {
    if (!ref || typeof ref !== "string") return "";
    const trimmed = ref.trim();
    if (!trimmed) return "";
    if (/^(https?:|data:|blob:|idb:|\/|\.\.\/)/i.test(trimmed)) return trimmed;
    const clean = trimmed.replace(/^\.?\//, "");
    const depth = typeof depthOrSubdir === "boolean"
      ? (depthOrSubdir ? 1 : 0)
      : Math.max(0, Number(depthOrSubdir) || 0);
    return "../".repeat(depth) + clean;
  }

  function getExerciseDepth(grade = 5) {
    return grade ? 3 : 0;
  }

  function openMediaDB() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) {
        reject(new Error("Trình duyệt không hỗ trợ IndexedDB"));
        return;
      }
      const req = global.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("Không mở được IndexedDB"));
    });
  }

  async function saveMediaFile(fileOrBlob, meta = {}) {
    const key = meta.key || `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const size = fileOrBlob.size || 0;
    const name = meta.name || fileOrBlob.name || key;
    const mime = fileOrBlob.type || meta.mime || "application/octet-stream";

    try {
      const db = await openMediaDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put({
          key,
          blob: fileOrBlob,
          name,
          mime,
          size,
          kind: meta.kind || (mime.startsWith("audio/") ? "audio" : "image"),
          createdAt: Date.now()
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error("Lỗi ghi IndexedDB"));
      });
      db.close();
      return { ref: `${IDB_PREFIX}${key}`, storage: "indexeddb", size, name, mime };
    } catch (_) {
      if (size > 200 * 1024) {
        throw new Error("Không lưu được file lớn (>200KB) khi IndexedDB bị chặn. Hãy dùng đường dẫn tương đối.");
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Không đọc được file"));
        reader.readAsDataURL(fileOrBlob);
      });
      return { ref: dataUrl, storage: "dataurl", size, name, mime };
    }
  }

  const _objectUrlCache = new Map();

  async function resolveMediaUrl(ref, depthOrSubdir = 1) {
    if (!ref || typeof ref !== "string") return "";
    const trimmed = ref.trim();
    if (!trimmed) return "";
    if (!isIdbRef(trimmed)) return resolveAssetPath(trimmed, depthOrSubdir);
    if (_objectUrlCache.has(trimmed)) return _objectUrlCache.get(trimmed);

    const key = trimmed.slice(IDB_PREFIX.length);
    try {
      const db = await openMediaDB();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (!rec || !rec.blob) return "";
      const url = URL.createObjectURL(rec.blob);
      _objectUrlCache.set(trimmed, url);
      return url;
    } catch (_) {
      return "";
    }
  }

  async function deleteMedia(ref) {
    if (!isIdbRef(ref)) return;
    if (_objectUrlCache.has(ref)) {
      try { URL.revokeObjectURL(_objectUrlCache.get(ref)); } catch (_) {}
      _objectUrlCache.delete(ref);
    }
    const key = ref.slice(IDB_PREFIX.length);
    try {
      const db = await openMediaDB();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      db.close();
    } catch (_) {}
  }

  async function getMediaStorageStats() {
    let count = 0;
    let totalBytes = 0;
    try {
      const db = await openMediaDB();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = () => {
          const items = req.result || [];
          count = items.length;
          totalBytes = items.reduce((s, it) => s + Number(it.size || 0), 0);
          resolve();
        };
        req.onerror = () => resolve();
      });
      db.close();
    } catch (_) {}
    return { count, totalBytes };
  }

  function getLocalStorageUsage() {
    let bytes = 0;
    try {
      for (let i = 0; i < global.localStorage.length; i++) {
        const k = global.localStorage.key(i) || "";
        const v = global.localStorage.getItem(k) || "";
        bytes += (k.length + v.length) * 2;
      }
    } catch (_) {}
    return { bytes, limitBytes: 5 * 1024 * 1024 };
  }

  /* ================== UNIFIED SCHEMA NORMALIZERS ================== */

  function stripOptionPrefix(opt) {
    return String(opt ?? "").trim().replace(/^[A-D][\.\)\:]\s*/i, "");
  }

  function normalizeCorrectLetter(rawCorrect, options, fallbackAnswer) {
    if (typeof rawCorrect === "number" && rawCorrect >= 0 && rawCorrect < 4) {
      return LETTERS[rawCorrect];
    }
    const str = String(rawCorrect ?? "").trim();
    if (/^[A-D]$/i.test(str)) return str.toUpperCase();
    if (/^[0-3]$/.test(str)) return LETTERS[Number(str)];
    if (/^(true|t|đúng|yes)$/i.test(str)) return "A";
    if (/^(false|f|sai|no)$/i.test(str)) return "B";

    const target = (str || String(fallbackAnswer ?? "")).trim().toLowerCase();
    if (target && Array.isArray(options)) {
      const idx = options.findIndex((o) => stripOptionPrefix(o).toLowerCase() === target);
      if (idx >= 0 && idx < 4) return LETTERS[idx];
    }
    return "A";
  }

  function normalizeQuestion(raw, idx = 0, unitLabel = "") {
    if (!raw || typeof raw !== "object") return null;
    const rawType = String(raw.type || "multiple").toLowerCase().trim();
    let type = "multiple";
    if (["multiple", "multiple_choice", "mcq", "choice", "quiz"].includes(rawType)) type = "multiple";
    else if (["fill", "fill_in_blank", "blank", "cloze"].includes(rawType)) type = "fill";
    else if (["rearrange", "unscramble", "order", "sentence_order"].includes(rawType)) type = "rearrange";
    else if (["mistake", "error", "find_mistake"].includes(rawType)) type = "mistake";
    else if (["tf", "true_false", "truefalse", "boolean"].includes(rawType)) type = "tf";

    const id = raw.id || `q_${unitLabel ? unitLabel.replace(/\W+/g, "") + "_" : ""}${idx + 1}`;
    let text = String(raw.text ?? raw.question ?? raw.prompt ?? raw.q ?? "").trim();
    let options = [];
    let correct = "";
    let answer = String(raw.answer ?? "").trim();

    if (type === "multiple") {
      options = Array.isArray(raw.options) ? raw.options.map(stripOptionPrefix).filter((o) => o !== "") : [];
      if (!options.length && answer) options = [answer];
      correct = normalizeCorrectLetter(raw.correct, options, answer);
      const cIdx = LETTERS.indexOf(correct);
      if (!answer && cIdx >= 0 && options[cIdx] !== undefined) answer = options[cIdx];
    } else if (type === "tf") {
      options = ["True", "False"];
      const rawAns = raw.correct !== undefined ? raw.correct : raw.answer;
      correct = normalizeCorrectLetter(rawAns, options, answer);
      answer = correct === "A" ? "True" : "False";
    } else if (type === "rearrange") {
      const targetSentence = String(
        raw.answer || (typeof raw.correct === "string" ? raw.correct : "") || (Array.isArray(raw.words) ? raw.words.join(" ") : "")
      ).trim();
      answer = targetSentence;
      correct = targetSentence;
      if (!text && Array.isArray(raw.words) && raw.words.length) {
        text = `Rearrange: ${raw.words.join(" / ")}`;
      } else if (!text && targetSentence) {
        text = "Rearrange the words to make a correct sentence:";
      }
      options = Array.isArray(raw.words) ? raw.words.slice() : (targetSentence.match(/\S+/g) || []);
    } else {
      if (!answer && typeof raw.correct === "string") answer = raw.correct.trim();
      correct = answer;
    }

    if (!text) return null;

    return {
      id: String(id),
      type,
      text,
      options,
      correct,
      answer,
      audio: typeof raw.audio === "string" ? raw.audio.trim() : "",
      image: typeof raw.image === "string" ? raw.image.trim() : "",
      unit: String(raw.unit || unitLabel || "")
    };
  }

  function normalizeVocabulary(raw, unitLabel = "") {
    if (!raw || typeof raw !== "object") return null;
    const word = String(raw.word || "").trim();
    if (!word) return null;
    return {
      word,
      meaning: String(raw.meaning || "").trim(),
      phonetic: String(raw.phonetic || "").trim(),
      pos: String(raw.pos || "").trim(),
      hint: String(raw.hint || "").trim(),
      example: String(raw.example || "").trim(),
      image: typeof raw.image === "string" ? raw.image.trim() : "",
      audio: typeof raw.audio === "string" ? raw.audio.trim() : "",
      unit: String(raw.unit || unitLabel || "")
    };
  }

  function generateBonusQuestionsFromVocab(vocab, unitLabel, neededCount) {
    if (!Array.isArray(vocab) || vocab.length < 2 || neededCount <= 0) return [];
    const out = [];
    const pool = vocab.filter((v) => v.word && v.meaning);
    for (let i = 0; i < pool.length && out.length < neededCount; i++) {
      const target = pool[i];
      const distractors = pool
        .filter((v) => v.word.toLowerCase() !== target.word.toLowerCase())
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((v) => v.meaning);
      const opts = [target.meaning, ...distractors].sort(() => Math.random() - 0.5);
      const cIdx = opts.indexOf(target.meaning);
      out.push({
        id: `auto_v_${unitLabel.replace(/\W+/g, "")}_${i + 1}`,
        type: "multiple",
        text: `What does "${target.word}" mean?`,
        options: opts,
        correct: LETTERS[Math.max(0, cIdx)],
        answer: target.meaning,
        audio: target.audio || "",
        image: target.image || "",
        unit: unitLabel
      });

      if (out.length < neededCount && target.example) {
        const re = new RegExp(`\\b${target.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        if (re.test(target.example)) {
          out.push({
            id: `auto_f_${unitLabel.replace(/\W+/g, "")}_${i + 1}`,
            type: "fill",
            text: `Fill in the blank (${target.meaning}): ${target.example.replace(re, "_______")}`,
            options: [],
            correct: target.word,
            answer: target.word,
            audio: target.audio || "",
            image: target.image || "",
            unit: unitLabel
          });
        }
      }
    }
    return out;
  }

  function normalizeUnitPayload(rawUnit, opts = {}) {
    if (!rawUnit || typeof rawUnit !== "object") return null;
    const grade = rawUnit.grade || opts.grade || "";
    const unit = rawUnit.unit !== undefined ? rawUnit.unit : (opts.unit !== undefined ? opts.unit : "");
    const unitLabel = rawUnit.unit_code || (unit ? `Unit ${unit}` : (rawUnit.unitTitle || rawUnit.title || ""));
    const unitTitle = rawUnit.unitTitle || rawUnit.title || (grade && unit ? `Lớp ${grade} - Unit ${unit}` : unitLabel || "Kho luyện tập");

    const vocabulary = (Array.isArray(rawUnit.vocabulary) ? rawUnit.vocabulary : [])
      .map((v) => normalizeVocabulary(v, unitLabel))
      .filter(Boolean);

    const rawQuestions = Array.isArray(rawUnit.questions) && rawUnit.questions.length
      ? rawUnit.questions
      : (Array.isArray(rawUnit.exercises) ? rawUnit.exercises : []);

    const questions = rawQuestions
      .map((q, idx) => normalizeQuestion(q, idx, unitLabel))
      .filter(Boolean);

    if (opts.enrichFromVocab !== false && questions.length < 8 && vocabulary.length >= 2) {
      const extra = generateBonusQuestionsFromVocab(vocabulary, unitLabel, 8 - questions.length);
      questions.push(...extra);
    }

    return {
      id: rawUnit.id || "",
      source: rawUnit.source || "unit",
      template: rawUnit.template || opts.template || "",
      grade,
      unit,
      unitTitle,
      thumbnail: rawUnit.thumbnail || "",
      vocabulary,
      sentences: Array.isArray(rawUnit.sentences) ? rawUnit.sentences.slice() : [],
      questions,
      updatedAt: Date.now()
    };
  }

  /* ================== UNIT & SEMESTER LOOKUP (Lớp 1–5) ================== */

  function getUnitData(grade, unit) {
    const bank = global.UNIT_CONTENT_BANK || {};
    const raw = bank[`${grade}_${unit}`];
    if (!raw) return null;
    return normalizeUnitPayload(raw, { grade, unit, enrichFromVocab: true });
  }

  function getRawUnitData(grade, unit) {
    const bank = global.UNIT_CONTENT_BANK || {};
    return bank[`${grade}_${unit}`] || null;
  }

  function getSemesterData(grade, semester) {
    const g = Number(grade || 5);
    const isLowGrade = (g === 1 || g === 2);
    const mid = isLowGrade ? 8 : 10;
    const maxUnit = isLowGrade ? 16 : 20;
    const start = semester === 2 ? mid + 1 : 1;
    const end = semester === 2 ? maxUnit : mid;
    const bank = global.UNIT_CONTENT_BANK || {};
    const vocabulary = [];
    const questions = [];
    const sentences = [];
    let countUnits = 0;

    for (let u = start; u <= end; u++) {
      const raw = bank[`${g}_${u}`];
      if (!raw) continue;
      countUnits++;
      const norm = normalizeUnitPayload(raw, { grade: g, unit: u, enrichFromVocab: false });
      if (!norm) continue;
      vocabulary.push(...norm.vocabulary);
      questions.push(...norm.questions);
      sentences.push(...norm.sentences);
    }

    if (!countUnits) return null;
    const label = semester === 2
      ? `Second Semester Review (Unit ${start}–${end})`
      : `First Semester Review (Unit ${start}–${end})`;
    return {
      source: "semester",
      grade: g,
      semester,
      unit: `${start}-${end}`,
      unitTitle: `Lớp ${g} — ${label}`,
      vocabulary,
      sentences,
      questions,
      updatedAt: Date.now()
    };
  }

  /* ================== ACTIVE PAYLOAD & URL ================== */

  function buildExerciseUrl(grade, unit, moduleName = "vocab") {
    const g = Number(grade || 5);
    const u = Number(unit || 1);
    const safeMod = String(moduleName || "vocab").trim().toLowerCase();
    return `exercises/lop${g}/u${u}/u${u}-${safeMod}.html`;
  }

  function buildGameUrl(gameFile, params = {}) {
    const url = new URL(gameFile, global.location.href);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    });
    return url.protocol === "file:" ? url.href : (url.pathname + url.search);
  }

  function setActivePayload(payload) {
    if (!payload) return;
    const normalized = payload.source === "custom"
      ? { ...normalizeUnitPayload(payload, { enrichFromVocab: false }), source: "custom", template: payload.template || "" }
      : (payload.source === "semester" ? { ...payload, updatedAt: Date.now() } : normalizeUnitPayload(payload, { enrichFromVocab: true }));

    try {
      global.sessionStorage.setItem(ACTIVE_PAYLOAD_KEY, JSON.stringify(normalized));
    } catch (_) {}
  }

  function getActivePayload() {
    try {
      const raw = global.sessionStorage.getItem(ACTIVE_PAYLOAD_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      if (Array.isArray(parsed.questions)) {
        parsed.questions = parsed.questions
          .map((q, idx) => normalizeQuestion(q, idx, parsed.unitTitle || ""))
          .filter(Boolean);
      }
      if (Array.isArray(parsed.vocabulary)) {
        parsed.vocabulary = parsed.vocabulary
          .map((v) => normalizeVocabulary(v, parsed.unitTitle || ""))
          .filter(Boolean);
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  /* ================== CUSTOM GAMES REGISTRY ================== */

  function getTemplateMeta(templateId) {
    return GAME_TEMPLATES.find((t) => t.id === templateId) || GAME_TEMPLATES[0];
  }

  function readRawCustomGames() {
    try {
      const raw = global.localStorage.getItem(CUSTOM_GAMES_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function getCustomGames() {
    return readRawCustomGames().map((g) => {
      const tpl = getTemplateMeta(g.template);
      return {
        ...g,
        file: tpl.file,
        icon: g.icon || tpl.icon,
        category: g.category || tpl.category,
        skillLabel: g.skillLabel || tpl.skillLabel,
        players: g.players || tpl.players,
        status: "ready",
        badge: "Tự tạo (Studio)",
        isCustom: true,
        description: g.description || `${tpl.shortTitle} • Lớp ${g.grade || 5}${g.unit ? ` • Unit ${g.unit}` : ""} • ${(g.questions || []).length} câu / ${(g.vocabulary || []).length} thẻ.`
      };
    });
  }

  function saveCustomGame(gameObj) {
    const existing = readRawCustomGames();
    const tpl = getTemplateMeta(gameObj.template);
    const id = gameObj.id || `cg_${Date.now().toString(36)}`;
    const unitLabel = gameObj.unit ? `Unit ${gameObj.unit}` : "";
    const normalizedQuestions = (Array.isArray(gameObj.questions) ? gameObj.questions : [])
      .map((q, i) => normalizeQuestion(q, i, unitLabel))
      .filter(Boolean);
    const normalizedVocab = (Array.isArray(gameObj.vocabulary) ? gameObj.vocabulary : [])
      .map((v) => normalizeVocabulary(v, unitLabel))
      .filter(Boolean);

    const record = {
      id,
      title: String(gameObj.title || `${tpl.shortTitle} (Tự tạo)`).trim(),
      template: tpl.id,
      grade: Number(gameObj.grade || 5),
      unit: gameObj.unit ? Number(gameObj.unit) : 1,
      category: gameObj.category || tpl.category,
      players: String(gameObj.players || tpl.players).trim(),
      skillLabel: String(gameObj.skillLabel || tpl.skillLabel).trim(),
      description: String(gameObj.description || "").trim(),
      thumbnail: String(gameObj.thumbnail || "").trim(),
      icon: gameObj.icon || tpl.icon,
      questions: normalizedQuestions,
      vocabulary: normalizedVocab,
      updatedAt: new Date().toISOString()
    };

    const idx = existing.findIndex((g) => g.id === id);
    if (idx >= 0) existing[idx] = record;
    else existing.unshift(record);

    global.localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(existing));
    return record;
  }

  function deleteCustomGame(id) {
    const list = readRawCustomGames().filter((g) => g.id !== id);
    global.localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(list));
    return list;
  }

  function getAllGames() {
    const base = Array.isArray(global.GAME_REGISTRY) ? global.GAME_REGISTRY.slice() : [];
    const custom = getCustomGames();
    return [...custom, ...base];
  }

  function requestExitToHost(fallbackHref = "../../../index.html") {
    try {
      global.speechSynthesis?.cancel();
    } catch (_) {}
    if (global.parent && global.parent !== global) {
      global.parent.postMessage({ type: "GS_CLOSE_OVERLAY" }, "*");
    } else {
      global.location.href = fallbackHref;
    }
  }

  global.GameBridge = Object.freeze({
    ACTIVE_PAYLOAD_KEY,
    CUSTOM_GAMES_KEY,
    STUDIO_SETS_KEY,
    GAME_TEMPLATES,
    getTemplateMeta,
    isIdbRef,
    resolveAssetPath,
    getExerciseDepth,
    saveMediaFile,
    resolveMediaUrl,
    deleteMedia,
    getMediaStorageStats,
    getLocalStorageUsage,
    normalizeQuestion,
    normalizeVocabulary,
    normalizeUnitPayload,
    getUnitData,
    getRawUnitData,
    getSemesterData,
    buildExerciseUrl,
    buildGameUrl,
    setActivePayload,
    getActivePayload,
    getCustomGames,
    saveCustomGame,
    deleteCustomGame,
    getAllGames,
    requestExitToHost
  });
})(window);
