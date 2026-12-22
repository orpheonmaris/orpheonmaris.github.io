import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const data=JSON.parse(read('data/quiz-data.json')),layout=JSON.parse(read('data/tree-layout.json'));
const g=data.graph,I=data.ideologies,html=read('index.html'),js=read('ideosorter.js');
const spec=JSON.parse(read('editorial/E1-R71-additions-20261217.json')).changes.questions;
const removedR86=['Green politics','Liberal feminism','Eco-socialism','Socialist feminism']; // R86: removed at the user's instruction
const added=['Classical liberalism','Islamism','Christian democracy','Muslim democracy','Social conservatism','Religious nationalism','Gaullism','Kemalism','Peronism','Eco-fascism','Guardianship of the Jurist','Salafi-jihadism','Caliphatism','Nasserism','Christian socialism','Revisionism','Fabianism','Ujamaa','Austromarxism','Anarcha-feminism','Christian anarchism','Zapatismo'];
const slug=n=>n.toLowerCase().replace(/ /g,'-');
const paths=new Map();
(function walk(id,p=[]){for(const c of g[id].choices){const s=[...p,`${id}=${c.label}`];if(c.type==='question')walk(c.id,s);else paths.set(c.ideology,s.join(' > '))}})(data.start);

test('R71: edition and counts',()=>{
 assert.equal(data.version,'U1.165');
 assert.match(js,/assetVersion\s*=\s*"U1\.165"/);
 assert.deepEqual(data.counts,{ideologies:217,questions:202,routes:217,shared:111,quarkOnly:12,leftOnly:40,curated:54});
 assert.match(html,/217 ideologies\. 202 questions\./);
 assert.equal(paths.size,217);
});

test('R71: the 23 new questions match the approved wording and branching',()=>{
 for(const id of ['q_ecoLimits','q_womenPrimary','q_ecoLimitsLeft','q_womenPrimaryLeft','q_traditionalMorality']){assert.equal(g[id],undefined,id);delete spec[id];} // R86
 assert.equal(Object.keys(spec).length,18); // R93: q_traditionalMorality removed
 for(const [id,[q,choices]] of Object.entries(spec)){
  assert.equal(g[id].question,({q_islamicValues:'Should Islamic values guide public policy?',q_religiousHeritage:'Should the nation be defined by a single religion?',q_labourMovement:'Should a popular leader unite workers and the nation in one movement?'})[id]??q,id); // R95 reworded two, R96 one
  const want=id==='q_sharia'?[['Yes','Islamism'],['No','Muslim democracy']]:id==='q_islamicValues'?[['Yes','q_sharia'],['No','q_liberalPriority']]:id==='q_labourMovement'?[['Yes','Peronism'],['No','q_planPurpose']]:id==='q_christianSocial'?[['Yes','Christian democracy'],['No','Paternalistic conservatism']]:id==='q_laicism'?[['Yes','Kemalism'],['No','q_producerCorporations']]:id==='q_womenPrimary'?[['Yes','Liberal feminism'],['No','q_investment']]:id==='q_villagisation'?[['Yes','Ujamaa'],['No','Socialism of the 21st Century']]:id==='q_wildNature'?[['Yes','Eco-fascism'],['No','q_feudalRebirth']]:choices; // R82: q_needs now follows q_womenPrimary; R84: q_villagisation moved to the elected branch; Strasserism now follows q_wildNature
  assert.deepEqual(g[id].choices.map(c=>[c.label,c.type==='result'?c.ideology:c.id]),want,id);
 }
 // shared wordings reused with separate nodes
 assert.equal(g.q_nsWomen.question,'Should ending women’s subordination be the primary aim of politics?'); // R86: its two sibling nodes removed
 // three results reached by a new option on an existing question
 assert.equal(g.q_nazbol.choices.at(-1).label,'Popular leader');assert.equal(g.q_nazbol.choices.at(-1).ideology,'Nasserism');
 assert.equal(g.q_nsCommunalInsurrection.choices.at(-1).ideology,'Christian anarchism');
 assert.equal(g.q_villageAutonomy.choices[0].ideology,'Zapatismo'); // R94
});

