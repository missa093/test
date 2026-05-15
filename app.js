const CLASSES = ["7Д"];

const STUDENTS_BY_CLASS = {
  "7Д": [
    "Абылкаева Индира",
    "Ахмадов Арман",
    "Ахметов Султан",
    "Баймурат Султан",
    "Бах Владислав",
    "Бекiш Асылжан",
    "Жабыкбай Расул",
    "Жусупов Радмир",
    "Зубковская Кира",
    "Измайлов Сергей",
    "Ильиных Леонид",
    "Кагабаева Малика",
    "Каминский Сергей",
    "Карелина Карина",
    "Киреева Дильназ",
    "Лукина Ангелина",
    "Мауль Анжела",
    "Миронов Марк",
    "Михеева Анна",
    "Омаров Алдияр",
    "Оспанов Даниал",
    "Пустякова Милена",
    "Раимбердиева Парвина",
    "Телегенев Жанат",
    "Труха Максим",
    "Шарипова Вера",
    "Шикунова Дарья",
  ],
};

const QUESTIONS = [
  {
    id: "q1",
    prompt: "Упростите выражение:",
    formula: String.raw`\frac{3x^2y}{6xy^2}`,
    options: [String.raw`\frac{xy}{2}`, String.raw`\frac{2x}{y}`, String.raw`\frac{x}{2y}`, String.raw`\frac{1}{2xy}`],
  },
  {
    id: "q2",
    prompt: "Выполните сложение дробей:",
    formula: String.raw`\frac{2}{x}+\frac{5}{x}`,
    options: [String.raw`\frac{10}{x}`, String.raw`\frac{7}{x}`, String.raw`\frac{7}{2x}`, String.raw`\frac{x}{7}`],
  },
  {
    id: "q3",
    prompt: "Выполните вычитание дробей:",
    formula: String.raw`\frac{7a}{b}-\frac{3a}{b}`,
    options: [String.raw`\frac{10a}{b}`, String.raw`\frac{4}{b}`, "4ab", String.raw`\frac{4a}{b}`],
  },
  {
    id: "q4",
    prompt: "Упростите выражение:",
    formula: String.raw`\frac{x+3}{x^2-9}`,
    options: [String.raw`\frac{1}{x-3}`, String.raw`\frac{1}{x+3}`, "x-3", "x+3"],
  },
  {
    id: "q5",
    prompt: "Выполните умножение дробей:",
    formula: String.raw`\frac{4a}{3b}\cdot\frac{9b^2}{8a^2}`,
    options: [String.raw`\frac{2a}{3b}`, String.raw`\frac{3a}{2b}`, String.raw`\frac{3b}{2a}`, String.raw`\frac{b}{6a}`],
  },
  {
    id: "q6",
    prompt: "Выполните деление дробей:",
    formula: String.raw`\frac{5x}{6y}:\frac{10x^2}{9y^2}`,
    options: [String.raw`\frac{4x}{3y}`, String.raw`\frac{3y}{4x}`, String.raw`\frac{15xy}{60}`, String.raw`\frac{3x}{4y}`],
  },
  {
    id: "q7",
    prompt: "Упростите выражение:",
    formula: String.raw`\frac{x^2-4}{x^2+4x+4}`,
    options: [String.raw`\frac{x+2}{x-2}`, "x-2", "1", String.raw`\frac{x-2}{x+2}`],
  },
  {
    id: "q8",
    prompt: "Выполните сложение дробей:",
    formula: String.raw`\frac{3}{x}+\frac{2}{x+1}`,
    options: [
      String.raw`\frac{5x+1}{x^2+x}`,
      String.raw`\frac{5}{2x+1}`,
      String.raw`\frac{5x+3}{x^2+x}`,
      String.raw`\frac{5}{x+1}`,
    ],
  },
  {
    id: "q9",
    prompt: "Упростите выражение:",
    formula: String.raw`\left(\frac{2a^2b}{3ab^2}\right)^2`,
    options: [String.raw`\frac{2a}{3b}`, String.raw`\frac{4a^2}{9b^2}`, String.raw`\frac{4a}{9b}`, String.raw`\frac{9b^2}{4a^2}`],
  },
  {
    id: "q10",
    prompt: "Выполните действия:",
    formula: String.raw`\frac{x^2-1}{x^2+2x+1}\cdot\frac{x+1}{x-1}`,
    options: ["x+1", String.raw`\frac{1}{x+1}`, "x-1", "1"],
  },
];

