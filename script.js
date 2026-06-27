const MAX_ATTEMPTS = 10;
const MIN_NUMBER = 1;
const MAX_NUMBER = 100;
const STORAGE_KEY = 'number-guessing-game-state';

const guessForm = document.getElementById('guessForm');
const guessInput = document.getElementById('guessInput');
const newRoundButton = document.getElementById('newRoundBtn');
const resetButton = document.getElementById('resetBtn');

const scoreValue = document.getElementById('scoreValue');
const attemptsValue = document.getElementById('attemptsValue');
const roundValue = document.getElementById('roundValue');
const roundsWonValue = document.getElementById('roundsWonValue');
const roundsPlayedValue = document.getElementById('roundsPlayedValue');
const bestScoreValue = document.getElementById('bestScoreValue');
const lastGuessValue = document.getElementById('lastGuessValue');
const roundStatus = document.getElementById('roundStatus');
const resultMessage = document.getElementById('resultMessage');
const hintMessage = document.getElementById('hintMessage');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');

let secretNumber = 0;
let attemptsLeft = MAX_ATTEMPTS;
let score = 0;
let roundsPlayed = 0;
let roundsWon = 0;
let currentRound = 1;
let bestScore = 0;
let lastGuess = null;
let gameActive = true;
let history = [];

function startNewRound() {
  secretNumber = generateRandomNumber();
  attemptsLeft = MAX_ATTEMPTS;
  gameActive = true;
  guessInput.disabled = false;
  guessInput.value = '';
  guessInput.focus();
  resultMessage.textContent = 'A fresh round is ready. Make your first guess!';
  hintMessage.textContent = `Hint: The number is between ${MIN_NUMBER} and ${MAX_NUMBER}.`;
  updateUI();
}

function initializeGame() {
  const savedState = loadState();
  if (savedState) {
    bestScore = savedState.bestScore || 0;
    history = savedState.history || [];
  }
  startNewRound();
  updateHistory();
}

function generateRandomNumber() {
  return Math.floor(Math.random() * MAX_NUMBER) + MIN_NUMBER;
}

function calculateScore(attemptsUsed) {
  return Math.max(10, 110 - attemptsUsed * 10);
}

function updateUI() {
  scoreValue.textContent = score;
  attemptsValue.textContent = attemptsLeft;
  roundValue.textContent = currentRound;
  roundsWonValue.textContent = roundsWon;
  roundsPlayedValue.textContent = roundsPlayed;
  bestScoreValue.textContent = bestScore;
  lastGuessValue.textContent = lastGuess === null ? '—' : lastGuess;

  if (gameActive) {
    roundStatus.textContent = `Round ${currentRound} • ${attemptsLeft} attempts available`;
  } else {
    roundStatus.textContent = `Round ${currentRound} complete • Start a new round to continue`;
  }

  updateHistory();
  saveState();
}

function updateHistory() {
  historyCount.textContent = `${history.length} guess${history.length === 1 ? '' : 'es'} recorded`;

  if (history.length === 0) {
    historyList.innerHTML = '<li class="empty-state">No guesses yet. Your first guess will appear here.</li>';
    return;
  }

  historyList.innerHTML = '';
  history.slice().reverse().forEach((entry) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <div>
        <strong>Guess ${entry.guess}</strong>
        <div>${entry.roundLabel}</div>
      </div>
      <span class="result-pill">${entry.result}</span>
    `;
    historyList.appendChild(item);
  });
}

function saveState() {
  const data = {
    bestScore,
    history,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.warn('Could not read saved game state.', error);
    return null;
  }
}

function addHistoryEntry(guess, result, roundLabel) {
  history.push({
    guess,
    result,
    roundLabel,
  });
  updateHistory();
}

function handleGuess(event) {
  event.preventDefault();

  if (!gameActive) {
    resultMessage.textContent = 'This round is over. Start a new round to play again.';
    hintMessage.textContent = 'Use the New Round button to begin another challenge.';
    return;
  }

  const rawValue = guessInput.value.trim();

  if (rawValue === '') {
    resultMessage.textContent = 'Please enter a number before guessing.';
    hintMessage.textContent = 'A blank guess cannot be accepted.';
    return;
  }

  const guess = Number(rawValue);

  if (!Number.isInteger(guess)) {
    resultMessage.textContent = 'That is not a valid number.';
    hintMessage.textContent = 'Please enter a whole number between 1 and 100.';
    return;
  }

  if (guess < MIN_NUMBER || guess > MAX_NUMBER) {
    resultMessage.textContent = 'Your guess must be between 1 and 100.';
    hintMessage.textContent = 'Keep your guess inside the allowed range.';
    return;
  }

  lastGuess = guess;
  const attemptsUsed = MAX_ATTEMPTS - attemptsLeft + 1;

  if (guess === secretNumber) {
    const pointsEarned = calculateScore(attemptsUsed);
    score += pointsEarned;
    roundsWon += 1;
    roundsPlayed += 1;
    bestScore = Math.max(bestScore, score);
    gameActive = false;
    guessInput.disabled = true;
    resultMessage.textContent = `Correct! The number was ${secretNumber}.`;
    hintMessage.textContent = `You earned ${pointsEarned} points in ${attemptsUsed} attempt${attemptsUsed === 1 ? '' : 's'}.`;
    addHistoryEntry(guess, `Correct (+${pointsEarned})`, `Round ${currentRound - 1}`);
    updateUI();
    return;
  }

  attemptsLeft -= 1;

  if (attemptsLeft === 0) {
    roundsPlayed += 1;
    gameActive = false;
    guessInput.disabled = true;
    resultMessage.textContent = `Game over! The correct number was ${secretNumber}.`;
    hintMessage.textContent = 'No attempts left. Start a new round to try again.';
    addHistoryEntry(guess, 'Game Over', `Round ${currentRound}`);
    updateUI();
    return;
  }

  const clue = guess < secretNumber ? 'Too low. Try a higher number.' : 'Too high. Try a lower number.';
  resultMessage.textContent = `Not quite. ${clue}`;
  hintMessage.textContent = `${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left.`;
  addHistoryEntry(guess, clue, `Round ${currentRound}`);
  updateUI();
}

function resetGame() {
  secretNumber = generateRandomNumber();
  attemptsLeft = MAX_ATTEMPTS;
  score = 0;
  roundsPlayed = 0;
  roundsWon = 0;
  currentRound = 1;
  bestScore = 0;
  lastGuess = null;
  gameActive = true;
  history = [];
  guessInput.disabled = false;
  guessInput.value = '';
  localStorage.removeItem(STORAGE_KEY);
  resultMessage.textContent = 'The game has been reset. Start guessing!';
  hintMessage.textContent = 'Hint: The number is between 1 and 100.';
  updateUI();
}

guessForm.addEventListener('submit', handleGuess);
newRoundButton.addEventListener('click', () => {
  currentRound += 1;
  startNewRound();
});
resetButton.addEventListener('click', resetGame);

initializeGame();
