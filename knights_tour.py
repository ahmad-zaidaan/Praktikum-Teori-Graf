import matplotlib.pyplot as plt

N = 8
MOVES = [(-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1)]


def is_valid(r, c, visited):
    return 0 <= r < N and 0 <= c < N and not visited[r][c]


def count_neighbors(r, c, visited):
    return sum(1 for dr, dc in MOVES if is_valid(r + dr, c + dc, visited))


def solve(start_r, start_c, closed=False):
    visited = [[False] * N for _ in range(N)]
    path = [(start_r, start_c)]
    visited[start_r][start_c] = True

    def backtrack(r, c):
        if len(path) == N * N:
            if not closed:
                return True
            # For a closed tour, the last square must be a knight's move away from start
            return (abs(r - start_r), abs(c - start_c)) in [(1, 2), (2, 1)]

        # Warnsdorff's rule: pick the next square with the fewest onward moves
        next_moves = []
        for dr, dc in MOVES:
            nr, nc = r + dr, c + dc
            if is_valid(nr, nc, visited):
                next_moves.append((count_neighbors(nr, nc, visited), nr, nc))

        next_moves.sort()

        for _, nr, nc in next_moves:
            visited[nr][nc] = True
            path.append((nr, nc))
            if backtrack(nr, nc):
                return True
            path.pop()
            visited[nr][nc] = False

        return False

    backtrack(start_r, start_c)
    return path


def plot_tour(path, closed, filename):
    fig, ax = plt.subplots(figsize=(6, 6))

    xs = [c + 0.5 for _, c in path]
    ys = [N - 1 - r + 0.5 for r, _ in path]

    ax.plot(xs, ys, color="black", linewidth=1.2)
    ax.scatter([xs[0]], [ys[0]], color="black", s=50)  # Start dot

    # Arrow on the last move
    ax.annotate("", xy=(xs[-1], ys[-1]), xytext=(xs[-2], ys[-2]),
                arrowprops=dict(arrowstyle="->", color="black", lw=1.5))

    # Dashed red arrow back to start for closed tour
    if closed:
        ax.annotate("", xy=(xs[0], ys[0]), xytext=(xs[-1], ys[-1]),
                    arrowprops=dict(arrowstyle="->", color="red", lw=1.5, ls="--"))

    ax.set_title("Closed Tour" if closed else "Open Tour")
    ax.set_xlim(0, N)
    ax.set_ylim(0, N)
    ax.set_xticks(range(N + 1))
    ax.set_yticks(range(N + 1))
    ax.set_xticklabels([])
    ax.set_yticklabels([])
    ax.grid(True)
    ax.set_aspect("equal")

    plt.savefig(filename, dpi=150)
    plt.close()


if __name__ == "__main__":
    start_r, start_c = 0, 0

    for closed, name in [(False, "open_tour.png"), (True, "closed_tour.png")]:
        path = solve(start_r, start_c, closed=closed)
        print(f"\n{'Closed' if closed else 'Open'} Tour (start=({start_r}, {start_c})):\n")

        board = [[0] * N for _ in range(N)]
        for step, (r, c) in enumerate(path, 1):
            board[r][c] = step
        for row in board:
            print(" ".join(f"{x:2d}" for x in row))

        plot_tour(path, closed, name)
        print()
        break
