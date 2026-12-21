import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const layout = JSON.parse(fs.readFileSync(new URL('../data/tree-layout.json', import.meta.url)));
const g = data.graph;
const paths = new Map();
(function walk(q, p) { for (const c of g[q].choices) { const s = [...p, `${q}=${c.label}`]; if (c.type === 'result') paths.set(c.ideology, s.join(' > ')); else walk(c.id, s); } })(data.start, []);

test('R84: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.149');
  assert.deepEqual(data.counts, {ideologies:218,questions:200,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
  assert.equal(paths.size, 218);
  assert.equal(Object.keys(g).length, 200);
});
test('R84: Ujamaa is reached through elected one-party rule, not the decentralized branch', () => {
  assert.match(paths.get('Ujamaa'), /q_transition=Election > q_democraticNorms=No > q_villagisation=Yes$/);
  assert.match(paths.get('Socialism of the 21st Century'), /q_democraticNorms=No > q_villagisation=No$/);
  assert.match(paths.get('Narodnism'), /q_authSoc=No > q_agrSoc=Yes > q_peasantCommune=Yes$/);
  assert.doesNotMatch(paths.get('Ujamaa'), /q_authSoc=No/);
});
test('R84: Strasserism is reached through the racial branch', () => {
  assert.match(paths.get('Strasserism'), /q_racism=Yes > .*q_wildNature=No > q_feudalRebirth=Yes$/);
  assert.match(paths.get('National socialism'), /q_feudalRebirth=No > q_artaman=No$/);
  assert.match(paths.get('Agrarian nazism'), /q_feudalRebirth=No > q_artaman=Yes$/);
  assert.match(paths.get('Fascism'), /q_verticalSyndicates=No > q_fascistInstitution=A restored mythical past$/);
});
test('R84: layout keeps every edge adjacent and crossings unchanged', () => {
  for (const side of ['pro', 'anti']) {
    const at = new Map(layout[side].cells.map(c => [c.key, c]));
    for (const c of layout[side].cells) {
      if (!c.key.startsWith('question:')) continue;
      for (const ch of g[c.key.slice(9)].choices) {
        const k = ch.type === 'question' ? 'question:' + ch.id : 'result:' + ch.ideology;
        const o = at.get(k); assert.ok(o, k);
        assert.equal(Math.max(Math.abs(o.column - c.column), Math.abs(o.row - c.row)), 1, `${c.key} -> ${k}`);
      }
    }
  }
  assert.equal(layout.pro.crossings, 5); assert.equal(layout.anti.crossings, 5); // R85: anti +1
});
