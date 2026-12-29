u2_memory_game_html = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MEMORY GAME - UNIT 2: OUR HOMES (AI Code prompted by Anh Nguyen)</title>

<!-- Font Google -->
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600&display=swap" rel="stylesheet">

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
}
#introScreen h1 {
  font-size: 80px;
  color: #0b6b75;
  text-align: center;
  margin-bottom: 24px;
}
#startBtn {
  background-color: #0b6b75;
  color: white;
  border: none;
  padding: 16px 40px;
  font-size: 60px;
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
  gap: 150px;
  margin: 18px 0;
  font-size: 50px;
  color: #0b6b75;
  z-index: 10;
}
.teamBox {
  background: white;
  padding: 20px 50px;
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

/* Controls - Moved to top left corner */
#controls { 
  display:flex; 
  justify-content:center; 
  gap:20px; 
  margin:20px 0; 
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 20;
}
.smallBtn {
  background: #0b6b75;
  color: #fff;
  padding: 16px 24px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-family: "Baloo 2", sans-serif;
  font-size: 18px;
}

/* Grid - Wider cards to fill laptop screen */
#grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  width: 100%;
  max-width: none;
  margin: 100px auto 40px;
  perspective: 1000px;
  contain: layout;
  padding: 0 10px;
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
}
.back {
  background: #afe5ea;
  font-weight: 800;
  color: #0b6b75;
  font-size: 5rem;
}
.front img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 10px;
  pointer-events: none;
}
.word {
  font-size: 4.5rem;
  color: #0b6b75;
  text-transform: capitalize;
  text-align: center;
  font-weight: 700;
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
#winnerOverlay.active { display:flex; }
#winnerName {
  font-size: 60px;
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

<!-- Intro -->
<div id="introScreen">
  <h1>🏡 MEMORY GAME - UNIT 2 🏡<br><span style="font-size:40px">(AI Code prompted by Anh Nguyen)</span></h1>
  <button id="startBtn">START GAME</button>
</div>

<!-- Controls - Top left -->
<div id="controls">
  <button id="shuffleBtn" class="smallBtn">Shuffle</button>
  <button id="restartBtn" class="smallBtn">Restart</button>
</div>

<!-- Teams -->
<div id="teams">
  <div id="teamABox" class="teamBox active">Team A: <span id="scoreA">0</span></div>
  <div id="teamBBox" class="teamBox">Team B: <span id="scoreB">0</span></div>
</div>

<!-- Grid -->
<div id="grid"></div>

<!-- Winner -->
<div id="winnerOverlay">
  <div style="text-align:center;">
    <div id="winnerName"></div>
    <button id="closeWinner" class="smallBtn">Play Again</button>
  </div>
</div>

<script>
const IMAGES = {
  building: "../images/lop5/u2/building.jpg",
  flat: "../images/lop5/u2/flat.jpg",
  house: "../images/lop5/u2/house.jpg",
  tower: "../images/lop5/u2/tower.jpg",
  address: "../images/lop5/u2/address.jpg",
  district: "../images/lop5/u2/district.jpg",
  village: "../images/lop5/u2/village.jpg",
  lane: "../images/lop5/u2/lane.jpg"
};
const WRONG_DELAY = 500;

const WORDS = Object.keys(IMAGES).map(k => ({
  word: k.replace(/_/g, " "),
  img: IMAGES[k],
}));

(function hydrateFromBridge() {
  try {
    const raw = sessionStorage.getItem("gs_active_game_payload_v1");
    if (!raw) return;
    const payload = JSON.parse(raw);
    if (payload && Array.isArray(payload.vocabulary) && payload.vocabulary.length >= 2) {
      const validPairs = payload.vocabulary.filter(v => v.word && v.image);
      if (validPairs.length >= 2) {
        WORDS.length = 0;
        validPairs.forEach(v => WORDS.push({ word: v.word, img: v.image }));
      }
    }
  } catch (_) {}
})();

let deck = [], firstCard = null, lock = false, matched = 0;
let currentTeam = "A", scoreA = 0, scoreB = 0;

const gridEl = document.getElementById("grid");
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

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck() {
  deck = [];
  for (const w of WORDS) {
    deck.push({ type: "image", key: w.word, content: w.img });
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
    back.textContent = idx + 1;

    const front = document.createElement("div");
    front.className = "face front";
    if (card.type === "image") {
      front.innerHTML = `<img src="${card.content}" alt="${card.key}">`;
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

startBtn.addEventListener("click", startGame);
shuffleBtn.addEventListener("click", () => { whooshAudio.play().catch(()=>{}); buildDeck(); renderGrid(); });
restartBtn.addEventListener("click", () => { winnerOverlay.classList.remove("active"); startGame(); });
closeWinner.addEventListener("click", () => { winnerOverlay.classList.remove("active"); startGame(); });
</script>
</body>
</html>
"""

with open("u2-memory-game.html", "w", encoding="utf-8") as f:
    f.write(u2_memory_game_html)

print("Generated u2-memory-game.html")