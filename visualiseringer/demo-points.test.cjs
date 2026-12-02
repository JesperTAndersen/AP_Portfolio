const { test } = require('node:test');
const assert = require('node:assert/strict');
const DemoPoints = require('./demo-points.js');
const DijkstraDemo = require('./dijkstra/dijkstra.js');
const DijkstraPlayback = require('./dijkstra/playback.js');
const AStarDemo = require('./astar/astar.js');
const AStarPlayback = require('./astar/playback.js');
const BacktrackingDemo = require('./backtracking/backtracking.js');
const FloydDemo = require('./floyd/floyd.js');
const { datasets } = require('./sorting/products.js');
const sorting = {
  bubble: require('./sorting/bubble.js'),
  merge: require('./sorting/merge.js'),
  quick: require('./sorting/quick.js'),
  heap: require('./sorting/heap.js')
};

// Bygger trinnene, som siden gør det med de indstillinger, knappen sætter (standardvisningen).
function stepsFor(page, settings) {
  if (page === 'dijkstra') return DijkstraPlayback.selectSteps(DijkstraDemo.createSteps('S', 'M'), false);
  if (page === 'astar') return AStarPlayback.selectSteps(AStarDemo.createSteps(settings.source, settings.target, settings.heuristic), false);
  if (page === 'backtracking') return BacktrackingDemo.selectSteps(BacktrackingDemo.createSteps(), settings.showRejected);
  if (page === 'floyd') return FloydDemo.createSteps(settings.scenario, settings.algorithm);
  const { createSteps, selectSteps } = sorting[page];
  const products = datasets[settings.dataset].products;
  return selectSteps(page === 'quick' ? createSteps(products, settings.pivot) : createSteps(products), 'all');
}

for (const [page, points] of Object.entries(DemoPoints)) {
  test(`${page}: hver knap finder et trin, og forklaringen passer til knappen`, () => {
    for (const point of points) {
      const steps = stepsFor(page, point.settings);
      const index = steps.findIndex(point.find);
      assert.notEqual(index, -1, `${point.label}: intet trin fundet`);
      assert.ok(steps[index].message.includes(point.says), `${point.label} (trin ${index + 1}): "${steps[index].message}"`);
    }
  });
}
