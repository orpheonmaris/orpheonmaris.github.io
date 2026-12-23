import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const data = JSON.parse(read('data/quiz-data.json'));
const rec = JSON.parse(read('editorial/E1-R105-quotations-against-position-20261222.json'));
const g = data.graph, I = data.ideologies;

const same = (a, b, m) => a && typeof a === 'object' ? (assert.equal(a.label, b.label, m), assert.equal(a.url, b.url, m)) : assert.deepEqual(a, b, m); // R106 cleaned citations and notes
test('R105: eleven cards match the record, each with a reason', () => {
  assert.equal(Object.keys(rec.cardsChanged).length, 11);
  assert.equal(Object.values(rec.cardsChanged).filter(c => c.after.quote).length, 9);
  for (const [n, c] of Object.entries(rec.cardsChanged)) {
    assert.ok(c.why, n);
    for (const [k, v] of Object.entries(c.after)) same(I[n][k], v, `${n}.${k}`);
    if (c.after.quote) { assert.notEqual(c.before.quote, c.after.quote, n); assert.match(c.after.quoteSource.note, /Replaces/, n); }
  }
});
test('R105: no card speaks through an author whose text rejects its route', () => {
  assert.equal(I['Democratic socialism'].author, 'Salvador Allende (1971)');
  assert.equal(I['Ego-Communism'].author, 'Oscar Wilde'); assert.equal(I['Individualist Anarchism'].author, 'Max Stirner');
  assert.equal(I['Syndicalism'].author, 'Charter of Amiens (1906)');
  assert.match(I['Distributist Reactionaryism'].description, /speaks only for the property half: he defended the political theory of the French Revolution\.$/);
});
test('R105: the reworded explanation', () => {
  const c = rec.explanationsChanged.q_civilizationalPriority;
  assert.equal(g.q_civilizationalPriority.explanation, c.after); assert.ok(c.after.length <= 260);
  assert.match(c.after, /building socialism, at home and abroad/);
});