const state = {
  started: false,
  completed: false,
  studentClass: "",
  studentName: "",
  startedAt: null,
  timerId: null,
  answers: {},
  currentQuestion: 0,
  antifraudReason: "",
};

const elements = {
  introPanel: document.querySelector("#introPanel"),
  testPanel: document.querySelector("#testPanel"),
  resultPanel: document.querySelector("#resultPanel"),
  startForm: document.querySelector("#startForm"),
  classSelect: document.querySelector("#classSelect"),
  studentSelect: document.querySelector("#studentSelect"),
  quizForm: document.querySelector("#quizForm"),
  studentBadge: document.querySelector("#studentBadge"),
  questionCounter: document.querySelector("#questionCounter"),
  answeredCount: document.querySelector("#answeredCount"),
  progressFill: document.querySelector("#progressFill"),
  timer: document.querySelector("#timer"),
  prevButton: document.querySelector("#prevButton"),
  nextButton: document.querySelector("#nextButton"),
  submitButton: document.querySelector("#submitButton"),
  submitHint: document.querySelector("#submitHint"),
  scoreTitle: document.querySelector("#scoreTitle"),
  resultText: document.querySelector("#resultText"),
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });
}

function populateClasses() {
  elements.classSelect.innerHTML = CLASSES.map((className) => `<option value="${escapeHtml(className)}">${escapeHtml(className)}</option>`).join("");
  populateStudents();
}

function populateStudents() {
  const className = elements.classSelect.value;
  const students = STUDENTS_BY_CLASS[className] || [];
  elements.studentSelect.innerHTML = students
    .map((student) => `<option value="${escapeHtml(student)}">${escapeHtml(student)}</option>`)
    .join("");
}

function renderMath() {
  if (!window.katex) {
    document.querySelectorAll("[data-latex]").forEach((node) => {
      node.textContent = node.dataset.latex;
    });
    return;
  }

  document.querySelectorAll("[data-latex]").forEach((node) => {
    window.katex.render(node.dataset.latex, node, {
      throwOnError: false,
      displayMode: node.dataset.display === "true",
    });
  });
}

function renderCurrentQuestion() {
  const question = QUESTIONS[state.currentQuestion];
  const selectedAnswer = state.answers[question.id] || "";
  const options = question.options
    .map((option, optionIndex) => {
      const value = String(optionIndex);
      const checked = selectedAnswer === value ? "checked" : "";
      return `
        <label class="option">
          <input type="radio" name="${question.id}" value="${value}" ${checked} />
          <span class="option-math" data-latex="${escapeHtml(option)}"></span>
        </label>
      `;
    })
    .join("");

  elements.quizForm.innerHTML = `
    <article class="question-card">
      <p class="question-prompt">${escapeHtml(question.prompt)}</p>
      <div class="formula" data-display="true" data-latex="${escapeHtml(question.formula)}"></div>
      <div class="options">${options}</div>
    </article>
  `;

  elements.questionCounter.textContent = `Вопрос ${state.currentQuestion + 1} из ${QUESTIONS.length}`;
  elements.prevButton.disabled = state.currentQuestion === 0;
  elements.nextButton.classList.toggle("hidden", state.currentQuestion === QUESTIONS.length - 1);
  elements.submitButton.classList.toggle("hidden", state.currentQuestion !== QUESTIONS.length - 1);
  elements.progressFill.style.width = `${((state.currentQuestion + 1) / QUESTIONS.length) * 100}%`;
  updateProgress();
  renderMath();
}

