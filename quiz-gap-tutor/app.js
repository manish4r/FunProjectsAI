const QUESTION_COUNT = 5;
const MISCONCEPTION_LABELS = {
  "numerator-denominator-reversal": "You may be swapping what the numerator and denominator count.",
  "fraction-counts-remaining-parts": "You may be counting the remaining pieces instead of the pieces the question asks about.",
  "add-numerator-and-denominator": "You may be adding the numerator and denominator instead of reading the fraction as part of a whole.",
  "denominator-counts-unshaded": "You may be counting only unshaded parts instead of all equal parts in the whole.",
  "changes-only-one-part": "You may be changing only one part of a fraction instead of scaling both parts by the same factor.",
  "adds-same-number": "You may be adding the same number to both parts instead of multiplying or dividing both by a shared factor.",
  "divides-only-numerator": "You may be simplifying only the numerator instead of dividing the numerator and denominator by the same number.",
  "uses-different-divisors": "You may be using different divisors for the numerator and denominator when simplifying.",
  "larger-denominator-means-larger-fraction": "You may be treating a larger denominator as a larger fraction, even though it means smaller pieces of the same whole.",
  "unit-fractions-assumed-equal": "You may be treating unit fractions with different-sized pieces as equal.",
  "ignores-same-sized-whole": "You may be comparing fractions without first checking that their wholes are the same size.",
  "compares-numerators-only": "You may be comparing only the numerators before renaming the fractions with equal-sized pieces.",
  "different-denominators-mean-equal": "You may be treating different denominators as though they make the fractions equal.",
  "cannot-compare-different-denominators": "You may be missing that equivalent fractions let you compare different denominators.",
  "adds-denominators": "You may be adding the denominators instead of keeping the shared piece size.",
  "denominator-counts-added-pieces": "You may be changing the denominator when adding pieces that are already the same size.",
  "multiplies-denominators": "You may be multiplying the denominators instead of adding the counts of matching pieces.",
  "subtracts-denominators": "You may be subtracting the denominators instead of keeping the shared piece size.",
  "adds-instead-of-subtracting": "You may be adding the numerators even though the question asks you to subtract.",
  "changes-denominator-when-subtracting": "You may be changing the denominator when subtracting fractions with matching denominators.",
  "adds-numerators-only": "You may be adding the numerators before making the piece sizes match.",
  "multiplies-numerators-and-denominators": "You may be multiplying fraction parts instead of finding a common denominator to add.",
  "subtracts-numerator-only": "You may be subtracting before making the piece sizes match.",
  "subtracts-numerators-without-common-denominator": "You may be subtracting fractions before rewriting them with the same denominator.",
  "reverses-ratio-order": "You may be reversing the order of the quantities in the ratio.",
  "compares-part-to-whole": "You may be comparing one group to the total instead of comparing the two groups named.",
  "adds-instead-of-scales-ratio": "You may be adding quantities instead of multiplying both parts of the ratio by the same factor.",
  "adds-ratio-terms": "You may be adding the quantities instead of scaling them together to keep the same relationship.",
  "does-not-scale-ratio": "You may be scaling one quantity without scaling the other to keep the ratio consistent.",
};

const state = {
  questions: [],
  concepts: {},
  session: [],
  currentIndex: 0,
  answers: [],
  selected: null,
};

const $ = (selector, root = document) => root.querySelector(selector);
const welcome = $("#welcome");
const quizSection = $("#quiz");
const resultsSection = $("#results");
const quizCard = $("#quiz-card");

async function loadBank() {
  try {
    const [questionsResponse, conceptsResponse] = await Promise.all([
      fetch("questions.json"),
      fetch("concepts.json"),
    ]);
    if (!questionsResponse.ok || !conceptsResponse.ok) {
      throw new Error("The question bank could not be loaded.");
    }
    const [questions, concepts] = await Promise.all([
      questionsResponse.json(),
      conceptsResponse.json(),
    ]);
    if (!Array.isArray(questions) || questions.length < 15 || Object.keys(concepts).length === 0) {
      throw new Error("The learning content is incomplete.");
    }
    state.questions = questions;
    state.concepts = concepts;
  } catch (error) {
    console.error("Unable to load the learning content:", error);
    showToast("We couldn't load the question bank. Please run this project using a local web server.");
    $("#start-button").disabled = true;
  }
}

