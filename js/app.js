/* Global Success Online - App Logic (Universal Grade 1-5 & Unit Routing) */
const REVIEW_GAME_FILE = "Global%20Success%205%20First%20Semester%20Review.html";

const state = {
    grade: 5,
    unit: 1,
    filter: "all",
    semester: "all"
};

window.getActiveGrade = () => state.grade;
window.getActiveUnit = () => state.unit;

/* Cấu hình số lượng Unit chuẩn cho từng khối Lớp 1-5 */
const GRADE_UNIT_CONFIG = {
    1: { totalUnits: 16, reviewAnchors: [4, 8, 12, 16] },
    2: { totalUnits: 16, reviewAnchors: [4, 8, 12, 16] },
    3: { totalUnits: 20, reviewAnchors: [5, 10, 15, 20] },
    4: { totalUnits: 20, reviewAnchors: [5, 10, 15, 20] },
    5: { totalUnits: 20, reviewAnchors: [5, 10, 15, 20] }
};

function getGradeConfig(grade) {
    return GRADE_UNIT_CONFIG[Number(grade)] || { totalUnits: 20, reviewAnchors: [5, 10, 15, 20] };
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

const FOLDER_GAMES_FALLBACK = [
    { id: "bingo", title: "Ocean Bingo", icon: "🫧", badge: "Mới", status: "ready", category: "vocab", skillLabel: "Từ vựng & Nghe", players: "1–4 đội", description: "Săn từ vựng đại dương, gọi từ tự động & in phiếu A4.", file: "games/bingo.html" },
    { id: "parachute", title: "Parachute Word Drop", icon: "🪂", badge: "Mới", status: "ready", category: "vocab", skillLabel: "Đánh vần", players: "Cá nhân / Đội", description: "Đoán từ trước khi dù hạ cánh.", file: "games/parachute_word_drop.html" },
    { id: "baamboozle", title: "Baamboozle Board", icon: "🎲", badge: "Lớp học", status: "ready", category: "both", skillLabel: "Tổng hợp", players: "2–4 đội", description: "Bảng câu hỏi chia đội cho lớp học.", file: "games/baamboozle-board.html" },
    { id: "treasure-hunt", title: "Treasure Hunt", icon: "🗺️", badge: "Lớp học", status: "ready", category: "both", skillLabel: "Khám phá", players: "1–4 đội", description: "Truy tìm kho báu theo Unit.", file: "games/treasure-hunt.html" },
    { id: "memory-match", title: "Memory Match", icon: "🃏", badge: "Lớp học", status: "ready", category: "vocab", skillLabel: "Ghi nhớ", players: "1–2 đội", description: "Lật thẻ ghép từ & nghĩa.", file: "games/memory-match.html" },
    { id: "music-box", title: "Music Box", icon: "🎵", badge: "Lớp học", status: "ready", category: "vocab", skillLabel: "Nghe - Phản xạ", players: "Cả lớp", description: "Nghe & phản xạ từ vựng.", file: "games/music-box.html" },
    { id: "race-game", title: "Race Game", icon: "🏎️", badge: "Lớp học", status: "ready", category: "sentence", skillLabel: "Trắc nghiệm", players: "2–4 đội", description: "Đua xe trả lời trắc nghiệm.", file: "games/race-game.html" },
    { id: "supermarket-quiz", title: "Supermarket Quiz", icon: "🛒", badge: "Lớp học", status: "ready", category: "sentence", skillLabel: "Tình huống", players: "1–4 đội", description: "Siêu thị từ vựng & tình huống.", file: "games/supermarket-quiz.html" },
    { id: "crossword", title: "Crossword", icon: "🧩", badge: "Lớp học", status: "ready", category: "vocab", skillLabel: "Ngữ âm", players: "Cá nhân / Đội", description: "Ô chữ ôn tập ngữ âm & từ vựng.", file: "games/crossword.html" },
    { id: "duck-race", title: "Duck Race", icon: "🦆", badge: "Lớp học", status: "ready", category: "both", skillLabel: "Tốc độ", players: "2–6 đội", description: "Đua vịt tương tác trên TV lớp.", file: "games/duck-race.html" },
    { id: "hangman", title: "Hangman", icon: "🪢", badge: "Lớp học", status: "ready", category: "vocab", skillLabel: "Từ vựng", players: "Cả lớp", description: "Đoán chữ cái theo chủ đề.", file: "games/hangman.html" },
    { id: "tug-of-war", title: "Tug of War", icon: "🪢", badge: "Lớp học", status: "ready", category: "both", skillLabel: "Đối kháng", players: "2 đội", description: "Kéo co kiến thức 2 đội.", file: "games/tug-of-war.html" }
];

function getAllRegisteredGames() {
    let base = [];
    if (window.GameBridge && typeof window.GameBridge.getAllGames === "function") {
        base = window.GameBridge.getAllGames();
    } else if (Array.isArray(window.GAME_REGISTRY)) {
        base = window.GAME_REGISTRY;
    }
    const existingFiles = new Set(base.map((g) => String(g.file || "").toLowerCase()));
    const extras = FOLDER_GAMES_FALLBACK.filter((g) => !existingFiles.has(g.file.toLowerCase()));
    return base.concat(extras);
}

function initCalendarAndTheme() {
    const now = new Date();
    const months = [
        "THÁNG 1", "THÁNG 2", "THÁNG 3", "THÁNG 4", "THÁNG 5", "THÁNG 6",
        "THÁNG 7", "THÁNG 8", "THÁNG 9", "THÁNG 10", "THÁNG 11", "THÁNG 12"
    ];
    const mEl = document.getElementById("cal-month");
    const dEl = document.getElementById("cal-day");
    const yEl = document.getElementById("cal-year");
    if (mEl) mEl.textContent = months[now.getMonth()];
    if (dEl) dEl.textContent = String(now.getDate());
    if (yEl) yEl.textContent = String(now.getFullYear());

    const month = now.getMonth() + 1;
    const body = document.getElementById("main-body");
    if (!body) return;
    if (month >= 2 && month <= 4) body.className = "spring";
    else if (month >= 5 && month <= 7) body.className = "summer";
    else if (month >= 8 && month <= 10) body.className = "autumn";
    else body.className = "winter";
}

function renderNav() {
    const navList = document.getElementById("nav-links-list");
    if (!navList) return;
    navList.innerHTML = [1, 2, 3, 4, 5].map((g) => `
        <li>
            <a href="javascript:void(0)" class="${state.grade === g ? "active" : ""}" data-grade="${g}">
                Lớp ${g}
            </a>
        </li>
    `).join("");

    navList.querySelectorAll("a[data-grade]").forEach((a) => {
        a.addEventListener("click", () => {
            state.grade = Number(a.dataset.grade);
            state.filter = "all";
            state.semester = "all";
            renderNav();
            loadGradeContent(state.grade);
        });
    });
}

function buildUnitTopicTitle(grade, unitNum) {
    const bank = window.UNIT_CONTENT_BANK || {};
    const raw = bank[`${grade}_${unitNum}`];
    if (!raw || !raw.title) return "";
    return String(raw.title).replace(/^Unit\s+\d+\s*:\s*/i, "");
}

function buildExerciseUrlSafe(grade, unit, moduleName) {
    if (window.GameBridge && typeof window.GameBridge.buildExerciseUrl === "function") {
        return window.GameBridge.buildExerciseUrl(grade, unit, moduleName);
    }
    return `exercises/lop${grade}/u${unit}/u${unit}-${moduleName}.html`;
}

function buildUnitCardHtml(grade, i) {
    const subtitle = buildUnitTopicTitle(grade, i);
    const attrFor = (suffix) => `data-url="${buildExerciseUrlSafe(grade, i, suffix)}" data-grade="${grade}" data-unit="${i}"`;

    return `
        <div class="unit-card">
            <div>
                <h3><span>Unit ${i}</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                ${subtitle ? `<div class="unit-topic-title">📌 ${escapeHtml(subtitle)}</div>` : ""}
                <div class="topic-list">
                    <div class="topic-btn" ${attrFor("vocab")}><span>📖 Từ vựng</span><span>▶</span></div>
                    <div class="topic-btn" ${attrFor("grammar")}><span>💡 Ngữ pháp</span><span>▶</span></div>
                    <div class="topic-btn" ${attrFor("lesson")}><span>📝 Bài học</span><span>▶</span></div>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                <button type="button" class="card-btn" ${attrFor("review")} style="background:#10b981;">Ôn tập</button>
                <button type="button" class="card-btn" ${attrFor("hard")} style="background:#1e293b;">Thử thách</button>
            </div>
            <button type="button" class="unit-game-btn" data-grade="${grade}" data-unit="${i}">🎮 Mini-Game Từ vựng &amp; Mẫu câu</button>
        </div>
    `;
}

function buildReviewCardHtml(grade, num) {
    const isLowGrade = grade === 1 || grade === 2;
    const ranges = isLowGrade
        ? ["Units 1–4", "Units 5–8", "Units 9–12", "Units 13–16"]
        : ["Units 1–5", "Units 6–10", "Units 11–15", "Units 16–20"];
    const subtitle = ranges[num - 1] || `Review ${num}`;
    const reviewUrl = `exercises/lop${grade}/reviews/review-${num}.html`;

    return `
        <div class="unit-card review-unit-card">
            <div>
                <h3><span>📘 Review ${num}</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                <div class="unit-topic-title">📌 Ôn tập tổng hợp (${subtitle})</div>
                <div class="topic-list">
                    <div class="topic-btn" data-url="${reviewUrl}#vocab" data-grade="${grade}"><span>📖 Từ vựng</span><span>▶</span></div>
                    <div class="topic-btn" data-url="${reviewUrl}#grammar" data-grade="${grade}"><span>💡 Ngữ pháp</span><span>▶</span></div>
                    <div class="topic-btn" data-url="${reviewUrl}#lesson" data-grade="${grade}"><span>📝 Bài học</span><span>▶</span></div>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                <button type="button" class="card-btn" data-url="${reviewUrl}#quiz" data-grade="${grade}" style="background:#10b981;">Ôn tập</button>
                <button type="button" class="card-btn" data-url="${reviewUrl}#summary" data-grade="${grade}" style="background:#1e293b;">Thử thách</button>
            </div>
            <button type="button" class="unit-game-btn" data-url="${reviewUrl}" data-grade="${grade}">🎮 Mini-Game Review ${num}</button>
        </div>
    `;
}

function buildSemesterReviewCard(grade, semester) {
    const cfg = getGradeConfig(grade);
    const midUnit = Math.floor(cfg.totalUnits / 2);
    if (semester === 1) {
        return `
            <div class="unit-card semester-card" id="first-semester-card">
                <div>
                    <h3><span>🏆 First Semester Review</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                    <div class="unit-topic-title">📌 Ôn tập Học kỳ 1 (Unit 1–${midUnit})</div>
                    <div class="topic-list">
                        <div class="topic-btn" data-semester-launch="1" data-game-id="memory-match"><span>📖 Từ vựng Học kỳ 1</span><span>▶</span></div>
                        <div class="topic-btn" data-semester-launch="1" data-game-id="race-game"><span>💡 Ngữ pháp Học kỳ 1</span><span>▶</span></div>
                        <div class="topic-btn" data-semester-launch="1" data-game-id="supermarket-quiz"><span>📝 Tổ hợp kiến thức</span><span>▶</span></div>
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                    <button type="button" class="card-btn" id="semesterReviewBtn" style="background:#f59e0b; color:#0f172a;">▶ Ôn tập</button>
                    <button type="button" class="card-btn" data-url="${REVIEW_GAME_FILE}?mode=challenge&grade=${grade}" style="background:#1e293b;">▶ Thử thách</button>
                </div>
                <button type="button" class="unit-game-btn" data-semester-picker="1">🎮 Mini-Game Tổng hợp HK1</button>
            </div>
        `;
    }
    return `
        <div class="unit-card second-semester-card" id="second-semester-card">
            <div>
                <h3><span>🌟 Second Semester Review</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                <div class="unit-topic-title">📌 Ôn tập Học kỳ 2 (Unit ${midUnit + 1}–${cfg.totalUnits})</div>
                <div class="topic-list">
                    <div class="topic-btn" data-semester-launch="2" data-game-id="memory-match"><span>📖 Từ vựng Học kỳ 2</span><span>▶</span></div>
                    <div class="topic-btn" data-semester-launch="2" data-game-id="race-game"><span>💡 Ngữ pháp Học kỳ 2</span><span>▶</span></div>
                    <div class="topic-btn" data-semester-launch="2" data-game-id="supermarket-quiz"><span>📝 Tổ hợp kiến thức</span><span>▶</span></div>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                <button type="button" class="card-btn" data-semester-picker="2" style="background:#4f46e5;">▶ Ôn tập</button>
                <button type="button" class="card-btn" data-semester-launch="2" data-game-id="supermarket-quiz" style="background:#1e293b;">▶ Thử thách</button>
            </div>
            <button type="button" class="unit-game-btn" data-semester-picker="2">🎮 Mini-Game Tổng hợp HK2</button>
        </div>
    `;
}

function loadGradeContent(grade) {
    const app = document.getElementById("app-content");
    if (!app) return;

    const cfg = getGradeConfig(grade);
    const midUnit = Math.floor(cfg.totalUnits / 2);
    let startUnit = 1;
    let endUnit = cfg.totalUnits;

    if (state.semester === "1") { startUnit = 1; endUnit = midUnit; }
    else if (state.semester === "2") { startUnit = midUnit + 1; endUnit = cfg.totalUnits; }

    const unitCards = [];
    for (let i = startUnit; i <= endUnit; i++) {
        unitCards.push(buildUnitCardHtml(grade, i));
        const reviewIdx = cfg.reviewAnchors.indexOf(i);
        if (reviewIdx !== -1) {
            unitCards.push(buildReviewCardHtml(grade, reviewIdx + 1));
        }
        if (i === midUnit && (state.semester === "all" || state.semester === "1")) {
            unitCards.push(buildSemesterReviewCard(grade, 1));
        }
        if (i === cfg.totalUnits && (state.semester === "all" || state.semester === "2")) {
            unitCards.push(buildSemesterReviewCard(grade, 2));
        }
    }

    const semesterTabsHtml = `
        <div class="semester-tabs" role="tablist" aria-label="Chọn học kỳ Lớp ${grade}">
            <button type="button" class="semester-tab-btn ${state.semester === "all" ? "active" : ""}" data-semester="all">📚 Tất cả (Unit 1–${cfg.totalUnits})</button>
            <button type="button" class="semester-tab-btn ${state.semester === "1" ? "active" : ""}" data-semester="1">🌱 Học kỳ 1 (Unit 1–${midUnit})</button>
            <button type="button" class="semester-tab-btn ${state.semester === "2" ? "active" : ""}" data-semester="2">🚀 Học kỳ 2 (Unit ${midUnit + 1}–${cfg.totalUnits})</button>
        </div>
    `;

    const allGames = getAllRegisteredGames();
    const totalGames = allGames.length;
    const customCount = allGames.filter((g) => g.isCustom).length;

    app.innerHTML = `
        <section class="hero-showcase" aria-label="Giới thiệu chương trình">
            <div>
                <div class="hero-kicker">✨ Nền Tảng Luyện Tiếng Anh Tiểu Học Trực Tuyến</div>
                <h2>Học Vui Như Chơi — Nắm Vững Kiến Thức Global Success Lớp ${grade}</h2>
                <p>Hệ thống bài tập tương tác trực quan kết hợp phát âm chuẩn bản xứ, trò chơi lật thẻ, ghép câu và thử thách tổng hợp giúp học sinh tự tin chinh phục mọi bài kiểm tra.</p>
                <div class="hero-cta-group">
                    <button type="button" class="btn-hero-main" id="heroStartBtn">🚀 Bắt đầu Thử thách ngay</button>
                    <button type="button" class="btn-hero-sub" id="heroMarathonBtn">📚 Chọn Đề Ôn Tập</button>
                    <button type="button" class="btn-hero-sub" id="heroHubBtn">🎮 Kho Mini-Game</button>
                </div>
            </div>
            <div class="hero-visual-panel">
                <div class="skill-tile"><div class="skill-tile-icon" style="background:#dbeafe; color:#1d4ed8;">🎧</div><div><h4>Listening</h4><span>Giọng đọc chuẩn xác</span></div></div>
                <div class="skill-tile"><div class="skill-tile-icon" style="background:#dcfce7; color:#15803d;">🗣️</div><div><h4>Speaking</h4><span>Luyện phản xạ tự tin</span></div></div>
                <div class="skill-tile"><div class="skill-tile-icon" style="background:#fef3c7; color:#b45309;">📖</div><div><h4>Reading</h4><span>Hình ảnh sinh động</span></div></div>
                <div class="skill-tile"><div class="skill-tile-icon" style="background:#f3e8ff; color:#7e22ce;">✍️</div><div><h4>Writing</h4><span>Ghép từ &amp; câu thông minh</span></div></div>
            </div>
        </section>

        <div class="section-heading">
            <h2>Chương trình Lớp ${grade}</h2>
            <p>Đầy đủ ${cfg.totalUnits} Unit (Học kỳ 1 &amp; Học kỳ 2) — chọn chủ đề để luyện tập &amp; chơi Mini-Game</p>
        </div>

        ${semesterTabsHtml}

        <div class="unit-grid">
            ${unitCards.join("")}
        </div>

        <section class="game-hub-section" id="classroom-game-hub" aria-label="Kho Trò Chơi Tương Tác Lớp Học">
            <div class="game-hub-header">
                <div>
                    <h2>🎮 Kho Mini-Game Lớp Học (Từ vựng &amp; Mẫu câu)</h2>
                    <p style="color:#64748b; font-size:0.94rem; font-weight:600;">Tự động hiển thị các game giáo viên tạo từ <a href="studio.html" style="color:#4f46e5; font-weight:800;">Game Studio</a>${customCount ? ` (${customCount} game tự tạo)` : ""}.</p>
                </div>
                <div class="game-filter-bar" role="tablist">
                    <button type="button" class="game-filter-btn ${state.filter === "all" ? "active" : ""}" data-filter="all">Tất cả (${totalGames})</button>
                    <button type="button" class="game-filter-btn ${state.filter === "vocab" ? "active" : ""}" data-filter="vocab">📖 Từ vựng</button>
                    <button type="button" class="game-filter-btn ${state.filter === "sentence" ? "active" : ""}" data-filter="sentence">💬 Mẫu câu</button>
                    <button type="button" class="game-filter-btn ${state.filter === "ready" ? "active" : ""}" data-filter="ready">✅ Đã có game</button>
                    ${customCount ? `<button type="button" class="game-filter-btn ${state.filter === "custom" ? "active" : ""}" data-filter="custom">🎨 Game tự tạo (${customCount})</button>` : ""}
                </div>
            </div>
            <div class="game-hub-grid" id="game-hub-grid"></div>
        </section>
    `;

    app.querySelectorAll("[data-url]").forEach((el) => {
        el.addEventListener("click", () => {
            if (el.dataset.grade) state.grade = Number(el.dataset.grade);
            if (el.dataset.unit) state.unit = Number(el.dataset.unit);
            openExercise(el.dataset.url);
        });
    });
    app.querySelectorAll("[data-open-unit-picker]").forEach((el) => {
        el.addEventListener("click", () => openUnitGamePicker(Number(el.dataset.grade), Number(el.dataset.unit)));
    });
    app.querySelectorAll(".unit-game-btn[data-unit]").forEach((btn) => {
        btn.addEventListener("click", () => openUnitGamePicker(Number(btn.dataset.grade), Number(btn.dataset.unit)));
    });
    app.querySelectorAll("[data-semester-picker]").forEach((btn) => {
        btn.addEventListener("click", () => openSemesterGamePicker(grade, Number(btn.dataset.semesterPicker)));
    });
    app.querySelectorAll("[data-semester-launch]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const sem = Number(btn.dataset.semesterLaunch);
            const gid = btn.dataset.gameId;
            const ctx = window.GameBridge ? window.GameBridge.getSemesterData(grade, sem) : null;
            launchRegisteredGame(gid, ctx);
        });
    });

    app.querySelectorAll(".semester-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.semester = btn.dataset.semester || "all";
            loadGradeContent(grade);
        });
    });

    document.getElementById("heroStartBtn")?.addEventListener("click", () => {
        openExercise(buildExerciseUrlSafe(grade, 1, "vocab"));
    });
    document.getElementById("heroMarathonBtn")?.addEventListener("click", openMarathonSelector);
    document.getElementById("heroHubBtn")?.addEventListener("click", () => {
        document.getElementById("classroom-game-hub")?.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("semesterReviewBtn")?.addEventListener("click", openMarathonSelector);

    app.querySelectorAll(".game-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            app.querySelectorAll(".game-filter-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            state.filter = btn.dataset.filter || "all";
            renderGameHub(state.filter, "game-hub-grid", null);
        });
    });

    renderGameHub(state.filter, "game-hub-grid", null);
}

