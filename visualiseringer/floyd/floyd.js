/* Floyds cyklusdetektion og logbogen (HashSet). Samme ruter og samme trin som FloydLinkedList.java. */
const FloydDemo = (() => {
  // Hver node har et id (identitet) og et navn. To noder kan have samme navn.
  // next er id'et på næste rum eller null.
  const scenarios = {
    station: { label: 'Opgave 1 og 2: E → C', names: ['A', 'B', 'C', 'D', 'E', 'F'], next: [1, 2, 3, 4, 2, null], head: 0 },
    exit: { label: 'Opgave 3: E → F', names: ['A', 'B', 'C', 'D', 'E', 'F'], next: [1, 2, 3, 4, 5, null], head: 0 },
    empty: { label: 'Rute uden rum (head = null)', names: [], next: [], head: null },
    self: { label: 'Ét rum, der peger på sig selv', names: ['A'], next: [0], head: 0 },
    sameName: { label: 'To rum med samme navn', names: ['A', 'B', 'C', 'D', 'C'], next: [1, 2, 3, 4, null], head: 0 },
    even: { label: 'Ingen ring, lige antal rum', names: ['A', 'B', 'C', 'D'], next: [1, 2, 3, null], head: 0 },
    odd: { label: 'Ingen ring, ulige antal rum', names: ['A', 'B', 'C', 'D', 'E'], next: [1, 2, 3, 4, null], head: 0 }
  };

  const nameOf = (scenario, id) => (id === null ? 'null' : scenario.names[id]);
  const nextOf = (scenario, id) => scenario.next[id];

  // Rækkefølgen fra head: halen, ringen og de rum, autopiloten aldrig kommer til.
  function analyseRoute(scenario) {
    const order = [];
    const seen = new Map();
    let id = scenario.head;
    while (id !== null && !seen.has(id)) { seen.set(id, order.length); order.push(id); id = nextOf(scenario, id); }
    const ringFrom = id === null ? order.length : seen.get(id);
    const unreached = scenario.names.map((_, i) => i).filter(i => !seen.has(i));
    return { tail: order.slice(0, ringFrom), ring: order.slice(ringFrom), unreached };
  }

  // Antal skridt, haren skal gå i ringen for at nå turtle (kun når begge er i ringen).
  function gapInRing(scenario, ring, turtle, hare) {
    if (!ring.includes(turtle) || !ring.includes(hare)) return null;
    let steps = 0, id = hare;
    while (id !== turtle) { id = nextOf(scenario, id); steps++; }
    return steps;
  }

  function floydSteps(scenario) {
    const name = id => nameOf(scenario, id);
    const { ring } = analyseRoute(scenario);
    const steps = [];
    const phase1 = [], phase2 = [];
    const result = {};
    const push = (phase, extra) => steps.push({
      phase, ...extra,
      phase1: phase1.map(row => ({ ...row })), phase2: phase2.map(row => ({ ...row })), result: { ...result }
    });

    // ---------- Fase 1 ----------
    let turtle = scenario.head, hare = scenario.head, iteration = 0;
    phase1.push({ label: 'Start', turtle: name(turtle), hare: name(hare) });
    push('start', {
      turtle, hare,
      cue: scenario.head === null ? 'head = null' : `fase 1 · turtle = hare = ${name(turtle)} · turtle +1, hare +2`,
      message: scenario.head === null
        ? 'head er null: der er ingen rum. Begge markører starter i null.'
        : `Begge markører starter i ${name(turtle)}. Turtle flytter ét rum ad gangen, hare flytter to.`
    });

    let meeting = null;
    while (hare !== null && nextOf(scenario, hare) !== null) {
      const fromTurtle = turtle, fromHare = hare, middle = nextOf(scenario, hare);
      turtle = nextOf(scenario, turtle);
      hare = nextOf(scenario, middle);
      iteration++;
      phase1.push({ label: String(iteration), turtle: name(turtle), hare: name(hare) });
      const met = turtle === hare;
      const sameNameOnly = !met && hare !== null && name(turtle) === name(hare);
      const gap = met ? 0 : gapInRing(scenario, ring, turtle, hare);
      let message = `Iteration ${iteration}: turtle ${name(fromTurtle)} → ${name(turtle)}, hare ${name(fromHare)} → ${name(middle)} → ${name(hare)}. `;
      if (met) message += `De står i samme rum: ${name(turtle)} er mødestedet. Altså kører autopiloten i ring.`;
      else if (sameNameOnly) message += `Begge står i et rum, der hedder ${name(turtle)}, men det er to forskellige noder: turtle == hare er false. Java sammenligner identitet, ikke navn.`;
      else if (gap !== null) message += `Begge er i ringen. Haren er ${gap} rum bag turtle og indhenter ét rum pr. iteration.`;
      else message += 'Ikke samme rum endnu.';
      const cueEnd = met ? ' · turtle == hare → mødested' : sameNameOnly ? ' · samme navn, men turtle == hare er false' : gap !== null ? ` · begge i ringen, hare ${gap} bag` : '';
      const cue = `iteration ${iteration}: turtle ${name(turtle)}, hare ${name(hare)}${cueEnd}`;
      push(met ? 'meet' : 'move', { turtle, hare, from: [fromTurtle, fromHare], middle, iteration, gap, sameNameOnly, cue, message });
      if (met) { meeting = turtle; break; }
    }

    if (meeting === null) {
      const atNull = hare === null;
      push('no-cycle', {
        turtle, hare, reason: atNull ? 'null' : 'next-null',
        cue: scenario.head === null ? 'hare == null · løkken kører ikke · ingen ring' : atNull ? `hare == null efter ${iteration} iterationer · ingen ring` : `hare.next == null · ingen ring`,
        message: scenario.head === null
          ? 'hare er null fra start, så while-løkken kører ikke én gang, og metoden returnerer null: ingen ring. Fordi hare != null tjekkes før hare.next, kommer der ingen NullPointerException.'
          : atNull
          ? `Haren er nået til null efter ${iteration} iterationer: autopiloten når en udgang, så der er ingen ring. Det sker, når antallet af rum er lige: to skridt lander præcis på null.`
          : `Haren står i ${name(hare)}, og ${name(hare)}.next er null, så den kan ikke tage to skridt. Der er en udgang og ingen ring. Det sker, når antallet af rum er ulige. Derfor tjekker while-løkken både hare og hare.next.`
      });
      return steps;
    }
    result.meeting = name(meeting);

    // ---------- Fase 2 ----------
    let turtleId = scenario.head, hareId = meeting, step = 0;
    phase2.push({ label: 'Start', turtle: name(turtleId), hare: name(hareId) });
    push('reset', {
      turtle: turtleId, hare: hareId,
      cue: `fase 2 · turtle = head (${name(turtleId)}), hare bliver i ${name(meeting)} · begge +1`,
      message: `Turtle flyttes tilbage til ${name(turtleId)}. Haren bliver i mødestedet ${name(meeting)}. Nu flytter begge ét rum ad gangen.${turtleId === hareId ? ` De står allerede samme sted, så ${name(turtleId)} er ringens første rum.` : ''}`
    });
    while (turtleId !== hareId) {
      turtleId = nextOf(scenario, turtleId);
      hareId = nextOf(scenario, hareId);
      step++;
      phase2.push({ label: String(step), turtle: name(turtleId), hare: name(hareId) });
      const found = turtleId === hareId;
      push(found ? 'found' : 'step2', {
        turtle: turtleId, hare: hareId, step,
        cue: found ? `trin ${step}: begge i ${name(turtleId)} → ringens start · hale ${step}` : `trin ${step}: turtle ${name(turtleId)}, hare ${name(hareId)}`,
        message: found
          ? `Trin ${step}: begge står i ${name(turtleId)}. Det er ringens første rum. Turtle gik ${step} trin fra ${name(scenario.head)}, så halen er ${step} lang.`
          : `Trin ${step}: turtle i ${name(turtleId)}, hare i ${name(hareId)}. Ikke samme rum endnu.`
      });
    }
    const cycleStart = turtleId;
    result.cycleStart = name(cycleStart);

    // ---------- Ringens længde ----------
    let current = nextOf(scenario, meeting), length = 1;
    const lap = [meeting, current];
    push('count', {
      current, length, lap: [...lap],
      cue: `ringens længde · current = ${name(current)}, length = 1`,
      message: `Ringens længde: start i mødestedet ${name(meeting)}. current = ${name(meeting)}.next = ${name(current)}, length = 1.${current === meeting ? ` ${name(current)} er allerede mødestedet, så ringen er 1 rum.` : ''}`
    });
    while (current !== meeting) {
      current = nextOf(scenario, current);
      length++;
      lap.push(current);
      push('count', {
        current, length, lap: [...lap],
        cue: current === meeting ? `tilbage i ${name(meeting)} · ringen er ${length} rum` : `current = ${name(current)}, length = ${length}`,
        message: current === meeting
          ? `current er tilbage i ${name(meeting)} efter én omgang: ${lap.map(name).join(' → ')}. Ringen er ${length} rum.`
          : `current = ${name(current)}, length = ${length}.`
      });
    }
    result.cycleLength = length;

    // ---------- Halens længde ----------
    let tail = 0;
    for (let id = scenario.head; id !== cycleStart; id = nextOf(scenario, id)) tail++;
    result.tailLength = tail;
    push('summary', {
      cue: `start ${name(cycleStart)} · ring ${length} · hale ${tail} · O(1) plads`,
      message: `Ringen starter i ${name(cycleStart)} og er ${length} rum lang. Halen fra ${name(scenario.head)} til ${name(cycleStart)} er ${tail} trin, det samme antal trin som i fase 2. Floyd brugte kun to referencer, uanset hvor mange rum der er.`
    });
    return steps;
  }

  function logbookSteps(scenario) {
    const name = id => nameOf(scenario, id);
    const steps = [];
    const logbook = [];
    const push = (phase, extra) => steps.push({ phase, ...extra, logbook: [...logbook], result: {} });
    let current = scenario.head;
    push('lb-start', {
      current,
      cue: scenario.head === null ? 'current = null' : `current = ${name(current)} · logbogen tom`,
      message: scenario.head === null ? 'head er null: current = null.' : `current = ${name(current)}. Logbogen (en HashSet) er tom.`
    });
    while (current !== null) {
      if (logbook.includes(current)) {
        push('lb-found', {
          current,
          cue: `${name(current)} er i logbogen → ringens start · ${logbook.length} rum gemt`,
          message: `${name(current)} står allerede i logbogen: vi har været her før. Altså en ring, og ${name(current)} er det første rum i den. Logbogen fylder ${logbook.length} rum.`
        });
        steps.at(-1).result = { cycleStart: name(current) };
        return steps;
      }
      logbook.push(current);
      const next = nextOf(scenario, current);
      push('lb-visit', {
        current, next,
        cue: `${name(current)} ikke set · add · ${logbook.length} rum gemt · current = ${name(next)}`,
        message: `Er ${name(current)} i logbogen? Nej. ${name(current)} skrives i logbogen (nu ${logbook.length} rum), og current = ${name(next)}.`
      });
      current = next;
    }
    push('lb-null', {
      current: null,
      cue: `current == null · ingen ring · ${logbook.length} rum gemt`,
      message: `current er null: der er en udgang, altså ingen ring. Logbogen nåede at fylde ${logbook.length} rum, ét pr. rum på ruten.`
    });
    return steps;
  }

  function createSteps(scenarioName, algorithm = 'floyd') {
    const scenario = scenarios[scenarioName];
    return algorithm === 'logbook' ? logbookSteps(scenario) : floydSteps(scenario);
  }

  return { scenarios, nameOf, analyseRoute, createSteps };
})();

if (typeof module !== 'undefined') module.exports = FloydDemo;
