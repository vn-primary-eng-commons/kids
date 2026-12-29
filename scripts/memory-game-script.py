shared_memory_game_html = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MEMORY GAME - GLOBAL SUCCESS (AI Code prompted by Anh Nguyen)</title>

<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&display=swap" rel="stylesheet">

<style>
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: "Baloo 2", sans-serif;
  background: linear-gradient(135deg, #d7f3f5, #f2fdff);
  overflow-x: hidden;
  user-select: none;
}

/* Intro */
#introScreen {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #d7f3f5, #f2fdff);
  z-index: 50;
  padding: 20px;
}
#introScreen h1 {
  font-size: clamp(42px, 5.2vw, 76px);
  color: #0b6b75;
  text-align: center;
  line-height: 1.15;
  margin-bottom: 24px;
}
#startBtn {
  background-color: #0b6b75;
  color: white;
  border: none;
  padding: 16px 40px;
  font-size: clamp(32px, 4vw, 56px);
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 6px 0 #084e55;
  transition: transform .15s, box-shadow .15s;
}
#startBtn:hover { transform: translateY(-2px); box-shadow: 0 8px 0 #084e55; }

/* Teams */
#teams {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: clamp(24px, 8vw, 150px);
  margin: 18px 0;
  font-size: clamp(28px, 3.2vw, 48px);
  color: #0b6b75;
  z-index: 10;
}
.teamBox {
  background: white;
  padding: 16px 42px;
  border-radius: 20px;
  border: 3px solid transparent;
  box-shadow: 0 8px 24px rgba(11,107,117,0.12);
  transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
  contain: paint;
}
.teamBox.active {
  border-color: #0b6b75;
  box-shadow: 0 18px 40px rgba(11,107,117,0.35), inset 0 0 18px rgba(11,107,117,0.08);
  transform: translateY(-6px) scale(1.05);
}

/* Controls */
#controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 20;
}
.smallBtn, .unitSelect {
  background: #0b6b75;
  color: #fff;
  padding: 12px 18px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-family: "Baloo 2", sans-serif;
  font-size: 18px;
}
.unitSelect {
  background: #ffffff;
  color: #0b6b75;
  border: 2px solid #0b6b75;
  font-weight: 700;
}

/* Grid */
#grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  width: 100%;
  margin: 88px auto 40px;
  perspective: 1000px;
  contain: layout;
  padding: 0 12px;
}
@media (max-width: 900px) {
  #grid { grid-template-columns: repeat(2, 1fr); margin-top: 110px; }
}
.card {
  width: 100%;
  aspect-ratio: 5/2;
  cursor: pointer;
  transform: translateZ(0);
  will-change: transform;
  contain: paint;
}
.inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform .6s cubic-bezier(.2,.9,.3,1);
  transform-style: preserve-3d;
  will-change: transform;
  border-radius: 12px;
}
.card.flipped .inner { transform: rotateY(180deg); }

.face {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  overflow: hidden;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.front {
  transform: rotateY(180deg);
  background: #fff;
  border: 2px solid #bfe6ea;
}
.back {
  background: #afe5ea;
  font-weight: 800;
  color: #0b6b75;
  font-size: clamp(2.4rem, 4.5vw, 5rem);
}
.front img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}
.img-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #f0fdfa;
  color: #0b6b75;
  padding: 8px;
  text-align: center;
}
.img-fallback .emoji { font-size: clamp(2rem, 3.6vw, 3.6rem); line-height: 1.1; }
.img-fallback .label { font-size: clamp(1rem, 1.5vw, 1.4rem); font-weight: 700; }
.word {
  font-size: clamp(1.8rem, 3.5vw, 4.2rem);
  color: #0b6b75;
  text-transform: capitalize;
  text-align: center;
  font-weight: 700;
  padding: 0 10px;
}

/* Winner */
#winnerOverlay {
  position: fixed;
  inset: 0;
  background: rgba(255,255,255,0.96);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 60;
}
#winnerOverlay.active { display: flex; }
#winnerName {
  font-size: clamp(36px, 5vw, 60px);
  color: #0b6b75;
  font-weight: 700;
  margin-bottom: 20px;
}
#closeWinner {
  background: #0b6b75;
  color: white;
  padding: 14px 30px;
  border-radius: 10px;
  cursor: pointer;
  border: none;
  font-size: 20px;
}
</style>
</head>
<body>

<div id="introScreen">
  <h1 id="introTitle">🃏 MEMORY GAME - UNIT 1 🃏<br><span style="font-size:0.55em">(AI Code prompted by Anh Nguyen)</span></h1>
  <button id="startBtn">START GAME</button>
</div>

<div id="controls">
  <select id="unitSelect" class="unitSelect" aria-label="Select Unit">
    <option value="u1">Unit 1: All about me!</option>
    <option value="u2">Unit 2: Our homes</option>
  </select>
  <button id="shuffleBtn" class="smallBtn">Shuffle</button>
  <button id="restartBtn" class="smallBtn">Restart</button>
