import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(readFileSync(new URL('../editorial/E1-R75-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const FAMILY = 'Other pro-property';
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R75: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.167');
  assert.deepEqual(data.counts, { ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53 });
});
test('R75: every card in the family meets C4', () => {
  const fam = Object.entries(I).filter(([, v]) => v.family === FAMILY);
  assert.equal(fam.length, 28); // R96: Peronism in; R95: Futarchy removed; R86: Green politics and Liberal feminism removed
  for (const [n, v] of fam) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R75: corrected and replaced quotations', () => {
  assert.match(I['Left-rothbardianism'].quote, /^Libertarianism is rejected by the modern Left — /);
  assert.match(I['Scholar-bureaucracy'].quote, /^The student, having completed his learning,/); // R105
  for (const n of ['Hoppeanism', 'Archeofuturism', 'Landian Accelerationism'])
    assert.ok(rec.quotationsReplacedOrCorrected[n], n);
});
test('R75: editorial descriptions match their quotations', () => {
  for (const n of rec.newEditorialDescriptions) if (I[n].quoteKind === 'description') assert.equal(I[n].description, I[n].quote, n); // R101: some now quoted
});
test('R75: no Wikipedia or unsuitable hosts on these cards', () => {
  for (const n of rec.cards) if (I[n]) for (const k of ['quoteSource', 'descriptionSource']) // R95: Futarchy removed
    assert.doesNotMatch(I[n][k].url, /wikipedia\.org|wikiquote\.org|leftychan/i, n);
});
