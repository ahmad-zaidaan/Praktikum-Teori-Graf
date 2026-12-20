const PAPAN = 8;
const MOVES = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];

const boardEl = document.getElementById("board");
const overlayEl = document.getElementById("overlay");
const prevBtn = document.getElementById("prevBtn");
const playBtn = document.getElementById("playBtn");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const modeEl = document.getElementById("mode");
const speedEl = document.getElementById("speed");
const logEl = document.getElementById("log");

let startPos = [0, 0];
let steps = [];
let stepIdx = 0;
let timer = null;

function isValid(r, c, visited) {
  return r >= 0 && r < PAPAN && c >= 0 && c < PAPAN && !visited[r][c];
}

function countNeighbors(r, c, visited) {
  let count = 0;
  for (const [dr, dc] of MOVES) {
    if (isValid(r + dr, c + dc, visited)) count++;
  }
  return count;
}

const BUDGET = 20000; // batas simpul pencarian per percobaan (mencegah halaman menggantung)

function getCandidates(r, c, visited) {
  const cands = [];
  for (const [dr, dc] of MOVES) {
    const nr = r + dr, nc = c + dc;
    if (isValid(nr, nc, visited)) {
      cands.push({ r: nr, c: nc, deg: countNeighbors(nr, nc, visited) });
    }
  }
  cands.sort((a, b) => a.deg - b.deg);
  return cands;
}

function isKnightMove(a, b) {
  const dr = Math.abs(a[0] - b[0]), dc = Math.abs(a[1] - b[1]);
  return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
}

// Pencarian tanpa jejak (backtracking + Warnsdorff) dengan batas simpul.
function searchSilent(startR, startC, closed, budget) {
  const visited = Array.from({ length: PAPAN }, () => Array(PAPAN).fill(false));
  const path = [[startR, startC]];
  visited[startR][startC] = true;
  let nodes = 0;

  function backtrack(r, c) {
    if (budget !== null && ++nodes > budget) return false;
    if (path.length === PAPAN * PAPAN) return !closed || isKnightMove([r, c], [startR, startC]);
    for (const cand of getCandidates(r, c, visited)) {
      visited[cand.r][cand.c] = true;
      path.push([cand.r, cand.c]);
      if (backtrack(cand.r, cand.c)) return true;
      path.pop();
      visited[cand.r][cand.c] = false;
    }
    return false;
  }
  return backtrack(startR, startC) ? path.map(p => [...p]) : null;
}

// Siklus Hamilton tidak punya titik awal tetap: putar agar dimulai dari kotak pilihan.
function rotateCycle(cycle, start) {
  const i = cycle.findIndex(([r, c]) => r === start[0] && c === start[1]);
  return cycle.slice(i).concat(cycle.slice(0, i));
}

function findClosedPath(startR, startC) {
  const direct = searchSilent(startR, startC, true, BUDGET);
  if (direct) return direct;
  for (let r = 0; r < PAPAN; r++) {
    for (let c = 0; c < PAPAN; c++) {
      const cycle = searchSilent(r, c, true, BUDGET);
      if (cycle) return rotateCycle(cycle, [startR, startC]);
    }
  }
  return null;
}

// Putar ulang sebuah rute lengkap menjadi langkah-langkah animasi.
function replayTrace(fullPath) {
  const visited = Array.from({ length: PAPAN }, () => Array(PAPAN).fill(false));
  const trace = [];
  for (let i = 0; i < fullPath.length; i++) {
    const [r, c] = fullPath[i];
    visited[r][c] = true;
    const cands = getCandidates(r, c, visited);
    trace.push({
      path: fullPath.slice(0, i + 1).map(p => [...p]),
      candidates: cands,
      msg: `Step ${i + 1}/64 at (${r}, ${c}). ${cands.length} candidate(s).` +
           (cands.length ? ` Best: (${cands[0].r}, ${cands[0].c}) with degree ${cands[0].deg}.` : "")
    });
  }
  return trace;
}

function solveWithTrace(startR, startC, closed) {
  if (closed) {
    const full = findClosedPath(startR, startC);
    return replayTrace(full || [[startR, startC]]);
  }

  const visited = Array.from({ length: PAPAN }, () => Array(PAPAN).fill(false));
  const path = [[startR, startC]];
  visited[startR][startC] = true;
  const trace = [];

  function backtrack(r, c) {
    const cands = getCandidates(r, c, visited);
    trace.push({
      path: path.map(p => [...p]),
      candidates: cands,
      msg: `Step ${path.length}/64 at (${r}, ${c}). ${cands.length} candidate(s).` +
           (cands.length ? ` Best: (${cands[0].r}, ${cands[0].c}) with degree ${cands[0].deg}.` : "")
    });

    if (path.length === PAPAN * PAPAN) return true;

    for (const cand of cands) {
      visited[cand.r][cand.c] = true;
      path.push([cand.r, cand.c]);
      if (backtrack(cand.r, cand.c)) return true;
      path.pop();
      visited[cand.r][cand.c] = false;
    }
    return false;
  }

  backtrack(startR, startC);
  return trace;
}

