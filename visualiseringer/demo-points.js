/* De vigtige punkter til eksamen: én knap pr. punkt, der hopper direkte til trinnet.
   settings = hvad siden skal stå på (input, pivot, rute, ...), find = første trin, der viser punktet,
   says = et stykke af forklaringen, så testen kan tjekke, at knappen rammer det rigtige trin.
   Samme punkter som demo-tabellerne i cheatsheets. */
const DemoPoints = {
  dijkstra: [
    { label: 'Fælden: M = 15', settings: {}, find: s => s.phase === 'relax' && s.edge === 'C-M', says: '15' },
    { label: 'G forbedres: 7 → 6', settings: {}, find: s => s.phase === 'relax' && s.edge === 'F-G', says: '6' },
    { label: 'M forbedres: 15 → 10', settings: {}, find: s => s.phase === 'relax' && s.edge === 'H-M', says: '10' },
    { label: 'Blindgyden E', settings: {}, find: s => s.phase === 'select' && s.current === 'E', says: 'E' },
    { label: 'M vælges: stop', settings: {}, find: s => s.phase === 'complete', says: 'M' }
  ],

  astar: [
    { label: 'Start: h overalt', settings: { source: 'Vestby', target: 'Østby', heuristic: 'manhattan' }, find: s => s.phase === 'start', says: 'h' },
    { label: 'Muren: f stiger til 14', settings: { source: 'Vestby', target: 'Østby', heuristic: 'manhattan' }, find: s => s.phase === 'select' && s.polled.f === 14, says: '14' },
    { label: 'Blindgyden (4,7)', settings: { source: 'Vestby', target: 'Østby', heuristic: 'manhattan' }, find: s => s.phase === 'select' && s.polled.cell === '4,7', says: '4,7' },
    { label: 'Målet: 28 felter', settings: { source: 'Vestby', target: 'Østby', heuristic: 'manhattan' }, find: s => s.phase === 'complete', says: 'Østby' },
    { label: 'Dijkstra (h = 0): 64 felter', settings: { source: 'Vestby', target: 'Østby', heuristic: 'none' }, find: s => s.phase === 'complete', says: 'Østby' },
    { label: 'Euklidisk: 47 felter', settings: { source: 'Vestby', target: 'Østby', heuristic: 'euclidean' }, find: s => s.phase === 'complete', says: 'Østby' },
    { label: 'Forældet køpost (Nordby → Sydby)', settings: { source: 'Nordby', target: 'Sydby', heuristic: 'manhattan' }, find: s => s.phase === 'skip', says: '6,5' }
  ],

  backtracking: [
    { label: 'Mur: (2,0)', settings: { showRejected: true }, find: s => s.phase === 'reject' && s.reason === 'wall', says: '(2,0)' },
    { label: '(3,3) markeres', settings: { showRejected: true }, find: s => s.phase === 'mark' && s.row === 3 && s.col === 3, says: 'path[3][3] = 1' },
    { label: 'Tjek: allerede i path', settings: { showRejected: true }, find: s => s.phase === 'reject' && s.reason === 'path', says: 'allerede en del af stien' },
    { label: 'Backtrack fra (3,3)', settings: { showRejected: true }, find: s => s.phase === 'backtrack', says: 'path[3][3] = 0' },
    { label: '(3,2) prøver ←', settings: { showRejected: true }, find: s => s.phase === 'try' && s.dir === 3 && s.next[0] === 3 && s.next[1] === 1, says: '(3,2)' },
    { label: 'Ud over kanten: (6,1)', settings: { showRejected: true }, find: s => s.phase === 'reject' && s.reason === 'bounds' && s.row === 6 && s.col === 1, says: 'uden for labyrinten' },
    { label: 'Målet (5,5)', settings: { showRejected: true }, find: s => s.phase === 'goal', says: 'målet' },
    { label: 'return true ned gennem stakken', settings: { showRejected: true }, find: s => s.phase === 'unwind', says: 'true' },
    { label: 'printPath()', settings: { showRejected: true }, find: s => s.phase === 'done', says: 'printPath()' }
  ],

  floyd: [
    { label: 'Haren 1 rum bag', settings: { scenario: 'station', algorithm: 'floyd' }, find: s => s.phase === 'move' && s.iteration === 2, says: '1 rum bag' },
    { label: 'Mødes i D', settings: { scenario: 'station', algorithm: 'floyd' }, find: s => s.phase === 'meet', says: 'mødestedet' },
    { label: 'Turtle tilbage til A', settings: { scenario: 'station', algorithm: 'floyd' }, find: s => s.phase === 'reset', says: 'tilbage til A' },
    { label: 'Ringens start: C', settings: { scenario: 'station', algorithm: 'floyd' }, find: s => s.phase === 'found', says: 'første rum' },
    { label: 'Ringen er 3 rum', settings: { scenario: 'station', algorithm: 'floyd' }, find: s => s.phase === 'count' && s.current === s.lap[0], says: '3 rum' },
    { label: 'To rum med samme navn', settings: { scenario: 'sameName', algorithm: 'floyd' }, find: s => s.sameNameOnly === true, says: 'C' },
    { label: 'Ingen ring, ulige', settings: { scenario: 'odd', algorithm: 'floyd' }, find: s => s.phase === 'no-cycle', says: 'null' },
    { label: 'Rute uden rum', settings: { scenario: 'empty', algorithm: 'floyd' }, find: s => s.phase === 'no-cycle', says: 'null' },
    { label: 'Logbog: C set før', settings: { scenario: 'station', algorithm: 'logbook' }, find: s => s.phase === 'lb-found', says: 'logbogen' }
  ],

  bubble: [
    { label: 'Første byt', settings: { dataset: 'random' }, find: s => s.phase === 'swap', says: 'byt' },
    { label: 'Hoodie = Sweater: intet byt', settings: { dataset: 'random' }, find: s => s.phase === 'compare' && /^Hoodie \(299\) > Sweater/.test(s.message), says: 'stabil' },
    { label: 'Gennemløb 1: Sko på plads', settings: { dataset: 'random' }, find: s => s.phase === 'pass-end', says: 'Sko' },
    { label: 'Sorteret: early exit', settings: { dataset: 'sorted' }, find: s => s.phase === 'early-exit', says: 'early exit' },
    { label: 'Omvendt: worst case', settings: { dataset: 'reversed' }, find: s => s.phase === 'done', says: '45' }
  ],

  merge: [
    { label: 'Venstre halvdel færdig', settings: { dataset: 'random' }, find: s => s.phase === 'merge-done' && s.stack.length === 2, says: 'Flettet' },
    { label: 'Først nu kaldes højre', settings: { dataset: 'random' }, find: s => s.phase === 'call' && s.side === 'right' && s.stack.length === 2, says: 'højre halvdel' },
    { label: 'Hoodie <= Sweater: stabil', settings: { dataset: 'random' }, find: s => s.phase === 'merge-compare' && /Hoodie \(299\) <= Sweater/.test(s.message), says: 'stabil' },
    { label: 'Sorteret: 15 sammenligninger', settings: { dataset: 'sorted' }, find: s => s.phase === 'done', says: '15' }
  ],

  quick: [
    { label: 'Første i++', settings: { dataset: 'random', pivot: 'last' }, find: s => s.phase === 'advance-i', says: 'i++' },
    { label: 'Hoodie hopper forbi Sweater', settings: { dataset: 'random', pivot: 'last' }, find: s => s.phase === 'swap' && /Hoodie springer forbi Sweater/.test(s.message), says: 'Langt hop' },
    { label: 'Skjorte på plads: 4 · 5', settings: { dataset: 'random', pivot: 'last' }, find: s => s.phase === 'place-pivot', says: '4 til venstre' },
    { label: 'Sorteret, sidste: 9 · 0', settings: { dataset: 'sorted', pivot: 'last' }, find: s => s.phase === 'place-pivot', says: '9 til venstre' },
    { label: 'Sorteret, median af tre: 4 · 5', settings: { dataset: 'sorted', pivot: 'median' }, find: s => s.phase === 'place-pivot', says: '4 til venstre' }
  ],

  heap: [
    { label: 'Max-heapen er bygget', settings: { dataset: 'random' }, find: s => s.phase === 'heap-built', says: 'Max-heapen er bygget' },
    { label: 'Første synk', settings: { dataset: 'random' }, find: s => s.phase === 'sink', says: 'synk' },
    { label: 'Jakke ud: Bælte forbi T-shirt', settings: { dataset: 'random' }, find: s => s.phase === 'extract' && s.order[s.end] === 'Jakke', says: 'Langt hop' },
    { label: 'Sorteret: Hoodie rykker op', settings: { dataset: 'sorted' }, find: s => s.phase === 'sink' && s.i === 2 && s.heapSize === 10, says: 'Hoodie' },
    { label: 'Omvendt: allerede en max-heap', settings: { dataset: 'reversed' }, find: s => s.phase === 'heap-built', says: 'Max-heapen er bygget' }
  ]
};

if (typeof module !== 'undefined') module.exports = DemoPoints;