</div>

<div id="teams">
  <div id="teamABox" class="teamBox active">Team A: <span id="scoreA">0</span></div>
  <div id="teamBBox" class="teamBox">Team B: <span id="scoreB">0</span></div>
</div>

<div id="grid"></div>

<div id="winnerOverlay">
  <div style="text-align:center;">
    <div id="winnerName"></div>
    <button id="closeWinner" class="smallBtn">Play Again</button>
  </div>
</div>

<script>
const UNIT_BANKS = {
  u1: {
    label: "Unit 1: All about me!",
    items: [
      { word: "countryside", img: "../images/lop5/u1/countryside.jpg", emoji: "🌾" },
      { word: "dolphin", img: "../images/lop5/u1/dolphin.jpg", emoji: "🐬" },
      { word: "sandwich", img: "../images/lop5/u1/sandwich.jpg", emoji: "🥪" },
      { word: "table tennis", img: "../images/lop5/u1/table_tennis.jpg", emoji: "🏓" },
      { word: "city", img: "../images/lop5/u1/city.jpg", emoji: "🏙️" },
      { word: "favourite", img: "../images/lop5/u1/favourite.jpg", emoji: "⭐" },
      { word: "grade", img: "../images/lop5/u1/grade.jpg", emoji: "🎒" },
      { word: "class", img: "../images/lop5/u1/class.jpg", emoji: "🏫" }
    ]
  },
  u2: {
    label: "Unit 2: Our homes",
    items: [
      { word: "tower", img: "../images/lop5/u2/tower.jpg", emoji: "🗼" },
      { word: "village", img: "../images/lop5/u2/village.jpg", emoji: "🏡" },
      { word: "address", img: "../images/lop5/u2/address.jpg", emoji: "📍" },
      { word: "flat", img: "../images/lop5/u2/flat.jpg", emoji: "🏢" },
      { word: "house", img: "../images/lop5/u2/house.jpg", emoji: "🏠" },
      { word: "lane", img: "../images/lop5/u2/lane.jpg", emoji: "🛣️" },
      { word: "floor", img: "../images/lop5/u2/floor.jpg", emoji: "🪜" },
      { word: "street", img: "../images/lop5/u2/street.jpg", emoji: "🚦" }
    ]
  }
};

const WRONG_DELAY = 500;

function getInitialUnitKey() {
  const params = new URLSearchParams(window.location.search);
  const qUnit = (params.get("unit") || "").toLowerCase();
  if (UNIT_BANKS[qUnit]) return qUnit;
  return "u1";
}

let currentUnitKey = getInitialUnitKey();
let WORDS = UNIT_BANKS[currentUnitKey].items.slice();

(function hydrateFromBridge() {
  try {
    const raw = sessionStorage.getItem("gs_active_game_payload_v1");
    if (!raw) return;
    const payload = JSON.parse(raw);
    if (payload && Array.isArray(payload.vocabulary) && payload.vocabulary.length >= 2) {
      const validPairs = payload.vocabulary.filter(v => v.word);
      if (validPairs.length >= 2) {
        WORDS = validPairs.map(v => ({
          word: v.word,
          img: v.image || "",
          emoji: v.emoji || "🃏"
        }));
      }
    }
  } catch (_) {}
})();

let deck = [], firstCard = null, lock = false, matched = 0;
let currentTeam = "A", scoreA = 0, scoreB = 0;

