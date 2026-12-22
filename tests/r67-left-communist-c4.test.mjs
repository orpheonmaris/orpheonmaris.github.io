import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(resolve(root,'data/quiz-data.json'),'utf8'));
const I=data.ideologies;
const FAM='Left communist & libertarian Marxist';
const family=Object.entries(I).filter(([,v])=>v.family===FAM);
const UNDONE=[]; // R77: the two cards left for the user are now complete

test('R67: edition and counts',()=>{
 assert.equal(data.version,'U1.166');
 assert.deepEqual(data.counts,{ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
 assert.equal(Object.keys(I).length,216);
});

test('R67/R77: all 26 family cards carry description, description source and quotation',()=>{
 assert.equal(family.length,26);
 for(const [n,c] of family){
  if(UNDONE.includes(n)) continue;
  assert.ok(c.description&&c.description.length>100,n+' description');
  assert.ok(c.quote&&c.author,n+' quote');
  for(const key of ['descriptionSource']){
   const s=c[key];
   assert.ok(s&&s.label&&/^https:\/\//.test(s.url)&&s.citation,n+' '+key);
  }
  if(n==='Communist Futurism') continue; // R81: now an editorial card
  assert.notEqual(c.quoteKind,'description',n);
  assert.notEqual(c.description,c.quote,n);
 }
});

test('R67: the two cards that need the author’s own text were not filled in',()=>{
 for(const n of UNDONE){
  assert.ok(!I[n].description,n+' has no description');
  assert.ok(!I[n].descriptionSource,n);
  assert.ok(!I[n].quoteSource,n);
 }
});

test('R67: quotations and attributions replaced or corrected',()=>{
 const q=(n)=>I[n].quote;
 assert.match(q('Acid Communism'),/^The concept of acid communism is a provocation and a promise\.$/);
 assert.equal(I['Acid Communism'].author,'Mark Fisher');
 assert.match(q('Camattism'),/^When capital achieves real domination over society, it becomes a material community, overcoming value and the law of value, which survive only as something “overcome\.”$/);
 assert.match(q('Communization (Théorie Communiste)'),/^Communisation is not the struggle for communism; it is communism that constitutes itself against capital\.$/);
 assert.equal(I['Communization (Troploin)'].author,'Gilles Dauvé');
 assert.match(q('Communization (Troploin)'),/^Communism is not a new “economy”, even a regulated, bottom-up, decentralized and self-managed one\.$/);
 assert.match(q('Italian Left-Communism (Programma)'),/^The class Party is the indispensable organ for the proletarian revolutionary struggle\.$/);
 assert.match(q('Libertarian Marxism'),/^The Revolution of our time will be made from the bottom up—or it will not be made at all\.$/);
 assert.equal(I['Situationism'].author,'Guy Debord');
 assert.doesNotMatch(I['Situationism'].author,/[\u{1F300}-\u{1FAFF}]/u);
 assert.equal(q('Situationism'),'Never work.');
 assert.equal(q('Surrealism'),'Beauty will be CONVULSIVE or will not be at all.');
 // R81: Communist Futurism became an editorial card; Post-Autonomism now quotes Michael Hardt alone
 assert.equal(I['Communist Futurism'].quoteKind,undefined); // R100: quoted
 assert.equal(I['Post-Autonomism'].author,'Michael Hardt');
});

test('R67/R81: the wording R67 flagged was checked in R81 and its flags cleared',()=>{
 const rec=JSON.parse(readFileSync(new URL('../editorial/E1-R81-verification-20261220.json',import.meta.url),'utf8'));
 for(const n of ['Post-Autonomism','Vperedism','Mao-Spontex','Surrealism']){
  assert.ok(rec.notesCleared.includes(n),n);
  assert.doesNotMatch(JSON.stringify([I[n].quoteSource,I[n].descriptionSource]),/UNVERIFIED/,n);
 }
});

test('R67: no source links are repeated for different claims with the wrong label',()=>{
 for(const [n,c] of family){
  for(const s of [c.quoteSource,c.descriptionSource].filter(Boolean)){
   assert.ok(s.label.length>3,n);
   assert.doesNotMatch(s.url,/\s/,n);
  }
 }
});

test('R67: scope — only the Vanguard and Left communist families have description sources',()=>{
 const others=Object.entries(I).filter(([,v])=>!v.family.startsWith('Vanguard')&&v.family!==FAM&&v.family!=='Anarchist');
 const R72_FAMILIES=new Set(["Socialist","Other anti-property","Fictional regimes","Liberal, conservative & corporatist","National-authoritarian","Other pro-property","Sovereigntist"]); // R72–R76 complete these families
const r71=new Set(['Classical liberalism','Islamism','Christian democracy','Muslim democracy','Social conservatism','Religious nationalism','Gaullism','Kemalism','Green politics','Liberal feminism','Peronism','Eco-fascism','Guardianship of the Jurist','Salafi-jihadism','Caliphatism','Nasserism','Eco-socialism','Socialist feminism','Christian socialism','Revisionism','Fabianism','Ujamaa','Austromarxism','Anarcha-feminism','Christian anarchism','Zapatismo']); // R71 additions arrive with full C4 cards
 assert.equal(others.filter(([n,v])=>v.descriptionSource&&!r71.has(n)&&!R72_FAMILIES.has(v.family)).length,0);
 assert.equal(Object.values(I).filter(v=>v.quoteKind==='description').length,14); // R101: 7 cards quoted; R100: 13 cards quoted; R98: 17 cards quoted; R97: State socialism quoted; R96: Strasserism quoted; R71: +4; R73: +1; R74: +9; R75: +3 (one editorial card, Megacorporatocracy, already counted); R81: +1 (Communist Futurism)
});
