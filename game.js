const BOARD_SIZE = 10;
const BAUD_RATE = 115200;

const boardBox = document.getElementById("game-board");
const piecesBox = document.getElementById("pieces-container");
const scoreText = document.getElementById("score");
const bestText = document.getElementById("best-score");
const statusText = document.getElementById("game-status");
const progressText = document.getElementById("board-progress");
const piecesLeftText = document.getElementById("pieces-left");
const overlay = document.getElementById("message-overlay");
const messageText = document.getElementById("message-text");
const finalScoreText = document.getElementById("final-score");

const soundBtn = document.getElementById("sound-button");
const newGameBtn = document.getElementById("new-game");
const playAgainBtn = document.getElementById("play-again");
const connectBtn = document.getElementById("connect-controller");
const espStatus = document.getElementById("connection-status");
const espLight = document.getElementById("connection-light");

const shapes = [
  [[0, 0]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [0, 1]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 1]],
  [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[1, 0], [1, 1], [0, 2], [1, 2]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]],
  [[1, 0], [2, 0], [0, 1], [1, 1]]
];

const colors = [
  "block-yellow",
  "block-red",
  "block-blue",
  "block-green",
  "block-purple",
  "block-orange",
  "block-pink"
];

let board = [];
let pieces = [];
let picked = -1;
let cursorX = 4;
let cursorY = 4;

let score = 0;
let bestScore = 0;
let gameOver = false;
let soundOn = true;
let audioCtx = null;

const heldKeys = new Set();

let serialPort = null;
let serialReader = null;
let espConnected = false;
let buffer = "";
let previousCmd = "";
let waitDrop = false;

function beep(freq, ms) {
  if (!soundOn) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  gain.gain.value = 0.06;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  setTimeout(function () {
    osc.stop();
  }, ms);
}

function resetBoardArray() {
  board = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    const line = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      line.push("");
    }
    board.push(line);
  }
}

function randomPiece() {
  const shapeIndex = Math.floor(Math.random() * shapes.length);
  const colorIndex = Math.floor(Math.random() * colors.length);
  return {
    shape: shapes[shapeIndex],
    color: colors[colorIndex],
    used: false
  };
}

function selectNextOpenPiece() {
  for (let i = 0; i < pieces.length; i++) {
    if (!pieces[i].used) {
      picked = i;
      return;
    }
  }
  picked = -1;
}

function dealNewPieces() {
  pieces = [randomPiece(), randomPiece(), randomPiece()];
  selectNextOpenPiece();
  renderPieces();
}

function fitsAt(piece, startX, startY) {
  for (const [ox, oy] of piece.shape) {
    const x = startX + ox;
    const y = startY + oy;
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) {
      return false;
    }
    if (board[y][x] !== "") {
      return false;
    }
  }
  return true;
}

function containsOffset(shape, dx, dy) {
  for (const [ox, oy] of shape) {
    if (ox === dx && oy === dy) return true;
  }
  return false;
}

function renderBoard() {
  boardBox.innerHTML = "";
  let usedCells = 0;
  const active = picked >= 0 ? pieces[picked] : null;
  const validSpot = active && !active.used && fitsAt(active, cursorX, cursorY);

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "board-cell";

      if (board[y][x] !== "") {
        usedCells++;
        btn.classList.add(board[y][x]);
      } else if (active && !active.used && containsOffset(active.shape, x - cursorX, y - cursorY)) {
        if (validSpot) {
          btn.classList.add("preview", active.color);
        } else {
          btn.classList.add("invalid");
        }
      }

      if (x === cursorX && y === cursorY) {
        btn.classList.add("cursor");
      }

      btn.addEventListener("click", function () {
        if (gameOver) return;
        cursorX = x;
        cursorY = y;
        renderBoard();
      });

      boardBox.appendChild(btn);
    }
  }

  progressText.textContent = usedCells + " / 100";
}

function renderPieces() {
  piecesBox.innerHTML = "";
  let remaining = 0;

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (!piece.used) remaining++;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "piece-card";
    if (i === picked) card.classList.add("selected");
    card.disabled = piece.used;

    const preview = document.createElement("div");
    preview.className = "piece-grid";
    preview.style.gridTemplateColumns = "repeat(4, 19px)";
    preview.style.gridTemplateRows = "repeat(4, 19px)";

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const sq = document.createElement("span");
        if (containsOffset(piece.shape, x, y)) {
          sq.className = "piece-block " + piece.color;
        } else {
          sq.className = "piece-empty";
        }
        preview.appendChild(sq);
      }
    }

    card.appendChild(preview);
    card.addEventListener("click", function () {
      if (pieces[i].used || gameOver) return;
      picked = i;
      statusText.textContent = "block selected";
      renderPieces();
      renderBoard();
    });

    piecesBox.appendChild(card);
  }

  piecesLeftText.textContent = remaining;
}

function moveCursor(stepX, stepY) {
  if (gameOver) return;
  cursorX = Math.max(0, Math.min(BOARD_SIZE - 1, cursorX + stepX));
  cursorY = Math.max(0, Math.min(BOARD_SIZE - 1, cursorY + stepY));
  renderBoard();
}

function updateScore(points) {
  score += points;
  if (score > bestScore) {
    bestScore = score;
  }
  scoreText.textContent = score;
  bestText.textContent = bestScore;
}

