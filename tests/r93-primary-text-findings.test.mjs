import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R93: edition and counts', () => {
  assert.equal(data.version, 'U1.165');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
  assert.equal(paths.size, 216);
  for (const q of ['q_massparty','q_corpoFocus','q_traditionalMorality']) assert.equal(g[q], undefined, q);
});
test('R93: Marx, Kautsky and Bauer split on the state machinery', () => {
  assert.match(paths.get('Classical Marxism'), /q_reform=Yes > q_stateMachinery=Yes > q_worldParty=Within each country’s workers’ party$/ /* R99 */);
  assert.match(paths.get('Orthodox Marxism'), /q_stateMachinery=No > q_nationalCulture=No$/);
  assert.match(paths.get('Austromarxism'), /q_stateMachinery=No > q_nationalCulture=Yes$/);
});
test('R93: Yellow socialism is elected, State corporatism direct', () => {
  assert.match(paths.get('Yellow socialism'), /q_stateFunctions=Elected representatives > .*q_needs=No > q_workerOwnership=Yes$/);
  assert.match(paths.get('State corporatism'), /q_natDist=No > q_corpo=Yes$/ /* R96 */);
});
test('R93: Social conservatism before the welfare question', () => {
  assert.match(paths.get('Social conservatism'), /q_liberalPriority=Traditional social norms > q_publicMorality=Yes$/ /* R95 */);
  assert.match(paths.get('Christian democracy'), /q_publicMorality=No > q_safetyNet=Yes > q_christianSocial=Yes$/);
  assert.match(paths.get('Liberal conservatism'), /q_safetyNet=No > q_hierarchy=No$/);
});
test('R93: explanations and cards', () => {
  assert.match(g.q_identityLevel.explanation, /cannot override/);
  assert.match(I.Paleolibertarianism.description, /does not say whether any state should remain/);
  assert.match(I['Reactionary Esotericism'].quoteSource.citation, /Foreword, p\. xxx/);
  for (const q of ['q_stateMachinery','q_workerOwnership','q_publicMorality','q_identityLevel']) assert.doesNotMatch(g[q].explanation, /Marx|Kautsky|Bauer|Biétry|Yellow|Devlin|conservati|paleo/i, q);
});
test('R93: layouts adjacent', () => {
  for (const side of ['pro','anti']) { const at = new Map(layout[side].cells.map(c => [c.key, c]));
    for (const c of layout[side].cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
      const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
      assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); } }
  assert.equal(layout.pro.crossings,2); assert.equal(layout.anti.crossings, 0);
});
