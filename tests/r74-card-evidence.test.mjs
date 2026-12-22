import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(readFileSync(new URL('../editorial/E1-R74-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const FAMILY = 'National-authoritarian';
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R74: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.166');
  assert.deepEqual(data.counts, { ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53 });
});
test('R74: every card in the family meets C4', () => {
  const fam = Object.entries(I).filter(([, v]) => v.family === FAMILY);
  assert.equal(fam.length, 30); // R96: Peronism to Other pro-property
  for (const [n, v] of fam) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R74: corrected and replaced quotations', () => {
  assert.equal(I['Fascism'].quote, 'The truth is that men are tired of liberty.');
  assert.equal(I['Bonapartism'].quote, 'The Empire is peace.');
  assert.equal(I['Political Futurism'].author, 'Filippo Tommaso Marinetti');
  for (const n of ["Ba'athism", 'Falangism', 'Strasserism', 'Superfascism', 'Limonovism'])
    assert.ok(rec.quotationsReplacedOrCorrected[n], n);
});
test('R74: editorial descriptions match their quotations', () => {
  for (const n of rec.cards) { const v = I[n]; if (v.quoteKind === 'description') assert.equal(v.description, v.quote, n); }
});
test('R74: no Wikipedia or unsuitable hosts on these cards', () => {
  for (const n of rec.cards) for (const k of ['quoteSource', 'descriptionSource'])
    assert.doesNotMatch(I[n][k].url, /wikipedia\.org|wikiquote\.org|leftychan/i, n);
});
