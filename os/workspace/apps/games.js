const startButton = document.querySelector("#game-start");
const target = document.querySelector("#game-target");
const board = document.querySelector("#game-board");
const scoreLabel = document.querySelector("#game-score");
const timeLabel = document.querySelector("#game-time");
const message = document.querySelector("#game-message");
const status = document.querySelector("#game-status");

let score = 0;
let timeLeft = 20;
let timerId;

function moveTarget() {
  const maxX = Math.max(0, board.clientWidth - target.offsetWidth);
  const maxY = Math.max(0, board.clientHeight - target.offsetHeight);
  target.style.left = `${Math.round(Math.random() * maxX)}px`;
  target.style.top = `${Math.round(Math.random() * maxY)}px`;
}

function finishRound() {
  window.clearInterval(timerId);
  timerId = undefined;
  target.hidden = true;
  startButton.disabled = false;
  startButton.textContent = "Play again";
  message.hidden = false;
  message.textContent = `Time! You scored ${score}.`;
  status.textContent = "Nice run. Start another round whenever you're ready.";
}

startButton.addEventListener("click", () => {
  window.clearInterval(timerId);
  score = 0;
  timeLeft = 20;
  scoreLabel.textContent = String(score);
  timeLabel.textContent = String(timeLeft);
  message.hidden = true;
  target.hidden = false;
  startButton.disabled = true;
  status.textContent = "Go! Tap the dot as quickly as you can.";
  moveTarget();
  timerId = window.setInterval(() => {
    timeLeft -= 1;
    timeLabel.textContent = String(timeLeft);
    if (timeLeft <= 0) finishRound();
  }, 1000);
});

target.addEventListener("click", () => {
  if (timerId === undefined) return;
  score += 1;
  scoreLabel.textContent = String(score);
  moveTarget();
});
