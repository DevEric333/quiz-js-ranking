const QUESTIONS = [
  {
    text: "Qual método adiciona um item ao final de um array em JavaScript?",
    answers: ["push()", "add()", "append()", "insert()"],
    correctIndex: 0
  },
  {
    text: "Qual é o resultado de: '2' + 2 em JavaScript?",
    answers: ["22", "4", "NaN", "Erro"],
    correctIndex: 0
  },
  {
    text: "Qual palavra-chave declara uma constante?",
    answers: ["var", "let", "const", "static"],
    correctIndex: 2
  },
  {
    text: "Qual evento dispara quando o usuário clica em um botão?",
    answers: ["onchange", "onclick", "onhover", "onpress"],
    correctIndex: 1
  },
  {
    text: "Qual método converte JSON em objeto JS?",
    answers: ["JSON.stringify()", "JSON.parse()", "toObject()", "parseJSON()"],
    correctIndex: 1
  }
];

const TIME_PER_QUESTION = 15;
const RANK_SIZE = 5;
const LS_KEY = "quizjs_ranking_v1";

const scrStart = document.getElementById("screen-start");
const scrQuiz  = document.getElementById("screen-quiz");
const scrEnd   = document.getElementById("screen-end");

const btnStart = document.getElementById("btn-start");
const btnNext  = document.getElementById("btn-next");
const btnRestart = document.getElementById("btn-restart");
const btnClear = document.getElementById("btn-clear");

const rankingListStart = document.getElementById("ranking-list");
const rankingListEnd   = document.getElementById("ranking-list-end");

const qText    = document.getElementById("question-text");
const answersC = document.getElementById("answers");
const qCounter = document.getElementById("question-counter");
const timerEl  = document.getElementById("timer");

const finalScoreEl = document.getElementById("final-score");
const saveForm = document.getElementById("save-form");
const nameInput = document.getElementById("player-name");

let currentIndex = 0;
let score = 0;
let selectedIndex = null;
let timer = null;
let timeLeft = TIME_PER_QUESTION;

function showScreen(screenEl) {
  [scrStart, scrQuiz, scrEnd].forEach(s => s.classList.remove("active"));
  screenEl.classList.add("active");
}

function resetState() {
  currentIndex = 0;
  score = 0;
  selectedIndex = null;
  clearInterval(timer);
  timeLeft = TIME_PER_QUESTION;
  timerEl.textContent = "⏱️ " + timeLeft;
}

function updateCounter() {
  qCounter.textContent = `Pergunta ${currentIndex + 1}/${QUESTIONS.length}`;
}

function startTimer() {
  clearInterval(timer);
  timeLeft = TIME_PER_QUESTION;
  timerEl.textContent = "⏱️ " + timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = "⏱️ " + timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timer);
      lockQuestion();
    }
  }, 1000);
}

function renderQuestion() {
  const q = QUESTIONS[currentIndex];
  updateCounter();
  qText.textContent = q.text;
  answersC.innerHTML = "";
  btnNext.disabled = true;
  selectedIndex = null;

  q.answers.forEach((answer, idx) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.textContent = answer;
    btn.addEventListener("click", () => onSelect(idx));
    answersC.appendChild(btn);
  });

  startTimer();
}

function onSelect(idx) {
  if (selectedIndex !== null) return;
  selectedIndex = idx;

  const buttons = Array.from(answersC.children);
  buttons.forEach((b) => b.classList.remove("selected"));
  buttons[idx].classList.add("selected");

  lockQuestion();
}

function lockQuestion() {
  const q = QUESTIONS[currentIndex];
  clearInterval(timer);

  const buttons = Array.from(answersC.children);
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === q.correctIndex) b.classList.add("correct");
    if (selectedIndex !== null && idx === selectedIndex && selectedIndex !== q.correctIndex) {
      b.classList.add("wrong");
    }
  });

  if (selectedIndex === q.correctIndex) {
    score++;
  }

  btnNext.disabled = false;
}

function nextQuestion() {
  currentIndex++;
  if (currentIndex < QUESTIONS.length) {
    renderQuestion();
  } else {
    endGame();
  }
}

function endGame() {
  finalScoreEl.textContent = `${score} / ${QUESTIONS.length}`;
  showScreen(scrEnd);
  renderRanking(rankingListEnd);
}

function getRanking() {
  try {
    const data = localStorage.getItem(LS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveRanking(name, points) {
  const ranking = getRanking();
  ranking.push({
    name: name.trim() || "Anônimo",
    score: points,
    date: new Date().toISOString()
  });

  ranking.sort((a,b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.date) - new Date(a.date);
  });

  const trimmed = ranking.slice(0, RANK_SIZE);
  localStorage.setItem(LS_KEY, JSON.stringify(trimmed));
  return trimmed;
}

function renderRanking(listEl) {
  const ranking = getRanking();
  listEl.innerHTML = "";
  if (ranking.length === 0) {
    listEl.innerHTML = "<li>Ninguém no ranking ainda. Seja o primeiro!</li>";
    return;
  }
  ranking.forEach((item, i) => {
    const li = document.createElement("li");
    const when = new Date(item.date).toLocaleDateString("pt-BR");
    li.innerHTML = `<strong>${i+1}º</strong> ${item.name} — ${item.score} pts <small>(${when})</small>`;
    listEl.appendChild(li);
  });
}

btnStart.addEventListener("click", () => {
  resetState();
  showScreen(scrQuiz);
  renderQuestion();
});

btnNext.addEventListener("click", nextQuestion);

btnRestart.addEventListener("click", () => {
  showScreen(scrStart);
  renderRanking(rankingListStart);
});

btnClear.addEventListener("click", () => {
  localStorage.removeItem(LS_KEY);
  renderRanking(rankingListEnd);
  renderRanking(rankingListStart);
});

saveForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value;
  saveRanking(name, score);
  nameInput.value = "";
  renderRanking(rankingListEnd);
  renderRanking(rankingListStart);
  alert("Pontuação salva no ranking!");
});

renderRanking(rankingListStart);