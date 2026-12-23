import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(readFileSync(new URL('../editorial/E1-R73-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const FAMILY = 'Liberal, conservative & corporatist';
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R73: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.167');
  assert.deepEqual(data.counts, { ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53 });
});
test('R73: every card in the family meets C4', () => {
  const fam = Object.entries(I).filter(([, v]) => v.family === FAMILY);
  assert.equal(fam.length, 34);
  for (const [n, v] of fam) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R73: corrected and replaced quotations', () => {
  assert.match(I['Classical conservatism'].quote, /to what port we steer\.$/);
  assert.match(I['Social liberalism'].quote, /Necessitous men are not free men/);
  assert.match(I['Distributism'].quote, /^Property is merely the art of the democracy\./); // R105
  assert.equal(I['Georgism'].quote, 'It is not necessary to confiscate land; it is only necessary to confiscate rent.');
  for (const n of ['Bismarckism', 'Tripartite corporatism', 'National liberalism', 'Ordoliberalism'])
    assert.ok(rec.quotationsReplacedOrCorrected[n], n);
});
test('R73: editorial descriptions match their quotations', () => {
  for (const [n, v] of Object.entries(I)) if (v.quoteKind === 'description' && v.family === FAMILY) assert.equal(v.description, v.quote, n);
});
test('R73: no Wikipedia or unsuitable hosts on these cards', () => {
  for (const n of rec.cards) for (const k of ['quoteSource', 'descriptionSource'])
    assert.doesNotMatch(I[n][k].url, /wikipedia\.org|wikiquote\.org|leftychan/i, n);
});
