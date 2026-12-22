import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const data=JSON.parse(read('data/quiz-data.json')),layout=JSON.parse(read('data/tree-layout.json'));
const js=read('ideosorter.js'),html=read('index.html');
const g=data.graph,paths=new Map();
function walk(id,path=[],active=new Set()){
 assert.ok(g[id],id);assert.ok(!active.has(id),'cycle '+id);active.add(id);
 for(const c of g[id].choices){const step=[...path,`${id}=${c.label}`];
  if(c.type==='question')walk(c.id,step,active);else{assert.ok(!paths.has(c.ideology),c.ideology);paths.set(c.ideology,step.join(' > '))}}
 active.delete(id);
}
walk(data.start);

test('R69: edition, pins and counts',()=>{
 assert.equal(data.version,'U1.157');
 assert.match(js,/assetVersion\s*=\s*"U1\.157"/);
 assert.equal((html.match(/U1\.157/g)||[]).length,4);assert.ok(!/U1\.131/.test(html+js));
 assert.deepEqual(data.counts,{ideologies:218,questions:202,routes:218,shared:111,quarkOnly:12,leftOnly:40,curated:55});
 assert.equal(Object.keys(g).length,202);assert.equal(paths.size,218);
 assert.deepEqual([...paths.keys()].sort(),Object.keys(data.ideologies).sort());
});

test('R69: removed questions are gone and nothing points at them',()=>{
 const gone=['q_domesticScope','q_distributistMeans','q_geolibertarianBasis','q_soe','q_deuxCentQuaranteSixFromages','q_con','q_socialLibertarianBasis','q_organizedInterests','q_fairness','q_liberalJobs','q_hegemony'];
 const s=JSON.stringify(g);
 for(const id of gone){assert.equal(g[id],undefined,id);assert.ok(!s.includes('"'+id+'"'),id)}
});

test('R69: the elected-representatives branch follows the approved plan, one route per result',()=>{
 const pre='q_privateProperty=Yes > q_constitution=Yes > q_stateFunctions=Elected representatives > ';
 const expected=[ // R95: routes pass q_islamicValues, q_futarchy, q_planPurpose and q_competitionOrder
 ["Objectivism","q_abolish=Yes > q_rationalEgoism=Yes"],
 ["Geolibertarianism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=Yes"],
 ["Libertarian distributism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=Yes"],
 ["Social libertarianism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=No > q_basicIncome=Yes"],
 ["Neolibertarianism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=No > q_basicIncome=No > q_bertWar=Yes"],
 ["Paleolibertarianism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=No > q_basicIncome=No > q_bertWar=No > q_bertTrad=Yes"],
 ["Minarchism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=No > q_basicIncome=No > q_bertWar=No > q_bertTrad=No > q_minarchy=Yes"],
 ["Right-libertarianism","q_abolish=Yes > q_rationalEgoism=No > q_geolibRent=No > q_libDist=No > q_basicIncome=No > q_bertWar=No > q_bertTrad=No > q_minarchy=No > q_publicWorks=No"],
 ["Neoconservatism","q_abolish=No > q_trad=Yes > q_neoconWar=Yes"],
 ["Social distributism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=Yes > q_distNeeds=Yes"],
 ["Distributism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=Yes > q_distNeeds=No"],
 ["National conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=Yes > q_identityLevel=National > q_religiousHeritage=No > q_nationalPlans=No"],
 ["Paleoconservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=Yes > q_identityLevel=Regional"],
 ["Conservative Liberalism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_islamicValues=No > q_liberalPriority=Individual liberty"],
 ["Paternalistic conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_islamicValues=No > q_liberalPriority=Traditional social norms > q_publicMorality=No > q_safetyNet=Yes > q_christianSocial=No"],
 ["Classical conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_islamicValues=No > q_liberalPriority=Traditional social norms > q_publicMorality=No > q_safetyNet=No > q_hierarchy=Yes"],
 ["Liberal conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_islamicValues=No > q_liberalPriority=Traditional social norms > q_publicMorality=No > q_safetyNet=No > q_hierarchy=No"],
 ["Jacobinism","q_abolish=No > q_trad=No > q_revolution=Yes > q_laicism=No > q_producerCorporations=No"], // R89
 ["Social georgism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=Yes > q_geoWelf=Yes"],
 ["Georgism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=Yes > q_geoWelf=No"],
 ["Social corporatism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=Yes"],
 ["Social democracy","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_labourReform=Yes"],
 ["Social liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_labourReform=No"],
 ["State capitalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=State-owned companies"],
 ["Dirigism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms under national plans > q_planPurpose=No"],
 ["Ordoliberalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=Yes"],
 ["Tripartite corporatism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=Yes > q_tripartite=Yes"],
 ["Progressive liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=Yes > q_tripartite=No"],
 ["National liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=No > q_nationalLiberalism=Yes"],
 ["Third way","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=Yes"],
 ["Stakeholder capitalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=No > q_zeBugz=Yes"],
 ["Futarchy","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=Yes"],
 ["Neoliberalism","q_abolish=No > q_trad=No > q_revolution=No > q_futarchy=No > q_lvt=No > q_investment=Private firms and markets > q_needs=No > q_workerOwnership=No > q_competitionOrder=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=No > q_zeBugz=No"]
 ];
 assert.equal(expected.length,33); // R70: Social Credit removed; R71 routes pass through the new questions
 for(const [name,route] of expected) assert.equal(paths.get(name),pre+route,name);
});

