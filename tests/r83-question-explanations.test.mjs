import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../data/quiz-data.json', import.meta.url)));
const rec = JSON.parse(fs.readFileSync(new URL('../editorial/E1-R83-question-explanations-20261220.json', import.meta.url)));
const g = data.graph;

test('R83: edition, counts and coverage', () => {
  assert.equal(data.version, 'U1.164');
  assert.deepEqual(data.counts, {ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
  assert.equal(Object.keys(rec.explanationsAdded).length, 90);
  assert.equal(Object.values(g).filter(n => n.explanation).length, 164); // R99: +1; R97: +2; R96: +2; R95: net 0; R94: +2; R93: +2; R92: +1; R91: +1; R90: +1; R89: +6; R88: net +2; R85: q_councilCulture shares q_nsCulture's explanation; R87: q_religiousHeritage gained one
});
test('R83: each added explanation is on the live question and is short', () => {
  for (const [q, t] of Object.entries(rec.explanationsAdded)) {
    if (!['q_villagisation','q_sovereignType','q_strongmanLegit','q_stateFunctions','q_absolute','q_sovereignRole','q_proOrganic','q_electMon','q_minarchy','q_zeBugz','q_socCorp','q_nepTime','q_naziLarp','q_regimeGoal','q_conglomerate','q_dreams','q_unionNeutrality','q_democraticState','q_partyElites','q_nsCulturalRevolution','q_futuristBreak','q_safetyNet','q_dotp','q_trad','q_conNation','q_coop','q_pragmaticStrongman','q_distNeeds','q_separation','q_temporalReligion','q_verticalSyndicates','q_stateFunctions','q_pluralistAlliance','q_natLib','q_unions','q_partyElites','q_peasantPower','q_organic','q_massparty','q_corpoFocus','q_nsCulture','q_councilCulture','q_weed','q_experts','q_peasantCommune','q_producerCorporations','q_khrushBrezhnev','q_nsExpropriation','q_communism','q_foco'].includes(q) && g[q]) assert.equal(g[q].explanation, t, q); // R84 shortened q_villagisation's after its move; R85 rewrote q_safetyNet's and q_dotp's with their new wording
    assert.ok(t.length <= 260, q);
  }
  for (const q of rec.consideredAndLeftWithout) if (g[q] && !['q_religiousHeritage','q_identityLevel','q_stateFunctions','q_legionaryRenewal','q_peasantPower','q_natLib','q_nsCulturalRevolution','q_nsAnarchistTraditions','q_experts','q_nsDistribution','q_labourMovement','q_markets','q_agrSoc'].includes(q)) assert.equal(g[q].explanation, undefined, q); // R85 removed q_nsCulturalRevolt
});
test('R83: questions with the same wording carry the same explanation', () => {
  const by = {};
  for (const [q, n] of Object.entries(g)) (by[n.question] ||= []).push(n.explanation);
  for (const [w, ex] of Object.entries(by)) assert.equal(new Set(ex).size, 1, w);
});
test('R83: explanations do not name results', () => {
  const names = Object.keys(data.ideologies).filter(n => n.length > 6);
  for (const [q, t] of Object.entries(rec.explanationsAdded)) for (const n of names) assert.ok(!t.includes(n), `${q}: ${n}`);
});
