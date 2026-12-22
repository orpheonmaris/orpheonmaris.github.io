import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(resolve(root,'data/quiz-data.json'),'utf8'));
const js=readFileSync(resolve(root,'ideosorter.js'),'utf8');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const css=readFileSync(resolve(root,'ideosorter.css'),'utf8');
const I=data.ideologies;
const family=Object.entries(I).filter(([,v])=>v.family.startsWith('Vanguard')).map(([k])=>k);

test('R66 edition and counts are unchanged apart from the version',()=>{
 assert.equal(data.version,'U1.164');
 assert.deepEqual([data.counts.ideologies,data.counts.routes,data.counts.questions],[217,217,202]);
 assert.equal(family.length,18);
});

test('C4: every Vanguard socialist card has a description and a quotation, each with a source',()=>{
 for(const n of family){
  const c=I[n];
  assert.ok(c.description&&c.description.length>60,`${n} description`);
  assert.ok(c.quote&&c.quote.length>30,`${n} quote`);
  assert.notEqual(c.quoteKind,'description',n);
  assert.notEqual(c.author,'Editorial description',n);
  for(const key of ['descriptionSource','quoteSource']){
   const s=c[key];assert.ok(s,`${n} ${key}`);
   assert.ok(s.label&&/^https?:\/\//.test(s.url),`${n} ${key} label/url`);
   assert.ok(s.citation&&s.citation.length>40,`${n} ${key} citation`);
  }
  assert.notEqual(c.description.trim(),c.quote.trim(),n);
 }
});

test('C4: the quotations are the ones checked against their sources',()=>{
 const want={
  'Hoxhaism':[/devoid of the features of Marxism-Leninism\.$/,'Enver Hoxha'],
  'Bukharinism':[/conditions of dynamic economic equilibrium, may be ascertained\.$/,'Nikolai Bukharin'],
  'Developed Socialism (Brezhnev)':[/^In the USSR a developed socialist society has been built\./,'Constitution of the USSR (1977)'],
  'Focoism':[/^It is not necessary to wait until all conditions for making revolution exist; the insurrection can create them\.$/,'Che Guevara'],
  'Heterodox Trotskyism (Cliffite)':[/return to classical Marxism\.$/,'Tony Cliff'],
  'Juche':[/^We are not engaged in any other country’s revolution, but precisely in the Korean revolution\./,'Kim Il Sung'],
  'Leninism':[/^Unity is a great thing and a great slogan\./,'Vladimir Lenin'],
  'Maoism':[/^Regarded as Mao’s most important achievement/,'José María Sison'],
  'Maoism-Third-Worldism':[/oppressor nation so-called workers\.$/,'Maoist Internationalist Movement'],
  'Marxism-Leninism':[/The Party is the General Staff of the proletariat\.$/,'Joseph Stalin'],
  'Marxism-Leninism (Khrushchev)':[/become a state of the entire people, an organ expressing the interests and will of the people as a whole\.$/,'Programme of the CPSU (1961)'],
  'Marxism-Leninism-Maoism, principally Maoism':[/^The people’s war has universal validity and is applicable in all types of countries/,'Communist Party of Peru'],
  'Marxism-Leninism-MZT':[/ultimate achievement of prosperity for all\.$/,'Deng Xiaoping'],
  'National Communism':[/^National communism typically asserts that class and national issues are of equal importance\.$/,'Juraj Benko and Adam Hudek'],
  'Orthodox Trotskyism':[/becomes a permanent revolution\.$/,'Leon Trotsky'],
  'Posadism':[/But it will not impede Communism\.$/,'J. Posadas'],
  'Shachtmanism':[/the bureaucracy the most powerful economic class\.$/,'Max Shachtman'],
  'Titoism':[/and not the highest as the leaders of the USSR consider it to be\.$/,'Josip Broz Tito'],
 };
 assert.deepEqual(Object.keys(want).sort(),[...family].sort());
 for(const [n,[re,author]] of Object.entries(want)){assert.match(I[n].quote,re,n);assert.equal(I[n].author,author,n);}
});

test('C1: quotation corrections made while sourcing',()=>{
 assert.ok(!/inevitably and, very quickly/.test(I['Orthodox Trotskyism'].quote));
 assert.match(I['Orthodox Trotskyism'].quote,/inevitably and very quickly confronted/);
 assert.match(I['Posadism'].quote,/It is very possible\. The atomic war is going to provoke/);
 assert.ok(!/Frasnelli/.test(I['Posadism'].author));
 assert.match(I['Posadism'].quoteSource.note,/not confirmed against a primary source/);
 assert.match(I['Heterodox Trotskyism (Cliffite)'].quote,/classical Marxism\.$/);
 assert.ok(!/researchgate/.test(JSON.stringify(I['Maoism'])));
});

test('C4: the description and its source are shown on the result card and are searchable',()=>{
 assert.match(html,/id="result-description-source"/);
 assert.match(js,/function fillSource\(/);
 assert.match(js,/fillSource\(byId\("result-description-source"\), ideology\.descriptionSource, "Description source: "\)/);
 assert.match(js,/fillSource\(byId\("result-quote-source"\), ideology\.quoteSource, ""\)/);
 assert.match(js,/ideology\.descriptionSource\?\.label/);
 assert.match(css,/\.description-source\s*\{/);
 assert.match(css,/\.quote-source span\.source-lead\s*\{/);
});

test('C4: scope of this round — the other families are untouched',()=>{
 const others=Object.entries(I).filter(([,v])=>!v.family.startsWith('Vanguard')&&!v.family.startsWith('Left communist')&&v.family!=='Anarchist');
 const R72_FAMILIES=new Set(["Socialist","Other anti-property","Fictional regimes","Liberal, conservative & corporatist","National-authoritarian","Other pro-property","Sovereigntist"]); // R72–R76 complete these families
const r71=new Set(['Classical liberalism','Islamism','Christian democracy','Muslim democracy','Social conservatism','Religious nationalism','Gaullism','Kemalism','Green politics','Liberal feminism','Peronism','Eco-fascism','Guardianship of the Jurist','Salafi-jihadism','Caliphatism','Nasserism','Eco-socialism','Socialist feminism','Christian socialism','Revisionism','Fabianism','Ujamaa','Austromarxism','Anarcha-feminism','Christian anarchism','Zapatismo']); // R71 additions arrive with full C4 cards
 assert.equal(others.filter(([n,v])=>v.descriptionSource&&!r71.has(n)&&!R72_FAMILIES.has(v.family)).length,0);
 assert.equal(Object.values(I).filter(v=>v.quoteKind==='description').length,14); // R101: 7 cards quoted; R100: 13 cards quoted; R98: 17 cards quoted; R97: State socialism quoted; R96: Strasserism quoted; R71: +4; R73: +1; R74: +9; R75: +3 (one editorial card, Megacorporatocracy, already counted); R81: +1 (Communist Futurism)
});
