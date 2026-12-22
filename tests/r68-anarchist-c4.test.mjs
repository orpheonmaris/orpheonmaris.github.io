import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(resolve(root,'data/quiz-data.json'),'utf8'));
const js=readFileSync(resolve(root,'ideosorter.js'),'utf8');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const I=data.ideologies;
const FAM='Anarchist';
const family=Object.entries(I).filter(([,v])=>v.family===FAM);

test('R68: edition, pins and counts',()=>{
 assert.equal(data.version,'U1.166');
 assert.match(js,/assetVersion\s*=\s*"U1\.166"/);
 assert.equal((html.match(/U1\.166/g)||[]).length,4);
 assert.doesNotMatch(html,/U1\.129/);
 assert.deepEqual(data.counts,{ideologies:216,questions:201,routes:216,shared:111,quarkOnly:12,leftOnly:40,curated:53});
});

test('R68: all 28 Anarchist cards carry description, description source, quotation and quotation source',()=>{
 assert.equal(family.length,27); // R71: Christian anarchism; R103: Anarcha-feminism removed
 for(const [n,c] of family){
  assert.ok(c.description&&c.description.length>100,n+' description');
  assert.ok(c.quote&&c.author,n+' quote/author');
  assert.equal(c.quote,c.quote.trim(),n+' quote whitespace');
  assert.notEqual(c.quoteKind,'description',n);
  assert.notEqual(c.author,'Editorial description',n);
  for(const key of ['descriptionSource','quoteSource']){
   const s=c[key];
   assert.ok(s&&s.label&&/^https:\/\//.test(s.url)&&s.citation&&s.citation.length>40,n+' '+key);
   assert.doesNotMatch(s.url,/\s/,n);
  }
 }
});

test('R68: replaced quotations and authors',()=>{
 const q=n=>I[n].quote, a=n=>I[n].author;
 assert.match(q('Anarcho-communism'),/^All things are for all men, since all men have need of them/);
 assert.equal(a('Anarcho-communism'),'Pyotr Alexeyevich Kropotkin');
 assert.equal(a('Anarcho-distributism'),'Dorothy Day');
 assert.equal(q('Anarcho-distributism'),'We feel that there are ways of combating the servile state, and working towards a restoration of property.');
 assert.equal(a('Anarcho-syndicalism'),'Rudolf Rocker');
 assert.match(q('Anarcho-syndicalism'),/^Anarcho-Syndicalists are convinced that a Socialist economic order cannot be created by the decrees and statutes of a government/);
 assert.equal(a('Geoanarchism'),'Fred Foldvary');
 assert.equal(q('Geoanarchism'),'The land rent due to nature ideally should belong to all humanity in equal shares.');
 assert.equal(a('Synthesis Anarchism'),'Sébastien Faure');
 assert.match(q('Synthesis Anarchism'),/anarcho-syndicalist, libertarian communist and anarchist individualist \(S\.C\.I\.\)/);
 assert.equal(a('National anarchism (Southgate, 2009)'),'Troy Southgate');
 assert.match(q('National anarchism (Southgate, 2009)'),/^As far as we are concerned, a nation is constituted by blood/);
});

test('R68: wording corrected to the sources',()=>{
 const q=n=>I[n].quote;
 assert.equal(q('Anarcho-capitalism'),'The man who puts all the guns and all the decision-making power into the hands of the central government and then says, “Limit yourself”; it is he who is truly the impractical utopian.');
 assert.equal(q('Anarcho-collectivism'),'In antiquity … slaves were, in all honesty, called slaves. In the Middle Ages, they took the name of serfs: nowadays they are called wage earners.');
 assert.match(q('Sorelianism'),/although he knows that the future will look upon it as antiquated\.$/);
 assert.match(q('Illegalism'),/^I am not appreciated in this society\./);
 assert.equal(q('Anarchism Without Adjectives').startsWith('In the anarchist milieu, communism, individualism, collectivism, mutualism'),true);
});

test('R68: points flagged UNVERIFIED at R68 were cleared by the R80 verification round',()=>{
 const r80=JSON.parse(readFileSync(new URL('../editorial/E1-R80-verification-20261218.json',import.meta.url),'utf8'));
 for(const n of ['Anarcho-primitivism','Especifismo','Illegalism','Market anarchism (Carson)','Post-Left Anarchism','Tuckerite Mutualism']) assert.ok(r80.notesCleared.includes(n),n);
});

test('R68: scope — description sources only in the three finished families',()=>{
 const done=new Set(['Anarchist','Left communist & libertarian Marxist']);
 const others=Object.entries(I).filter(([,v])=>!v.family.startsWith('Vanguard')&&!done.has(v.family));
 const R72_FAMILIES=new Set(["Socialist","Other anti-property","Fictional regimes","Liberal, conservative & corporatist","National-authoritarian","Other pro-property","Sovereigntist"]); // R72–R76 complete these families
const r71=new Set(['Classical liberalism','Islamism','Christian democracy','Muslim democracy','Social conservatism','Religious nationalism','Gaullism','Kemalism','Green politics','Liberal feminism','Peronism','Eco-fascism','Guardianship of the Jurist','Salafi-jihadism','Caliphatism','Nasserism','Eco-socialism','Socialist feminism','Christian socialism','Revisionism','Fabianism','Ujamaa','Austromarxism','Anarcha-feminism','Christian anarchism','Zapatismo']); // R71 additions arrive with full C4 cards
 assert.equal(others.filter(([n,v])=>v.descriptionSource&&!r71.has(n)&&!R72_FAMILIES.has(v.family)).length,0);
 assert.equal(Object.values(I).filter(v=>v.quoteKind==='description').length,14); // R101: 7 cards quoted; R100: 13 cards quoted; R98: 17 cards quoted; R97: State socialism quoted; R96: Strasserism quoted; R71: +4; R73: +1; R74: +9; R75: +3 (one editorial card, Megacorporatocracy, already counted); R81: +1 (Communist Futurism)
});
