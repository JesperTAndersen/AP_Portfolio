const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maze, WALL, createSteps, selectSteps } = require('./backtracking.js');

const steps = createSteps();
const last = steps.at(-1);

test('samme path som Backtracking.java udskriver', () => {
  assert.deepEqual(last.path, [
    [1, 0, 0, 0, 0, 0],
    [1, 1, 1, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 1, 1, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1]
  ]);
  assert.equal(last.solved, true);
});

test('samme antal kald som Java og præcis ét backtrack: (3,3)', () => {
  assert.equal(last.calls, 26);
  assert.equal(last.backtracks, 1);
  assert.deepEqual(last.tried, ['3,3']);
});

test('hvert kald prøver retningerne i rækkefølgen ned, højre, op, venstre', () => {
  for (const step of steps.filter(s => s.phase === 'try' || s.phase === 'backtrack')) {
    const frame = step.stack.at(-1);
    frame.tries.forEach((attempt, i) => assert.equal(attempt.dir, i));
  }
});

test('stien er sammenhængende, og stakken svarer til stien, når målet nås', () => {
  const goal = steps.find(s => s.phase === 'goal');
  assert.equal(goal.stack.length, 13);
  goal.stack.slice(1).forEach((frame, i) => {
    const prev = goal.stack[i];
    assert.equal(Math.abs(frame.row - prev.row) + Math.abs(frame.col - prev.col), 1);
    assert.notEqual(maze[frame.row][frame.col], WALL);
  });
  for (const frame of goal.stack) assert.equal(goal.path[frame.row][frame.col], 1);
});

test('indtil målet er fundet, er et felt i path altid på stakken (path = den aktuelle sti)', () => {
  for (const step of steps.slice(0, steps.findIndex(s => s.phase === 'goal') + 1)) {
    const onStack = new Set(step.stack.map(f => `${f.row},${f.col}`));
    step.path.forEach((row, r) => row.forEach((value, c) => {
      if (value === 1) assert.ok(onStack.has(`${r},${c}`), `trin ${step.phase} (${r},${c})`);
    }));
  }
});

test('"Vis afviste kald" fra fjerner kun afviste kald og deres prøv-trin', () => {
  const short = selectSteps(steps, false);
  assert.equal(short.filter(s => s.phase === 'reject').length, 0);
  for (const phase of ['mark', 'backtrack', 'goal', 'unwind', 'done']) {
    assert.equal(short.filter(s => s.phase === phase).length, steps.filter(s => s.phase === phase).length);
  }
  assert.equal(steps.length, 65);
  assert.equal(short.length, 41);
});
