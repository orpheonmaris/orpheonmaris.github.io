import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const js = fs.readFileSync(new URL('../ideosorter.js', import.meta.url), 'utf8');
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R97: edition and counts', () => {
  assert.equal(data.version, 'U1.168');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
  for (const q of ['q_authSoc','q_economicBodies']) assert.equal(g[q], undefined, q);
});
test('R97: State socialism does not require revolution', () => {
  assert.match(paths.get('State socialism'), /q_weed=No > q_soleEmployer=Yes > q_benefactor=No$/);
  assert.doesNotMatch(paths.get('State socialism'), /q_transition/);
  assert.match(paths.get('Ingsoc'), /q_soleEmployer=Yes > q_benefactor=Yes > q_regimeGoal=Power for its own sake$/);
  assert.equal(I['State socialism'].quoteKind, undefined); assert.match(I['State socialism'].quote, /^When the nation became the sole employer/);
  assert.match(I['State socialism'].description, /without violence/);
});
test('R97: the revolutionary branch', () => {
  assert.match(paths.get('Third international theory'), /q_transition=Revolution > q_dugin=No > q_natSocAuth=Yes > q_congresses=Yes$/);
  assert.match(paths.get('Nazi maoism'), /q_congresses=No > q_naziLarp=Yes$/);
  assert.match(paths.get('Participism'), /q_natSocAuth=No > q_agrSoc=Councils of workers and consumers$/);
  assert.match(paths.get('Zapatismo'), /q_agrSoc=Villages and the land > q_villageAutonomy=Yes$/);
  for (const k of ['q_agrSoc:villages and the land','q_agrSoc:councils of workers and consumers']) assert.ok(js.includes(`"${k}":`), k);
});
test('R97: explanations and cards', () => {
  assert.match(g.q_markets.explanation, /Lasting means for good/);
  for (const q of ['q_markets','q_soleEmployer','q_congresses','q_agrSoc']) assert.ok(g[q].explanation.length <= 260, q);
  assert.match(I['Communization (Chuang)'].description, /mode of production of its own/);
  assert.match(I['Italian Left-Communism (Programma)'].description, /2023/);
  assert.match(I['Italian Left-Communism (Battaglia)'].description, /Rosa Luxemburg, not Lenin/);
  assert.match(I['Schmittianism'].descriptionSource.citation, /pp\. 5–15/);
});
test('R97: anti layout is complete and adjacent', () => {
  const side = layout.anti; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.cells.length, 213); assert.equal(side.crossings, 0);
  for (const c of side.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); }
});
