var BOARD_SIZE = 10;
var BAUD_RATE = 115200;

var boardBox = document.getElementById("game-board");
var piecesBox = document.getElementById("pieces-container");
var scoreText = document.getElementById("score");
var bestText = document.getElementById("best-score");
var statusText = document.getElementById("game-status");
var progressText = document.getElementById("board-progress");
var piecesLeftText = document.getElementById("pieces-left");
var overlay = document.getElementById("message-overlay");
var messageText = document.getElementById("message-text");
var finalScoreText = document.getElementById("final-score");

var soundBtn = document.getElementById("sound-button");
var newGameBtn = document.getElementById("new-game");
var playAgainBtn = document.getElementById("play-again");
var connectBtn = document.getElementById("connect-controller");
var espStatus = document.getElementById("connection-status");
var espLight = document.getElementById("connection-light");

var shapes = [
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

var colors = [
  "block-yellow",
  "block-red",
  "block-blue",
  "block-green",
  "block-purple",
  "block-orange",
  "block-pink"
];

var board = [];
var pieces = [];
var picked = -1;
var cursorX = 4;
var cursorY = 4;

var score = 0;
var bestScore = 0;
var gameOver = false;
var soundOn = true;
var keysDown = {};

var port = null;
var reader = null;
var isConnected = false;
var serialText = "";
var lastCmd = "";
var dropBlocked = false;

function makeBoard() {
  board = [];
  for (var y = 0; y < BOARD_SIZE; y++) {
    var row = [];
    for (var x = 0; x < BOARD_SIZE; x++) {
      row.push("");
    }
    board.push(row);
  }
}

function makePiece() {
  var s = Math.floor(Math.random() * shapes.length);
  var c = Math.floor(Math.random() * colors.length);
  return { shape: shapes[s], color: colors[c], used: false };
}

function pickFirstAvailable() {
  for (var i = 0; i < pieces.length; i++) {
    if (!pieces[i].used) {
      picked = i;
      return;
    }
  }
  picked = -1;
}

function makeThreePieces() {
  pieces = [makePiece(), makePiece(), makePiece()];
  pickFirstAvailable();
  drawPieces();
}

function canPut(piece, startX, startY) {
  for (var i = 0; i < piece.shape.length; i++) {
    var x = startX + piece.shape[i][0];
    var y = startY + piece.shape[i][1];
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return false;
    if (board[y][x] !== "") return false;
  }
  return true;
}

function shapeHas(shape, x, y) {
  for (var i = 0; i < shape.length; i++) {
    if (shape[i][0] === x && shape[i][1] === y) return true;
  }
  return false;
}

function drawBoard() {
  boardBox.innerHTML = "";
  var filled = 0;
  var piece = picked >= 0 ? pieces[picked] : null;
  var fits = piece && !piece.used && canPut(piece, cursorX, cursorY);

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      var cell = document.createElement("button");
      cell.type = "button";
      cell.className = "board-cell";

      if (board[y][x] !== "") {
        filled++;
        cell.className += " " + board[y][x];
      } else if (piece && !piece.used && shapeHas(piece.shape, x - cursorX, y - cursorY)) {
        cell.className += fits ? " preview " + piece.color : " invalid";
      }

      if (x === cursorX && y === cursorY) {
        cell.className += " cursor";
      }

      cell.onclick = function () {
        if (gameOver) return;
        cursorX = x;
        cursorY = y;
        drawBoard();
      };

      boardBox.appendChild(cell);
    }
  }

  progressText.textContent = filled + " / 100";
}

function drawPieces() {
  piecesBox.innerHTML = "";
  var left = 0;

  for (let i = 0; i < pieces.length; i++) {
    var piece = pieces[i];
    if (!piece.used) left++;

    var card = document.createElement("button");
    card.type = "button";
    card.className = "piece-card";
    if (i === picked) card.className += " selected";
    if (piece.used) card.disabled = true;

    var mini = document.createElement("div");
    mini.className = "piece-grid";
    mini.style.gridTemplateColumns = "repeat(4, 19px)";
    mini.style.gridTemplateRows = "repeat(4, 19px)";

    for (var y = 0; y < 4; y++) {
      for (var x = 0; x < 4; x++) {
        var box = document.createElement("span");
        box.className = shapeHas(piece.shape, x, y) ? "piece-block " + piece.color : "piece-empty";
        mini.appendChild(box);
      }
    }

    card.appendChild(mini);
    card.onclick = function () {
      if (pieces[i].used || gameOver) return;
      picked = i;
      statusText.textContent = "block selected";
      drawPieces();
      drawBoard();
    };

    piecesBox.appendChild(card);
  }

  piecesLeftText.textContent = left;
}

function moveCursor(dx, dy) {
  if (gameOver) return;
  cursorX = cursorX + dx;
  cursorY = cursorY + dy;
  if (cursorX < 0) cursorX = 0;
  if (cursorY < 0) cursorY = 0;
  if (cursorX >= BOARD_SIZE) cursorX = BOARD_SIZE - 1;
  if (cursorY >= BOARD_SIZE) cursorY = BOARD_SIZE - 1;
  drawBoard();
}

function addScore(points) {
  score = score + points;
  if (score > bestScore) bestScore = score;
  scoreText.textContent = score;
  bestText.textContent = bestScore;
}