test('R69: new and reused wordings',()=>{
 const q=id=>g[id].question;
 assert.equal(q('q_abolish'),'Should most welfare programmes and economic regulations be abolished?');
 assert.equal(q('q_basicIncome'),'Should a universal basic income replace welfare programmes?');
 assert.equal(q('q_hierarchy'),'Should inherited hierarchy have a place in public life?');
 assert.equal(q('q_revolution'),'Should social reform be achieved through revolution?');
 assert.equal(q('q_labourReform'),'Should organized labour be the main force behind social reform?'); // R90
 assert.equal(q('q_investment'),'Who should direct major investment?');
 assert.deepEqual(g.q_investment.choices.map(c=>c.label),['State-owned companies','Private firms under national plans','Private firms and markets']);
 assert.equal(g.q_rulesDiscretion,undefined); // R95: q_competitionOrder asks it directly
 // same wording, distinct nodes
 assert.equal(q('q_neoconWar'),q('q_bertWar'));assert.equal(q('q_geolibRent'),q('q_lvt'));assert.equal(q('q_libDist'),q('q_dist'));
 assert.equal(q('q_conNation'),'Should the nation be the central focus of politics?'); // R86: own wording (Religious nationalism)
 for(const id of ['q_basicIncome','q_revolution','q_investment','q_neoconWar','q_libDist']) assert.equal(g[id].explanation,undefined,id);
 // R83: q_geolibRent and q_conNation share their wording, and now their explanation, with q_lvt and q_natSocAuth
 assert.equal(g.q_geolibRent.explanation,g.q_lvt.explanation);assert.match(g.q_conNation.explanation,/does not require putting the nation above religion/); // R86
 // R70: q_abolish, q_hierarchy and q_rulesDiscretion gained explanations
 assert.match(data.ideologies.Jacobinism.description,/the sorter’s questions on revolution, on religion in public life and on occupational corporations are simplified route criteria/); // R82
});

test('R69: pro layout keeps every edge adjacent',()=>{
 const pos=new Map(layout.pro.cells.map(c=>[c.key,c]));
 assert.equal(pos.size,204); // R92: +1; R89: Fiumanism and its question added; R71; R86: four pro cells removed; R87: two moved to the anti tree
 const sf=pos.get('question:q_stateFunctions'),ab=pos.get('question:q_abolish');
 assert.equal(Math.max(Math.abs(sf.column-ab.column),Math.abs(sf.row-ab.row)),1);
 assert.equal(layout.pro.crossings,3); // R71 relayout; R82: +1
});
