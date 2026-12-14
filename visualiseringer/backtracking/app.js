(() => {
  const { N, WALL, GOAL, maze, DIRECTIONS, reasons, key, createSteps, selectSteps } = BacktrackingDemo;
  const get = id => document.getElementById(id);
  const rawSteps = createSteps();
  let steps, index = 0, timer = null;
  const cells = new Map();
  const rowLabels = [], colLabels = [];

  // Kolonnenumre øverst, rækkenumre til venstre og selve labyrinten i en ramme.
  function drawMaze() {
    const container = get('maze');
    const add = (parent, className, text = '') => {
      const element = document.createElement('div');
      element.className = className;
      element.textContent = text;
      parent.append(element);
      return element;
    };
    add(container, 'corner');
    const colAxis = add(container, 'col-axis');
    const rowAxis = add(container, 'row-axis');
    const board = add(container, 'board');
    for (let i = 0; i < N; i++) {
      colLabels.push(add(colAxis, 'axis', i));
      rowLabels.push(add(rowAxis, 'axis', i));
    }
    for (let row = 0; row < N; row++) {
      for (let col = 0; col < N; col++) {
        const element = add(board, maze[row][col] === WALL ? 'cell wall' : 'cell');
        element.title = `(${row},${col}) maze = ${maze[row][col]}`;
        const tag = document.createElement('span');
        tag.className = 'tag';
        if (row === 0 && col === 0) tag.textContent = 'START';
        if (maze[row][col] === GOAL) tag.textContent = 'MÅL';
        const number = document.createElement('span');
        const arrow = document.createElement('span');
        arrow.className = 'arrow';
        element.append(tag, number, arrow);
        cells.set(key(row, col), { element, number, arrow, base: element.className });
      }
    }
  }

  // Linjerne fra Backtracking.java. Hvert trin markerer de linjer, der udføres.
  const codeLines = [
    { text: 'private static boolean solveMaze(int row, int col) {', id: 'sig' },
    { text: '    if (canMove(row, col)) {', id: 'can' },
    { text: '        path[row][col] = 1;', id: 'mark' },
    { text: '        if (maze[row][col] == GOAL) return true;', id: 'goal' },
    { text: '        for (int[] direction : DIRECTIONS) {', id: 'for' },
    { text: '            int neighborRow = row + direction[0];', id: 'nr' },
    { text: '            int neighborCol = col + direction[1];', id: 'nc' },
    { text: '            if (solveMaze(neighborRow, neighborCol)) return true;', id: 'rec' },
    { text: '        }' },
    { text: '        path[row][col] = 0;', id: 'unmark' },
    { text: '        return false;', id: 'bt-false' },
    { text: '    }' },
    { text: '    return false;', id: 'rej-false' },
    { text: '}' },
    { text: '' },
    { text: 'private static boolean canMove(int row, int col) {' },
    { text: '    if (row < 0 || row >= N || col < 0 || col >= N) return false;', id: 'bounds' },
    { text: '    if (maze[row][col] == WALL) return false;', id: 'wall' },
    { text: '    if (path[row][col] == 1) return false;', id: 'path' },
    { text: '    return true;', id: 'ok' },
    { text: '}' },
    { text: '' },
    { text: 'if (solveMaze(0, 0)) printPath();', id: 'main' }
  ];
  // row/col = det orange felt (kaldet der kører), path = de grønne felter.
  const codeColors = { row: '#b67922', col: '#b67922', path: '#3f7d3a' };
  CodeView.assignBlocks(codeLines, text => (text.match(/^private static boolean (\w+)/) || [])[1] || (text.startsWith('if (solveMaze(0, 0))') ? 'main' : null));
  const checks = ['bounds', 'wall', 'path'];
  const codeElements = [];

  function drawCode() {
    for (const line of codeLines) {
      const item = document.createElement('li');
      const code = document.createElement('span');
      CodeView.fill(code, line.text, codeColors);
      const note = document.createElement('span');
      note.className = 'note';
      item.append(code, note);
      get('code').append(item);
      codeElements.push({ item, note, line });
    }
  }

  // Hvilke linjer kører i trinnet, og hvilke konkrete værdier står ved dem.
  function codeNotes(step) {
    const notes = {};
    const { row, col } = step;
    const at = `(${row},${col})`;
    if (step.phase === 'reject') {
      notes.sig = `// solveMaze(${row}, ${col})`;
      notes.can = '// false';
      for (const check of checks.slice(0, checks.indexOf(step.reason) + 1)) {
        notes[check] = check === step.reason ? `// ${at} ${reasons[step.reason]} → false` : '// ok';
      }
      notes['rej-false'] = '';
    }
    if (step.phase === 'mark' || step.phase === 'goal') {
      notes.sig = `// solveMaze(${row}, ${col})`;
      notes.can = '// true';
      for (const check of checks) notes[check] = '// ok';
      notes.ok = '';
      notes.mark = `// path[${row}][${col}] = 1`;
      notes.goal = step.phase === 'goal' ? '// ja: målet!' : `// ${at} er ikke målet (maze = ${maze[row][col]})`;
    }
    if (step.phase === 'try') {
      const direction = DIRECTIONS[step.dir];
      notes.for = `// ${direction.arrow} ${direction.name} {${direction.dRow}, ${direction.dCol}}`;
      notes.nr = `// ${row} + ${direction.dRow} = ${step.next[0]}`;
      notes.nc = `// ${col} + ${direction.dCol} = ${step.next[1]}`;
      notes.rec = `// solveMaze(${step.next[0]}, ${step.next[1]})`;
    }
    if (step.phase === 'unwind') notes.rec = `// (${step.next.join(',')}) gav true → return true`;
    if (step.phase === 'backtrack') {
      notes.unmark = `// path[${row}][${col}] = 0`;
      notes['bt-false'] = '// tilbage til forælderen';
    }
    if (step.phase === 'done') notes.main = step.solved ? '// true' : '// false';
    return notes;
  }

  function renderCode(step) {
    const notes = codeNotes(step);
    for (const { item, note, line } of codeElements) {
      const current = line.id !== undefined && line.id in notes;
      const failed = current && (line.id === step.reason || line.id === 'rej-false' || line.id === 'bt-false');
      item.classList.toggle('is-current', current && !failed);
      item.classList.toggle('is-false', failed);
      note.textContent = current ? CodeView.words(notes[line.id]) : '';
    }
    CodeView.dimIdle(codeElements);
    CodeView.explain(get('explanation'), step);
  }

  function renderMaze(step) {
    const depthOf = new Map(step.stack.map((frame, i) => [key(frame.row, frame.col), i + 1]));
    const top = step.stack[step.stack.length - 1];
    const tried = new Set(step.tried);
    const done = step.phase === 'done';
    // Et skridt ud over kanten har intet felt; det vises som en streg på kanten af feltet, vi kom fra.
    const edge = outsideEdge(step);
    for (const [cellKey, { element, number, arrow, base }] of cells) {
      const [row, col] = cellKey.split(',').map(Number);
      const inPath = step.path[row][col] === 1;
      const isTop = top && top.row === row && top.col === col;
      let className = base;
      if (done && inPath) className += ' solution';
      else if (isTop && step.phase === 'reject') className += ' rejected';
      else if (isTop) className += ' current';
      else if (inPath) className += ' in-path';
      else if (tried.has(cellKey)) className += ' tried';
      if (step.phase === 'try' && step.next[0] === row && step.next[1] === col) className += ' trying';
      if (edge && edge.key === cellKey) className += ` edge-${edge.dir} ${edge.state}`;
      element.className = className;
      // Tallet er kaldets plads på stakken; et afvist kald har aldrig været i path.
      number.textContent = depthOf.has(cellKey) && !(isTop && step.phase === 'reject') ? depthOf.get(cellKey) : '';
      arrow.textContent = step.phase === 'try' && isTop ? DIRECTIONS[step.dir].arrow : '';
    }
    rowLabels.forEach((element, i) => element.classList.toggle('is-current', !!top && i === top.row));
    colLabels.forEach((element, i) => element.classList.toggle('is-current', !!top && i === top.col));
  }

  const sides = ['down', 'right', 'up', 'left'];

  function outsideEdge(step) {
    const outside = ([row, col]) => row < 0 || row >= N || col < 0 || col >= N;
    const top = step.stack[step.stack.length - 1];
    if (step.phase === 'try' && outside(step.next)) {
      return { key: key(top.row, top.col), dir: sides[step.dir], state: 'edge-trying' };
    }
    if (step.phase === 'reject' && step.reason === 'bounds') {
      const parent = step.stack[step.stack.length - 2];
      const dir = parent.tries[parent.tries.length - 1].dir;
      return { key: key(parent.row, parent.col), dir: sides[dir], state: 'edge-rejected' };
    }
    return null;
  }

  function renderStack(step) {
    const list = get('stack');
    list.replaceChildren();
    if (!step.stack.length) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = 'Tom: alle kald er returneret.';
      list.append(empty);
      return;
    }
    [...step.stack].reverse().forEach((frame, i) => {
      const item = document.createElement('li');
      item.className = `frame${i === 0 ? ' top' : ''}${frame.status === 'false' ? ' false' : frame.status === 'true' ? ' true' : ''}`;
      const call = document.createElement('span');
      call.className = 'call';
      const depth = document.createElement('span');
      depth.className = 'depth';
      depth.textContent = `#${step.stack.length - i}`;
      call.append(depth, `solveMaze(${frame.row}, ${frame.col})`);
      const tries = document.createElement('span');
      tries.className = 'tries';
      if (frame.status === 'false' && !frame.tries.length) {
        tries.append(chip('failed', `canMove: ${reasons[step.reason]}`));
      } else {
        DIRECTIONS.forEach((direction, d) => {
          const attempt = frame.tries.find(t => t.dir === d);
          if (!attempt) tries.append(chip('', `${direction.arrow}`));
          else if (attempt.result === 'running') tries.append(chip('running', `${direction.arrow} venter`));
          else if (attempt.result === 'true') tries.append(chip('ok', `${direction.arrow} true`));
          else tries.append(chip('failed', `${direction.arrow} ${reasons[attempt.result]}`));
        });
      }
      item.append(call, tries);
      list.append(item);
    });
  }

  function chip(className, text) {
    const element = document.createElement('span');
    element.className = `try ${className}`;
    element.textContent = text;
    return element;
  }

  function renderPath(step) {
    const top = step.stack[step.stack.length - 1];
    const pre = get('path');
    pre.replaceChildren();
    step.path.forEach((row, r) => {
      row.forEach((value, c) => {
        const changed = top && top.row === r && top.col === c && ['mark', 'goal', 'backtrack'].includes(step.phase);
        const element = document.createElement(changed ? 'i' : value ? 'b' : 'span');
        element.textContent = value;
        pre.append(element, c < N - 1 ? ' ' : '\n');
      });
    });
  }

  const phases = { mark: 'mark path', try: 'prøv retning', reject: 'canMove → false', backtrack: 'backtrack', goal: 'mål fundet', unwind: 'return true', done: 'printPath()' };

  function render() {
    const step = steps[index];
    const top = step.stack[step.stack.length - 1];
    renderMaze(step);
    renderStack(step);
    renderPath(step);
    renderCode(step);
    get('phase').textContent = phases[step.phase];
    get('current-call').textContent = top ? `solveMaze(${top.row}, ${top.col})` : '—';
    get('depth').textContent = step.stack.length;
    get('calls').textContent = step.calls;
    get('backtracks').textContent = step.backtracks;
    get('step-count').textContent = `Trin ${index + 1} / ${steps.length}`;
    get('timeline').max = steps.length - 1;
    get('timeline').value = index;
    get('back').disabled = index === 0;
    get('next').disabled = index === steps.length - 1;
    get('play').disabled = index === steps.length - 1;
    if (index === steps.length - 1) pause();
    markDemo(point => get('show-rejected').checked === point.settings.showRejected && steps.findIndex(point.find) === index);
    try { history.replaceState(null, '', `#trin=${index + 1}${get('show-rejected').checked ? '' : ',kort'}`); } catch { /* file:// i nogle browsere */ }
  }

  function setMode(rawIndex) {
    steps = selectSteps(rawSteps, get('show-rejected').checked);
    index = steps.findIndex(step => step.rawIndex >= rawIndex);
    if (index < 0) index = steps.length - 1;
    render();
  }
  function pause() { clearInterval(timer); timer = null; get('play').textContent = 'Afspil'; }
  function play() {
    if (timer) { pause(); return; }
    get('play').textContent = 'Pause';
    timer = setInterval(() => { index = Math.min(index + 1, steps.length - 1); render(); }, Number(get('speed').value));
  }
  const go = delta => { pause(); index = Math.min(Math.max(0, index + delta), steps.length - 1); render(); };

  get('reset').addEventListener('click', () => { pause(); index = 0; render(); });
  get('next').addEventListener('click', () => go(1));
  get('back').addEventListener('click', () => go(-1));
  get('play').addEventListener('click', play);
  get('timeline').addEventListener('input', event => { pause(); index = Number(event.target.value); render(); });
  get('speed').addEventListener('change', () => { if (timer) { pause(); play(); } });
  get('show-rejected').addEventListener('change', () => { pause(); setMode(steps[index].rawIndex); });
  document.addEventListener('keydown', event => {
    if (event.target.matches('input, select')) return;
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  });

  // #trin=N (og ",kort" uden afviste kald), så et bestemt trin kan åbnes direkte til eksamen.
  const hash = location.hash.match(/trin=(\d+)(,kort)?/);
  if (hash && hash[2]) get('show-rejected').checked = false;
  const markDemo = CodeView.demoBar(DemoPoints.backtracking, point => {
    pause();
    get('show-rejected').checked = point.settings.showRejected;
    steps = selectSteps(rawSteps, point.settings.showRejected);
    index = steps.findIndex(point.find);
    render();
  });
  CodeView.colorNote();
  drawMaze(); drawCode();
  steps = selectSteps(rawSteps, get('show-rejected').checked);
  index = hash ? Math.min(Math.max(0, Number(hash[1]) - 1), steps.length - 1) : 0;
  render();
})();
