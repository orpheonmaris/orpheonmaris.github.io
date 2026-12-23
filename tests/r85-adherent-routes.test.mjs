import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R85: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.168');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
  assert.equal(paths.size, 216); assert.equal(Object.keys(g).length,201);
});
test('R85: the conservative welfare question asks about broad social protection', () => {
  assert.equal(g.q_safetyNet.question, 'Should the state provide broad social protection beyond a minimal safety net?');
  assert.match(g.q_safetyNet.explanation, /^Broad social protection means public pensions, health care, unemployment support/);
  for (const n of ['Liberal conservatism', 'Classical conservatism'] /* R93: Social conservatism splits earlier */) assert.match(paths.get(n), /q_safetyNet=No/, n);
  for (const n of ['Paternalistic conservatism', 'Christian democracy'] /* R95: Muslim democracy splits earlier */) assert.match(paths.get(n), /q_safetyNet=Yes/, n);
});
test('R85: Situationism sits with the council communists', () => {
  assert.match(paths.get('Situationism'), /q_dotp=Yes > .*q_partyElites=No > q_councilCulture=Yes$/ /* R88 */);
  assert.match(paths.get('Council Communism (Organizational Dualism)'), /q_parliamentaryAgitation=No$/ /* R88 */);
  assert.equal(g.q_councilCulture.question, g.q_nsCulture.question);
  assert.equal(g.q_councilCulture.explanation, g.q_nsCulture.explanation);
  assert.equal(g.q_nsCulturalRevolt, undefined);
  assert.match(paths.get('Acid Communism'), /q_nsCulture=Yes$/ /* R88: Surrealism moved */);
});
test('R85: the transitional-power question names the dictatorship of the proletariat, not a state', () => {
  assert.equal(g.q_dotp.question, 'Should a transitional power of the working class, a dictatorship of the proletariat, rule after the revolution?');
  assert.match(g.q_dotp.explanation, /through a party state or through workers’ councils\. No covers both .* and the abolition of class rule at once/ /* R88 */);
  for (const n of ['Council Communism (Organizational Unitarism)', 'Council Communism (Organizational Dualism)', 'Situationism', 'Marxism-Leninism', 'Orthodox Trotskyism']) assert.match(paths.get(n), /q_dotp=Yes/, n);
  for (const n of ['Anarcho-communism', 'Communization (Endnotes)', 'Camattism']) assert.match(paths.get(n), /q_dotp=No > q_nsClassStruggle=/, n); // R88
});
test('R85: Mao-Spontex sits with the Maoists', () => {
  assert.match(paths.get('Mao-Spontex'), /q_dotp=Yes > .*q_laborAristocracy=No > q_nsCulturalRevolution=Yes$/);
  assert.match(paths.get('Maoism'), /q_nsCulturalRevolution=No > q_peopleWar=Yes > q_universalPPW=No$/);
  assert.match(paths.get('Dialectical Prometheanism'), /q_stateMachinery=Yes > q_worldParty=In one worldwide party of their own$/ /* R99 */);
});
test('R85: layout adjacency and crossings', () => {
  const at = new Map(layout.anti.cells.map(c => [c.key, c]));
  for (const c of layout.anti.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1);
  }
  assert.ok(!at.has('question:q_nsCulturalRevolt'));
  assert.equal(layout.anti.crossings,0); assert.equal(layout.pro.crossings,2);
});