const gridEl = document.getElementById("grid");
const unitSelect = document.getElementById("unitSelect");
const introTitle = document.getElementById("introTitle");
const startBtn = document.getElementById("startBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreAE = document.getElementById("scoreA");
const scoreBE = document.getElementById("scoreB");
const teamABox = document.getElementById("teamABox");
const teamBBox = document.getElementById("teamBBox");
const introScreen = document.getElementById("introScreen");
const winnerOverlay = document.getElementById("winnerOverlay");
const winnerNameE = document.getElementById("winnerName");
const closeWinner = document.getElementById("closeWinner");

const clickAudio = new Audio("../assets/click.mp3");
const whooshAudio = new Audio("../assets/whoosh.mp3");
const bgAudio = new Audio("../assets/bg-music.mp3");
bgAudio.loop = true;
bgAudio.volume = 0.08;

function syncUnitHeader() {
  unitSelect.value = currentUnitKey;
  const label = UNIT_BANKS[currentUnitKey]?.label || currentUnitKey.toUpperCase();
  document.title = `MEMORY GAME - ${label.toUpperCase()}`;
  introTitle.innerHTML = `🃏 MEMORY GAME - ${label.toUpperCase()} 🃏<br><span style="font-size:0.55em">(AI Code prompted by Anh Nguyen)</span>`;
}

function loadUnit(unitKey) {
  if (!UNIT_BANKS[unitKey]) return;
  currentUnitKey = unitKey;
  WORDS = UNIT_BANKS[unitKey].items.slice();
  const url = new URL(window.location.href);
  url.searchParams.set("unit", unitKey);
  window.history.replaceState({}, "", url);
  syncUnitHeader();
  startGame();
}

function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randPastel() {
  const h = Math.floor(Math.random() * 360);
  const s = 60 + Math.floor(Math.random() * 20);
  const l = 75 + Math.floor(Math.random() * 10);
  return `hsl(${h} ${s}% ${l}%)`;
}

function buildDeck() {
  deck = [];
  for (const w of WORDS) {
    deck.push({ type: "image", key: w.word, content: w.img, emoji: w.emoji || "🃏" });
    deck.push({ type: "word", key: w.word, content: w.word });
  }
  deck = shuffle(deck);
}

function renderGrid() {
  gridEl.innerHTML = "";
  deck.forEach((card, idx) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";
    cardEl.dataset.type = card.type;
    cardEl.dataset.key = card.key;

    const inner = document.createElement("div");
    inner.className = "inner";

    const back = document.createElement("div");
    back.className = "face back";
    back.style.background = randPastel();
    back.textContent = idx + 1;

    const front = document.createElement("div");
    front.className = "face front";
    if (card.type === "image") {
      if (card.content) {
        const img = document.createElement("img");
        img.src = card.content;
        img.alt = card.key;
        img.addEventListener("error", () => {
          front.innerHTML = `<div class="img-fallback"><span class="emoji">${card.emoji}</span><span class="label">${card.key}</span></div>`;
        });
        front.append(img);
      } else {
        front.innerHTML = `<div class="img-fallback"><span class="emoji">${card.emoji}</span><span class="label">${card.key}</span></div>`;
      }
    } else {
      front.innerHTML = `<div class="word">${card.content}</div>`;
    }

    inner.append(back, front);
    cardEl.append(inner);
    cardEl.addEventListener("click", () => onCardClick(cardEl));
    gridEl.append(cardEl);
  });
}

function speak(text, rate = 0.95) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function onCardClick(el) {
  if (lock || el.classList.contains("matched")) return;
  clickAudio.currentTime = 0;
  clickAudio.play().catch(() => {});
  el.classList.add("flipped");
  if (el.dataset.type === "word") speak(el.dataset.key);

  if (!firstCard) { firstCard = el; return; }

  const a = firstCard, b = el;
  firstCard = null;

  if (a.dataset.key === b.dataset.key && a.dataset.type !== b.dataset.type) {
    a.classList.add("matched");
    b.classList.add("matched");
    matched++;
    if (currentTeam === "A") { scoreA++; scoreAE.textContent = scoreA; }
    else { scoreB++; scoreBE.textContent = scoreB; }
    setTimeout(() => speak(a.dataset.key), 250);
  } else {
    lock = true;
    setTimeout(() => {
      a.classList.remove("flipped");
      b.classList.remove("flipped");
      lock = false;
      switchTeam();
    }, WRONG_DELAY);
  }

  checkEnd();
}

function switchTeam() {
  currentTeam = currentTeam === "A" ? "B" : "A";
  teamABox.classList.toggle("active", currentTeam === "A");
  teamBBox.classList.toggle("active", currentTeam === "B");
  whooshAudio.currentTime = 0;
  whooshAudio.play().catch(() => {});
}

function checkEnd() {
  if (matched === WORDS.length) {
    const winner =
      scoreA > scoreB ? "Team A" : scoreB > scoreA ? "Team B" : "It's a Tie!";
    winnerNameE.textContent = winner === "It's a Tie!" ? winner : `${winner} Wins!`;
    winnerOverlay.classList.add("active");
    speak("Congratulations " + winner);
    bgAudio.pause();
  }
}

function startGame() {
  introScreen.style.display = "none";
  matched = 0; firstCard = null; lock = false;
  currentTeam = "A"; scoreA = 0; scoreB = 0;
  scoreAE.textContent = scoreA; scoreBE.textContent = scoreB;
  teamABox.classList.add("active"); teamBBox.classList.remove("active");
  buildDeck(); renderGrid();
  bgAudio.currentTime = 0; bgAudio.play().catch(() => {});
}

syncUnitHeader();
unitSelect.addEventListener("change", (e) => loadUnit(e.target.value));
startBtn.addEventListener("click", startGame);
shuffleBtn.addEventListener("click", () => { whooshAudio.play().catch(() => {}); buildDeck(); renderGrid(); });
restartBtn.addEventListener("click", () => { winnerOverlay.classList.remove("active"); startGame(); });
closeWinner.addEventListener("click", () => { winnerOverlay.classList.remove("active"); startGame(); });
</script>
</body>
</html>
"""

with open("memory-game.html", "w", encoding="utf-8") as f:
    f.write(shared_memory_game_html)

print("Generated memory-game.html")