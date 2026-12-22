import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R79-verification-20261218.json', import.meta.url)));
const I = data.ideologies;
const U = v => JSON.stringify([v.quoteSource, v.descriptionSource]).includes('UNVERIFIED');
const FAMS = ['National-authoritarian', 'Liberal, conservative & corporatist', 'Sovereigntist', 'Other anti-property', 'Other pro-property'];

test('R79: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.161');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
});
test('R79: no UNVERIFIED note remains in the five checked families', () => {
  for (const [n, v] of Object.entries(I)) if (FAMS.includes(v.family)) assert.ok(!U(v), n);
  assert.equal(rec.cards.length, 18);
  assert.equal(rec.notesCleared.length, 18);
  assert.equal(rec.unverifiedCardsRemainingSiteWide, 44); // at R79
});
test('R79: replaced quotations read in primary texts', () => {
  assert.match(I['Nasserism'].quote, /seeking an actor to play it/);
  assert.match(I['Nasserism'].quoteSource.url, /archive\.org/);
  assert.match(I['Christian democracy'].quote, /^Not only does the democratic state of mind stem from the inspiration of the Gospel/);
  assert.match(I['Christian democracy'].quoteSource.url, /nd\.edu\/~maritain/);
  assert.match(I['Social conservatism'].quoteSource.label, /p\. 139/);
  for (const n of ['Legionarism']) assert.equal(I[n].description, I[n].quote, n); // R98: Superfascism quoted
  assert.doesNotMatch(I['Superfascism'].description, /warrior/);
});
