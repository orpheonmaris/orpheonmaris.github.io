import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R91: edition and counts', () => {
  assert.equal(data.version, 'U1.153');
  assert.deepEqual(data.counts, {ideologies:218,questions:200,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
  assert.equal(paths.size, 218);
});
test('R91: Legionarism leaves the racial-supremacy branch', () => {
  assert.match(paths.get('Legionarism'), /q_racism=No > q_total=Yes > q_palingenesis=Yes > q_fashClergy=No > q_legionaryRenewal=Yes$/);
  assert.match(paths.get('Siegism'), /q_racism=Yes > q_siegeAcceleration=Yes$/);
  assert.match(paths.get('Falangism'), /q_legionaryRenewal=No > q_verticalSyndicates=Yes/);
  assert.match(g.q_legionaryRenewal.explanation, /rather than from new state institutions/);
});
test('R91: a ceremonial hereditary monarch fits Commandment then No', () => {
  assert.doesNotMatch(g.q_sovereignRole.explanation, /by will/);
  assert.match(g.q_sovereignRole.explanation, /through ministers and a parliament/);
  assert.match(g.q_absolute.explanation, /largely ceremonial role/);
  assert.match(paths.get('Hereditary Monarchy'), /q_sovereignRole=Commandment > q_absolute=No$/);
});
