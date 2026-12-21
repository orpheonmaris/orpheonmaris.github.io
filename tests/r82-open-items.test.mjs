import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R82: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.148');
  assert.deepEqual(data.counts, {ideologies:222,questions:204,routes:222,shared:111,quarkOnly:12,leftOnly:40,curated:59});
  assert.equal(paths.size, 222);
});
test('R82: ecology and women’s questions come before the basic-needs question', () => {
  assert.match(paths.get('Green politics'), /q_lvt=No > q_ecoLimits=Yes$/);
  assert.match(paths.get('Liberal feminism'), /q_lvt=No > q_ecoLimits=No > q_womenPrimary=Yes$/);
  assert.match(paths.get('Social democracy'), /q_womenPrimary=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_boardSeats=Yes$/);
  assert.match(paths.get('Neoliberalism'), /q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > / /* R86 */);
});
test('R82: the basic-needs question explains the negative income tax case', () => {
  assert.match(g.q_needs.explanation, /negative income tax, counts as No\.$/);
  assert.match(I.Neoliberalism.description, /negative income tax/);
});
test('R82: the Jacobinism clause names both route questions', () => {
  assert.match(I.Jacobinism.description, /questions on revolution and on religion in public life are simplified route criteria/);
  assert.match(paths.get('Jacobinism'), /q_revolution=Yes > q_laicism=No$/);
});
test('R82: moved cells and crossings', () => {
  const at = k => layout.pro.cells.find(c => c.key === k);
  for (const [k, x, y] of [['question:q_ecoLimits',3,7],['result:Green politics',3,8],['question:q_needs',1,6],['question:q_investment',2,7],['result:Dirigism',2,8],['result:Jacobinism',5,8],['result:Kemalism',3,6]])
    assert.deepEqual([at(k).column, at(k).row], [x, y], k);
  assert.equal(layout.pro.crossings, 5);
});
