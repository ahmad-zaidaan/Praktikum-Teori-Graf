const N = 8;
const MOVES = [
  [-2, -1], [-2, 1],
  [-1, -2], [-1, 2],
  [1, -2],  [1, 2],
  [2, -1],  [2, 1]
];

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
    // Warnsdorff's rule: sort by fewest onward moves first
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
