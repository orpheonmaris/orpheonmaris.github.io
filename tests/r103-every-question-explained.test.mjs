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
test('R103: the 37 added explanations are live, recorded and reasoned', () => {
  assert.equal(Object.keys(rec.explanationsAdded).length, 37);
  assert.equal(new Set(Object.values(rec.explanationsAdded)).size, 35);
  for (const [q, t] of Object.entries(rec.explanationsAdded)) {
    if (!['q_authWelf','q_fascistInstitution','q_freeParliament','q_nsCommunalInsurrection','q_nsCommunistSharing','q_artisticBreak','q_armedCaliphate','q_civilizationalPriority'].includes(q)) assert.equal(g[q].explanation, t, q); // R104 reworded seven after reading their sources; R105 one
    assert.ok(rec.reasons[q].readTwoWays && rec.reasons[q].basis, q);
  }
});
test('R103: the added explanations name no result', () => {
  const names = Object.keys(data.ideologies).filter(n => n.length > 6).map(n => n.toLowerCase());
  for (const [q, t] of Object.entries(rec.explanationsAdded)) for (const n of names) assert.ok(!t.toLowerCase().includes(n), `${q}: ${n}`);
});
test('R103: boundaries that the texts decided', () => {
  assert.match(g.q_neoconWar.explanation, /force, alongside pressure and aid/);
  assert.match(g.q_councilNationalWar.explanation, /the rest of the nation/);
  assert.match(g.q_nsPreAgricultural.explanation, /even without a literal return/);
  assert.match(g.q_trotskyCurrent.explanation, /does not mean wanting it/);
  assert.match(g.q_transition.explanation, /an elected government that calls its changes a revolution/);
});
test('R103: Anarcha-feminism, its question and its artwork are gone', () => {
  assert.equal(data.ideologies['Anarcha-feminism'], undefined); assert.equal(g.q_nsWomen, undefined);
  assert.deepEqual(g.q_nsClassStruggle.choices.map(c => [c.label, c.id]), [['Yes', 'q_nsCulture'], ['No', 'q_nsCivilization']]);
  assert.match(g.q_nsClassStruggle.explanation, /such as hierarchy as a whole or civilization itself/);
  assert.doesNotMatch(read('data/quiz-data.json') + read('data/tree-layout.json') + read('index.html') + read('ideosorter.js') + read('assets/editorial/flags/README.md'), /anarcha-femin|anarcho-femin|q_nsWomen/i);
  for (const p of ['editorial/flags/anarcha-feminism.svg', 'thumbs/anarcha-feminism.webp', 'display/anarcha-feminism.webp']) assert.ok(!fs.existsSync(new URL('../assets/' + p, import.meta.url)), p);
  const L = JSON.parse(read('data/tree-layout.json')); assert.equal(L.anti.cells.length, 213); assert.equal(L.anti.crossings, 0);
});
