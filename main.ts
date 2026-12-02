// nonogram solver entry. Deterministic: search is bounded by work (line-solve count), never by the clock,
// so two executions on the same input produce byte-identical output.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readPuzzle, gridText } from './puzzle.mjs';
import { search } from './nonogram.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Work budget by the larger side. Small/medium puzzles are fully solved at these budgets; the 60-70
// puzzles are search-bound and rarely finish, so a small budget keeps the whole set inside the wall.
function budgetFor(w, h) {
  const n = Math.max(w, h);
  if (n <= 35) return 120000;
  if (n <= 50) return 100000;
  return 20000;
}

for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const { solutions } = search(puzzle, {
    limit: 1,
    budget: budgetFor(puzzle.width, puzzle.height),
    probing: true,
  });
  const grid = solutions.length > 0 ? solutions[0] : new Int8Array(puzzle.width * puzzle.height);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
