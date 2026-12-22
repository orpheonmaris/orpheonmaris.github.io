import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R87: edition and counts', () => {
  assert.equal(data.version, 'U1.160');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(paths.size, 217);
});
test('R87: Nazi maoism is in the anti-property tree', () => {
  assert.match(paths.get('Nazi maoism'), /^q_privateProperty=No > .*q_natSocAuth=Yes > q_congresses=No > q_naziLarp=Yes$/ /* R97 */);
  assert.equal(I['Nazi maoism'].branch, 'Anti-private property');
  assert.match(paths.get('Niekischism'), /q_natSocAuth=Yes > q_congresses=No > q_naziLarp=No/);
  assert.match(paths.get('Legionarism'), /q_fashClergy=No > q_legionaryRenewal=Yes$/); // R91
  assert.match(paths.get('Siegism'), /q_racism=Yes > q_siegeAcceleration=Yes$/); // R91
  assert.ok(layout.anti.cells.some(c => c.key === 'result:Nazi maoism'));
  assert.ok(!layout.pro.cells.some(c => c.key === 'result:Nazi maoism'));
});
test('R87: Neoliberalism is rescoped to the Washington Consensus', () => {
  const v = I.Neoliberalism;
  assert.equal(v.quoteKind, undefined); assert.equal(v.quote, 'Washington believes in fiscal discipline.'); // R98
  assert.match(v.description, /Washington Consensus/);
  assert.match(v.quoteSource.url, /piie\.com/);
  assert.match(v.descriptionSource.citation, /Ten policy instruments/); // R98
});
test('R87: reworded questions and explanations', () => {
  assert.match(g.q_coop.question, /^Should businesses that live off state contracts and subsidies be taken over by their workers/);
  assert.match(g.q_pragmaticStrongman.explanation, /welfare in return for loyalty/);
  assert.match(g.q_verticalSyndicates.question, /vertical/);
  assert.equal(g.q_temporalReligion.question, 'Should the ruler govern the church’s doctrine and administration as its head?');
  assert.match(g.q_trad.explanation, /domestic politics/);
  assert.match(g.q_religiousHeritage.explanation, /privileges the majority faith/);
  assert.doesNotMatch(g.q_stateFunctions.explanation, /public services/);
  assert.match(paths.get('National distributism'), /q_total=No > q_natDist=Yes$/);
  assert.match(paths.get('Peronism'), /q_investment=Private firms under national plans > q_labourMovement=Yes$/ /* R96 */);
});
test('R87: layout adjacency and crossings', () => {
  for (const side of ['pro', 'anti']) {
    const at = new Map(layout[side].cells.map(c => [c.key, c]));
    for (const c of layout[side].cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
      const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
      assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key);
    }
  }
  assert.equal(layout.pro.crossings,2); assert.equal(layout.anti.crossings,1);
});
