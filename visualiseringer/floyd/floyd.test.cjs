const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scenarios, analyseRoute, createSteps } = require('./floyd.js');

// Opgavens tabeller: [iteration, turtle, hare]. Facit regnet med samme løkker som FloydLinkedList.java.
const table = rows => rows.map(row => [row.label, row.turtle, row.hare]);
const last = (name, algorithm) => createSteps(name, algorithm).at(-1);

test('opgave 1 og 2: samme tabeller og resultat som Java', () => {
  const end = last('station');
  assert.deepEqual(table(end.phase1), [['Start', 'A', 'A'], ['1', 'B', 'C'], ['2', 'C', 'E'], ['3', 'D', 'D']]);
  assert.deepEqual(table(end.phase2), [['Start', 'A', 'D'], ['1', 'B', 'E'], ['2', 'C', 'C']]);
  assert.deepEqual(end.result, { meeting: 'D', cycleStart: 'C', cycleLength: 3, tailLength: 2 });
});

test('opgave 3 og kanttilfælde: samme fase 1-tabel og stop-grund som Java', () => {
  const expected = {
    exit: { rows: [['Start', 'A', 'A'], ['1', 'B', 'C'], ['2', 'C', 'E'], ['3', 'D', 'null']], reason: 'null' },
    empty: { rows: [['Start', 'null', 'null']], reason: 'null' },
    sameName: { rows: [['Start', 'A', 'A'], ['1', 'B', 'C'], ['2', 'C', 'C']], reason: 'next-null' },
    even: { rows: [['Start', 'A', 'A'], ['1', 'B', 'C'], ['2', 'C', 'null']], reason: 'null' },
    odd: { rows: [['Start', 'A', 'A'], ['1', 'B', 'C'], ['2', 'C', 'E']], reason: 'next-null' }
  };
  for (const [name, { rows, reason }] of Object.entries(expected)) {
    const end = last(name);
    assert.equal(end.phase, 'no-cycle', name);
    assert.equal(end.reason, reason, name);
    assert.deepEqual(table(end.phase1), rows, name);
  }
});

test('ét rum, der peger på sig selv: mødes i iteration 1, hale 0, ring 1', () => {
  const end = last('self');
  assert.deepEqual(table(end.phase1), [['Start', 'A', 'A'], ['1', 'A', 'A']]);
  assert.deepEqual(end.result, { meeting: 'A', cycleStart: 'A', cycleLength: 1, tailLength: 0 });
});

test('samme navn er ikke samme node: Floyd sammenligner identitet', () => {
  const step = createSteps('sameName').find(s => s.iteration === 2);
  assert.equal(step.phase, 'move');
  assert.equal(step.sameNameOnly, true);
  assert.notEqual(step.turtle, step.hare);
});

test('Floyd og logbogen er enige om ringens start for alle ruter', () => {
  for (const name of Object.keys(scenarios)) {
    const floyd = last(name, 'floyd');
    const logbook = last(name, 'logbook');
    assert.equal(logbook.result.cycleStart, floyd.result.cycleStart, name);
    const { ring } = analyseRoute(scenarios[name]);
    assert.equal(floyd.result.cycleLength, ring.length || undefined, name);
  }
});

test('logbogen gemmer ét rum pr. besøgt rum (O(n) ekstra hukommelse)', () => {
  assert.equal(last('station', 'logbook').logbook.length, 5);
  assert.equal(last('exit', 'logbook').logbook.length, 6);
  // To noder med navnet C står begge i logbogen.
  assert.equal(last('sameName', 'logbook').logbook.length, 5);
});

test('halens længde er lig antal trin i fase 2', () => {
  for (const name of ['station', 'self']) {
    const end = last(name);
    assert.equal(end.result.tailLength, end.phase2.length - 1, name);
  }
});