function hydrateGameThumbnails(container) {
    if (!container || !window.GameBridge) return;
    container.querySelectorAll("img[data-thumb-ref]").forEach(async (img) => {
        const ref = img.dataset.thumbRef;
        if (!ref) return;
        const url = await window.GameBridge.resolveMediaUrl(ref, 0);
        if (url) {
            img.src = url;
            img.style.display = "block";
        } else {
            img.remove();
        }
    });
}

function renderGameHub(filter = "all", targetGridId = "game-hub-grid", unitContext = null) {
    const grid = document.getElementById(targetGridId);
    if (!grid) return;

    const READY_FILES = new Set(FOLDER_GAMES_FALLBACK.map((g) => g.file.toLowerCase()));
    let games = getAllRegisteredGames().map((g) => {
        const fileKey = String(g.file || "").toLowerCase();
        if (READY_FILES.has(fileKey)) {
            return { ...g, status: "ready", badge: g.badge === "Lộ trình tiếp theo" ? "Sẵn sàng" : g.badge };
        }
        return g;
    });

    const filtered = games.filter((g) => {
        if (filter === "all") return true;
        if (filter === "ready") return g.status === "ready";
        if (filter === "custom") return Boolean(g.isCustom);
        return g.category === filter || g.category === "both";
    });

    if (!filtered.length) {
        grid.innerHTML = `<p style="color:#64748b; font-weight:700;">Chưa có trò chơi phù hợp với bộ lọc này.</p>`;
        return;
    }

    grid.innerHTML = filtered.map((g) => {
        const isReady = g.status === "ready";
        const isCustom = Boolean(g.isCustom);
        const btnLabel = isReady ? "▶ Chơi ngay" : "🛠️ Xem khung tích hợp";
        const btnBg = isCustom ? "#7c3aed" : (isReady ? "var(--primary)" : "#64748b");
        const pillClass = isCustom ? "custom" : (isReady ? "ready" : "soon");
        const thumbHtml = g.thumbnail
            ? `<img class="game-card-thumb" data-thumb-ref="${escapeHtml(g.thumbnail)}" alt="${escapeHtml(g.title)}" style="display:none;" loading="lazy" />`
            : "";
        return `
            <div class="game-plugin-card ${isReady ? "" : "coming-soon"}">
                <div>
                    ${thumbHtml}
                    <div class="game-card-top">
                        <span class="game-card-icon">${escapeHtml(g.icon)}</span>
                        <span class="game-status-pill ${pillClass}">${escapeHtml(g.badge)}</span>
                    </div>
                    <h4>${escapeHtml(g.title)}</h4>
                    <p>${escapeHtml(g.description)}</p>
                    <div class="game-meta-tags">
                        <span class="game-meta-tag">${escapeHtml(g.skillLabel)}</span>
                        <span class="game-meta-tag">👥 ${escapeHtml(g.players)}</span>
                    </div>
                </div>
                <button type="button" class="card-btn" style="background:${btnBg}; width:100%;" data-game-id="${escapeHtml(g.id)}">${btnLabel}</button>
            </div>
        `;
    }).join("");

    hydrateGameThumbnails(grid);

    grid.querySelectorAll("[data-game-id]").forEach((btn) => {
        btn.addEventListener("click", () => launchRegisteredGame(btn.dataset.gameId, unitContext));
    });
}

