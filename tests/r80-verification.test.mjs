import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R80-verification-20261218.json', import.meta.url)));
const I = data.ideologies;
const U = v => JSON.stringify([v.quoteSource, v.descriptionSource]).includes('UNVERIFIED');
const DONE = ['Socialist', 'Anarchist', 'National-authoritarian', 'Liberal, conservative & corporatist', 'Sovereigntist', 'Other anti-property', 'Other pro-property'];

test('R80: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.168');
  assert.deepEqual(data.counts, {ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
});
test('R80: no UNVERIFIED note remains in the seven checked families', () => {
  for (const [n, v] of Object.entries(I)) if (DONE.includes(v.family)) assert.ok(!U(v), n);
  assert.equal(rec.cards.length, 20);
  assert.equal(rec.notesCleared.length, 20);
  assert.equal(rec.unverifiedCardsRemainingSiteWide, 24);
});
test('R80: narrowed wording', () => {
  assert.doesNotMatch(I['Blanquism'].description, /arm and educate/);
  assert.doesNotMatch(I['Fabianism'].description, /expert administration/);
  assert.doesNotMatch(I['Tuckerite Mutualism'].description, /1888/);
  assert.match(I['Christian socialism'].quoteSource.label, /p\. xiii/);
  assert.match(I['Individualist Anarchism'].quoteSource.citation, /My Intercourse/);
});