function chooseDiagnostic() {
  const fractionConcepts = ["fraction_meaning", "equivalent_fractions", "compare_fractions", "add_like_fractions", "unlike_fractions"];
  const chosen = [];
  const ratioQuestions = state.questions.filter((question) => question.concept === "ratio_meaning");
  if (ratioQuestions.length) chosen.push(ratioQuestions[Math.floor(Math.random() * ratioQuestions.length)]);
  const shuffledConcepts = fractionConcepts
    .map((concept) => ({ concept, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ concept }) => concept);
  for (const concept of shuffledConcepts) {
    if (chosen.length >= QUESTION_COUNT) break;
    const candidates = state.questions.filter((question) => question.concept === concept && !chosen.includes(question));
    if (candidates.length) chosen.push(candidates[Math.floor(Math.random() * candidates.length)]);
  }
  const remaining = state.questions.filter((question) => !chosen.includes(question));
  while (chosen.length < QUESTION_COUNT && remaining.length) {
    const index = Math.floor(Math.random() * remaining.length);
    chosen.push(remaining.splice(index, 1)[0]);
  }
  return chosen.slice(0, QUESTION_COUNT);
}

function showView(view) {
  welcome.classList.toggle("hidden", view !== "home");
  document.querySelector(".subject-strip").classList.toggle("hidden", view !== "home");
  document.querySelector(".how-section").classList.toggle("hidden", view !== "home");
  document.querySelector(".footer").classList.toggle("hidden", view !== "home");
  quizSection.classList.toggle("hidden", view !== "quiz");
  resultsSection.classList.toggle("hidden", view !== "results");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startQuiz() {
  state.session = chooseDiagnostic();
  state.currentIndex = 0;
  state.answers = [];
  renderQuestion();
  showView("quiz");
}

function renderQuestion() {
  const question = state.session[state.currentIndex];
  state.selected = null;
  const choices = question.choices
    ? `<div class="answer-list" role="group" aria-label="Answer choices">${question.choices.map((choice, index) => `
        <button class="answer-option" type="button" data-answer="${escapeAttribute(choice.id)}">
          <span class="answer-key">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(choice.text)}</span>
        </button>`).join("")}</div>`
    : `<label class="section-label" for="short-answer">YOUR ANSWER</label><input id="short-answer" class="short-answer" type="text" autocomplete="off" placeholder="Type your answer here">`;
  quizCard.innerHTML = `
    <div class="quiz-progress"><span>QUESTION ${state.currentIndex + 1} OF ${state.session.length}</span><span>${Math.round((state.currentIndex / state.session.length) * 100)}% complete</span></div>
    <div class="progress-track" role="progressbar" aria-valuenow="${state.currentIndex}" aria-valuemin="0" aria-valuemax="${state.session.length}" aria-label="Quiz progress"><div class="progress-fill" style="width:${(state.currentIndex / state.session.length) * 100}%"></div></div>
    <span class="question-concept">${escapeHtml(conceptLabel(question.concept))}</span>
    <h2 class="question-prompt">${escapeHtml(question.prompt)}</h2>
    ${choices}
    <div class="quiz-controls"><span class="quiz-hint">There are no trick questions here.</span><button class="button button-primary quiz-next" type="button" disabled>${state.currentIndex === state.session.length - 1 ? "See my learning snapshot" : "Next question"} <span aria-hidden="true">→</span></button></div>`;

  quizCard.querySelectorAll(".answer-option").forEach((button) => {
    button.addEventListener("click", () => {
      quizCard.querySelectorAll(".answer-option").forEach((option) => option.classList.remove("selected"));
      button.classList.add("selected");
      state.selected = button.dataset.answer;
      $(".quiz-next", quizCard).disabled = false;
    });
  });
  const shortInput = $("#short-answer", quizCard);
  if (shortInput) shortInput.addEventListener("input", () => {
    state.selected = shortInput.value.trim();
    $(".quiz-next", quizCard).disabled = !state.selected;
  });
  $(".quiz-next", quizCard).addEventListener("click", saveAnswer);
}

