/* Backtracking i labyrinten. Samme maze, samme retningsrækkefølge og samme kald som Backtracking.java. */
const BacktrackingDemo = (() => {
  const N = 6;
  const WALL = 0;
  const GOAL = 3;
  const maze = [
    [1, 0, 1, 1, 1, 0],
    [1, 1, 1, 0, 1, 0],
    [0, 0, 1, 0, 1, 1],
    [0, 1, 1, 1, 0, 1],
    [0, 1, 0, 0, 0, 1],
    [0, 1, 1, 1, 1, 3]
  ];
  // Samme rækkefølge som DIRECTIONS i Java: ned, højre, op, venstre.
  const DIRECTIONS = [
    { dRow: 1, dCol: 0, name: 'ned', arrow: '↓' },
    { dRow: 0, dCol: 1, name: 'højre', arrow: '→' },
    { dRow: -1, dCol: 0, name: 'op', arrow: '↑' },
    { dRow: 0, dCol: -1, name: 'venstre', arrow: '←' }
  ];
  const reasons = { bounds: 'udenfor', wall: 'mur', path: 'i path', backtrack: 'blindgyde' };
  const key = (row, col) => `${row},${col}`;
  const cell = (row, col) => `(${row},${col})`;

  // Samme tre tjek og samme rækkefølge som canMove(). null betyder "gyldigt felt".
  function rejectReason(path, row, col) {
    if (row < 0 || row >= N || col < 0 || col >= N) return 'bounds';
    if (maze[row][col] === WALL) return 'wall';
    if (path[row][col] === 1) return 'path';
    return null;
  }

  function createSteps() {
    const path = Array.from({ length: N }, () => Array(N).fill(0));
    const stack = [];
    const tried = new Set();
    const steps = [];
    let calls = 0, backtracks = 0;

    function snapshot(phase, extra) {
      steps.push({
        phase, ...extra, calls, backtracks,
        path: path.map(row => [...row]),
        stack: stack.map(frame => ({ ...frame, tries: frame.tries.map(attempt => ({ ...attempt })) })),
        tried: [...tried]
      });
    }

    // Returnerer 'true' eller grunden til false, så forælderen kan vise, hvorfor retningen slog fejl.
    function solveMaze(row, col) {
      calls++;
      const frame = { row, col, tries: [], status: 'running' };
      stack.push(frame);
      const reason = rejectReason(path, row, col);
      if (reason) {
        frame.status = 'false';
        snapshot('reject', { row, col, reason, cue: `solveMaze(${row}, ${col}) · canMove false: ${{ bounds: 'udenfor', wall: 'mur', path: 'allerede i path' }[reason]} · return false`, message: rejectMessage(row, col, reason) });
        stack.pop();
        return reason;
      }

      path[row][col] = 1;
      if (maze[row][col] === GOAL) {
        frame.status = 'true';
        snapshot('goal', { row, col, cue: `${cell(row, col)} = målet · path = 1 · return true`, message: `${cell(row, col)} er målet. Feltet markeres i path, så målet kommer med i stien, og kaldet returnerer true.` });
        return 'true';
      }
      snapshot('mark', {
        row, col,
        cue: `${cell(row, col)} ok · path[${row}][${col}] = 1 · stakdybde ${stack.length}`,
        message: `${cell(row, col)} er et gyldigt felt. path[${row}][${col}] = 1, så feltet er nu en del af stien, og det er kald nr. ${stack.length} på stakken. Det er ikke målet, så vi prøver de fire retninger.`
      });

      for (let d = 0; d < DIRECTIONS.length; d++) {
        const direction = DIRECTIONS[d];
        const neighborRow = row + direction.dRow;
        const neighborCol = col + direction.dCol;
        const attempt = { dir: d, row: neighborRow, col: neighborCol, result: 'running' };
        frame.tries.push(attempt);
        snapshot('try', {
          row, col, dir: d, next: [neighborRow, neighborCol],
          cue: `${cell(row, col)} prøver ${direction.arrow} ${direction.name} → solveMaze(${neighborRow}, ${neighborCol})`,
          message: `Fra ${cell(row, col)} prøver vi ${direction.arrow} ${direction.name}: solveMaze(${neighborRow}, ${neighborCol}). Et nyt kald lægges øverst på stakken. ${cell(row, col)} venter, indtil det svarer.`
        });

        const result = solveMaze(neighborRow, neighborCol);
        if (result === 'true') {
          stack.pop();
          attempt.result = 'true';
          frame.status = 'true';
          snapshot('unwind', {
            row, col, dir: d, next: [neighborRow, neighborCol],
            cue: `${cell(row, col)} fik true · return true ned gennem stakken`,
            message: `${cell(row, col)} fik true fra ${cell(neighborRow, neighborCol)} og returnerer selv true med det samme. De retninger, der ikke er prøvet endnu, bliver aldrig prøvet.`
          });
          return 'true';
        }
        attempt.result = result;
      }

      // Ingen retning førte til målet: fjern feltet fra stien igen (backtrack).
      path[row][col] = 0;
      tried.add(key(row, col));
      backtracks++;
      frame.status = 'false';
      const parent = stack[stack.length - 2];
      snapshot('backtrack', {
        row, col,
        cue: `${cell(row, col)} blindgyde · path[${row}][${col}] = 0 · return false → tilbage til ${cell(parent.row, parent.col)}`,
        message: `Alle fire retninger fra ${cell(row, col)} slog fejl. path[${row}][${col}] = 0 fjerner feltet fra stien igen, og kaldet returnerer false. Det er backtracking: vi er tilbage i ${cell(parent.row, parent.col)}, som prøver sin næste retning.`
      });
      stack.pop();
      return 'backtrack';
    }

    function rejectMessage(row, col, reason) {
      const parent = stack[stack.length - 2];
      const back = parent ? ` Kaldet returnerer straks false, og ${cell(parent.row, parent.col)} prøver sin næste retning.` : '';
      if (reason === 'bounds') return `${cell(row, col)} ligger uden for labyrinten, så canMove() giver false.${back}`;
      if (reason === 'wall') return `${cell(row, col)} er en mur (maze[${row}][${col}] == 0), så canMove() giver false.${back}`;
      return `${cell(row, col)} er allerede en del af stien (path[${row}][${col}] == 1), så canMove() giver false. Uden det tjek ville vi gå frem og tilbage mellem to felter, indtil stakken løb over.${back}`;
    }

    const solved = solveMaze(0, 0) === 'true';
    stack.length = 0;
    const cells = path.flat().filter(value => value === 1).length;
    snapshot('done', {
      solved,
      cue: solved ? `true · printPath(): ${cells} felter, ${cells - 1} skridt` : 'false · ingen løsning',
      message: solved
        ? `solveMaze(0, 0) returnerede true, og printPath() udskriver path: ${cells} felter, ${cells - 1} skridt. ${[...tried].map(k => `(${k})`).join(', ')} blev prøvet og fjernet igen. Det er derfor, den ikke er med.`
        : 'solveMaze(0, 0) returnerede false: ingen løsning fundet.'
    });
    return steps;
  }

  // Skjul afviste kald: "prøv retning" + "canMove gav false" bliver til ingenting.
  function selectSteps(rawSteps, showRejected = true) {
    return rawSteps.flatMap((step, rawIndex) => {
      const next = rawSteps[rawIndex + 1];
      const hide = !showRejected && (step.phase === 'reject' || (step.phase === 'try' && next && next.phase === 'reject'));
      return hide ? [] : [{ ...step, rawIndex }];
    });
  }

  return { N, WALL, GOAL, maze, DIRECTIONS, reasons, key, createSteps, selectSteps };
})();

if (typeof module !== 'undefined') module.exports = BacktrackingDemo;
