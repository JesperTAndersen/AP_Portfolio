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
  function demoBar(points, jump) {
    const bar = document.createElement('nav');
    bar.className = 'demo-points';
    bar.setAttribute('aria-label', 'Vigtige punkter');
    const title = document.createElement('span');
    title.className = 'demo-title';
    title.textContent = 'Vigtige punkter';
    bar.append(title);
    const buttons = points.map(point => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = point.label;
      button.addEventListener('click', () => jump(point));
      bar.append(button);
      return button;
    });
    document.querySelector('.toolbar').after(bar);
    return isShown => points.forEach((point, i) => buttons[i].setAttribute('aria-pressed', String(isShown(point))));
  }

  return { fill, assignBlocks, dimIdle, colorNote, demoBar };
})();
