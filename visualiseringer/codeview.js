/* Fælles for alle sider: kodepanelet og knapperne med de vigtige punkter.
   - fill(): skriver en kodelinje og farver variabelnavnene med samme farve som i billedet.
   - assignBlocks() + dimIdle(): metoder, der ikke kører i trinnet, bliver grå.
   - demoBar(): én knap pr. vigtigt punkt under værktøjslinjen. */
const CodeView = (() => {
  // Længste navn først, så leftIndex ikke bliver læst som left.
  function fill(span, text, colors = {}) {
    span.replaceChildren();
    const names = Object.keys(colors).sort((a, b) => b.length - a.length);
    if (!text || !names.length) { span.textContent = text || ' '; return; }
    const pattern = new RegExp(`\\b(${names.join('|')})\\b`, 'g');
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      span.append(text.slice(last, match.index));
      const name = document.createElement('span');
      name.className = 'var';
      name.style.color = colors[match[1]];
      name.textContent = match[1];
      span.append(name);
      last = match.index + match[1].length;
    }
    span.append(text.slice(last));
  }

  // En linje, hvor isHeader giver et navn, starter en ny metode. Linjerne under hører til den.
  function assignBlocks(lines, isHeader) {
    let block = null;
    for (const line of lines) {
      const name = isHeader(line.text || '');
      if (name) block = name;
      line.block = block;
    }
    return lines;
  }

  // Grå: linjer i en metode, hvor ingen linje kører i trinnet.
  function dimIdle(elements) {
    const running = elements.filter(({ item }) => item.classList.contains('is-current') || item.classList.contains('is-false'));
    const active = new Set(running.map(({ line }) => line.block));
    for (const { item, line } of elements) {
      item.classList.toggle('is-idle', running.length > 0 && line.block != null && !active.has(line.block));
    }
  }

  // Tilføjer forklaringen til kodepanelets overskrift.
  function colorNote() {
    const heading = document.querySelector('.code-panel .panel-heading span');
    if (heading && !heading.dataset.colorNote) {
      heading.dataset.colorNote = '1';
      heading.append(' · farvet navn = samme farve i billedet');
    }
  }

  // points: [{ label }], jump(point) sætter siden op og hopper til trinnet.
  // Den returnerede funktion markerer de knapper, hvis punkt er det viste trin.
  const POINTS_KEY = 'ap-vis-punkter';
  function demoBar(points, jump) {
    const bar = document.createElement('nav');
    bar.className = 'demo-points';
    bar.setAttribute('aria-label', 'Vigtige punkter');
    // Skjult som standard: punkterne er til mig selv, ikke noget censor skal læse med på.
    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'demo-title';
    const list = document.createElement('span');
    list.className = 'demo-list';
    bar.append(title, list);
    const showPoints = () => { try { return localStorage.getItem(POINTS_KEY) === '1'; } catch { return false; } };
    const renderToggle = () => {
      const show = showPoints();
      list.hidden = !show;
      title.textContent = show ? 'Vigtige punkter ▾' : 'Vigtige punkter ▸';
      title.setAttribute('aria-expanded', String(show));
    };
    title.addEventListener('click', () => {
      try { localStorage.setItem(POINTS_KEY, showPoints() ? '0' : '1'); } catch { /* file:// uden lager */ }
      renderToggle();
    });
    const buttons = points.map(point => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = point.label;
      button.addEventListener('click', () => jump(point));
      list.append(button);
      return button;
    });
    renderToggle();
    document.querySelector('.toolbar').after(bar);
    return isShown => points.forEach((point, i) => buttons[i].setAttribute('aria-pressed', String(isShown(point))));
  }

  // Sammenligningstegn får ordet bagefter, fx "499 > 299 (større end)?", så < og > ikke byttes om.
  const WORDS = { '<=': 'mindre end eller lig', '>=': 'større end eller lig', '==': 'lig med', '!=': 'forskellig fra', '<': 'mindre end', '>': 'større end' };
  function words(text) {
    if (!text) return text;
    return text.replace(/(\s)(<=|>=|==|!=|<|>)(\s)([^\s?·:,.;]+(?:\s\(\d+\))?)/g,
      (match, before, op, after, right) => `${before}${op}${after}${right} (${WORDS[op]})`);
  }

  // Trinteksten: stikordene står altid, den fulde forklaring kun når den er slået til.
  // Valget huskes på tværs af siderne.
  const EXPLAIN_KEY = 'ap-vis-forklaring';
  function readShowFull() {
    try { return localStorage.getItem(EXPLAIN_KEY) === '1'; } catch { return false; }
  }
  function explain(target, step) {
    if (!target.dataset.ready) {
      target.dataset.ready = '1';
      target.replaceChildren();
      const row = document.createElement('span');
      row.className = 'cue-row';
      const cue = document.createElement('span');
      cue.className = 'cue';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'explain-toggle';
      const full = document.createElement('span');
      full.className = 'explain-full';
      row.append(cue, toggle);
      target.append(row, full);
      toggle.addEventListener('click', () => {
        try { localStorage.setItem(EXPLAIN_KEY, readShowFull() ? '0' : '1'); } catch { /* file:// uden lager */ }
        explain(target, target.lastStep);
      });
    }
    target.lastStep = step;
    const show = readShowFull();
    target.querySelector('.cue').textContent = words(step.cue || step.message);
    target.querySelector('.explain-toggle').textContent = show ? 'Skjul forklaring' : 'Vis forklaring';
    const full = target.querySelector('.explain-full');
    full.textContent = words(step.message);
    full.hidden = !show || !step.cue;
  }

  // Paneler med svarene (best/worst case, A* mod Dijkstra) er foldet sammen, når siden åbnes,
  // så de ikke afslører resultatet, før man selv vælger at vise det. Klik på overskriften.
  function foldPanels() {
    for (const panel of document.querySelectorAll('.panel.fold')) {
      const heading = panel.querySelector('.panel-heading');
      const title = heading.querySelector('h2');
      heading.setAttribute('role', 'button');
      heading.tabIndex = 0;
      const toggle = () => {
        const folded = panel.classList.toggle('is-folded');
        heading.setAttribute('aria-expanded', String(!folded));
        title.dataset.marker = folded ? '▸' : '▾';
      };
      heading.addEventListener('click', toggle);
      heading.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
      });
      toggle();
    }
  }
  foldPanels();

  return { fill, assignBlocks, dimIdle, colorNote, demoBar, explain, words };
})();
