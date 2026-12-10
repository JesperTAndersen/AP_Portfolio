(() => {
  const { scenarios, nameOf, analyseRoute, createSteps } = FloydDemo;
  const get = id => document.getElementById(id);
  const svgNS = 'http://www.w3.org/2000/svg';
  const NODE = 28, GAP = 130, X0 = 130, Y = 190;
  let scenario, route, positions, steps, index = 0, timer = null;
  let markers = {}, rooms = new Map(), lapLabels = new Map();

  function svg(tag, attributes, parent, text) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    if (text !== undefined) element.textContent = text;
    parent.append(element);
    return element;
  }

  // Halen ligger på en linje, ringen som en cirkel efter halen, så "rho"-formen (ρ) kan ses.
  function layout() {
    const pos = {};
    route.tail.forEach((id, i) => { pos[id] = { x: X0 + i * GAP, y: Y, out: [0, -1] }; });
    const endX = X0 + route.tail.length * GAP;
    let right = endX, ring = null;
    if (route.ring.length === 1) {
      pos[route.ring[0]] = { x: endX, y: Y, out: [0, 1] };
    } else if (route.ring.length > 1) {
      const L = route.ring.length;
      const radius = Math.max(80, GAP / (2 * Math.sin(Math.PI / L)));
      ring = { cx: endX + radius, cy: Y, radius, L };
      route.ring.forEach((id, k) => {
        const angle = Math.PI + k * 2 * Math.PI / L;
        const out = k === 0 ? [0, -1] : [Math.cos(angle), Math.sin(angle)];
        pos[id] = { x: ring.cx + radius * Math.cos(angle), y: ring.cy + radius * Math.sin(angle), out, angle };
      });
      right = ring.cx + radius;
    }
    const nullBox = route.ring.length ? null : { x: endX, y: Y };
    if (nullBox) right = endX;
    // Rum, som autopiloten aldrig kommer til (F i opgave 1), lægges under ruten.
    const lowY = Y + (ring ? ring.radius + 110 : 140);
    route.unreached.forEach((id, i) => { pos[id] = { x: X0 + i * GAP, y: lowY, out: [0, -1], unreached: true }; });
    const bottom = route.unreached.length ? lowY + 70 : (ring ? Y + ring.radius + 70 : Y + 90);
    // Mindstebredde, så en kort rute (ét rum, tom rute) ikke bliver skaleret op.
    return { pos, ring, nullBox, width: Math.max(right + 110, 820), height: Math.max(bottom, 300), lowY };
  }

  function draw() {
    const station = get('station');
    station.querySelectorAll(':scope > :not(defs):not(title)').forEach(element => element.remove());
    positions = layout();
    const { pos, ring, nullBox, width, height, lowY } = positions;
    station.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const edges = svg('g', {}, station);
    const duplicates = new Set(scenario.names.filter((name, i) => scenario.names.indexOf(name) !== i));

    // head-pilen
    svg('text', { x: 24, y: Y + 5, class: 'caption' }, edges, 'head');
    const firstX = scenario.head === null ? nullBox.x - 34 : pos[scenario.head].x - NODE - 4;
    svg('line', { x1: 64, y1: Y, x2: firstX, y2: Y, class: 'edge', 'marker-end': 'url(#arrow)' }, edges);

    if (route.unreached.length) svg('text', { x: 24, y: lowY - 50, class: 'caption' }, edges, 'IKKE PÅ RUTEN');

    const nullBoxes = [];
    if (nullBox) nullBoxes.push(nullBox);
    rooms = new Map();
    for (let id = 0; id < scenario.names.length; id++) {
      const from = pos[id];
      const next = scenario.next[id];
      if (next === null) {
        const box = from.unreached ? { x: from.x + GAP * 0.8, y: from.y } : nullBox;
        if (from.unreached) nullBoxes.push(box);
        line(edges, from, { x: box.x - 34, y: box.y }, NODE + 4, 0, false);
      } else if (next === id) {
        svg('path', { d: `M ${from.x - 12} ${from.y - NODE} C ${from.x - 55} ${from.y - 115}, ${from.x + 55} ${from.y - 115}, ${from.x + 12} ${from.y - NODE + 2}`, class: 'edge ring', 'marker-end': 'url(#arrow)' }, edges);
      } else if (ring && route.ring.includes(id) && route.ring.includes(next)) {
        const delta = (NODE + 6) / ring.radius;
        const a = from.angle + delta, b = from.angle + 2 * Math.PI / ring.L - delta;
        const point = angle => `${ring.cx + ring.radius * Math.cos(angle)} ${ring.cy + ring.radius * Math.sin(angle)}`;
        svg('path', { d: `M ${point(a)} A ${ring.radius} ${ring.radius} 0 0 1 ${point(b)}`, class: 'edge ring', 'marker-end': 'url(#arrow)' }, edges);
      } else {
        line(edges, from, pos[next], NODE + 4, NODE + 6, true);
      }
    }
    for (const box of nullBoxes) {
      const group = svg('g', { class: 'null-box', transform: `translate(${box.x} ${box.y})` }, station);
      svg('rect', { x: -32, y: -17, width: 64, height: 34, rx: 6 }, group);
      svg('text', { x: 0, y: 1 }, group, 'null');
    }

    for (let id = 0; id < scenario.names.length; id++) {
      const { x, y, unreached } = pos[id];
      const group = svg('g', { class: `room${unreached ? ' unreached' : ''}`, transform: `translate(${x} ${y})` }, station);
      svg('circle', { r: NODE }, group);
      svg('text', { x: 0, y: 1, class: 'room-name' }, group, scenario.names[id]);
      // Samme navn, forskellig node: vis hvilken node det er.
      if (duplicates.has(scenario.names[id])) svg('text', { x: 0, y: NODE + 18, class: 'room-id' }, group, `node #${id + 1}`);
      // Tallet for "length" står på modsat side af markøren, så de ikke dækker hinanden.
      const [ox, oy] = pos[id].out;
      const lap = svg('text', { x: -ox * (NODE + 16), y: -oy * (NODE + 16) + 5, class: 'lap-number' }, group);
      rooms.set(id, group);
      lapLabels.set(id, lap);
    }

    markers = {};
    for (const [kind, label, width] of [['turtle', '🐢 turtle', 82], ['hare', '🐇 hare', 70], ['count', 'current', 66]]) {
      const group = svg('g', { class: `marker ${kind}` }, station);
      svg('rect', { x: -width / 2, y: -12, width, height: 24 }, group);
      const text = svg('text', { x: 0, y: 1 }, group, label);
      markers[kind] = { group, text, width };
    }

    const reached = route.tail.length + route.ring.length;
    get('station-summary').textContent = scenario.head === null
      ? 'ingen rum'
      : `${reached} rum på ruten${route.ring.length ? ` · ring på ${route.ring.length}` : ' · ender i null'}`;
  }

  function line(parent, from, to, startGap, endGap, arrowToNode) {
    const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
    const ux = dx / length, uy = dy / length;
    svg('line', {
      x1: from.x + ux * startGap, y1: from.y + uy * startGap,
      x2: to.x - ux * (arrowToNode ? endGap : 0), y2: to.y - uy * (arrowToNode ? endGap : 0),
      class: 'edge', 'marker-end': 'url(#arrow)'
    }, parent);
  }

  // Markøren står ved siden af rummet (væk fra ringens midte). Står to markører samme sted, rykkes de fra hinanden.
  function placeMarker(kind, id, shift) {
    const marker = markers[kind];
    if (id === undefined) { marker.group.style.display = 'none'; return; }
    marker.group.style.display = '';
    let x, y, out;
    if (id === null) {
      const box = positions.nullBox;
      if (!box) { marker.group.style.display = 'none'; return; }
      ({ x, y } = box); out = [0, -1];
      x += 0; y += 4;
    } else {
      ({ x, y, out } = positions.pos[id]);
    }
    const distance = NODE + 22 + (id === null ? -10 : 0);
    const perp = [-out[1], out[0]];
    const px = x + out[0] * distance + perp[0] * shift;
    const py = y + out[1] * distance + perp[1] * shift;
    marker.group.setAttribute('transform', `translate(${px} ${py})`);
  }

  const floydCode = [
    { text: '// Fase 1: findMeetingPoint(head)', comment: true },
    { text: 'Node turtle = head;', id: 'f1-turtle-init' },
    { text: 'Node hare = head;', id: 'f1-hare-init' },
    { text: 'while (hare != null && hare.next != null) {', id: 'f1-while' },
    { text: '    turtle = turtle.next;', id: 'f1-turtle' },
    { text: '    hare = hare.next.next;', id: 'f1-hare' },
    { text: '    if (turtle == hare) return turtle;', id: 'f1-meet' },
    { text: '}' },
    { text: 'return null;', id: 'f1-null' },
    { text: '' },
    { text: '// Fase 2: findCycleStart(head, meeting)', comment: true },
    { text: 'Node turtle = head;', id: 'f2-init-a' },
    { text: 'Node hare = meeting;', id: 'f2-init-b' },
    { text: 'while (turtle != hare) {', id: 'f2-while' },
    { text: '    turtle = turtle.next;', id: 'f2-a' },
    { text: '    hare = hare.next;', id: 'f2-b' },
    { text: '}' },
    { text: 'return turtle;', id: 'f2-ret' },
    { text: '' },
    { text: '// cycleLength(meeting)', comment: true },
    { text: 'int length = 1;', id: 'f3-init' },
    { text: 'Node current = meeting.next;', id: 'f3-cur' },
    { text: 'while (current != meeting) {', id: 'f3-while' },
    { text: '    current = current.next;', id: 'f3-step' },
    { text: '    length++;', id: 'f3-len' },
    { text: '}' },
    { text: '' },
    { text: '// tailLength(head, cycleStart): tæl trin fra head til ringens start', id: 'f4', comment: true }
  ];
  const logbookCode = [
    { text: '// findCycleStartWithLogbook(head, logbook)', comment: true },
    { text: 'Node current = head;', id: 'lb-init' },
    { text: 'while (current != null) {', id: 'lb-while' },
    { text: '    if (logbook.contains(current)) return current;', id: 'lb-contains' },
    { text: '    logbook.add(current);', id: 'lb-add' },
    { text: '    current = current.next;', id: 'lb-next' },
    { text: '}' },
    { text: 'return null;', id: 'lb-null' }
  ];
  let codeElements = [];
  // Samme farver som markørerne på stationen og kolonnerne i tabellerne.
  const codeColors = { turtle: '#2f6f9f', hare: '#b4572b', current: '#7a5aa6' };
  // Hver metode starter med en kommentarlinje (// Fase 1: ..., // cycleLength(...), ...).
  for (const lines of [floydCode, logbookCode]) CodeView.assignBlocks(lines, text => text.startsWith('//') ? text : null);

  function drawCode() {
    const list = get('code');
    list.replaceChildren();
    codeElements = (get('algorithm').value === 'logbook' ? logbookCode : floydCode).map(line => {
      const item = document.createElement('li');
      if (line.comment) item.className = 'comment';
      const code = document.createElement('span');
      CodeView.fill(code, line.text, codeColors);
      const note = document.createElement('span');
      note.className = 'note';
      item.append(code, note);
      list.append(item);
      return { item, note, line };
    });
  }

  // Hvilke linjer kører, og hvilke værdier står ved dem.
  function codeNotes(step) {
    const n = id => nameOf(scenario, id);
    const notes = {};
    switch (step.phase) {
      case 'start':
        notes['f1-turtle-init'] = `// ${n(step.turtle)}`;
        notes['f1-hare-init'] = `// ${n(step.hare)}`;
        break;
      case 'move': case 'meet': {
        const [fromTurtle, fromHare] = step.from;
        notes['f1-while'] = `// ${n(fromHare)} != null && ${n(fromHare)}.next != null`;
        notes['f1-turtle'] = `// ${n(fromTurtle)} → ${n(step.turtle)}`;
        notes['f1-hare'] = `// ${n(fromHare)} → ${n(step.middle)} → ${n(step.hare)}`;
        notes['f1-meet'] = step.phase === 'meet' ? `// ${n(step.turtle)} == ${n(step.hare)}? ja → mødested` : `// ${n(step.turtle)} == ${n(step.hare)}? nej${step.sameNameOnly ? ' (to noder)' : ''}`;
        break;
      }
      case 'no-cycle':
        notes['f1-while'] = step.reason === 'null' ? '// hare == null → stop' : `// ${n(step.hare)}.next == null → stop`;
        notes['f1-null'] = '// ingen ring';
        break;
      case 'reset':
        notes['f2-init-a'] = `// ${n(step.turtle)}`;
        notes['f2-init-b'] = `// ${n(step.hare)}`;
        notes['f2-while'] = `// ${n(step.turtle)} != ${n(step.hare)}? ${step.turtle !== step.hare ? 'ja' : 'nej'}`;
        if (step.turtle === step.hare) notes['f2-ret'] = `// ${n(step.turtle)}`;
        break;
      case 'step2': case 'found':
        notes['f2-a'] = `// → ${n(step.turtle)}`;
        notes['f2-b'] = `// → ${n(step.hare)}`;
        notes['f2-while'] = `// ${n(step.turtle)} != ${n(step.hare)}? ${step.phase === 'found' ? 'nej' : 'ja'}`;
        if (step.phase === 'found') notes['f2-ret'] = `// ${n(step.turtle)} = ringens første rum`;
        break;
      case 'count': {
        const meeting = step.lap[0];
        if (step.length === 1) {
          notes['f3-init'] = '// 1';
          notes['f3-cur'] = `// ${n(meeting)}.next = ${n(step.current)}`;
        } else {
          notes['f3-step'] = `// → ${n(step.current)}`;
          notes['f3-len'] = `// ${step.length}`;
        }
        notes['f3-while'] = `// ${n(step.current)} != ${n(meeting)}? ${step.current !== meeting ? 'ja' : 'nej → ' + step.length + ' rum'}`;
        break;
      }
      case 'summary':
        notes.f4 = `→ ${step.result.tailLength}`;
        break;
      case 'lb-start':
        notes['lb-init'] = `// ${n(step.current)}`;
        break;
      case 'lb-visit':
        notes['lb-while'] = `// ${n(step.current)} != null`;
        notes['lb-contains'] = `// ${n(step.current)} i logbogen? nej`;
        notes['lb-add'] = `// ${step.logbook.length} rum`;
        notes['lb-next'] = `// → ${n(step.next)}`;
        break;
      case 'lb-found':
        notes['lb-while'] = `// ${n(step.current)} != null`;
        notes['lb-contains'] = `// ${n(step.current)} i logbogen? ja → ringens start`;
        break;
      case 'lb-null':
        notes['lb-while'] = '// current == null → stop';
        notes['lb-null'] = '// ingen ring';
        break;
    }
    return notes;
  }

  function renderCode(step) {
    const notes = codeNotes(step);
    for (const { item, note, line } of codeElements) {
      const current = line.id !== undefined && line.id in notes;
      item.classList.toggle('is-current', current);
      note.textContent = current ? CodeView.words(notes[line.id]) : '';
    }
    CodeView.dimIdle(codeElements);
  }

  function renderTable(bodyId, rows, step, currentPhases, meetPhases) {
    const body = get(bodyId);
    body.replaceChildren();
    if (!rows.length) {
      const row = document.createElement('tr');
      row.className = 'empty';
      const cell = document.createElement('td');
      cell.colSpan = 3; cell.textContent = 'Ikke nået endnu.';
      row.append(cell); body.append(row);
      return;
    }
    rows.forEach((data, i) => {
      const row = document.createElement('tr');
      const last = i === rows.length - 1;
      if (last && meetPhases.includes(step.phase)) row.className = 'is-meet';
      else if (last && currentPhases.includes(step.phase)) row.className = 'is-current';
      for (const [value, className] of [[data.label, ''], [data.turtle, 'turtle'], [data.hare, 'hare']]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        if (className) cell.className = className;
        row.append(cell);
      }
      body.append(row);
    });
  }

  function renderResult(step, logbook) {
    const list = get('result');
    list.replaceChildren();
    const result = step.result || {};
    const finished = ['no-cycle', 'lb-null'].includes(step.phase);
    const rows = logbook
      ? [['Ring', step.phase === 'lb-found' ? 'ja' : finished ? 'nej' : '…'], ['Ringens første rum', result.cycleStart ?? '—'], ['Rum i logbogen', step.logbook.length]]
      : [['Ring', result.meeting ? 'ja' : finished ? 'nej' : '…'], ['Mødested', result.meeting ?? '—'], ['Ringens første rum', result.cycleStart ?? '—'], ['Ringens længde', result.cycleLength ?? '—'], ['Halens længde', result.tailLength ?? '—']];
    for (const [term, value] of rows) {
      const dt = document.createElement('dt'); dt.textContent = term;
      const dd = document.createElement('dd'); dd.textContent = value;
      list.append(dt, dd);
    }
    get('memory').textContent = logbook ? `ekstra hukommelse: ${step.logbook.length} rum · O(n)` : 'ekstra hukommelse: 2 referencer · O(1)';
  }

  function renderRooms(step, logbook) {
    const known = step.result || {};
    const revealed = ['summary'].includes(step.phase);
    const startKnown = known.cycleStart !== undefined;
    for (const [id, group] of rooms) {
      const classes = ['room'];
      if (positions.pos[id].unreached) classes.push('unreached');
      if (revealed && route.tail.includes(id)) classes.push('tail');
      if (revealed && route.ring.includes(id)) classes.push('ring');
      if (startKnown && route.ring[0] === id) classes.push('start');
      if (logbook && step.logbook.includes(id)) classes.push('logged');
      const hit = (step.phase === 'meet' && step.turtle === id)
        || (step.phase === 'found' && step.turtle === id)
        || (step.phase === 'lb-found' && step.current === id);
      if (hit) classes.push('hit');
      group.setAttribute('class', classes.join(' '));
      // length, da current kom til rummet: E = 1, C = 2, D = 3 (mødestedet tælles til sidst).
      const lapIndex = step.phase === 'count' ? step.lap.lastIndexOf(id) : -1;
      lapLabels.get(id).textContent = lapIndex > 0 ? lapIndex : '';
    }
  }

  function renderMarkers(step, logbook) {
    if (logbook) {
      placeMarker('turtle'); placeMarker('hare');
      placeMarker('count', step.current, 0);
      return;
    }
    if (step.phase === 'count') {
      placeMarker('turtle'); placeMarker('hare');
      placeMarker('count', step.current, 0);
      return;
    }
    if (step.phase === 'summary') { placeMarker('turtle'); placeMarker('hare'); placeMarker('count'); return; }
    const together = step.turtle === step.hare;
    const half = (markers.turtle.width + markers.hare.width) / 4 + 3;
    placeMarker('turtle', step.turtle, together ? -half : 0);
    placeMarker('hare', step.hare, together ? half : 0);
    placeMarker('count');
  }

  const phaseNames = {
    start: 'start', move: 'iteration', meet: 'mødested', 'no-cycle': 'ingen ring', reset: 'fase 2', step2: 'fase 2',
    found: 'ringens start', count: 'ringens længde', summary: 'resultat',
    'lb-start': 'start', 'lb-visit': 'skriv i logbog', 'lb-found': 'set før', 'lb-null': 'ingen ring'
  };

  function stateLine(id, label, value) {
    const element = get(id);
    element.replaceChildren();
    if (label === undefined) return;
    const strong = document.createElement('strong');
    strong.textContent = value;
    element.append(label, strong);
  }

  function render() {
    const step = steps[index];
    const logbook = get('algorithm').value === 'logbook';
    const n = id => nameOf(scenario, id);
    renderRooms(step, logbook);
    renderMarkers(step, logbook);
    renderCode(step);
    if (!logbook) {
      renderTable('phase1', step.phase1, step, ['start', 'move', 'no-cycle'], ['meet']);
      renderTable('phase2', step.phase2, step, ['reset', 'step2'], ['found']);
      get('phase2-from').textContent = scenario.head === null ? 'Turtle (fra start)' : `Turtle (fra ${n(scenario.head)})`;
    } else {
      const list = get('logbook');
      list.replaceChildren();
      if (!step.logbook.length) {
        const empty = document.createElement('li'); empty.className = 'empty'; empty.textContent = 'Tom.';
        list.append(empty);
      }
      const duplicates = new Set(scenario.names.filter((name, i) => scenario.names.indexOf(name) !== i));
      for (const id of step.logbook) {
        const item = document.createElement('li');
        item.textContent = n(id);
        if (duplicates.has(n(id))) { const small = document.createElement('small'); small.textContent = `#${id + 1}`; item.append(small); }
        if (step.phase === 'lb-found' && step.current === id) item.className = 'hit';
        list.append(item);
      }
    }
    renderResult(step, logbook);
    get('phase').textContent = phaseNames[step.phase];
    if (logbook) {
      stateLine('state-a', 'current', n(step.current));
      stateLine('state-b', 'i logbogen', `${step.logbook.length} rum`);
      stateLine('state-c');
    } else if (step.phase === 'count') {
      stateLine('state-a', 'current', n(step.current));
      stateLine('state-b', 'length', step.length);
      stateLine('state-c');
    } else if (step.phase === 'summary') {
      stateLine('state-a', 'ringens start', step.result.cycleStart);
      stateLine('state-b', 'ringens længde', step.result.cycleLength);
      stateLine('state-c', 'halens længde', step.result.tailLength);
    } else {
      stateLine('state-a', 'turtle', n(step.turtle));
      stateLine('state-b', 'hare', n(step.hare));
      stateLine('state-c', step.gap !== null && step.gap !== undefined ? 'afstand i ringen' : undefined, step.gap);
    }
    CodeView.explain(get('explanation'), step);
    get('step-count').textContent = `Trin ${index + 1} / ${steps.length}`;
    get('timeline').max = steps.length - 1;
    get('timeline').value = index;
    get('back').disabled = index === 0;
    get('next').disabled = index === steps.length - 1;
    get('play').disabled = index === steps.length - 1;
    if (index === steps.length - 1) pause();
    markDemo(point => point.settings.scenario === get('scenario').value && point.settings.algorithm === get('algorithm').value && steps.findIndex(point.find) === index);
    try { history.replaceState(null, '', `#${get('scenario').value},${get('algorithm').value},trin=${index + 1}`); } catch { /* file:// i nogle browsere */ }
  }

  function legend(logbook) {
    // [klasse, tekst i mærket, forklaring]
    const items = logbook
      ? [['chip count', 'current', ''], ['dot logged', '', 'i logbogen'], ['dot start', '', 'ringens første rum'], ['dot unreached', '', 'ikke på ruten']]
      : [['chip turtle', '🐢 turtle', 'langsom: 1 rum ad gangen'], ['chip hare', '🐇 hare', 'hurtig: 2 rum ad gangen'], ['chip count', 'current', 'tæller ringen'],
         ['dot tail', '', 'halen'], ['dot ring', '', 'ringen'], ['dot start', '', 'ringens første rum'], ['dot unreached', '', 'ikke på ruten']];
    const container = get('legend');
    container.replaceChildren();
    for (const [className, mark, text] of items) {
      const span = document.createElement('span');
      const icon = document.createElement('i');
      icon.className = className;
      icon.textContent = mark;
      span.append(icon, text);
      container.append(span);
    }
  }

  function reset(startIndex = 0) {
    pause();
    scenario = scenarios[get('scenario').value];
    route = analyseRoute(scenario);
    const logbook = get('algorithm').value === 'logbook';
    steps = createSteps(get('scenario').value, get('algorithm').value);
    index = Math.min(Math.max(0, startIndex), steps.length - 1);
    get('phase1-panel').hidden = logbook;
    get('phase2-panel').hidden = logbook;
    get('logbook-panel').hidden = !logbook;
    legend(logbook);
    draw(); drawCode(); render();
  }
  function pause() { clearInterval(timer); timer = null; get('play').textContent = 'Afspil'; }
  function play() {
    if (timer) { pause(); return; }
    get('play').textContent = 'Pause';
    timer = setInterval(() => { index = Math.min(index + 1, steps.length - 1); render(); }, Number(get('speed').value));
  }
  const go = delta => { pause(); index = Math.min(Math.max(0, index + delta), steps.length - 1); render(); };

  for (const [value, { label }] of Object.entries(scenarios)) get('scenario').add(new Option(label, value));
  get('scenario').addEventListener('change', () => reset());
  get('algorithm').addEventListener('change', () => reset());
  get('reset').addEventListener('click', () => { pause(); index = 0; render(); });
  get('next').addEventListener('click', () => go(1));
  get('back').addEventListener('click', () => go(-1));
  get('play').addEventListener('click', play);
  get('timeline').addEventListener('input', event => { pause(); index = Number(event.target.value); render(); });
  get('speed').addEventListener('change', () => { if (timer) { pause(); play(); } });
  document.addEventListener('keydown', event => {
    if (event.target.matches('input, select')) return;
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  });

  const markDemo = CodeView.demoBar(DemoPoints.floyd, point => {
    get('scenario').value = point.settings.scenario;
    get('algorithm').value = point.settings.algorithm;
    reset(createSteps(point.settings.scenario, point.settings.algorithm).findIndex(point.find));
  });
  CodeView.colorNote();

  // #station,floyd,trin=4 åbner et bestemt trin direkte.
  const hash = location.hash.match(/^#(\w+),(floyd|logbook),trin=(\d+)/);
  if (hash && scenarios[hash[1]]) { get('scenario').value = hash[1]; get('algorithm').value = hash[2]; }
  reset(hash ? Number(hash[3]) - 1 : 0);
})();
