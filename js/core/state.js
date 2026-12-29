/**
 * Quản lý trạng thái tập trung cho cổng học tập Global Success Online (Lớp 1 - Lớp 5)
 */
const STORAGE_KEY = "gs_online_progress_v1";

function loadSavedProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

class LearningStore {
  constructor() {
    this.state = {
      activeGrade: 5, // Mặc định mở Lớp 5 giống ảnh mẫu
      progress: loadSavedProgress(),
      modal: {
        isOpen: false,
        grade: 5,
        unitId: null,
        unitTitle: "",
        branchType: "vocab", // vocab | grammar | lesson | review_all | challenge
        modeLabel: "Ôn tập",
        questions: [],
        currentIndex: 0,
        score: 0,
        answered: false
      }
    };
    this.listeners = new Set();
  }

  getState() {
    return this.state;
  }

  setState(updater) {
    const partial = typeof updater === "function" ? updater(this.state) : updater;
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  saveUnitCompletion(grade, unitId, score, total) {
    const key = `g${grade}_${unitId}`;
    const nextProgress = {
      ...this.state.progress,
      [key]: { score, total, updatedAt: Date.now() }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProgress));
    this.setState({ progress: nextProgress });
  }
}

export const store = new LearningStore();
