import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R88: edition and counts', () => {
  assert.equal(data.version, 'U1.165');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(Object.keys(g).length,202); assert.equal(paths.size, 217);
  for (const q of ['q_pluralistAlliance','q_unitedFront','q_unions','q_nsDreams','q_sovietBureaucracy']) assert.equal(g[q], undefined, q);
});
test('R88: Eurocommunism rejects the dictatorship of the proletariat', () => {
  assert.deepEqual(g.q_dotp.choices.map(c => c.label), ['Yes','No']);
  assert.match(paths.get('Eurocommunism'), /q_dotp=No > q_nsClassStruggle=Yes > q_nsCulture=No > q_nsLeadership=Yes > q_nsParty=Yes > q_democraticState=Yes$/);
  assert.match(paths.get('Anarcho-communism'), /q_dotp=No > q_nsClassStruggle=Yes > q_nsCulture=No/);
  assert.match(paths.get('Dialectical Prometheanism'), /q_stateMachinery=Yes > q_worldParty=In one worldwide party of their own$/ /* R99 */);
  assert.match(g.q_nsCulture.explanation, /through a party or unions counts as No/);
  assert.match(paths.get('Titoism'), /q_stalinCope=Yes > q_socialistMarkets=Yes/);
});
test('R88: Italian Left, Leninism and Trotskyism', () => {
  assert.match(paths.get('Italian Left-Communism (Programma)'), /q_unionAdministration=No > q_natLib=No > q_organic=Yes$/);
  assert.match(paths.get('Italian Left-Communism (Battaglia)'), /q_natLib=No > q_organic=No$/);
  assert.match(paths.get('Leninism'), /q_unionAdministration=No > q_natLib=Yes > q_peasantPower=Yes$/);
  assert.match(g.q_peasantPower.explanation, /independent revolutionary force/); // R90: neutral wording
  assert.match(g.q_natLib.explanation, /in an earlier period/); // R90
  for (const n of ['Orthodox Trotskyism','Posadism','Shachtmanism','Heterodox Trotskyism (Cliffite)']) assert.match(paths.get(n), /q_natLib=Yes > q_peasantPower=No > q_dws=/, n);
});
test('R88: council communism, Situationism, Surrealism, syndicalism', () => {
  assert.match(g.q_partyElites.explanation, /only discuss, clarify and spread ideas.*count as No/);
  assert.match(paths.get('Council Communism (Organizational Unitarism)'), /q_partyElites=No > q_councilCulture=No$/);
  assert.match(paths.get('Situationism'), /q_partyElites=No > q_councilCulture=Yes$/);
  assert.match(paths.get('Council Communism (Organizational Dualism)'), /q_partyElites=Yes > q_parliamentaryAgitation=No$/);
  assert.match(paths.get('Surrealism'), /q_dotp=Yes > .*q_trotskyCurrent=No > q_dreams=Yes$/);
  assert.match(paths.get('Acid Communism'), /q_nsCulture=Yes$/);
  assert.match(paths.get('Syndicalism'), /q_nsStrikeMyth=No > q_unionNeutrality=Yes$/);
  assert.match(paths.get('Anarcho-syndicalism'), /q_nsStrikeMyth=No > q_unionNeutrality=No$/);
  assert.match(paths.get('Blanquism'), /q_communism=Yes > .*q_uprising=Sudden uprising$/ /* R94: new evidence reverses R88 */);
});
test('R88: anti layout adjacency, size and crossings', () => {
  const side = layout.anti; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.width, 15); assert.equal(side.height, 18); assert.equal(side.crossings, 1);
  for (const c of side.cells) { assert.ok(c.column >= 0 && c.column < 15 && c.row >= 0 && c.row < 18, c.key);
    if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
      const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
      assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); } }
});