function saveAnswer() {
  const question = state.session[state.currentIndex];
  const correct = isCorrect(question, state.selected);
  state.answers.push({
    question,
    answer: state.selected,
    correct,
    misconception: correct ? null : question.misconceptionSignals?.[state.selected] || null,
    reasoning: correct ? null : question.feedback?.[state.selected] || question.feedback?.incorrect || "This answer may point to a concept worth reviewing.",
  });
  state.currentIndex += 1;
  if (state.currentIndex < state.session.length) renderQuestion();
  else renderResults();
}

function isCorrect(question, answer) {
  if (answer === null || answer === undefined) return false;
  const normalized = normalizeAnswer(answer);
  const accepted = question.acceptedAnswers || [question.answer];
  return accepted.some((candidate) => normalizeAnswer(candidate) === normalized);
}

function normalizeAnswer(value) {
  return String(value).trim().toLowerCase().replace(/\s+/g, "").replace(/÷/g, "/");
}

function renderResults() {
  const correctCount = state.answers.filter((answer) => answer.correct).length;
  const misses = state.answers.filter((answer) => !answer.correct);
  $("#results-summary").textContent = misses.length
    ? `You got ${correctCount} of ${state.answers.length} right. We found ${misses.length === 1 ? "one idea" : `${misses.length} ideas`} to explore together.`
    : `You got all ${state.answers.length} right. Your fraction foundations are looking strong—try another round to explore more.`;

  const grouped = new Map();
  for (const miss of misses) {
    if (!grouped.has(miss.question.concept)) grouped.set(miss.question.concept, []);
    grouped.get(miss.question.concept).push(miss);
  }
  $("#diagnosis-list").innerHTML = grouped.size
    ? [...grouped.entries()].map(([conceptId, evidence]) => renderDiagnosis(conceptId, evidence)).join("")
    : `<article class="diagnosis-card"><div class="diagnosis-top"><div><span class="section-label">LOOKS SOLID</span><h2 class="diagnosis-title">Your fraction foundations are growing strong.</h2></div><span class="diagnosis-confidence">5 of 5 correct</span></div><p class="diagnosis-copy">You answered every question correctly. That's a great sign. Try another check to explore a different mix of fraction and ratio ideas.</p></article>`;

  showView("results");
  $("#diagnosis-list").querySelectorAll(".mastery-option").forEach((button) => {
    button.addEventListener("click", handleMasteryAnswer);
  });
}