function openUnitGamePicker(grade, unit) {
    state.grade = Number(grade);
    state.unit = Number(unit);
    const unitData = window.GameBridge ? window.GameBridge.getUnitData(grade, unit) : null;
    const context = unitData || {
        source: "unit",
        grade,
        unit,
        unitTitle: `Lớp ${grade} - Unit ${unit}`,
        vocabulary: [],
        questions: []
    };
    const titleEl = document.getElementById("game-picker-title");
    const subEl = document.getElementById("game-picker-subtitle");
    if (titleEl) titleEl.textContent = `🎮 Mini-Game — ${context.unitTitle}`;
    if (subEl) {
        subEl.textContent = unitData
            ? `Đã nạp sẵn ${unitData.vocabulary.length} từ vựng & ${unitData.questions.length} câu hỏi chuẩn hóa của ${unitData.unitTitle}.`
            : `Chọn trò chơi bên dưới để luyện tập cho Lớp ${grade} - Unit ${unit}.`;
    }
    renderGameHub("all", "game-picker-grid", context);
    document.getElementById("game-picker-modal")?.classList.add("open");
}

function openSemesterGamePicker(grade, semester) {
    const semData = window.GameBridge ? window.GameBridge.getSemesterData(grade, semester) : null;
    if (!semData) {
        const cfg = getGradeConfig(grade);
        const midUnit = Math.floor(cfg.totalUnits / 2);
        openUnitGamePicker(grade, semester === 2 ? midUnit + 1 : 1);
        return;
    }
    const titleEl = document.getElementById("game-picker-title");
    const subEl = document.getElementById("game-picker-subtitle");
    if (titleEl) titleEl.textContent = `🏆 ${semData.unitTitle}`;
    if (subEl) {
        subEl.textContent = `Đã tổng hợp ${semData.vocabulary.length} từ vựng & ${semData.questions.length} câu hỏi ôn tập.`;
    }
    renderGameHub("all", "game-picker-grid", semData);
    document.getElementById("game-picker-modal")?.classList.add("open");
}

