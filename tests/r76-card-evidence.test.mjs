import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(readFileSync(new URL('../editorial/E1-R76-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const FAMILY = 'Sovereigntist';
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R76: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.163');
  assert.deepEqual(data.counts, { ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54 });
});
test('R76: every card in the family meets C4', () => {
  const fam = Object.entries(I).filter(([, v]) => v.family === FAMILY);
  assert.equal(fam.length, 19);
  for (const [n, v] of fam) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R76: corrected and replaced quotations', () => {
  assert.equal(I['Feudal monarchy'].author, 'Henry de Bracton');
  assert.match(I['Feudal monarchy'].quote, /for the law maketh the king\.$/);
  assert.ok(rec.quotationsReplacedOrCorrected['Feudal monarchy']);
  assert.equal(Object.keys(rec.quotationsReplacedOrCorrected).length, 1);
});
test('R76: editorial descriptions match their quotations', () => {
  for (const n of rec.newEditorialDescriptions) if (I[n].quoteKind === 'description') assert.equal(I[n].description, I[n].quote, n); // R101: some now quoted
});
test('R76: no Wikipedia or unsuitable hosts on these cards', () => {
  for (const n of rec.cards) for (const k of ['quoteSource', 'descriptionSource'])
    assert.doesNotMatch(I[n][k].url, /wikipedia\.org|wikiquote\.org|leftychan/i, n);
});
