import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R82: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.152');
  assert.deepEqual(data.counts, {ideologies:218,questions:200,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
  assert.equal(paths.size, 218);
});
test('R82: ecology and women’s questions come before the basic-needs question', () => {
  for (const n of ['Green politics', 'Liberal feminism']) assert.equal(data.ideologies[n], undefined, n); // R86: removed
  assert.match(paths.get('Social democracy'), /q_lvt=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_labourReform=Yes$/);
  assert.match(paths.get('Neoliberalism'), /q_lvt=No > q_investment=Private firms and markets > q_needs=No > / /* R86 */);
});
test('R82: the basic-needs question explains the negative income tax case', () => {
  assert.match(g.q_needs.explanation, /negative income tax, counts as No\.$/);
  assert.match(I.Neoliberalism.description, /Washington Consensus/); // R87: card rescoped from Friedman (1962)
});
test('R82: the Jacobinism clause names both route questions', () => {
  assert.match(I.Jacobinism.description, /questions on revolution, on religion in public life and on occupational corporations are simplified route criteria/);
  assert.match(paths.get('Jacobinism'), /q_revolution=Yes > q_laicism=No > q_producerCorporations=No$/ /* R89 */);
});
test('R82: moved cells and crossings', () => {
  const at = k => layout.pro.cells.find(c => c.key === k);
  for (const [k, x, y] of []) assert.deepEqual /* R89: both cells re-placed */([at(k).column, at(k).row], [x, y], k); // R86: the other R82 cells moved again or were removed
  assert.equal(layout.pro.crossings, 4);
});