function closeGamePicker() {
    document.getElementById("game-picker-modal")?.classList.remove("open");
}

function launchRegisteredGame(gameId, context) {
    const games = getAllRegisteredGames();
    const game = games.find((g) => g.id === gameId);
    if (!game) return;

    const targetGrade = context?.grade || state.grade || 5;
    const targetUnit = context?.unit || state.unit || 1;

    if (window.GameBridge) {
        if (game.isCustom && !context) {
            window.GameBridge.setActivePayload({
                id: game.id,
                source: "custom",
                template: game.template,
                grade: game.grade,
                unit: game.unit,
                unitTitle: game.title,
                thumbnail: game.thumbnail || "",
                vocabulary: game.vocabulary || [],
                questions: game.questions || []
            });
        } else {
            const fallbackUnit = window.GameBridge.getUnitData(targetGrade, targetUnit) || {
                source: "unit",
                grade: targetGrade,
                unit: targetUnit,
                unitTitle: `Lớp ${targetGrade} - Unit ${targetUnit}`,
                vocabulary: [],
                questions: []
            };
            window.GameBridge.setActivePayload(context || fallbackUnit);
        }
    }

    closeGamePicker();
    const targetUrl = window.GameBridge
        ? window.GameBridge.buildGameUrl(game.file, { title: game.title, skill: game.skillLabel, grade: targetGrade, unit: targetUnit })
        : game.file;
    openExercise(targetUrl);
}

