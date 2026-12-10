const questionsURL = "data/questions.json";

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let answeredQuestions = 0;
let isAnswered = false;
const bestScoreKey = "geographyQuizBestScore";
let bestScoreValue = 0;

const quizCard = document.querySelector("#quiz-card");
const quizForm = document.querySelector("#quiz-form");

const questionCounter = document.querySelector("#question-counter");
const questionCategory = document.querySelector("#question-category");
const questionText = document.querySelector("#question-text");

const answerOptions = document.querySelector("#answer-options");
const answerFeedback = document.querySelector("#answer-feedback");

const currentScore = document.querySelector("#current-score");
const quizProgress = document.querySelector("#quiz-progress");
const bestScore = document.querySelector("#best-score");
const quizProgressBar = document.querySelector("#quiz-progress-bar");

const checkAnswerButton = document.querySelector("#check-answer");
const nextQuestionButton = document.querySelector("#next-question");

const quizResults = document.querySelector("#quiz-results");
const resultsTitle = document.querySelector("#results-title");
const resultsMessage = document.querySelector("#results-message");

const resultsScoreCircle = document.querySelector("#results-score-circle");
const resultsPercentage = document.querySelector("#results-percentage");

const correctAnswers = document.querySelector("#correct-answers");
const incorrectAnswers = document.querySelector("#incorrect-answers");

const restartQuizButton = document.querySelector("#restart-quiz");

function createAnswerOption(option, index) {
	return `
    <label class="answer-option">
      <input
        type="radio"
        name="answer"
        value="${index}"
        required
      >
      <span>${option}</span>
    </label>
  `;
}

function displayQuestion() {
	const question = questions[currentQuestionIndex];

	if (!question) return;

	isAnswered = false;

	questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
	questionCategory.textContent = question.category;
	questionText.textContent = question.question;
	answerOptions.innerHTML = question.options.map(createAnswerOption).join("");
	answerFeedback.textContent = "";
	answerFeedback.className = "answer-feedback";
	checkAnswerButton.hidden = false;
	nextQuestionButton.hidden = true;
}

function loadBestScore() {
	const savedBestScore = localStorage.getItem(bestScoreKey);

	bestScoreValue = Number(savedBestScore) || 0;
}

function saveBestScore() {
	if (score > bestScoreValue) {
		bestScoreValue = score;

		localStorage.setItem(bestScoreKey, `${bestScoreValue}`);
	}
}

function updateStatistics() {
	const totalQuestion = questions.length;

	const progress =
		totalQuestion > 0
			? Math.round((answeredQuestions / totalQuestion) * 100)
			: 0;

	currentScore.textContent = `${score} / ${totalQuestion}`;
	quizProgress.textContent = `${progress}%`;
	bestScore.textContent = `${bestScoreValue} / ${totalQuestion}`;

	quizProgressBar.max = totalQuestion || 1;
	quizProgressBar.value = answeredQuestions;
}

async function loadQuestions() {
	try {
		const response = await fetch(questionsURL);

		if (!response.ok) {
			throw new Error("Unable to load questions.");
		}

		questions = await response.json();

		if (!Array.isArray(questions) || questions.length === 0) {
			throw new Error("No questions available.");
		}

		loadBestScore();
		displayQuestion();
		updateStatistics();
	} catch (error) {
		console.error("Error loading questions:", error);

		quizCard.textContent = "Unable to load questions. Please try again later.";
	}
}

function showAnswerFeedback(isCorrect, question) {
	answerFeedback.className = `answer-feedback ${isCorrect ? "feedback-correct" : "feedback-incorrect"}`;

	answerFeedback.innerHTML = `
    <p class="feedback-title">${isCorrect ? "Correct answer!" : "Incorrect answer."}</p>
    <p>${question.explanation}</p>
  `;
}

function highlightAnswers(selectedAnswer, correctAnswer) {
	const options = answerOptions.querySelectorAll(".answer-option");

	options.forEach((option, index) => {
		const input = option.querySelector("input");

		input.disabled = true;

		if (index === correctAnswer) {
			option.classList.add("answer-correct");
		} else if (index === selectedAnswer) {
			option.classList.add("answer-incorrect");
		}
	});
}

function handleAnswerSubmit(event) {
	event.preventDefault();

	if (isAnswered) return;

	const selectedOption = quizForm.querySelector('input[name="answer"]:checked');

	if (!selectedOption) return;

	const question = questions[currentQuestionIndex];

	if (!question) return;

	const selectedAnswer = Number(selectedOption.value);
	const isCorrect = selectedAnswer === question.correctAnswer;

	isAnswered = true;
	answeredQuestions++;

	if (isCorrect) {
		score++;
	}

	highlightAnswers(selectedAnswer, question.correctAnswer);

	showAnswerFeedback(isCorrect, question);

	updateStatistics();

	checkAnswerButton.hidden = true;
	nextQuestionButton.hidden = false;

	nextQuestionButton.textContent =
		currentQuestionIndex === questions.length - 1
			? "View Results"
			: "Next Question";
}

function getResultsMessage(percentage) {
	if (percentage === 100) {
		return "Amazing! You are a geography expert!";
	}

	if (percentage >= 80) {
		return "Great job! You know a lot about the world.";
	}

	if (percentage >= 60) {
		return "Good work! Keep exploring the world.";
	}

	if (percentage >= 40) {
		return "Nice try! There is still more to discover.";
	}

	return "Keep learning and exploring. You can do it!";
}

function showQuizResults() {
	const totalQuestions = questions.length;

	const percentage = Math.round((score / totalQuestions) * 100);
	const incorrect = totalQuestions - score;

	saveBestScore();
	updateStatistics();

	resultsMessage.textContent = getResultsMessage(percentage);
	resultsPercentage.textContent = `${percentage}%`;

	correctAnswers.textContent = `${score}`;
	incorrectAnswers.textContent = `${incorrect}`;

	resultsScoreCircle.style.setProperty("--score-percentage", `${percentage}%`);

	quizCard.hidden = true;
	quizResults.hidden = false;

	resultsTitle.focus();
}

function handleNextQuestion() {
	if (!isAnswered) return;

	if (currentQuestionIndex < questions.length - 1) {
		currentQuestionIndex++;
		displayQuestion();
	} else {
		showQuizResults();
	}
}

function restartQuiz() {
	currentQuestionIndex = 0;
	score = 0;
	answeredQuestions = 0;
	isAnswered = false;

	quizResults.hidden = true;
	quizCard.hidden = false;

	displayQuestion();
	updateStatistics();

	questionText.focus();
}

if (quizForm) {
	quizForm.addEventListener("submit", handleAnswerSubmit);
}

if (nextQuestionButton) {
	nextQuestionButton.addEventListener("click", handleNextQuestion);
}

if (restartQuizButton) {
	restartQuizButton.addEventListener("click", restartQuiz);
}

loadQuestions();
