import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R92: edition and counts', () => {
  assert.equal(data.version, 'U1.162');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(paths.size, 217); assert.equal(g.q_palingenesis, undefined);
});
test('R92: military rule, emergency powers and conditioning', () => {
  assert.match(paths.get('Stratocracy'), /q_stateFunctions=Monarchs or ruling elites > .*q_sovereignType=Strength > q_militaryRule=Yes$/);
  assert.match(paths.get('Kraterocracy'), /q_militaryRule=No$/);
  assert.match(paths.get('Schmittianism'), /q_stateFunctions=One powerful leader > .*q_strongmanLegit=Emergency powers$/);
  assert.match(paths.get('World State (Brave New World)'), /q_stateFunctions=Monarchs or ruling elites > .*q_proHeartland=No > q_conditioning=Yes$/ /* R96 */);
  assert.match(paths.get('Scholar-bureaucracy'), /q_examinations=Yes$/ /* R96 */);
  assert.deepEqual(g.q_strongmanLegit.choices.map(c => c.label), ['Direct popular mandate','Charisma','Emergency powers','Connections']);
  assert.ok(!g.q_sovereignType.choices.some(c => c.ideology === 'Schmittianism'));
  assert.match(g.q_stateFunctions.explanation, /council of controllers or officers/);
});
