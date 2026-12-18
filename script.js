const N = 8;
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
  return r >= 0 && r < N && c >= 0 && c < N && !visited[r][c];
}

function countNeighbors(r, c, visited) {
  let count = 0;
  for (const [dr, dc] of MOVES) {
    if (isValid(r + dr, c + dc, visited)) count++;
  }
  return count;
}

function solveWithTrace(startR, startC, closed) {
  const visited = Array.from({ length: N }, () => Array(N).fill(false));
  const path = [[startR, startC]];
  visited[startR][startC] = true;
  const trace = [];

  function getCandidates(r, c) {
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

  function backtrack(r, c) {
    const cands = getCandidates(r, c);
    trace.push({
      path: path.map(p => [...p]),
      candidates: cands,
      msg: `Step ${path.length}/64 at (${r}, ${c}). ${cands.length} candidate(s).` +
           (cands.length ? ` Best: (${cands[0].r}, ${cands[0].c}) with degree ${cands[0].deg}.` : "")
    });

    if (path.length === N * N) {
      if (!closed) return true;
      const dr = Math.abs(r - startR), dc = Math.abs(c - startC);
      return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
    }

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
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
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
        rankEl.textContent = N - r;
        cell.appendChild(rankEl);
      }
      if (r === N - 1) {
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

  if (modeEl.value === "closed" && path.length === N * N) {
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