function removeFullLines() {
  const fullRows = [];
  const fullCols = [];

  for (let y = 0; y < BOARD_SIZE; y++) {
    if (board[y].every(function (cell) { return cell !== ""; })) {
      fullRows.push(y);
    }
  }

  for (let x = 0; x < BOARD_SIZE; x++) {
    let filled = true;
    for (let y = 0; y < BOARD_SIZE; y++) {
      if (board[y][x] === "") {
        filled = false;
        break;
      }
    }
    if (filled) fullCols.push(x);
  }

  for (const r of fullRows) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      board[r][x] = "";
    }
  }

  for (const c of fullCols) {
    for (let y = 0; y < BOARD_SIZE; y++) {
      board[y][c] = "";
    }
  }

  const cleared = fullRows.length + fullCols.length;
  if (cleared > 0) {
    updateScore(cleared * 100);
    statusText.textContent = "cleared " + cleared;
    beep(620, 120);
  }
}

function noMovesLeft() {
  for (const piece of pieces) {
    if (piece.used) continue;
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (fitsAt(piece, x, y)) return false;
      }
    }
  }
  return true;
}

function placeSelectedPiece() {
  if (gameOver) return;
  if (picked < 0) {
    statusText.textContent = "select block first";
    return;
  }

  const piece = pieces[picked];
  if (!piece || piece.used) return;

  if (!fitsAt(piece, cursorX, cursorY)) {
    statusText.textContent = "cant put here";
    beep(150, 90);
    return;
  }

  for (const [ox, oy] of piece.shape) {
    board[cursorY + oy][cursorX + ox] = piece.color;
  }

  piece.used = true;
  updateScore(piece.shape.length);
  beep(360, 60);
  removeFullLines();

  const allUsed = pieces.every(function (p) { return p.used; });
  if (allUsed) {
    dealNewPieces();
  } else {
    selectNextOpenPiece();
    renderPieces();
  }

  renderBoard();

  if (noMovesLeft()) {
    gameOver = true;
    finalScoreText.textContent = score;
    messageText.textContent = "no space left";
    overlay.classList.remove("hidden");
    beep(120, 260);
  }
}

function startGame() {
  resetBoardArray();
  cursorX = 4;
  cursorY = 4;
  score = 0;
  gameOver = false;
  scoreText.textContent = "0";
  bestText.textContent = bestScore;
  statusText.textContent = "block selected";
  overlay.classList.add("hidden");
  dealNewPieces();
  renderBoard();
}

document.addEventListener("keydown", function (event) {
  const key = event.key.toLowerCase();
  if (key === "w" || key === "a" || key === "s" || key === "d" || key === " ") {
    event.preventDefault();
  }
  if (event.repeat || gameOver) return;

  if (key === "1" || key === "2" || key === "3") {
    const slot = Number(key) - 1;
    if (pieces[slot] && !pieces[slot].used) {
      picked = slot;
      statusText.textContent = "block selected";
      renderPieces();
      renderBoard();
    }
    return;
  }

  if (key === "w" || key === "a" || key === "s" || key === "d") {
    heldKeys.add(key);
    if (heldKeys.has("w") && heldKeys.has("a")) {
      placeSelectedPiece();
      return;
    }
    if (key === "w") moveCursor(0, -1);
    if (key === "a") moveCursor(-1, 0);
    if (key === "s") moveCursor(0, 1);
    if (key === "d") moveCursor(1, 0);
    return;
  }

  if (key === " " || key === "enter") {
    placeSelectedPiece();
  }
});

document.addEventListener("keyup", function (event) {
  heldKeys.delete(event.key.toLowerCase());
});

soundBtn.addEventListener("click", function () {
soundBtn.addEventListener("click", function () {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "sound on" : "sound off";
});

newGameBtn.addEventListener("click", startGame);
playAgainBtn.addEventListener("click", startGame);

function setEspUi(connected, label) {
  espStatus.textContent = label;
  espLight.className = connected ? "connected" : "";
  connectBtn.textContent = connected ? "connected" : "connect esp32";
}

function runEspCommand(rawLine) {
  const cmd = rawLine.trim().toUpperCase();
  if (!cmd || cmd === "PHOENIX_CONTROLLER_READY") return;
  if (cmd === "N") {
    previousCmd = "N";
    return;
  }
  if (cmd === previousCmd) return;
  previousCmd = cmd;

  if (cmd.includes("W") && cmd.includes("A")) {
    if (!waitDrop) {
      waitDrop = true;
      placeSelectedPiece();
      setTimeout(function () {
        waitDrop = false;
      }, 160);
    }
    return;
  }

  if (cmd === "W") moveCursor(0, -1);
  if (cmd === "A") moveCursor(-1, 0);
  if (cmd === "S") moveCursor(0, 1);
  if (cmd === "D") moveCursor(1, 0);
}

async function listenToEsp() {
  const decoder = new TextDecoderStream();
  const pipeDone = serialPort.readable.pipeTo(decoder.writable);
  serialReader = decoder.readable.getReader();

  try {
    while (espConnected) {
      const chunk = await serialReader.read();
      if (chunk.done) break;
      buffer += chunk.value;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (const line of lines) {
        runEspCommand(line);
      }
    }
  } catch (err) {
    console.log("serial read stopped:", err);
  } finally {
    try {
      serialReader.releaseLock();
    } catch (err) {}
    try {
      await pipeDone;
    } catch (err) {}
    serialReader = null;
  }

  espConnected = false;
  setEspUi(false, "not connect");
}

connectBtn.addEventListener("click", async function () {
  if (espConnected) {
    espConnected = false;
    try {
      if (serialReader) await serialReader.cancel();
    } catch (err) {}
    try {
      if (serialPort) await serialPort.close();
    } catch (err) {}
    setEspUi(false, "not connect");
    return;
  }

  if (!("serial" in navigator)) {
    espStatus.textContent = "use chrome or edge";
    return;
  }

  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: BAUD_RATE });
    espConnected = true;
    buffer = "";
    setEspUi(true, "connected");
    listenToEsp();
  } catch (err) {
    setEspUi(false, "not connect");
  }
});

startGame();
