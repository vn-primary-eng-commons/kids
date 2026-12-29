import { store } from "../core/state.js";
import { getQuestionsForSession } from "../data/question-bank.js";

/**
 * Điều khiển giao diện luyện tập toàn màn hình (Fullscreen Practice Modal)
 */
export function initPracticeModal() {
  const overlay = document.getElementById("practiceOverlay");
  const closeBtn = document.getElementById("closePracticeBtn");

  closeBtn.addEventListener("click", closePracticeSession);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePracticeSession();
  });

  document.addEventListener("keydown", (e) => {
    if (!store.getState().modal.isOpen) return;
    if (e.key === "Escape") closePracticeSession();
  });
}

export function openPracticeSession({ grade, unit, branchKey, branchLabel, modeLabel }) {
  const questions = getQuestionsForSession({
    grade,
    unitId: unit.id,
    unitTitle: unit.title,
    unitTopic: unit.topic,
    branchKey,
    branchLabel
  });

  store.setState({
    modal: {
      isOpen: true,
      grade,
      unitId: unit.id,
      unitTitle: unit.title,
      branchType: branchKey,
      modeLabel,
      questions,
      currentIndex: 0,
      score: 0,
      answered: false
    }
  });

  renderPracticeModal();
}

export function closePracticeSession() {
  const overlay = document.getElementById("practiceOverlay");
  overlay.hidden = true;
  store.setState((prev) => ({
    modal: { ...prev.modal, isOpen: false }
  }));
}

function renderPracticeModal() {
  const { modal } = store.getState();
  const overlay = document.getElementById("practiceOverlay");
  if (!modal.isOpen) {
    overlay.hidden = true;
    return;
  }

  overlay.hidden = false;
  document.getElementById("modalGradeBadge").textContent = `Lớp ${modal.grade}`;
  document.getElementById("practiceModalTitle").textContent = `${modal.unitTitle}`;
  document.getElementById("modalModeBadge").textContent = modal.modeLabel;

  const total = modal.questions.length;
  const stage = document.getElementById("practiceStage");
  const progressText = document.getElementById("modalProgressText");
  const progressBar = document.getElementById("modalProgressBar");

  // Màn hình tổng kết sau khi hoàn thành
  if (modal.currentIndex >= total) {
    progressText.textContent = `Hoàn thành ${total}/${total}`;
    progressBar.style.width = "100%";
    store.saveUnitCompletion(modal.grade, modal.unitId, modal.score, total);

    stage.innerHTML = `
      <div class="question-box">
        <div style="font-size: 3.25rem; margin-bottom: 0.5rem;">🎉</div>
        <h3 class="question-prompt">Hoàn thành ${modal.unitTitle}!</h3>
        <p class="question-hint">Bạn trả lời đúng <strong>${modal.score} / ${total}</strong> câu.</p>
        <div class="stage-footer">
          <button type="button" class="btn-next-q" id="finishModalBtn">Quay lại danh sách bài học</button>
        </div>
      </div>
    `;
    stage.querySelector("#finishModalBtn").addEventListener("click", closePracticeSession);
    return;
  }

  const currentQ = modal.questions[modal.currentIndex];
  progressText.textContent = `Câu ${modal.currentIndex + 1} / ${total}`;
  progressBar.style.width = `${Math.round((modal.currentIndex / total) * 100)}%`;

  stage.innerHTML = `
    <div class="question-box">
      <p class="question-prompt">${currentQ.prompt}</p>
      <p class="question-hint">${currentQ.hint || ""}</p>
      <div class="options-grid">
        ${currentQ.options
          .map(
            (opt, idx) => `
              <button type="button" class="option-card" data-opt-idx="${idx}">
                ${String.fromCharCode(65 + idx)}. ${opt}
              </button>
            `
          )
          .join("")}
      </div>
      <div class="stage-footer" id="nextBtnWrap" hidden>
        <button type="button" class="btn-next-q" id="nextQuestionBtn">
          ${modal.currentIndex + 1 < total ? "Câu tiếp theo →" : "Xem kết quả →"}
        </button>
      </div>
    </div>
  `;

  stage.querySelectorAll("[data-opt-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentModal = store.getState().modal;
      if (currentModal.answered) return;

      const picked = Number(btn.dataset.optIdx);
      const isRight = picked === currentQ.answerIndex;

      stage.querySelectorAll("[data-opt-idx]").forEach((b, i) => {
        b.disabled = true;
        if (i === currentQ.answerIndex) b.classList.add("is-correct");
        else if (i === picked) b.classList.add("is-wrong");
      });

      store.setState((prev) => ({
        modal: {
          ...prev.modal,
          answered: true,
          score: isRight ? prev.modal.score + 1 : prev.modal.score
        }
      }));

      stage.querySelector("#nextBtnWrap").hidden = false;
    });
  });

  stage.querySelector("#nextQuestionBtn").addEventListener("click", () => {
    store.setState((prev) => ({
      modal: {
        ...prev.modal,
        currentIndex: prev.modal.currentIndex + 1,
        answered: false
      }
    }));
    renderPracticeModal();
  });
}
