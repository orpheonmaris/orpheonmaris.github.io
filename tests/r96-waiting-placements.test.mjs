import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R96: edition and counts', () => {
  assert.equal(data.version, 'U1.168');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
  assert.equal(paths.size, 216);
});
test('R96: Peronism is elected and planned', () => {
  assert.match(paths.get('Peronism'), /q_stateFunctions=Elected representatives > .*q_investment=Private firms under national plans > q_labourMovement=Yes$/);
  assert.match(paths.get('State corporatism'), /q_corpo=Yes$/);
  assert.match(I['Peronism'].descriptionSource.citation, /libremente elegido por el Pueblo libre/);
  assert.equal(I['Peronism'].family, 'Other pro-property');
});
test('R96: restoration is asked before spiritual and political power', () => {
  for (const n of ['Reactionaryism','Distributist Reactionaryism']) { assert.match(paths.get(n), /q_restoration=Yes > q_restorationProperty=/, n); assert.doesNotMatch(paths.get(n), /q_proOrganic/, n); }
  assert.match(paths.get('Integralism'), /q_restoration=No > q_proOrganic=Yes > .*q_religiousInstitutions=The crown and church$/);
});
test('R96: examinations and conditioning', () => {
  assert.match(paths.get('Scholar-bureaucracy'), /q_sovereignType=Selection > q_electMon=Virtue and merit > q_examinations=Yes$/);
  assert.match(paths.get('Aristocracy'), /q_examinations=No$/);
  assert.match(paths.get('World State (Brave New World)'), /q_proHeartland=No > q_conditioning=Yes$/);
  assert.deepEqual(g.q_proSpiritualFunctions.choices.map(c => c.label), ['Clerics','Warriors']);
  for (const q of ['q_examinations','q_labourMovement']) assert.ok(g[q].explanation.length <= 260, q);
});
test('R96: Strasserism and Zapatismo cards', () => {
  assert.equal(I['Strasserism'].quoteKind, undefined); assert.match(I['Strasserism'].quoteSource.citation, /Grund und Boden sind Eigentum der Nation/);
  assert.match(I['Strasserism'].description, /antisemitic/);
  assert.match(I['Zapatismo'].description, /the common/); assert.match(paths.get('Zapatismo'), /q_villageAutonomy=Yes$/);
});
test('R96: pro layout is complete and adjacent', () => {
  const side = layout.pro; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.cells.length, 203); assert.equal(side.crossings, 2);
  for (const c of side.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); }
});
