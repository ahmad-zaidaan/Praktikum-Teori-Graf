const PAPAN = 8;
const MOVES = [
	[-2, -1],
	[-2, 1],
	[-1, -2],
	[-1, 2],
	[1, -2],
	[1, 2],
	[2, -1],
	[2, 1],
];

function isValid(row, col, visited) {
	return row >= 0 && row < PAPAN && col >= 0 && col < PAPAN && !visited[row][col];
}

function countNeighbors(row, col, visited) {
	let count = 0;
	for (const [dr, dc] of MOVES) {
		if (isValid(row + dr, col + dc, visited)) {
			count++;
		}
	}
  
	return count;
}

function solveWithTrace(startR, startC, closed) {
	const visited = Array.from({ length: PAPAN }, () => Array(PAPAN).fill(false));
	const path = [[startR, startC]];
	visited[startR][startC] = true;
	const trace = [];

	function getCandidates(row, col) {
		const cands = [];

		for (const [dr, dc] of MOVES) {
			const nr = row + dr,
				nc = col + dc;

			if (isValid(nr, nc, visited)) {
				cands.push({ r: nr, c: nc, deg: countNeighbors(nr, nc, visited) });
			}
		}
		// Warnsdorff's rule: sort by fewest onward moves first, tie-break by distance from center
		cands.sort((a, b) => {
			if (a.deg !== b.deg) return a.deg - b.deg;
			const da = Math.abs(a.r - 3.5) + Math.abs(a.c - 3.5);
			const db = Math.abs(b.r - 3.5) + Math.abs(b.c - 3.5);
			return db - da;
		});

		return cands;
	}

	function backtrack(r, c) {
		const cands = getCandidates(r, c);

		trace.push({
			path: path.map((p) => [...p]),
			candidates: cands,
			msg:
				`Step ${path.length}/64 at (${r}, ${c}). ${cands.length} candidate(s).` +
				(cands.length ? ` Best: (${cands[0].r}, ${cands[0].c}) with degree ${cands[0].deg}.` : ""),
		});

		if (path.length === PAPAN * PAPAN) {
			if (!closed) {
				return true;
			}

			const dr = Math.abs(r - startR),
				dc = Math.abs(c - startC);

			return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
		}

		for (const cand of cands) {
			visited[cand.r][cand.c] = true;
			path.push([cand.r, cand.c]);

			if (backtrack(cand.r, cand.c)) {
				return true;
			}

			path.pop();
			visited[cand.r][cand.c] = false;
		}

		return false;
	}

	backtrack(startR, startC);

	return trace;
}