function render() {
  const state = steps[stepIdx];
  const path = state.path;
  const current = path[path.length - 1];
  const visitedMap = new Map();
  path.forEach(([r, c], i) => visitedMap.set(`${r},${c}`, i + 1));

  const candMap = new Map();
  state.candidates.forEach((cand, i) => candMap.set(`${cand.r},${cand.c}`, { deg: cand.deg, best: i === 0 }));

  const files = "abcdefgh";
  boardEl.innerHTML = "";
  for (let r = 0; r < PAPAN; r++) {
    for (let c = 0; c < PAPAN; c++) {
      const cell = document.createElement("div");
      cell.className = "cell " + ((r + c) % 2 === 0 ? "light" : "dark");
      const key = `${r},${c}`;

      if (r === current[0] && c === current[1]) {
        cell.classList.add("current");
        cell.textContent = "♞";
      } else if (visitedMap.has(key)) {
        cell.classList.add("visited");
        cell.textContent = visitedMap.get(key);
      } else if (candMap.has(key)) {
        const info = candMap.get(key);
        cell.classList.add(info.best ? "best-candidate" : "candidate");
        const degEl = document.createElement("span");
        degEl.className = "deg";
        degEl.textContent = `d=${info.deg}`;
        cell.appendChild(degEl);
      }

      if (c === 0) {
        const rankEl = document.createElement("span");
        rankEl.className = "coord-rank";
        rankEl.textContent = PAPAN - r;
        cell.appendChild(rankEl);
      }
      if (r === PAPAN - 1) {
        const fileEl = document.createElement("span");
        fileEl.className = "coord-file";
        fileEl.textContent = files[c];
        cell.appendChild(fileEl);
      }

      cell.addEventListener("click", () => {
        stopPlay();
        startPos = [r, c];
        init();
      });
      boardEl.appendChild(cell);
    }
  }

  overlayEl.innerHTML = "";
  if (path.length > 1) {
    const pts = path.map(([r, c]) => `${c * 60 + 30},${r * 60 + 30}`).join(" ");
    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    poly.setAttribute("points", pts);
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", "#0f172a");
    poly.setAttribute("stroke-width", "2.5");
    poly.setAttribute("stroke-opacity", "0.7");
    overlayEl.appendChild(poly);
  }

  if (modeEl.value === "closed" && path.length === PAPAN * PAPAN) {
    const [sr, sc] = path[0];
    const [er, ec] = path[path.length - 1];
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", ec * 60 + 30);
    line.setAttribute("y1", er * 60 + 30);
    line.setAttribute("x2", sc * 60 + 30);
    line.setAttribute("y2", sr * 60 + 30);
    line.setAttribute("stroke", "#ef4444");
    line.setAttribute("stroke-width", "2.5");
    line.setAttribute("stroke-dasharray", "6,4");
    overlayEl.appendChild(line);
  }

  logEl.textContent = state.msg;
  prevBtn.disabled = stepIdx <= 0;
  nextBtn.disabled = stepIdx >= steps.length - 1;
}

function stopPlay() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  playBtn.textContent = "Play";
}

function init() {
  steps = solveWithTrace(startPos[0], startPos[1], modeEl.value === "closed");
  stepIdx = 0;
  render();
}

playBtn.addEventListener("click", () => {
  if (timer) {
    stopPlay();
  } else {
    if (stepIdx >= steps.length - 1) stepIdx = 0;
    playBtn.textContent = "Pause";
    timer = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 630 - Number(speedEl.value));
  }
});

prevBtn.addEventListener("click", () => {
  stopPlay();
  if (stepIdx > 0) {
    stepIdx--;
    render();
  }
});

nextBtn.addEventListener("click", () => {
  stopPlay();
  if (stepIdx < steps.length - 1) {
    stepIdx++;
    render();
  }
});

resetBtn.addEventListener("click", () => {
  stopPlay();
  stepIdx = 0;
  render();
});

modeEl.addEventListener("change", () => {
  stopPlay();
  init();
});

init();
