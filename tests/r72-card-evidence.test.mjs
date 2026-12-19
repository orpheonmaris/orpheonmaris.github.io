import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(readFileSync(new URL('../editorial/E1-R72-card-evidence-20261218.json', import.meta.url)));
const I = data.ideologies;
const FAMILIES = ['Socialist', 'Other anti-property', 'Fictional regimes'];
const src = s => s && typeof s.label === 'string' && /^https:\/\//.test(s.url) && typeof s.citation === 'string' && s.citation.length > 20;

test('R72: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.140');
  assert.deepEqual(data.counts, { ideologies: 222, questions: 204, routes: 222, shared: 111, quarkOnly: 12, leftOnly: 40, curated: 59 });
});
test('R72: every card in the three families meets C4', () => {
  const fam = Object.entries(I).filter(([, v]) => FAMILIES.includes(v.family));
  assert.ok(fam.length >= 28);
  for (const [n, v] of fam) {
    assert.ok(v.quote && v.author && v.description, n);
    assert.ok(src(v.quoteSource), n + ' quoteSource');
    assert.ok(src(v.descriptionSource), n + ' descriptionSource');
  }
});
test('R72: no unsuitable hosts or Wikipedia sources on these cards', () => {
  for (const n of rec.cards) for (const k of ['quoteSource', 'descriptionSource'])
    assert.doesNotMatch(I[n][k].url, /leftychan|wikipedia\.org/i, n);
});
test('R72: corrected quotations', () => {
  assert.equal(I['Blanquism'].quote, 'Who has iron, has bread.');
  assert.equal(I['Libertarian socialism'].quote, 'Socialism will be free or it will not be at all.');
  assert.doesNotMatch(I['Agrarian socialism'].quote, /belongs to those who work it/i);
  assert.equal(rec.cards.length, 28);
});
test('R72: editorial descriptions match their quotations', () => {
  for (const [n, v] of Object.entries(I)) if (v.quoteKind === 'description' && FAMILIES.includes(v.family)) assert.equal(v.description, v.quote, n);
});
test('R72: cards left for the user were recorded, and R77 has since completed them', () => {
  for (const n of ['Dialectical Prometheanism', 'Immortalist Communism']) {
    assert.ok(I[n].quoteSource && I[n].descriptionSource, n);
    assert.ok(rec.leftForTheUser[n], n);
  }
});
