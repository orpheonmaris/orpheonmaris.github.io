import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R81-verification-20261220.json', import.meta.url)));
const I = data.ideologies;
const U = v => JSON.stringify([v.quoteSource, v.descriptionSource]).includes('UNVERIFIED');

test('R81: edition and unchanged counts', () => {
  assert.equal(data.version, 'U1.150');
  assert.deepEqual(data.counts, {ideologies:218,questions:199,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
});
test('R81: no UNVERIFIED note remains anywhere on the site', () => {
  for (const [n, v] of Object.entries(I)) assert.ok(!U(v), n);
  assert.equal(rec.cards.length, 24);
  assert.equal(rec.notesCleared.length, 24);
  assert.equal(rec.unverifiedCardsRemainingSiteWide, 0);
});
test('R81: replaced quotations and narrowed wording', () => {
  assert.equal(I['Communist Futurism'].quoteKind, 'description');
  assert.equal(I['Communist Futurism'].author, 'Editorial description');
  assert.match(I['Mao-Spontex'].quoteSource.url, /gauche-proletarienne/);
  assert.match(I['Vperedism'].quote, /not only about the future/);
  assert.equal(I['Post-Autonomism'].author, 'Michael Hardt');
  assert.match(I['Surrealism'].quoteSource.label, /p\. 160/);
  assert.doesNotMatch(I['Vperedism'].description, /1912/);
  assert.doesNotMatch(I['Workers’ Oppositionism'].description, /retaining/);
  assert.match(I['Communization (Endnotes)'].description, /Théorie Communiste and Troploin/);
  assert.match(I['Council Communism (Organizational Unitarism)'].quoteSource.url, /1936\/09\/party-working-class/);
});
test('R81: the new editorial card follows the shared-source rule', () => {
  const v = I['Communist Futurism'];
  assert.equal(v.description, v.quote);
  assert.match(v.descriptionSource.citation, /^Same as the quotation source/);
  assert.equal(v.quoteSource.url, v.descriptionSource.url);
});
