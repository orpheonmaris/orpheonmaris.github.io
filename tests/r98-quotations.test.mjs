import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R98-quotations-20261221.json', import.meta.url)));
const I = data.ideologies;
test('R98: edition; the tree itself is unchanged', () => {
  assert.equal(data.version, 'U1.167');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
});
test('R98: seventeen cards carry a real quotation with its own source', () => {
  assert.equal(rec.changes.length, 17);
  for (const c of rec.changes) {
    if (c.card === 'Limonovism') continue; // R101: Limonov’s own words
    const v = I[c.card]; assert.ok(v, c.card);
    assert.equal(v.quoteKind, undefined, c.card); assert.equal(v.quote, c.quote, c.card); assert.equal(v.author, c.author, c.card);
    assert.notEqual(v.quote, v.description, c.card); assert.notEqual(v.author, 'Editorial description', c.card);
    for (const k of ['quoteSource', 'descriptionSource']) { assert.ok(v[k].label && v[k].citation && /^https:\/\//.test(v[k].url), c.card);
      assert.doesNotMatch(v[k].url, /wikipedia|wikiquote|wikiwand/i, c.card); }
    assert.doesNotMatch(v.descriptionSource.citation, /^(Same as the quotation source|The same source)/, c.card);
    assert.doesNotMatch(v.descriptionSource.note || '', /not a (direct )?quot/i, c.card);
  }
});
test('R98: every card without a quotation is accounted for', () => {
  const left = Object.keys(I).filter(n => I[n].quoteKind === 'description').sort();
  const listed = [...Object.values(rec.keepADescription).flat(), ...rec.stillToDo].sort();
  assert.equal(listed.length, 34); for (const n of left) assert.ok(listed.includes(n), n); // R100: thirteen of these now quoted
});
