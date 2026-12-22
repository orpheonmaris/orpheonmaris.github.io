import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const js = fs.readFileSync(new URL('../ideosorter.js', import.meta.url), 'utf8');
const g = data.graph, I = data.ideologies;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);
test('R99: edition and counts', () => {
  assert.equal(data.version, 'U1.164');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(g.q_nsWorldwideParty, undefined);
});
test('R99: the two results share every question but the last', () => {
  const a = paths.get('Dialectical Prometheanism').split(' > '), b = paths.get('Classical Marxism').split(' > ');
  assert.deepEqual(a.slice(0, -1), b.slice(0, -1));
  assert.equal(a.at(-1), 'q_worldParty=In one worldwide party of their own');
  assert.equal(b.at(-1), 'q_worldParty=Within each country’s workers’ party');
  assert.ok(a.includes('q_dotp=Yes')); assert.ok(g.q_worldParty.explanation.length <= 260);
  assert.match(paths.get('Immortalist Communism'), /q_nsParty=Yes > q_democraticState=No$/);
  for (const k of ['q_worldParty:in one worldwide party of their own','q_worldParty:within each country’s workers’ party']) {
    const m = js.match(new RegExp(`"${k}": "([^"]+)"`)); assert.ok(m, k); assert.ok(fs.existsSync(new URL('..' + m[1], import.meta.url)), m[1]); }
});
test('R99: cards state the difference', () => {
  assert.match(I['Dialectical Prometheanism'].description, /one worldwide party of their own\.$/);
  assert.match(I['Classical Marxism'].description, /do not form a separate party/);
});
test('R99: side by side in the tree; the layout stays complete and adjacent', () => {
  const side = layout.anti; const at = new Map(side.cells.map(c => [c.key, c]));
  assert.equal(side.cells.length, 215); assert.equal(side.crossings, 1);
  const a = at.get('result:Dialectical Prometheanism'), b = at.get('result:Classical Marxism');
  assert.equal(a.row, b.row); assert.equal(Math.abs(a.column - b.column), 1);
  for (const c of side.cells) if (c.key.startsWith('question:')) for (const ch of g[c.key.slice(9)].choices) {
    const o = at.get(ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology); assert.ok(o, c.key);
    assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, c.key); }
});
