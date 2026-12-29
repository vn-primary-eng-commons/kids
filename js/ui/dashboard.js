import { store } from "../core/state.js";
import { GRADES_META } from "../data/curriculum-schema.js";
import { CURRICULUM_BY_GRADE } from "../data/index.js";
import { openPracticeSession } from "./practice-modal.js";

/**
 * Render thanh chọn Lớp 1 - Lớp 5 và lưới các thẻ Unit / Review
 */
export function initDashboard() {
  const tabsContainer = document.getElementById("gradeTabs");
  const titleEl = document.getElementById("programTitle");
  const subtitleEl = document.getElementById("programSubtitle");
  const gridEl = document.getElementById("unitsGrid");

  const renderTabs = (activeGrade) => {
    tabsContainer.innerHTML = GRADES_META.map(
      (g) => `
        <button
          type="button"
          class="grade-tab ${g.grade === activeGrade ? "is-active" : ""}"
          data-grade="${g.grade}"
          aria-pressed="${g.grade === activeGrade}"
        >
          ${g.label}
        </button>
      `
    ).join("");
  };

  const renderGrid = (activeGrade) => {
    const meta = GRADES_META.find((g) => g.grade === activeGrade) || GRADES_META[4];
    titleEl.textContent = `Chương trình ${meta.label}`;
    subtitleEl.textContent = meta.subtitle;

    const cards = CURRICULUM_BY_GRADE[activeGrade] || [];
    gridEl.innerHTML = cards
      .map((card) => {
        const isReview = card.type === "review";
        const titleHtml = isReview
          ? `🏆 ${card.title}`
          : card.title;

        const branchesHtml = card.branches
          .map(
            (b) => `
              <button
                type="button"
                class="branch-btn"
                data-action="branch"
                data-unit-id="${card.id}"
                data-branch-key="${b.key}"
                data-branch-label="${b.label}"
              >
                <span class="branch-left">
                  <span class="branch-icon">${b.icon}</span>
                  <span>${b.label}</span>
                </span>
                <span class="branch-arrow">▶</span>
              </button>
            `
          )
          .join("");

        return `
          <article class="unit-card ${isReview ? "is-review" : ""}">
            <div class="unit-card-header">
              <div class="unit-title-wrap">
                <h2 class="unit-title">${titleHtml}</h2>
                ${card.topic ? `<p class="unit-topic" title="${card.topic}">${card.topic}</p>` : ""}
              </div>
              <span class="status-pill ${card.unlocked ? "" : "is-locked"}">
                ${card.unlocked ? "✅ Đã mở khóa" : "🔒 Chưa mở"}
              </span>
            </div>

            <div class="unit-branches">
              ${branchesHtml}
            </div>

            <div class="unit-actions">
              <button
                type="button"
                class="action-btn btn-review"
                data-action="review"
                data-unit-id="${card.id}"
              >
                ${isReview ? "▶ Ôn tập" : "Ôn tập"}
              </button>
              <button
                type="button"
                class="action-btn btn-challenge"
                data-action="challenge"
                data-unit-id="${card.id}"
              >
                ${isReview ? "▶ Thử thách" : "Thử thách"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  };

  tabsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-grade]");
    if (!btn) return;
    const nextGrade = Number(btn.dataset.grade);
    store.setState({ activeGrade: nextGrade });
  });

  gridEl.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;

    const { activeGrade } = store.getState();
    const cards = CURRICULUM_BY_GRADE[activeGrade] || [];
    const unit = cards.find((c) => c.id === trigger.dataset.unitId);
    if (!unit) return;

    const action = trigger.dataset.action;
    if (action === "branch") {
      openPracticeSession({
        grade: activeGrade,
        unit,
        branchKey: trigger.dataset.branchKey,
        branchLabel: trigger.dataset.branchLabel,
        modeLabel: trigger.dataset.branchLabel
      });
    } else if (action === "review") {
      openPracticeSession({
        grade: activeGrade,
        unit,
        branchKey: "vocab",
        branchLabel: "Ôn tập tổng hợp",
        modeLabel: "Ôn tập"
      });
    } else if (action === "challenge") {
      openPracticeSession({
        grade: activeGrade,
        unit,
        branchKey: "grammar",
        branchLabel: "Thử thách kiến thức",
        modeLabel: "Thử thách"
      });
    }
  });

  store.subscribe((state) => {
    renderTabs(state.activeGrade);
    renderGrid(state.activeGrade);
  });

  renderTabs(store.getState().activeGrade);
  renderGrid(store.getState().activeGrade);
}