function clearLines() {
  var rows = [];
  var cols = [];

  for (var y = 0; y < BOARD_SIZE; y++) {
    var full = true;
    for (var x = 0; x < BOARD_SIZE; x++) {
      if (board[y][x] === "") full = false;
    }
    if (full) rows.push(y);
  }

  for (var x2 = 0; x2 < BOARD_SIZE; x2++) {
    var full2 = true;
    for (var y2 = 0; y2 < BOARD_SIZE; y2++) {
      if (board[y2][x2] === "") full2 = false;
    }
    if (full2) cols.push(x2);
  }

  for (var r = 0; r < rows.length; r++) {
    for (var i = 0; i < BOARD_SIZE; i++) board[rows[r]][i] = "";
  }
  for (var c = 0; c < cols.length; c++) {
    for (var j = 0; j < BOARD_SIZE; j++) board[j][cols[c]] = "";
  }

  var total = rows.length + cols.length;
  if (total > 0) {
    addScore(total * 100);
    statusText.textContent = "cleared " + total;
  }
}

function checkGameOver() {
  for (var i = 0; i < pieces.length; i++) {
    if (pieces[i].used) continue;
    for (var y = 0; y < BOARD_SIZE; y++) {
      for (var x = 0; x < BOARD_SIZE; x++) {
        if (canPut(pieces[i], x, y)) return false;
      }
    }
  }
  return true;
}

function putPiece() {
  if (gameOver) return;
  if (picked < 0) {
    statusText.textContent = "select block first";
    return;
  }

  var piece = pieces[picked];
  if (!piece || piece.used) return;
  if (!canPut(piece, cursorX, cursorY)) {
    statusText.textContent = "cant put here";
    return;
  }

  for (var i = 0; i < piece.shape.length; i++) {
    var x = cursorX + piece.shape[i][0];
    var y = cursorY + piece.shape[i][1];
    board[y][x] = piece.color;
  }

  piece.used = true;
  addScore(piece.shape.length);
  clearLines();

  if (pieces[0].used && pieces[1].used && pieces[2].used) {
    makeThreePieces();
  } else {
    pickFirstAvailable();
    drawPieces();
  }

  drawBoard();

  if (checkGameOver()) {
    gameOver = true;
    finalScoreText.textContent = score;
    messageText.textContent = "no space left";
    overlay.className = "message-overlay";
  }
}

function startGame() {
  makeBoard();
  cursorX = 4;
  cursorY = 4;
  score = 0;
  gameOver = false;
  scoreText.textContent = "0";
  bestText.textContent = bestScore;
  statusText.textContent = "block selected";
  overlay.className = "message-overlay hidden";
  makeThreePieces();
  drawBoard();
}

document.addEventListener("keydown", function (e) {
  var k = e.key.toLowerCase();
  if (k === "w" || k === "a" || k === "s" || k === "d" || k === " ") e.preventDefault();
  if (e.repeat || gameOver) return;

  if (k === "1" || k === "2" || k === "3") {
    var idx = Number(k) - 1;
    if (pieces[idx] && !pieces[idx].used) {
      picked = idx;
      statusText.textContent = "block selected";
      drawPieces();
      drawBoard();
    }
    return;
  }

  if (k === "w" || k === "a" || k === "s" || k === "d") {
    keysDown[k] = true;
    if (keysDown.w && keysDown.a) {
      putPiece();
      return;
    }
    if (k === "w") moveCursor(0, -1);
    if (k === "a") moveCursor(-1, 0);
    if (k === "s") moveCursor(0, 1);
    if (k === "d") moveCursor(1, 0);
  }

  if (k === " " || k === "enter") putPiece();
});

document.addEventListener("keyup", function (e) {
  delete keysDown[e.key.toLowerCase()];
});

soundBtn.onclick = function () {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "sound on" : "sound off";
};

newGameBtn.onclick = startGame;
playAgainBtn.onclick = startGame;

function handleEspLine(line) {
  var cmd = line.trim().toUpperCase();
  if (!cmd || cmd === "PHOENIX_CONTROLLER_READY") return;
  if (cmd === "N") {
    lastCmd = "N";
    return;
  }
  if (cmd === lastCmd) return;
  lastCmd = cmd;

  if (cmd.indexOf("W") !== -1 && cmd.indexOf("A") !== -1) {
    if (!dropBlocked) {
      dropBlocked = true;
      putPiece();
      setTimeout(function () {
        dropBlocked = false;
      }, 160);
    }
    return;
  }

  if (cmd === "W") moveCursor(0, -1);
  if (cmd === "A") moveCursor(-1, 0);
  if (cmd === "S") moveCursor(0, 1);
  if (cmd === "D") moveCursor(1, 0);
}

async function readEsp() {
  var decoder = new TextDecoderStream();
  var pipe = port.readable.pipeTo(decoder.writable);
  reader = decoder.readable.getReader();

  try {
  while (isConnected) {
var res = await reader.read();
if (res.done) break;
serialText += res.value;
var lines = serialText.split(/\r?\n/);
serialText = lines.pop() || "";
for (var i = 0; i < lines.length; i++) {
handleEspLine(lines[i]);
}
}
} catch (e) {
} finally {
try { reader.releaseLock(); } catch (e) {}
try { await pipe; } catch (e) {}
reader = null;
}
isConnected = false;
espStatus.textContent = "not connect";
espLight.className = "";
connectBtn.textContent = "connect esp32";
}
connectBtn.onclick = async function () {
if (isConnected) {
isConnected = false;
try { if (reader) await reader.cancel(); } catch (e) {}
try { if (port) await port.close(); } catch (e) {}
espStatus.textContent = "not connect";
espLight.className = "";
connectBtn.textContent = "connect esp32";
return;
}
if (!("serial" in navigator)) {
espStatus.textContent = "use chrome or edge";
return;
}
try {
port = await navigator.serial.requestPort();
await port.open({ baudRate: BAUD_RATE });
isConnected = true;
serialText = "";
espStatus.textContent = "connected";
espLight.className = "connected";
connectBtn.textContent = "connected";
readEsp();
} catch (e) {
espStatus.textContent = "not connect";
}
};
startGame();
