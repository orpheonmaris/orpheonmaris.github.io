import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const data = JSON.parse(read('data/quiz-data.json'));
const rec = JSON.parse(read('editorial/E1-R103-every-question-explained-20261222.json'));
const g = data.graph;

test('R103: every question has an explanation of at most 260 characters', () => {
  for (const [q, n] of Object.entries(g)) {
    assert.ok(typeof n.explanation === 'string' && n.explanation.trim().length > 40, `${q} has no explanation`);
    assert.ok(n.explanation.length <= 260, `${q}: ${n.explanation.length}`);
    assert.doesNotMatch(n.explanation, /['"]|\s{2}/, q);
  }
});
test('R103: the 38 added explanations are live, recorded and reasoned', () => {
  assert.equal(Object.keys(rec.explanationsAdded).length, 38);
  assert.equal(new Set(Object.values(rec.explanationsAdded)).size, 36);
  for (const [q, t] of Object.entries(rec.explanationsAdded)) {
    assert.equal(g[q].explanation, t, q);
    assert.ok(rec.reasons[q].readTwoWays && rec.reasons[q].basis, q);
  }
});
test('R103: the added explanations name no result', () => {
  const names = Object.keys(data.ideologies).filter(n => n.length > 6).map(n => n.toLowerCase());
  for (const [q, t] of Object.entries(rec.explanationsAdded)) for (const n of names) assert.ok(!t.toLowerCase().includes(n), `${q}: ${n}`);
});
test('R103: boundaries that the texts decided', () => {
  assert.match(g.q_nsWomen.explanation, /one pillar of a wider aim, counts as No/);
  assert.match(g.q_neoconWar.explanation, /force, alongside pressure and aid/);
  assert.match(g.q_councilNationalWar.explanation, /the rest of the nation/);
  assert.match(g.q_nsPreAgricultural.explanation, /even without a literal return/);
  assert.match(g.q_trotskyCurrent.explanation, /does not mean wanting it/);
  assert.match(g.q_transition.explanation, /an elected government that calls its changes a revolution/);
});
