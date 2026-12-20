import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R77-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R77: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.143');
  assert.deepEqual(data.counts, {ideologies:222,questions:204,routes:222,shared:111,quarkOnly:12,leftOnly:40,curated:59});
});
test('R77: every one of the 222 cards meets C4', () => {
  assert.equal(Object.keys(I).length, 222);
  for (const [n, v] of Object.entries(I)) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R77: the two cards confirmed by the user', () => {
  assert.equal(I['Immortalist Communism'].quoteSource.url, 'https://illwill.com/theory-of-the-party');
  assert.equal(I['Immortalist Communism'].author, 'Phil A. Neel');
  assert.equal(I['Dialectical Prometheanism'].author, 'Orphéon Maris');
  assert.deepEqual(rec.cards.sort(), ['Dialectical Prometheanism', 'Immortalist Communism']);
  for (const n of rec.cards) assert.ok(rec.userConfirmation[n], n);
});
