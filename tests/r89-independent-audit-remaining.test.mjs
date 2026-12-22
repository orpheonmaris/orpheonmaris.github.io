import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R89: edition and counts', () => {
  assert.equal(data.version, 'U1.159');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(paths.size, 217);
  for (const q of ['q_natSynd','q_fumivFascfu','q_spiritualNation','q_experts']) assert.equal(g[q], undefined, q);
});
test('R89: Fiumanism moves to the pro-property tree', () => {
  assert.match(paths.get('Fiumanism'), /^q_privateProperty=Yes > .*q_revolution=Yes > q_laicism=No > q_producerCorporations=Yes$/);
  assert.equal(I.Fiumanism.branch, I.Jacobinism.branch);
  assert.match(paths.get('Political Futurism'), /q_natMarket=Yes > q_futuristBreak=Yes$/);
  assert.ok(layout.pro.cells.some(c => c.key === 'result:Fiumanism'));
  assert.ok(!layout.anti.cells.some(c => c.key === 'result:Fiumanism'));
});
test('R89: reworded anti-property questions', () => {
  assert.equal(g.q_weed.question, 'Can socialism be reached without political struggle?');
  assert.equal(g.q_producerCorporations.question, 'Should political representation be organized by occupation?');
  assert.match(paths.get('Fabianism'), /q_weed=No > q_soleEmployer=No > q_transition=Election/ /* R97 */);
  assert.match(paths.get('Saint-Simonianism'), /q_weed=Yes > q_utopianSchool=Skill > q_newReligion=Yes$/);
  assert.match(paths.get('Technocracy'), /q_utopianSchool=Skill > q_newReligion=No$/);
  assert.match(g.q_peasantCommune.question, /peasant village commune be the basis/ /* R94 */);
  assert.equal(g.q_khrushBrezhnev.question, 'Once socialism is built, should the transition to communism begin at once?');
  assert.match(paths.get('National bolshevism'), /q_existingCommunistState=Yes$/);
  assert.match(paths.get('Niekischism'), /q_existingCommunistState=No > q_freeParliament=No$/);
  assert.match(paths.get('Limonovism'), /q_existingCommunistState=No > q_freeParliament=Yes$/);
  assert.doesNotMatch(g.q_nsExpropriation.explanation, /voluntary exchange/);
  assert.ok(g.q_nsCulturalRevolution.explanation && g.q_nsAnarchistTraditions.explanation);
  assert.match(I['Italian Left-Communism (Battaglia)'].description, /workers’ councils alone exercise proletarian power/);
});
test('R89: layouts adjacent', () => {
  for (const side of ['pro','anti']) { const at = new Map(layout[side].cells.map(c => [c.key, c]));
    assert.equal(layout[side].width, 15); assert.equal(layout[side].height, 18);
    for (const c of layout[side].cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
      const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
      assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); } }
  assert.equal(layout.pro.crossings,2); assert.equal(layout.anti.crossings, 1);
});
