/* ==========================================================
   MAX.OS — work/bep/ sudoku
   ----------------------------------------------------------
   A fresh easy puzzle every visit. Click a cell (or use the
   arrow keys) and type 1–9; Backspace or 0 clears it.
   GIVENS sets the difficulty: more givens = easier.
   ========================================================== */

(() => {
  const GIVENS = 40;

  const root = document.querySelector("[data-sudoku]");
  if (!root) return;

  const board = root.querySelector("[data-board]");
  const pad = root.querySelector("[data-pad]");
  const solvedBox = root.querySelector("[data-solved]");

  /* ---------- puzzle generator ---------- */

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // a valid full grid: base pattern + shuffled rows, columns and digits
  function solvedGrid() {
    const groups = (n) => shuffle([0, 1, 2]).flatMap((g) => shuffle([0, 1, 2]).map((r) => g * 3 + r));
    const rows = groups();
    const cols = groups();
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const grid = [];
    for (const r of rows) {
      for (const c of cols) grid.push(digits[(3 * (r % 3) + Math.floor(r / 3) + c) % 9]);
    }
    return grid;
  }

  const rowOf = (i) => Math.floor(i / 9);
  const colOf = (i) => i % 9;
  const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

  // count solutions (stops at 2) to keep the puzzle unique
  function countSolutions(grid) {
    const g = [...grid];
    let count = 0;
    const candidates = (i) => {
      const used = new Set();
      for (let j = 0; j < 81; j++) {
        if (g[j] && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) used.add(g[j]);
      }
      return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !used.has(d));
    };
    const solve = () => {
      if (count > 1) return;
      let best = -1;
      let bestCands = null;
      for (let i = 0; i < 81; i++) {
        if (g[i]) continue;
        const c = candidates(i);
        if (!bestCands || c.length < bestCands.length) {
          best = i;
          bestCands = c;
          if (c.length <= 1) break;
        }
      }
      if (best === -1) {
        count++;
        return;
      }
      for (const d of bestCands) {
        g[best] = d;
        solve();
        g[best] = 0;
        if (count > 1) return;
      }
    };
    solve();
    return count;
  }

  function makePuzzle() {
    const solution = solvedGrid();
    const puzzle = [...solution];
    let filled = 81;
    for (const i of shuffle([...Array(81).keys()])) {
      if (filled <= GIVENS) break;
      const keep = puzzle[i];
      puzzle[i] = 0;
      if (countSolutions(puzzle) === 1) filled--;
      else puzzle[i] = keep;
    }
    return { puzzle, solution };
  }

  /* ---------- game ---------- */

  let game = null;
  let values = [];
  let selected = -1;
  const cells = [];

  function build() {
    for (let i = 0; i < 81; i++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "sd-cell";
      cell.dataset.index = i;
      cell.setAttribute("role", "gridcell");
      if (colOf(i) % 3 === 2 && colOf(i) !== 8) cell.classList.add("edge-r");
      if (rowOf(i) % 3 === 2 && rowOf(i) !== 8) cell.classList.add("edge-b");
      board.append(cell);
      cells.push(cell);
    }

    pad.innerHTML =
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" class="sd-key" data-digit="${d}">${d}</button>`).join("") +
      `<button type="button" class="sd-key sd-erase" data-digit="0" aria-label="Clear cell">×</button>`;
  }

  function newGame() {
    game = makePuzzle();
    values = [...game.puzzle];
    solvedBox.hidden = true;
    root.classList.remove("is-solved");
    selected = game.puzzle.findIndex((v) => !v);
    draw();
  }

  function conflicts(i) {
    const v = values[i];
    if (!v) return false;
    for (let j = 0; j < 81; j++) {
      if (j !== i && values[j] === v && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) return true;
    }
    return false;
  }

  function draw() {
    const sel = selected;
    const selValue = sel >= 0 ? values[sel] : 0;
    cells.forEach((cell, i) => {
      const v = values[i];
      const given = Boolean(game.puzzle[i]);
      cell.textContent = v || "";
      cell.classList.toggle("is-given", given);
      cell.classList.toggle("is-selected", i === sel);
      cell.classList.toggle(
        "is-related",
        sel >= 0 && i !== sel && (rowOf(i) === rowOf(sel) || colOf(i) === colOf(sel) || boxOf(i) === boxOf(sel))
      );
      cell.classList.toggle("is-same", Boolean(selValue) && i !== sel && v === selValue);
      cell.classList.toggle("is-wrong", !given && conflicts(i));
      cell.setAttribute("aria-label", `row ${rowOf(i) + 1}, column ${colOf(i) + 1}, ${v || "empty"}${given ? ", given" : ""}`);
      cell.tabIndex = i === sel ? 0 : -1;
    });
  }

  function select(i, focus = false) {
    selected = Math.max(0, Math.min(80, i));
    draw();
    if (focus) cells[selected].focus();
  }

  function enter(digit) {
    if (selected < 0 || game.puzzle[selected] || root.classList.contains("is-solved")) return;
    values[selected] = digit;
    draw();
    if (values.every((v, i) => v === game.solution[i])) {
      root.classList.add("is-solved");
      solvedBox.hidden = false;
    }
  }

  board.addEventListener("click", (event) => {
    const cell = event.target.closest(".sd-cell");
    if (cell) select(Number(cell.dataset.index));
  });

  pad.addEventListener("click", (event) => {
    const key = event.target.closest("[data-digit]");
    if (key) enter(Number(key.dataset.digit));
  });

  board.addEventListener("keydown", (event) => {
    const moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
    if (event.key in moves) {
      event.preventDefault();
      select(selected + moves[event.key], true);
    } else if (/^[1-9]$/.test(event.key)) {
      enter(Number(event.key));
    } else if (["Backspace", "Delete", "0"].includes(event.key)) {
      event.preventDefault();
      enter(0);
    }
  });

  root.querySelector("[data-new]").addEventListener("click", newGame);

  build();
  newGame();
})();
