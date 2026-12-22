import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R86: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.162');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(paths.size, 217); assert.equal(Object.keys(g).length,202);
});
test('R86: De Leonism rejects a transitional dictatorship and contests elections', () => {
  assert.match(paths.get('De Leonism'), /q_dotp=No > q_nsClassStruggle=Yes > q_nsCulture=No > q_nsLeadership=Yes > q_nsParty=No > q_peasantCommune=No > q_partyBallot=Yes$/ /* R94 */);
  assert.equal(g.q_partyBallot.question, g.q_reform.question);
  assert.equal(g.q_partyBallot.explanation, g.q_reform.explanation);
  assert.equal(g.q_deLeon, undefined);
  assert.match(paths.get('Austromarxism'), /q_stateMachinery=No > q_nationalCulture=Yes$/);
  assert.match(paths.get('Platformism'), /q_partyBallot=No > q_nsAnarchistStrategy=Yes/);
  assert.match(paths.get('Dialectical Prometheanism'), /q_stateMachinery=Yes > q_worldParty=In one worldwide party of their own$/ /* R99 */);
});
test('R86: the continuity and conservative nation questions', () => {
  assert.equal(g.q_trad.question, 'Should politics be guided chiefly by inherited traditions and institutions?');
  assert.match(g.q_trad.explanation, /even where restoring them, or returning to a founding religious law, calls for large reforms\. Answer No if domestic politics should be guided mainly by principles or goals such as individual liberty, equality or welfare/ /* R87 */);
  assert.equal(g.q_conNation.question, 'Should the nation be the central focus of politics?');
  assert.notEqual(g.q_conNation.question, g.q_natSocAuth.question);
  assert.match(paths.get('Distributism'), /q_trad=Yes/); assert.match(paths.get('Islamism'), /q_trad=Yes/);
  assert.match(paths.get('Religious nationalism'), /q_conNation=Yes > q_identityLevel=National > q_religiousHeritage=Yes$/);
});
test('R86: investment comes before the basic-needs question', () => {
  assert.match(paths.get('State capitalism'), /q_lvt=No > q_investment=State-owned companies$/);
  assert.match(paths.get('Dirigism'), /q_lvt=No > q_investment=Private firms under national plans > q_labourMovement=No > q_planPurpose=No$/ /* R95, R96 */);
  assert.doesNotMatch(paths.get('Dirigism'), /q_needs/);
  assert.match(paths.get('Social democracy'), /q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_labourReform=Yes$/);
  assert.match(paths.get('Neoliberalism'), /q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=No/ /* R95 */);
});
test('R86: Green politics, Liberal feminism, Eco-socialism and Socialist feminism are removed', () => {
  for (const n of ['Green politics', 'Liberal feminism', 'Eco-socialism', 'Socialist feminism']) {
    assert.equal(data.ideologies[n], undefined, n); assert.ok(!paths.has(n), n);
    for (const side of ['pro', 'anti']) assert.ok(!layout[side].cells.some(c => c.key === 'result:' + n), n);
    const s = n.toLowerCase().replace(/ /g, '-');
    for (const p of [`assets/editorial/flags/${s}.svg`, `assets/thumbs/${s}.webp`, `assets/display/${s}.webp`]) assert.ok(!fs.existsSync(new URL('../' + p, import.meta.url)), p);
  }
  for (const q of ['q_ecoLimits', 'q_womenPrimary', 'q_ecoLimitsLeft', 'q_womenPrimaryLeft']) assert.equal(g[q], undefined, q);
  assert.match(paths.get('Blanquism'), /q_foco=Yes > q_uprising=Sudden uprising$/ /* R94 */);
  assert.equal(g.q_nsWomen.question, 'Should ending women’s subordination be the primary aim of politics?');
});
test('R86: layout adjacency and crossings', () => {
  for (const side of ['pro', 'anti']) {
    const at = new Map(layout[side].cells.map(c => [c.key, c]));
    for (const c of layout[side].cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
      const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
      assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key);
    }
  }
  assert.equal(layout.pro.crossings,2); assert.equal(layout.anti.crossings,1);
});