function renderDiagnosis(conceptId, evidence) {
  const concept = state.concepts[conceptId];
  const specificSignals = evidence.map((item) => item.misconception).filter(Boolean);
  const signalCounts = new Map();
  specificSignals.forEach((signal) => signalCounts.set(signal, (signalCounts.get(signal) || 0) + 1));
  const strongestSignal = [...signalCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const diagnosis = strongestSignal
    ? MISCONCEPTION_LABELS[strongestSignal] || concept.diagnosis
    : concept.diagnosis;
  const evidenceText = evidence.map((item) => {
    const given = item.question.choices?.find((choice) => choice.id === item.answer)?.text || item.answer;
    return `“${item.question.prompt}” — your answer: “${given}”. ${item.reasoning}`;
  }).join(" ");
  return `<article class="diagnosis-card">
    <div class="diagnosis-top"><div><span class="section-label">A CONCEPT TO REVISIT · ${escapeHtml(concept.prerequisite)}</span><h2 class="diagnosis-title">${escapeHtml(concept.title)}</h2></div><span class="diagnosis-confidence">${specificSignals.length ? "Answer pattern matched" : "Worth a quick review"}</span></div>
    <p class="diagnosis-copy">${escapeHtml(diagnosis)}</p>
    <div class="evidence-box"><strong>What we noticed</strong>${escapeHtml(evidenceText)}</div>
    ${renderLesson(conceptId, concept)}
  </article>`;
}

function renderLesson(conceptId, concept) {
  return `<div class="lesson-panel">
    <h4>A mini-lesson, just for this idea</h4>
    <p>${escapeHtml(concept.lesson)}</p>
    <div class="lesson-analogy"><strong>Picture it:</strong> ${escapeHtml(concept.analogy)}</div>
    <ol class="lesson-steps">${concept.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    <h5 class="mastery-title">Quick mastery check</h5>
    ${concept.mastery.map((item, index) => `<div class="mastery-question">
      <p class="mastery-prompt">${escapeHtml(item.prompt)}</p>
      <div class="mastery-answers" role="group" aria-label="Mastery check ${index + 1}">
        ${item.choices.map((choice) => `<button class="mastery-option" type="button" data-concept="${escapeAttribute(conceptId)}" data-index="${index}" data-answer="${escapeAttribute(choice)}">${escapeHtml(choice)}</button>`).join("")}
      </div>
      <p class="mastery-feedback" aria-live="polite"></p>
    </div>`).join("")}
  </div>`;
}

function handleMasteryAnswer(event) {
  const button = event.currentTarget;
  const concept = state.concepts[button.dataset.concept];
  const question = concept.mastery[Number(button.dataset.index)];
  const container = button.closest(".mastery-question");
  const isRight = normalizeAnswer(button.dataset.answer) === normalizeAnswer(question.answer);
  container.querySelectorAll(".mastery-option").forEach((option) => {
    option.disabled = true;
    if (normalizeAnswer(option.dataset.answer) === normalizeAnswer(question.answer)) option.classList.add("correct");
  });
  if (!isRight) button.classList.add("incorrect");
  container.querySelector(".mastery-feedback").textContent = `${isRight ? "You got it!" : "Not quite."} ${question.explanation}`;
}

function conceptLabel(concept) {
  return state.concepts[concept]?.title || concept.replaceAll("_", " ");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

let toastTimeout;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add("hidden"), 5000);
}

$("#start-button").addEventListener("click", startQuiz);
$("#back-home").addEventListener("click", () => showView("home"));
$("#results-home").addEventListener("click", () => showView("home"));
$("#retry-button").addEventListener("click", startQuiz);

const fontSizes = ["normal", "large", "larger"];
const savedFontSize = localStorage.getItem("gapwise-font-size");
let fontSizeIndex = fontSizes.includes(savedFontSize) ? fontSizes.indexOf(savedFontSize) : 0;

function applyDisplaySettings(announce = false) {
  const fontSize = fontSizes[fontSizeIndex];
  document.documentElement.dataset.fontSize = fontSize;
  localStorage.setItem("gapwise-font-size", fontSize);
  $("#decrease-font").disabled = fontSizeIndex === 0;
  $("#increase-font").disabled = fontSizeIndex === fontSizes.length - 1;
  $("#decrease-font").setAttribute("aria-label", fontSizeIndex === 0 ? "Font size is normal" : "Decrease font size");
  $("#increase-font").setAttribute("aria-label", fontSizeIndex === fontSizes.length - 1 ? "Maximum font size" : "Increase font size");
  if (announce) showToast(fontSize === "normal" ? "Font size: standard" : `Font size: ${fontSize}`);
}

function savedTheme() {
  const stored = localStorage.getItem("gapwise-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme, announce = false) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("gapwise-theme", theme);
  const button = $("#theme-toggle");
  const isDark = theme === "dark";
  button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  button.querySelector(".theme-icon").textContent = isDark ? "☀" : "◐";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark ? "#18201b" : "#f6f7f2");
  if (announce) showToast(isDark ? "Dark mode on" : "Light mode on");
}

$("#decrease-font").addEventListener("click", () => {
  if (fontSizeIndex > 0) {
    fontSizeIndex -= 1;
    applyDisplaySettings(true);
  }
});
$("#increase-font").addEventListener("click", () => {
  if (fontSizeIndex < fontSizes.length - 1) {
    fontSizeIndex += 1;
    applyDisplaySettings(true);
  }
});
$("#theme-toggle").addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
});
applyTheme(savedTheme());
applyDisplaySettings();
loadBank();
