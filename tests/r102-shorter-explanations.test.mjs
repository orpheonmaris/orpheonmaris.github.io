import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R102-shorter-explanations-20261222.json', import.meta.url)));
const g = data.graph;
test('R102: edition and counts', () => {
  assert.equal(data.version, 'U1.165');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
});
test('R102: no explanation is longer than 260 characters', () => {
  for (const [q, n] of Object.entries(g)) if (n.explanation) assert.ok(n.explanation.length <= 260, `${q} ${n.explanation.length}`);
});
test('R102: the nine shortened texts match the record and keep their protective clauses', () => {
  assert.equal(rec.changes.length, 9);
  for (const c of rec.changes) { assert.equal(g[c.node].explanation, c.after, c.node); assert.equal(g[c.node].question, c.question.replaceAll("'", '’'), c.node); } // R103: curly apostrophes
  assert.match(g.q_trad.explanation, /domestic politics.*founding religious law.*large reforms/);
  assert.match(g.q_pragmaticStrongman.explanation, /welfare in return for loyalty, rule for big business or capitalist growth/);
  assert.match(g.q_sovereignRole.explanation, /through ministers and a parliament/);
  assert.match(g.q_natLib.explanation, /present.*in an earlier period/);
  assert.match(g.q_dotp.explanation, /party state or through workers’ councils.*rival parties.*at once\.$/);
});
