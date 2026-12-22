import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const js = fs.readFileSync(new URL('../ideosorter.js', import.meta.url), 'utf8');
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R94: edition and counts', () => {
  assert.equal(data.version, 'U1.156');
  assert.deepEqual(data.counts, {ideologies:218,questions:202,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
  assert.equal(paths.size, 218);
  for (const q of ['q_participation','q_natSocLib']) assert.equal(g[q], undefined, q);
});
test('R94: the final-goal question asks one thing', () => {
  assert.equal(g.q_communism.question, 'Should the state ultimately disappear?');
  assert.doesNotMatch(g.q_communism.question + g.q_communism.explanation, /money|class/i);
});
test('R94: stateless goals under Yes', () => {
  assert.match(paths.get('Blanquism'), /q_communism=Yes > q_dotp=Yes > q_foco=Yes > q_uprising=Sudden uprising$/);
  assert.match(paths.get('Focoism'), /q_foco=Yes > q_uprising=Long guerrilla war$/);
  assert.match(paths.get('Narodnism'), /q_communism=Yes > q_dotp=No > .*q_nsParty=No > q_peasantCommune=Yes$/);
  assert.match(paths.get('Libertarian socialism'), /q_communism=Yes > q_dotp=No > .*q_nsDistribution=As each community decides$/);
});
test('R94: currents that keep a state under No', () => {
  assert.match(paths.get('Zapatismo'), /q_communism=No > .*q_villageAutonomy=Yes$/);
  assert.match(paths.get('Agrarian socialism'), /q_communism=No > .*q_villageAutonomy=No$/);
  assert.match(paths.get('Participism'), /q_communism=No > .*q_economicBodies=Councils of workers and consumers$/);
  assert.match(paths.get('Third international theory'), /q_communism=No > .*q_economicBodies=Congresses of the whole people$/);
});
test('R94: new answers have icons, explanations are short, cards carry the evidence', () => {
  for (const k of ['q_uprising:sudden uprising','q_uprising:long guerrilla war','q_nsDistribution:as each community decides','q_economicBodies:councils of workers and consumers','q_economicBodies:congresses of the whole people']) assert.ok(js.includes(`"${k}":`), k);
  assert.ok(!js.includes('q_nsConfederations:govern autonomously'));
  for (const q of ['q_communism','q_foco','q_uprising','q_peasantCommune','q_nsDistribution','q_villageAutonomy','q_economicBodies']) assert.ok(g[q].explanation.length <= 260, q);
  assert.match(I['Blanquism'].description, /regular anarchy/);
  assert.match(I['Narodnism'].description, /anarchy and collectivism/);
  assert.match(I['Libertarian socialism'].description, /left open/);
});
test('R94: anti layout is complete and adjacent', () => {
  const side = layout.anti; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.cells.length, 215); assert.equal(side.crossings, 1); assert.equal(side.width, 15); assert.equal(side.height, 18);
  for (const c of side.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); }
});