function openMarathonSelector() {
    const semData = window.GameBridge ? window.GameBridge.getSemesterData(state.grade, 1) : null;
    if (semData && document.getElementById("game-picker-modal")) {
        openSemesterGamePicker(state.grade, 1);
        return;
    }
    document.getElementById("classroom-game-hub")?.scrollIntoView({ behavior: "smooth" });
}

function openExercise(url) {
    const overlay = document.getElementById("exercise-overlay");
    const frame = document.getElementById("exercise-frame");
    if (!overlay || !frame) return;
    const target = new URL(url, window.location.href);
    if (!target.searchParams.get("grade")) target.searchParams.set("grade", String(state.grade));
    frame.src = target.toString();
    overlay.classList.add("open");
    overlay.style.display = "flex";
    if (overlay.requestFullscreen) overlay.requestFullscreen().catch(() => {});
}

function toggleFullscreen() {
    const overlay = document.getElementById("exercise-overlay");
    if (!overlay) return;
    if (!document.fullscreenElement && overlay.requestFullscreen) overlay.requestFullscreen().catch(() => {});
    else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
}

function closeExercise() {
    const overlay = document.getElementById("exercise-overlay");
    const frame = document.getElementById("exercise-frame");
    try {
        frame?.contentWindow?.postMessage({ type: "GS_GAME_EXIT" }, "*");
    } catch (_) {}
    try { window.speechSynthesis?.cancel(); } catch (_) {}
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (frame) frame.src = "about:blank";
    if (overlay) { overlay.classList.remove("open"); overlay.style.display = "none"; }
}

