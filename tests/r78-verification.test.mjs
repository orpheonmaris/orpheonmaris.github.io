import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R78-verification-20261218.json', import.meta.url)));
const I = data.ideologies;
const U = v => JSON.stringify([v.quoteSource, v.descriptionSource]).includes('UNVERIFIED');
const FAMS = ['Sovereigntist', 'Other anti-property', 'Other pro-property'];

test('R78: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.146');
  assert.deepEqual(data.counts, {ideologies:222,questions:204,routes:222,shared:111,quarkOnly:12,leftOnly:40,curated:59});
});
test('R78: no UNVERIFIED note remains in the three families', () => {
  for (const [n, v] of Object.entries(I)) if (FAMS.includes(v.family)) assert.ok(!U(v), n);
  assert.equal(rec.cards.length, 12);
  assert.equal(rec.notesCleared.length, 12);
});
test('R78: corrections and withdrawn claims', () => {
  assert.match(I['Absolute monarchy'].quote, /not subject to his laws, nor to the laws of his predecessors/);
  assert.match(I['Absolute monarchy'].quoteSource.url, /perseids\.org.*bodin/);
  assert.doesNotMatch(I['Archeofuturism'].quote, /technological elite/);
  assert.doesNotMatch(I['Megacorporatocracy'].quote, /company states/);
  assert.doesNotMatch(I['Nilssonianism'].description, /by force/);
  for (const n of ['Archeofuturism', 'Megacorporatocracy']) assert.equal(I[n].description, I[n].quote, n);
  assert.equal(rec.unverifiedCardsRemainingSiteWide, 62); // at R78
});
