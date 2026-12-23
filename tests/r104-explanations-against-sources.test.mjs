import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const data = JSON.parse(read('data/quiz-data.json'));
const rec = JSON.parse(read('editorial/E1-R104-explanations-against-sources-20261222.json'));
const g = data.graph, I = data.ideologies;

const same = (a, b, m) => a && typeof a === 'object' ? (assert.equal(a.label, b.label, m), assert.equal(a.url, b.url, m)) : assert.deepEqual(a, b, m); // R106 cleaned citations and notes
test('R104: seven explanations match the record, with a reason and a basis', () => {
  assert.equal(Object.keys(rec.explanationsChanged).length, 7);
  for (const [q, c] of Object.entries(rec.explanationsChanged)) {
    assert.equal(g[q].explanation, c.after, q); assert.notEqual(c.before, c.after, q);
    assert.ok(c.why && c.basis && c.after.length <= 260, q);
  }
  assert.doesNotMatch(g.q_authWelf.explanation, /withheld/);
  assert.match(g.q_fascistInstitution.explanation, /not simply going back to it/);
  assert.match(g.q_armedCaliphate.explanation, /winning over officers or other powerful people/);
});
test('R104: the seven name no result', () => {
  const names = Object.keys(I).filter(n => n.length > 6).map(n => n.toLowerCase());
  for (const q of Object.keys(rec.explanationsChanged)) for (const n of names) assert.ok(!g[q].explanation.toLowerCase().includes(n), `${q}: ${n}`);
});
test('R104: four cards match the record', () => {
  assert.equal(Object.keys(rec.cardsChanged).length, 4);
  for (const [n, c] of Object.entries(rec.cardsChanged)) if (n !== 'Ego-Communism') for (const [k, v] of Object.entries(c.after)) same(I[n][k], v, `${n}.${k}`);
  assert.match(I['Ego-Communism'].description, /Stirner himself rejected communism\.$/);
  assert.equal(I['Individualist Anarchism'].author, 'Max Stirner');
  assert.equal(I['Conservative Liberalism'].author, 'Alexis de Tocqueville');
  assert.doesNotMatch(I['Social Autocracy / Social Authoritarianism'].description, /withheld from opponents/);
});
test('R104: all 20 explanations are accounted for', () => {
  const all = [...Object.keys(rec.explanationsChanged), ...Object.keys(rec.confirmedUnchanged), ...Object.keys(rec.stillOpen)];
  assert.equal(all.length, 20); assert.equal(new Set(all).size, 20); for (const q of all) assert.ok(g[q], q);
});