function bindTeacherMenu() {
    const menu = document.getElementById("teacher-menu");
    const btn = document.getElementById("teacherMenuBtn");
    const popover = document.getElementById("teacherMenuPopover");
    if (!menu || !btn || !popover) return;

    function setOpen(isOpen) {
        popover.hidden = !isOpen;
        btn.setAttribute("aria-expanded", String(isOpen));
    }

    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(popover.hidden);
    });

    popover.addEventListener("click", (e) => {
        e.stopPropagation();
    });

    document.addEventListener("click", (e) => {
        if (!menu.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
    });
}

function bindStaticEvents() {
    bindTeacherMenu();

    document.getElementById("game-picker-modal")?.addEventListener("click", closeGamePicker);
    document.getElementById("game-picker-modal")?.querySelector(".selector-box")?.addEventListener("click", (e) => e.stopPropagation());
    document.getElementById("closeGamePickerBtn")?.addEventListener("click", closeGamePicker);

    document.getElementById("fs-btn")?.addEventListener("click", toggleFullscreen);
    document.getElementById("backExerciseBtn")?.addEventListener("click", closeExercise);
    document.getElementById("closeExerciseBtn")?.addEventListener("click", closeExercise);

    window.addEventListener("message", (e) => {
        if (e?.data?.type === "GS_CLOSE_OVERLAY") {
            closeExercise();
        }
    });

    document.addEventListener("fullscreenchange", () => {
        const fsBtn = document.getElementById("fs-btn");
        if (fsBtn) fsBtn.textContent = document.fullscreenElement ? "🗗 Thoát toàn màn hình" : "⛶ Toàn màn hình";
    });
}

function initApp() {
    const params = new URLSearchParams(window.location.search);
    const gParam = Number(params.get("grade"));
    if (gParam >= 1 && gParam <= 5) state.grade = gParam;
    const uParam = Number(params.get("unit"));
    if (uParam >= 1) state.unit = uParam;

    initCalendarAndTheme();
    bindStaticEvents();
    renderNav();
    loadGradeContent(state.grade);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}