function updateProgress() {
  const answered = Object.values(state.answers).filter(Boolean).length;
  elements.answeredCount.textContent = `${answered}/${QUESTIONS.length} отвечено`;
}

function updateTimer() {
  if (!state.startedAt) return;
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");
  elements.timer.textContent = `${minutes}:${seconds}`;
}

function saveCurrentAnswer() {
  const question = QUESTIONS[state.currentQuestion];
  const selected = new FormData(elements.quizForm).get(question.id);
  if (selected === null) return;
  state.answers[question.id] = selected;
  updateProgress();
}

function startTest(event) {
  event.preventDefault();
  if (!elements.studentSelect.value) return;

  state.started = true;
  state.studentClass = elements.classSelect.value;
  state.studentName = elements.studentSelect.value;
  state.startedAt = Date.now();
  elements.studentBadge.textContent = `${state.studentClass} · ${state.studentName}`;
  elements.introPanel.classList.add("hidden");
  elements.testPanel.classList.remove("hidden");
  renderCurrentQuestion();
  updateTimer();
  state.timerId = setInterval(updateTimer, 1000);
}

function goToQuestion(nextIndex) {
  saveCurrentAnswer();
  state.currentQuestion = Math.max(0, Math.min(nextIndex, QUESTIONS.length - 1));
  renderCurrentQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function submitResult(reason = "manual") {
  if (!state.started || state.completed) return;

  state.completed = true;
  state.antifraudReason = reason;
  clearInterval(state.timerId);
  saveCurrentAnswer();

  const payload = {
    className: state.studentClass,
    studentName: state.studentName,
    answers: state.answers,
    startedAt: new Date(state.startedAt).toISOString(),
    finishedAt: new Date().toISOString(),
    durationSeconds: Math.floor((Date.now() - state.startedAt) / 1000),
    finishReason: reason,
    userAgent: navigator.userAgent,
  };

  elements.submitButton.disabled = true;
  elements.submitHint.textContent = "Отправляем результат...";

  try {
    const response = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: reason !== "manual",
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Submit failed");
    showResult(data.score, reason);
  } catch {
    showResult(null, reason, true);
  }
}

function showResult(score, reason, hasError = false) {
  elements.testPanel.classList.add("hidden");
  elements.resultPanel.classList.remove("hidden");

  if (score === null) {
    elements.scoreTitle.textContent = hasError ? "Результат не удалось отправить" : "Тест завершён автоматически";
  } else {
    elements.scoreTitle.textContent = `Ваш балл: ${score} из ${QUESTIONS.length}`;
  }

  if (hasError) {
    elements.resultText.textContent = "Проверьте подключение и сообщите учителю. Ответы на экране не показываются.";
  } else if (reason === "manual") {
    elements.resultText.textContent = "Правильные ответы не показываются. Итоговый балл отправлен учителю.";
  } else {
    elements.resultText.textContent = "Зафиксирован выход из браузера или вкладки. Тест завершён, результат отправлен учителю.";
  }
}

function handleVisibilityExit() {
  if (state.started && !state.completed && document.visibilityState === "hidden") {
    submitResult("visibility_hidden");
  }
}

function handleWindowBlur() {
  if (!state.started || state.completed) return;
  window.setTimeout(() => {
    if (!state.completed && !document.hasFocus()) {
      submitResult("window_blur");
    }
  }, 1200);
}

elements.classSelect.addEventListener("change", populateStudents);
elements.startForm.addEventListener("submit", startTest);
elements.quizForm.addEventListener("change", saveCurrentAnswer);
elements.prevButton.addEventListener("click", () => goToQuestion(state.currentQuestion - 1));
elements.nextButton.addEventListener("click", () => goToQuestion(state.currentQuestion + 1));
elements.submitButton.addEventListener("click", () => submitResult("manual"));
document.addEventListener("visibilitychange", handleVisibilityExit);
window.addEventListener("blur", handleWindowBlur);
window.addEventListener("pagehide", () => submitResult("pagehide"));

populateClasses();