test('R71: every new result has one route at the planned place',()=>{
 const want={
  'Classical liberalism':/q_minarchy=No > q_publicWorks=Yes$/,
  'Islamism':/q_conNation=No > q_islamicValues=Yes > q_sharia=Yes$/ /* R95 */,
  'Christian democracy':/q_safetyNet=Yes > q_christianSocial=Yes$/,
  'Muslim democracy':/q_islamicValues=Yes > q_sharia=No$/ /* R95 */,
  'Social conservatism':/q_liberalPriority=Traditional social norms > q_publicMorality=Yes$/ /* R95 */,
  'Religious nationalism':/q_identityLevel=National > q_religiousHeritage=Yes$/,
  'Gaullism':/q_religiousHeritage=No > q_nationalPlans=Yes$/,
  'Kemalism':/q_revolution=Yes > q_laicism=Yes$/,
  'Peronism':/q_investment=Private firms under national plans > q_labourMovement=Yes$/ /* R96 */,
  'Eco-fascism':/q_raceLarp=No > q_wildNature=Yes$/,
  'Guardianship of the Jurist':/q_guelph=Spiritual > q_jurist=Yes$/,
  'Salafi-jihadism':/q_jurist=No > q_caliph=Yes > q_armedCaliphate=Yes$/,
  'Caliphatism':/q_caliph=Yes > q_armedCaliphate=No$/,
  'Nasserism':/q_nazbol=Popular leader$/,
  'Christian socialism':/q_democraticNorms=Yes > q_christianEthics=Yes$/,
  'Revisionism':/q_gradualReform=Yes > q_reformMarx=Yes$/,
  'Fabianism':/q_gradualReform=Yes > q_reformMarx=No$/,
  'Ujamaa':/q_transition=Election > q_democraticNorms=No > q_villagisation=Yes$/, // R84
  'Austromarxism':/q_stateMachinery=No > q_nationalCulture=Yes$/, // R86: q_deLeon removed
  'Anarcha-feminism':/q_nsClassStruggle=No > q_nsWomen=Yes$/,
  'Christian anarchism':/q_nsCommunalInsurrection=Christian love and nonresistance$/,
  'Zapatismo':/q_agrSoc=Villages and the land > q_villageAutonomy=Yes$/ /* R94 */};
 assert.equal(Object.keys(want).length,22); // R86: four removed
 for(const n of removedR86) assert.equal(I[n],undefined,n);
 for(const [n,re] of Object.entries(want)) assert.match(paths.get(n),re,n);
 assert.match(paths.get('Theocracy'),/q_jurist=No > q_caliph=No$/);
 assert.match(paths.get('Democratic socialism'),/q_christianEthics=No > q_gradualReform=No$/);
 assert.match(paths.get('Jacobinism'),/q_revolution=Yes > q_laicism=No > q_producerCorporations=No$/); // R89
});

test('R71: approved rewrites are general and context-free',()=>{
 assert.equal(g.q_nepTime.question,'Should the transition to socialism keep markets and small private farms for decades?');
 assert.equal(g.q_chinaBourgeois.question,'Should Mao Zedong Thought be rejected as revisionist?');
 assert.equal(g.q_dws.question,'Can nationalized property keep a state a workers’ state despite bureaucratic rule?');
 assert.equal(g.q_bureaucraticCollectivism.question,'Can a ruling bureaucracy form a new, noncapitalist exploiting class?');
 assert.equal(g.q_nsCulturalRevolution.question,'Should the party follow the spontaneous revolt of the masses?');
 assert.equal(g.q_nsEarlierRevolutions.question,'Was immediate communisation possible in earlier eras of capitalism?');
 assert.equal(g.q_nsChuang.question,'Can a revolution suspend capitalism without founding a new mode of production?');
 assert.equal(g.q_utopianSchool.question,'Which principle should determine task assignment?');
 for(const id of ['q_nepTime','q_chinaBourgeois','q_dws','q_bureaucraticCollectivism','q_nsCulturalRevolution','q_nsEarlierRevolutions','q_nsChuang']) assert.doesNotMatch(g[id].question,/USSR|Soviet|China|Mao-era|Cultural Revolution|NEP|1928/,id);
});

test('R71: all 22 remaining new cards meet the card standard, with their own banners',()=>{
 const flags=new Set();
 for(const n of added){
  const c=I[n];assert.ok(c,n);
  assert.equal(c.source,'curated',n);
  assert.ok(c.quote&&c.author&&c.description,n);
  for(const k of ['quoteSource','descriptionSource']) assert.ok(c[k]&&c[k].label&&/^https:\/\//.test(c[k].url)&&c[k].citation,n+' '+k);
  const s=slug(n);
  assert.equal(c.flag,`/assets/editorial/flags/${s}.svg`,n);
  assert.equal(c.thumbnail,`/assets/thumbs/${s}.webp?v=U1.133`,n);
  assert.equal(c.image,`/assets/display/${s}.webp?v=U1.133`,n);
  for(const p of [`assets/editorial/flags/${s}.svg`,`assets/thumbs/${s}.webp`,`assets/display/${s}.webp`]) assert.ok(existsSync(resolve(root,p)),p);
  assert.match(read(`assets/editorial/flags/${s}.svg`),/<title>[^<]+<\/title>/,n);
  assert.match(read('assets/editorial/flags/README.md'),new RegExp('`'+s+'\\.svg` \\(R71\\)'),n);
  flags.add(c.flag);
 }
 assert.equal(flags.size,22); // R86: four removed
 const editorial=added.filter(n=>I[n].quoteKind==='description');
 assert.deepEqual(editorial.sort(),['Eco-fascism','Religious nationalism','Salafi-jihadism'] /* R101: Caliphatism quoted */);
 for(const n of editorial) assert.equal(I[n].author,'Editorial description');
});

test('R71: new answers have their own icons and the layout has no extended arrows',()=>{
 for(const k of ['q_nazbol:popular leader','q_nsCommunalInsurrection:christian love and nonresistance']) assert.ok(js.includes(`"${k}":`),k);
 const key=c=>c.type==='question'?'question:'+c.id:'result:'+c.ideology;
 for(const side of ['pro','anti']){
  const pos=new Map(layout[side].cells.map(c=>[c.key,c]));
  for(const [q,n] of Object.entries(g)){const a=pos.get('question:'+q);if(!a)continue;
   for(const c of n.choices){const b=pos.get(key(c));assert.ok(b,key(c));assert.equal(Math.max(Math.abs(a.column-b.column),Math.abs(a.row-b.row)),1,`${q} -> ${key(c)}`)}}
 }
 assert.equal(layout.pro.crossings,2);assert.equal(layout.anti.crossings,1); // R82: pro +1; R85: anti +1
});
