const CLASSES = ["7А", "7Б", "7В", "7Г"];

const STUDENTS_BY_CLASS = {
  "7А": ["Иванов Иван", "Петрова Анна"],
  "7Б": ["Сидоров Максим", "Ким Алина"],
  "7В": ["Ахметов Данияр", "Смирнова Мария"],
  "7Г": ["Кузнецова София", "Орлов Артем"],
};

const QUESTIONS = [
  {
    id: "q1",
    prompt: "Упростите выражение:",
    formula: "3x²y / 6xy²",
    options: ["xy / 2", "2x / y", "x / 2y", "1 / 2xy"],
  },
  {
    id: "q2",
    prompt: "Выполните сложение дробей:",
    formula: "2 / x + 5 / x",
    options: ["10 / x", "7 / x", "7 / 2x", "x / 7"],
  },
  {
    id: "q3",
    prompt: "Выполните вычитание дробей:",
    formula: "7a / b - 3a / b",
    options: ["10a / b", "4 / b", "4ab", "4a / b"],
  },
  {
    id: "q4",
    prompt: "Упростите выражение:",
    formula: "(x + 3) / (x² - 9)",
    options: ["1 / (x - 3)", "1 / (x + 3)", "x - 3", "x + 3"],
  },
  {
    id: "q5",
    prompt: "Выполните умножение дробей:",
    formula: "(4a / 3b) · (9b² / 8a²)",
    options: ["2a / 3b", "3a / 2b", "3b / 2a", "b / 6a"],
  },
  {
    id: "q6",
    prompt: "Выполните деление дробей:",
    formula: "(5x / 6y) : (10x² / 9y²)",
    options: ["4x / 3y", "3y / 4x", "15xy / 60", "3x / 4y"],
  },
  {
    id: "q7",
    prompt: "Упростите выражение:",
    formula: "(x² - 4) / (x² + 4x + 4)",
    options: ["(x + 2) / (x - 2)", "x - 2", "1", "(x - 2) / (x + 2)"],
  },
  {
    id: "q8",
    prompt: "Выполните сложение дробей:",
    formula: "3 / x + 2 / (x + 1)",
    options: ["(5x + 1) / (x² + x)", "5 / (2x + 1)", "(5x + 3) / (x² + x)", "5 / (x + 1)"],
  },
  {
    id: "q9",
    prompt: "Упростите выражение:",
    formula: "(2a²b / 3ab²)²",
    options: ["2a / 3b", "4a² / 9b²", "4a / 9b", "9b² / 4a²"],
  },
  {
    id: "q10",
    prompt: "Выполните действия:",
    formula: "((x² - 1) / (x² + 2x + 1)) · ((x + 1) / (x - 1))",
    options: ["x + 1", "1 / (x + 1)", "x - 1", "1"],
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
  answeredCount: document.querySelector("#answeredCount"),
  timer: document.querySelector("#timer"),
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

function renderQuestions() {
  elements.quizForm.innerHTML = QUESTIONS.map((question, index) => {
    const options = question.options
      .map(
        (option, optionIndex) => `
          <label class="option">
            <input type="radio" name="${question.id}" value="${optionIndex}" />
            <span>${escapeHtml(option)}</span>
          </label>
        `,
      )
      .join("");

    return `
      <article class="question-card">
        <div class="question-title">
          <span class="question-number">${index + 1}</span>
          <div class="question-text">
            <span>${escapeHtml(question.prompt)}</span>
            <strong class="formula">${escapeHtml(question.formula)}</strong>
          </div>
        </div>
        <div class="options">${options}</div>
      </article>
    `;
  }).join("");
}

function updateProgress() {
  const answered = Object.keys(state.answers).length;
  elements.answeredCount.textContent = `${answered}/${QUESTIONS.length}`;
}

function updateTimer() {
  if (!state.startedAt) return;
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");
  elements.timer.textContent = `${minutes}:${seconds}`;
}

function collectAnswers() {
  const formData = new FormData(elements.quizForm);
  state.answers = QUESTIONS.reduce((result, question) => {
    result[question.id] = formData.get(question.id) || "";
    return result;
  }, {});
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
  renderQuestions();
  updateProgress();
  updateTimer();
  state.timerId = setInterval(updateTimer, 1000);
}

async function submitResult(reason = "manual") {
  if (!state.started || state.completed) return;

  state.completed = true;
  state.antifraudReason = reason;
  clearInterval(state.timerId);
  collectAnswers();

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
elements.quizForm.addEventListener("change", collectAnswers);
elements.submitButton.addEventListener("click", () => submitResult("manual"));
document.addEventListener("visibilitychange", handleVisibilityExit);
window.addEventListener("blur", handleWindowBlur);
window.addEventListener("pagehide", () => submitResult("pagehide"));

populateClasses();
