/* Global Success Online - App Logic (Không heartbeat/online counter) */
const REVIEW_GAME_FILE = "Global%20Success%205%20First%20Semester%20Review.html";

const state = {
    grade: 5,
    filter: "all",
    semester: "all"
};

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

function buildUnitCardHtml(grade, i) {
    const folder = `exercises/lop${grade}/u${i}`;
    const hasStandaloneExercises = (grade === 5 && i >= 1 && i <= 20);
    const subtitle = buildUnitTopicTitle(grade, i);
    const attrFor = (suffix) => hasStandaloneExercises
        ? `data-url="${folder}/u${i}-${suffix}.html"`
        : `data-open-unit-picker="1" data-grade="${grade}" data-unit="${i}"`;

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
                    <div class="topic-btn" data-url="${reviewUrl}#vocab"><span>📖 Từ vựng</span><span>▶</span></div>
                    <div class="topic-btn" data-url="${reviewUrl}#grammar"><span>💡 Ngữ pháp</span><span>▶</span></div>
                    <div class="topic-btn" data-url="${reviewUrl}#lesson"><span>📝 Bài học</span><span>▶</span></div>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                <button type="button" class="card-btn" data-url="${reviewUrl}#quiz" style="background:#10b981;">Ôn tập</button>
                <button type="button" class="card-btn" data-url="${reviewUrl}#summary" style="background:#1e293b;">Thử thách</button>
            </div>
            <button type="button" class="unit-game-btn" data-url="${reviewUrl}">🎮 Mini-Game Review ${num}</button>
        </div>
    `;
}

function buildSemesterReviewCard(semester) {
    if (semester === 1) {
        return `
            <div class="unit-card semester-card" id="first-semester-card">
                <div>
                    <h3><span>🏆 First Semester Review</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                    <div class="unit-topic-title">📌 Ôn tập Học kỳ 1 (Unit 1–10)</div>
                    <div class="topic-list">
                        <div class="topic-btn" data-url="${REVIEW_GAME_FILE}?mode=vocab"><span>📖 Từ vựng Học kỳ 1</span><span>▶</span></div>
                        <div class="topic-btn" data-url="${REVIEW_GAME_FILE}?mode=grammar"><span>💡 Ngữ pháp Học kỳ 1</span><span>▶</span></div>
                        <div class="topic-btn" data-url="${REVIEW_GAME_FILE}?mode=lesson"><span>📝 Tổ hợp kiến thức</span><span>▶</span></div>
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px;">
                    <button type="button" class="card-btn" id="semesterReviewBtn" style="background:#f59e0b; color:#0f172a;">▶ Ôn tập</button>
                    <button type="button" class="card-btn" data-url="${REVIEW_GAME_FILE}?mode=challenge" style="background:#1e293b;">▶ Thử thách</button>
                </div>
                <button type="button" class="unit-game-btn" data-semester-picker="1">🎮 Mini-Game Tổng hợp HK1</button>
            </div>
        `;
    }
    return `
        <div class="unit-card second-semester-card" id="second-semester-card">
            <div>
                <h3><span>🌟 Second Semester Review</span><span class="free-tag">✅ Đã mở khóa</span></h3>
                <div class="unit-topic-title">📌 Ôn tập Học kỳ 2 (Unit 11–20)</div>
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

    const unitCards = [];
    const isGrade5 = grade === 5;
    let startUnit = 1;
    let endUnit = isGrade5 ? 20 : 10;

    if (isGrade5) {
        if (state.semester === "1") { startUnit = 1; endUnit = 10; }
        else if (state.semester === "2") { startUnit = 11; endUnit = 20; }
    }

    const reviewAnchors = (grade === 1 || grade === 2) ? [4, 8, 12, 16] : [5, 10, 15, 20];

    for (let i = startUnit; i <= endUnit; i++) {
        unitCards.push(buildUnitCardHtml(grade, i));
        const reviewIdx = reviewAnchors.indexOf(i);
        if (reviewIdx !== -1) {
            unitCards.push(buildReviewCardHtml(grade, reviewIdx + 1));
        }
        if (isGrade5 && i === 10 && (state.semester === "all" || state.semester === "1")) {
            unitCards.push(buildSemesterReviewCard(1));
        }
        if (isGrade5 && i === 20 && (state.semester === "all" || state.semester === "2")) {
            unitCards.push(buildSemesterReviewCard(2));
        }
    }

    if (!isGrade5) {
        unitCards.push(buildSemesterReviewCard(1));
    }

    const semesterTabsHtml = isGrade5 ? `
        <div class="semester-tabs" role="tablist" aria-label="Chọn học kỳ Lớp 5">
            <button type="button" class="semester-tab-btn ${state.semester === "all" ? "active" : ""}" data-semester="all">📚 Tất cả (Unit 1–20)</button>
            <button type="button" class="semester-tab-btn ${state.semester === "1" ? "active" : ""}" data-semester="1">🌱 Học kỳ 1 (Unit 1–10)</button>
            <button type="button" class="semester-tab-btn ${state.semester === "2" ? "active" : ""}" data-semester="2">🚀 Học kỳ 2 (Unit 11–20)</button>
        </div>
    ` : "";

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
            <p>${isGrade5 ? "Đầy đủ 20 Unit (Học kỳ 1 & Học kỳ 2) — chọn chủ đề để luyện tập & chơi Mini-Game" : "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình"}</p>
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
        el.addEventListener("click", () => openExercise(el.dataset.url));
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

    document.getElementById("heroStartBtn")?.addEventListener("click", () => openExercise(`${REVIEW_GAME_FILE}?mode=challenge`));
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
        openUnitGamePicker(grade, semester === 2 ? 11 : 1);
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
            const fallbackUnit = window.GameBridge.getUnitData(5, 1) || {
                unitTitle: "Kho Luyện Tập Tổng Hợp",
                vocabulary: [],
                questions: []
            };
            window.GameBridge.setActivePayload(context || fallbackUnit);
        }
    }

    closeGamePicker();
    const targetUrl = window.GameBridge
        ? window.GameBridge.buildGameUrl(game.file, { title: game.title, skill: game.skillLabel })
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

function closeMarathonSelector() {
    closeGamePicker();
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