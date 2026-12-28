const { useEffect, useMemo, useRef, useState } = React;

const SIZE = 4;
const START_TILES = 2;
const TILE_GAP = 10;

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function cloneBoard(board) {
  return board.map((row) => row.slice());
}

function randomTileValue() {
  return Math.random() < 0.9 ? 2 : 4;
}

function addRandomTile(board) {
  const empties = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) empties.push([r, c]);
    }
  }
  if (!empties.length) return board;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const next = cloneBoard(board);
  next[r][c] = randomTileValue();
  return next;
}

function initGame() {
  let board = emptyBoard();
  for (let i = 0; i < START_TILES; i += 1) board = addRandomTile(board);
  return { board, score: 0, gameOver: false, won: false };
}

function compressLine(line) {
  const values = line.filter((n) => n !== 0);
  const merged = [];
  let scoreGain = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === values[i + 1]) {
      const next = values[i] * 2;
      merged.push(next);
      scoreGain += next;
      i += 1;
    } else {
      merged.push(values[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { line: merged, scoreGain };
}

function moveBoard(board, direction) {
  let moved = false;
  let scoreGain = 0;
  const next = emptyBoard();

  for (let i = 0; i < SIZE; i += 1) {
    const line = [];
    for (let j = 0; j < SIZE; j += 1) {
      if (direction === "left") line.push(board[i][j]);
      if (direction === "right") line.push(board[i][SIZE - 1 - j]);
      if (direction === "up") line.push(board[j][i]);
      if (direction === "down") line.push(board[SIZE - 1 - j][i]);
    }

    const result = compressLine(line);
    scoreGain += result.scoreGain;

    for (let j = 0; j < SIZE; j += 1) {
      const value = result.line[j];
      if (direction === "left") next[i][j] = value;
      else if (direction === "right") next[i][SIZE - 1 - j] = value;
      else if (direction === "up") next[j][i] = value;
      else next[SIZE - 1 - j][i] = value;
      if (value !== line[j]) moved = true;
    }
  }

  return { board: next, moved, scoreGain };
}

function canMove(board) {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

function getTileStyle(value) {
  const colors = {
    2: [238, 228, 218],
    4: [237, 224, 200],
    8: [242, 177, 121],
    16: [245, 149, 99],
    32: [246, 124, 95],
    64: [246, 94, 59],
    128: [237, 207, 114],
    256: [237, 204, 97],
    512: [237, 200, 80],
    1024: [237, 197, 63],
    2048: [237, 194, 46],
  };
  const bg = colors[value] || [60, 58, 50];
  return { background: `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`, color: value >= 8 ? "#f9f6f2" : "#776e65" };
}

function App() {
  const [state, setState] = useState(initGame);
  const boardRef = useRef(null);
  const touchRef = useRef(null);
  const tileSize = useMemo(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 520;
    const boardWidth = Math.max(280, Math.min(w - 24, 520));
    return Math.max(56, Math.min(112, Math.floor((boardWidth - 10 * (SIZE + 1)) / SIZE)));
  }, []);

  const applyMove = (direction) => {
    setState((prev) => {
      if (prev.gameOver || prev.won) return prev;
      const result = moveBoard(prev.board, direction);
      if (!result.moved) return prev;
      const board = addRandomTile(result.board);
      const won = board.some((row) => row.some((v) => v >= 2048));
      return { board, score: prev.score + result.scoreGain, gameOver: !canMove(board), won };
    });
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      applyMove(direction);
    };
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const restart = () => setState(initGame());

  const getDirectionFromPoint = (startX, startY, endX, endY) => {
    const dx = endX - startX;
    const dy = endY - startY;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return null;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
    return dy > 0 ? "down" : "up";
  };

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    touchRef.current = { x: event.clientX, y: event.clientY };
    if (boardRef.current && boardRef.current.setPointerCapture) {
      try { boardRef.current.setPointerCapture(event.pointerId); } catch (e) {}
    }
  };

  const onPointerUp = (event) => {
    const start = touchRef.current;
    if (!start) return;
    const direction = getDirectionFromPoint(start.x, start.y, event.clientX, event.clientY);
    touchRef.current = null;
    if (direction) applyMove(direction);
  };

  const onPointerCancel = () => {
    touchRef.current = null;
  };

  const boardCells = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      boardCells.push(React.createElement("div", {
        key: `cell-${r}-${c}`,
        className: "grid-cell",
        style: { left: `${10 + c * (tileSize + TILE_GAP)}px`, top: `${10 + r * (tileSize + TILE_GAP)}px`, width: `${tileSize}px`, height: `${tileSize}px` }
      }));
    }
  }

  const tiles = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      const value = state.board[r][c];
      if (!value) continue;
      tiles.push(React.createElement("div", {
        key: `tile-${r}-${c}`,
        className: "tile",
        style: { left: `${10 + c * (tileSize + TILE_GAP)}px`, top: `${10 + r * (tileSize + TILE_GAP)}px`, width: `${tileSize}px`, height: `${tileSize}px`, fontSize: `${value < 100 ? 34 : value < 1000 ? 28 : 22}px`, ...getTileStyle(value) }
      }, React.createElement("div", { className: "tile-inner" }, value)));
    }
  }

  return React.createElement(
    "div",
    { className: "game-shell" },
    React.createElement("div", { className: "topbar" },
      React.createElement("div", { className: "score-card" },
        React.createElement("span", { className: "score-label" }, "分数"),
        React.createElement("span", { className: "score-value" }, state.score)
      ),
      React.createElement("div", { className: "controls" },
        React.createElement("button", { type: "button", className: "primary-btn", onClick: restart }, "重新开始")
      )
    ),
    React.createElement("div", {
      className: "board-wrap",
      role: "application",
      "aria-label": "2048 游戏棋盘",
      ref: boardRef,
      onPointerDown,
      onPointerUp,
      onPointerCancel
    },
      React.createElement("div", { className: "board" },
        React.createElement("div", { className: "grid-layer" }, boardCells),
        React.createElement("div", { className: "tile-layer" }, tiles)
      ),
      state.won || state.gameOver ? React.createElement("div", { className: "overlay" },
        React.createElement("div", { className: "overlay-card" },
          React.createElement("h2", null, state.won ? "你赢了！" : "游戏结束"),
          React.createElement("p", null, state.won ? "已经合成 2048，可以继续挑战更高分，也可以重新开始。" : "棋盘已无可移动空间，点击重新开始再试一次。"),
          React.createElement("button", { type: "button", className: "primary-btn", onClick: restart }, "重新开始")
        )
      ) : null
    ),
    React.createElement("div", { className: "overlay-card" },
      React.createElement("p", { className: "hint" }, "支持键盘方向键，也支持在棋盘上滑动操作。向左、右、上、下拖动即可移动方块。"),
      React.createElement("ul", { className: "tips" },
        React.createElement("li", null, "支持键盘方向键操作。"),
        React.createElement("li", null, "在棋盘区域滑动即可完成同样操作。"),
        React.createElement("li", null, "分数会随着合并自动增加。"),
        React.createElement("li", null, "任何时刻都可重新开始。")
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById("app")).render(React.createElement(App));