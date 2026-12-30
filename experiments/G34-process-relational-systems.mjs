import assert from 'node:assert/strict';

function randomSequence(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function makeGraphs(n) {
  const isolated = Array.from({ length: n }, () => []);
  const ring = Array.from({ length: n }, (_, i) => [(i + n - 1) % n, (i + 1) % n]);
  const twoCluster = Array.from({ length: n }, (_, i) => {
    const start = i < n / 2 ? 0 : n / 2;
    const size = n / 2;
    const local = i - start;
    return [start + ((local + size - 1) % size), start + ((local + 1) % size)];
  });
  const complete = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j).filter(j => j !== i));
  return { isolated, ring, twoCluster, complete };
}
function connectedComponents(graph) {
  const seen = new Set(), components = [];
  for (let start = 0; start < graph.length; start += 1) {
    if (seen.has(start)) continue;
    const stack = [start], component = [];
    seen.add(start);
    while (stack.length) {
      const node = stack.pop(); component.push(node);
      for (const neighbor of graph[node]) if (!seen.has(neighbor)) { seen.add(neighbor); stack.push(neighbor); }
    }
    components.push(component);
  }
  return components;
}
function summarize(values, components, initialVariance) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const globalVariance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  let within = 0, between = 0;
  for (const component of components) {
    const componentMean = component.reduce((sum, index) => sum + values[index], 0) / component.length;
    for (const index of component) within += (values[index] - componentMean) ** 2 / values.length;
    between += component.length * (componentMean - mean) ** 2 / values.length;
  }
  return { globalVariance, withinComponentVariance: within, betweenComponentVariance: between,
    varianceReduction: initialVariance === 0 ? 0 : 1 - globalVariance / initialVariance };
}
export function runG34({ n = 24, steps = 320, coupling = 0.25, seed = 20261229 } = {}) {
  assert(Number.isInteger(n) && n >= 4 && n % 2 === 0, 'n must be an even integer >= 4');
  assert(Number.isInteger(steps) && steps >= 1, 'steps must be a positive integer');
  assert(Number.isFinite(coupling) && coupling >= 0 && coupling <= 1, 'coupling must be in [0,1]');
  const random = randomSequence(seed), initial = Array.from({ length: n }, () => random());
  const initialMean = initial.reduce((sum, value) => sum + value, 0) / n;
  const initialVariance = initial.reduce((sum, value) => sum + (value - initialMean) ** 2, 0) / n;
  const graphs = makeGraphs(n), scenarios = {};
  for (const [name, graph] of Object.entries(graphs)) {
    let values = [...initial]; const components = connectedComponents(graph);
    for (let step = 0; step < steps; step += 1) {
      const prior = values;
      values = prior.map((value, index) => {
        const neighbors = graph[index];
        if (neighbors.length === 0 || coupling === 0) return value;
        const neighborMean = neighbors.reduce((sum, neighbor) => sum + prior[neighbor], 0) / neighbors.length;
        return value + coupling * (neighborMean - value);
      });
    }
    scenarios[name] = { componentCount: components.length, ...summarize(values, components, initialVariance),
      values: values.map(value => Number(value.toFixed(12))) };
  }
  return { protocol: 'LOGOS-G34-v1', model: 'synchronous local averaging on fixed undirected graphs',
    interpretation_limit: 'synthetic demonstration of topology-dependent relational convergence; not evidence of consciousness, cosmic information, synchronicity, or a universal physical law',
    parameters: { n, steps, coupling, seed }, initialVariance, scenarios };
}
export function verifyG34(result = runG34()) {
  assert.deepEqual(result, runG34(result.parameters), 'fixed seed and parameters must reproduce exactly');
  const s = result.scenarios, n = result.parameters.n;
  assert.equal(s.isolated.componentCount, n); assert.equal(s.ring.componentCount, 1);
  assert.equal(s.twoCluster.componentCount, 2); assert.equal(s.complete.componentCount, 1);
  assert(s.complete.globalVariance < s.twoCluster.globalVariance);
  assert(s.twoCluster.globalVariance < s.isolated.globalVariance);
  assert(s.ring.globalVariance < s.isolated.globalVariance);
  for (const scenario of Object.values(s)) {
    assert(scenario.values.every(value => value >= 0 && value <= 1));
    assert(Math.abs(scenario.globalVariance - scenario.withinComponentVariance - scenario.betweenComponentVariance) < 1e-10);
  }
  return true;
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  const result = runG34(); verifyG34(result);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}
