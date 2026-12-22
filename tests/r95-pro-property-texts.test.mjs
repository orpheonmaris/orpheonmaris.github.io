import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R95: edition and counts', () => {
  assert.equal(data.version, 'U1.159');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(paths.size, 217);
  for (const q of ['q_nationalEconomicPlan','q_rulesDiscretion']) assert.equal(g[q], undefined, q);
});
test('R95: planning results', () => {
  assert.match(paths.get('Neosocialism'), /q_stateFunctions=Elected representatives > .*q_investment=Private firms under national plans > q_labourMovement=No > q_planPurpose=Yes$/);
  assert.match(paths.get('Dirigism'), /q_planPurpose=No$/);
  assert.match(paths.get('Developmentalism'), /q_corpo=No > q_developmentPlan=Yes$/);
  assert.equal(g.q_developmentPlan.question, g.q_nationalPlans.question);
  assert.equal(g.q_developmentPlan.explanation, g.q_nationalPlans.explanation);
});
test('R95: Futarchy is removed with its question and artwork', () => {
  assert.equal(I['Futarchy'], undefined); assert.equal(g.q_futarchy, undefined);
  assert.ok(!/futarchy/i.test(JSON.stringify(data) + JSON.stringify(layout)));
  for (const p of ['assets/display/futarchy.webp','assets/thumbs/futarchy.webp','assets/expanded/flags/futarchy.svg']) assert.ok(!fs.existsSync(new URL('../' + p, import.meta.url)), p);
  assert.match(paths.get('Neoliberalism'), /q_revolution=No > q_lvt=No > .*q_mobility=No > q_zeBugz=No$/);
});
test('R95: Ordoliberalism does not require extensive regulation', () => {
  assert.match(paths.get('Ordoliberalism'), /q_workerOwnership=No > q_competitionOrder=Yes$/);
  assert.match(paths.get('Progressive liberalism'), /q_competitionOrder=No > q_regulation=Yes > q_tripartite=No$/);
});
test('R95: Islamic values, then Islamic law', () => {
  assert.match(paths.get('Muslim democracy'), /q_conNation=No > q_islamicValues=Yes > q_sharia=No$/);
  assert.match(paths.get('Islamism'), /q_islamicValues=Yes > q_sharia=Yes$/);
  assert.match(paths.get('Christian democracy'), /q_christianSocial=Yes$/);
});
test('R95: restoration before the source of legitimacy', () => {
  for (const n of ['Reactionaryism','Distributist Reactionaryism']) { assert.match(paths.get(n), /q_stateFunctions=Monarchs or ruling elites > q_restoration=Yes > q_restorationProperty=/ /* R96 */, n); assert.doesNotMatch(paths.get(n), /q_sovereignType/, n); }
  assert.match(paths.get('Absolute monarchy'), /q_restoration=No > q_proOrganic=No > q_sovereignType=Inheritance/);
});
test('R95: National conservatism card and question', () => {
  assert.equal(g.q_religiousHeritage.question, 'Should the nation be defined by a single religion?');
  assert.equal(I['National conservatism'].author, 'National Conservatism: A Statement of Principles (2022)');
  assert.match(I['National conservatism'].quote, /right to maintain its own borders/);
  assert.doesNotMatch(I['National conservatism'].quoteSource.citation, /Powell/);
  for (const q of ['q_competitionOrder','q_islamicValues','q_religiousHeritage','q_developmentPlan']) assert.ok(g[q].explanation.length <= 260, q);
});
test('R95: pro layout is complete and adjacent', () => {
  const side = layout.pro; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.cells.length, 203); assert.equal(side.crossings, 2); assert.equal(side.width, 15); assert.equal(side.height, 18);
  for (const c of side.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); }
});
