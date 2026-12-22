import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R90: edition and counts', () => {
  assert.equal(data.version, 'U1.158');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(g.q_boardSeats, undefined);
});
test('R90: social democracy and social liberalism split on organized labour', () => {
  assert.equal(g.q_labourReform.question, 'Should organized labour be the main force behind social reform?');
  assert.match(paths.get('Social democracy'), /q_socCorp=No > q_labourReform=Yes$/);
  assert.match(paths.get('Social liberalism'), /q_socCorp=No > q_labourReform=No$/);
});
test('R90: integralism counts as merged', () => {
  assert.match(g.q_proOrganic.explanation, /spiritual ranked above the temporal, count as merged/);
});
test('R90: explanations do not name the thinker, movement or result they lead to', () => {
  const banned = /Rothbard|Lenin’s|Trotsky|Eurocommun|French, Italian and Spanish|Amiens|Surrealis|Bordiga|KAPD|Gauche|Futuris|New Economic Policy|Orwell|Zamyatin|Ingsoc|Megacorporatocracy|Aristotle|Plato|Minarchism|stakeholder|Social democracies/;
  for (const [q, v] of Object.entries(g)) if (v.explanation) assert.doesNotMatch(v.explanation, banned, q);
});
