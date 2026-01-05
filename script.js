/* ================== Game State ================== */
let board = Array(9).fill("");
let human = "X";
let ai = "O";
let currentPlayer = human;
let gameMode = "ai"; // ai | pvp
let level = "easy"; // easy | medium | hard
let gameOver = false;

let scores = { X: 0, O: 0, draw: 0 };

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

/* ================== Core Play ================== */
function play(cell, index) {
  if (board[index] || gameOver) return;

  board[index] = currentPlayer;
  cell.innerText = currentPlayer;

  if (checkWinner(currentPlayer)) {
    scores[currentPlayer]++;
    updateScore();
    gameOver = true;
    return;
  }

  if (!board.includes("")) {
    scores.draw++;
    updateScore();
    handleDraw();
    gameOver = true;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";

  if (gameMode === "ai" && currentPlayer === ai) {
    setTimeout(aiMove, 350);
  }
}

/* ================== AI ================== */
function aiMove() {
  let move;

  if (level === "easy") {
    move = randomMove();
  } else if (level === "medium") {
    move = minimax(board, ai, 3).index;
  } else {
    move = minimax(board, ai).index;
  }

  board[move] = ai;
  document.querySelectorAll(".cell")[move].innerText = ai;

  if (checkWinner(ai)) {
    scores.O++;
    updateScore();
    gameOver = true;
    return;
  }

  if (!board.includes("")) {
    scores.draw++;
    updateScore();
    handleDraw();
    gameOver = true;
    return;
  }

  currentPlayer = human;
}

/* ================== Minimax ================== */
function minimax(newBoard, player, depth = Infinity) {
  let empty = newBoard
    .map((v, i) => v === "" ? i : null)
    .filter(v => v !== null);

  if (isWinner(newBoard, human)) return { score: -10 };
  if (isWinner(newBoard, ai)) return { score: 10 };
  if (empty.length === 0 || depth === 0) return { score: 0 };

  let moves = [];

  for (let i of empty) {
    let move = {};
    move.index = i;
    newBoard[i] = player;

    let result = minimax(
      newBoard,
      player === ai ? human : ai,
      depth - 1
    );

    move.score = result.score;
    newBoard[i] = "";
    moves.push(move);
  }

  return player === ai
    ? moves.reduce((a, b) => a.score > b.score ? a : b)
    : moves.reduce((a, b) => a.score < b.score ? a : b);
}

function randomMove() {
  let empty = board
    .map((v, i) => v === "" ? i : null)
    .filter(v => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

/* ================== Winner & Animations ================== */
function checkWinner(player) {
  for (let pattern of winPatterns) {
    if (pattern.every(i => board[i] === player)) {
      highlightWin(pattern);
      return true;
    }
  }
  return false;
}

function isWinner(b, p) {
  return winPatterns.some(w => w.every(i => b[i] === p));
}

function highlightWin(pattern) {
  let cells = document.querySelectorAll(".cell");
  pattern.forEach(i => cells[i].classList.add("win"));
}

function handleDraw() {
  document.querySelector(".board").classList.add("draw");
}

/* ================== Controls ================== */
function resetGame() {
  board.fill("");
  gameOver = false;
  currentPlayer = human;

  document.querySelector(".board").classList.remove("draw");
  document.querySelectorAll(".cell").forEach(c => {
    c.innerText = "";
    c.classList.remove("win");
  });
}

function updateScore() {
  document.getElementById("xScore").innerText = scores.X;
  document.getElementById("oScore").innerText = scores.O;
  document.getElementById("dScore").innerText = scores.draw;
}

function changeMode() {
  gameMode = document.getElementById("mode").value;
  resetGame();
}

function changeLevel() {
  level = document.getElementById("level").value;
  resetGame();
}
