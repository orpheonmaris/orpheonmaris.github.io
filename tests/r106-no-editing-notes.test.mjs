import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const data = JSON.parse(read('data/quiz-data.json'));
const rec = JSON.parse(read('editorial/E1-R106-editing-notes-off-cards-20261222.json'));
const I = data.ideologies;
const working = /\bcheck(ed|ing)\b|word for word|\bre-?(read|checked|opened)\b|this round|\b[Rr]eplaces (?!private financial)|\b[Cc]orrects\b|previously|earlier (wording|quotation|clause)|withdrawn|been replaced|\binspected\b|not opened|page extraction|search[- ]result|full copy|\bR\d{2,3}\b|\b[Ww]ording read\b|source added|maintainer on/;

test('R106: no source text on a card shows working history', () => {
  for (const [n, c] of Object.entries(I)) {
    for (const k of ['quoteSource', 'descriptionSource']) for (const f of ['label', 'citation', 'note'])
      assert.doesNotMatch(c[k]?.[f] ?? '', working, `${n}.${k}.${f}`);
    assert.doesNotMatch(c.description ?? '', working, `${n}.description`);
  }
});
test('R106: every change is kept in the editorial record', () => {
  assert.equal(rec.changes.length, rec.counts.sources);
  for (const e of rec.changes) {
    const s = I[e.card][e.field];
    if ('noteAfter' in e) assert.equal(s.note ?? null, e.noteAfter ?? null, `${e.card} ${e.field}`);
    if ('citationAfter' in e) assert.equal(s.citation, e.citationAfter, `${e.card} ${e.field}`);
  }
});
test('R106: every card still names and links its sources', () => {
  for (const [n, c] of Object.entries(I)) for (const k of ['quoteSource', 'descriptionSource']) {
    assert.ok(c[k]?.label && c[k]?.url && c[k]?.citation, `${n}.${k}`);
    if ('note' in c[k]) assert.ok(c[k].note.trim(), `${n}.${k} has an empty note`);
  }
});
