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
 assert.equal(data.version,'U1.148');
 assert.match(js,/assetVersion\s*=\s*"U1\.148"/);
 assert.equal((html.match(/U1\.148/g)||[]).length,4);assert.ok(!/U1\.131/.test(html+js));
 assert.deepEqual(data.counts,{ideologies:222,questions:204,routes:222,shared:111,quarkOnly:12,leftOnly:40,curated:59});
 assert.equal(Object.keys(g).length,204);assert.equal(paths.size,222);
 assert.deepEqual([...paths.keys()].sort(),Object.keys(data.ideologies).sort());
});

test('R69: removed questions are gone and nothing points at them',()=>{
 const gone=['q_domesticScope','q_distributistMeans','q_geolibertarianBasis','q_soe','q_deuxCentQuaranteSixFromages','q_con','q_socialLibertarianBasis','q_organizedInterests','q_fairness','q_liberalJobs','q_hegemony'];
 const s=JSON.stringify(g);
 for(const id of gone){assert.equal(g[id],undefined,id);assert.ok(!s.includes('"'+id+'"'),id)}
});

test('R69: the elected-representatives branch follows the approved plan, one route per result',()=>{
 const pre='q_privateProperty=Yes > q_constitution=Yes > q_stateFunctions=Elected representatives > ';
 const expected=[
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
 ["Conservative Liberalism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_liberalPriority=Individual liberty"],
 ["Paternalistic conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_liberalPriority=Traditional social norms > q_sharia=No > q_safetyNet=Yes > q_christianSocial=No > q_islamicValues=No"],
 ["Classical conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_liberalPriority=Traditional social norms > q_sharia=No > q_safetyNet=No > q_hierarchy=Yes"],
 ["Liberal conservatism","q_abolish=No > q_trad=Yes > q_neoconWar=No > q_dist=No > q_conNation=No > q_liberalPriority=Traditional social norms > q_sharia=No > q_safetyNet=No > q_hierarchy=No > q_traditionalMorality=No"],
 ["Jacobinism","q_abolish=No > q_trad=No > q_revolution=Yes > q_laicism=No"],
 ["Social georgism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=Yes > q_geoWelf=Yes"],
 ["Georgism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=Yes > q_geoWelf=No"],
 ["Social corporatism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=Yes"],
 ["Social democracy","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_boardSeats=Yes"],
 ["Social liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=Yes > q_socCorp=No > q_boardSeats=No"],
 ["State capitalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=State-owned companies"],
 ["Dirigism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms under national plans"],
 ["Ordoliberalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=Yes > q_rulesDiscretion=Fixed rules"],
 ["Tripartite corporatism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=Yes > q_rulesDiscretion=Official discretion > q_tripartite=Yes"],
 ["Progressive liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=Yes > q_rulesDiscretion=Official discretion > q_tripartite=No"],
 ["National liberalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=No > q_nationalLiberalism=Yes"],
 ["Third way","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=Yes"],
 ["Stakeholder capitalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=No > q_zeBugz=Yes"],
 ["Futarchy","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=No > q_zeBugz=No > q_futarchy=Yes"],
 ["Neoliberalism","q_abolish=No > q_trad=No > q_revolution=No > q_lvt=No > q_ecoLimits=No > q_womenPrimary=No > q_investment=Private firms and markets > q_needs=No > q_regulation=No > q_nationalLiberalism=No > q_mobility=No > q_zeBugz=No > q_futarchy=No"]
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
 assert.equal(q('q_boardSeats'),'Should workers have seats on company boards?');
 assert.equal(q('q_investment'),'Who should direct major investment?');
 assert.deepEqual(g.q_investment.choices.map(c=>c.label),['State-owned companies','Private firms under national plans','Private firms and markets']);
 assert.equal(q('q_rulesDiscretion'),'Should regulation follow fixed rules or official discretion?');
 assert.deepEqual(g.q_rulesDiscretion.choices.map(c=>c.label),['Fixed rules','Official discretion']);
 // same wording, distinct nodes
 assert.equal(q('q_neoconWar'),q('q_bertWar'));assert.equal(q('q_geolibRent'),q('q_lvt'));assert.equal(q('q_libDist'),q('q_dist'));
 assert.equal(q('q_conNation'),'Should the nation be the central focus of politics?'); // R86: own wording (Religious nationalism)
 for(const id of ['q_basicIncome','q_revolution','q_boardSeats','q_investment','q_neoconWar','q_libDist']) assert.equal(g[id].explanation,undefined,id);
 // R83: q_geolibRent and q_conNation share their wording, and now their explanation, with q_lvt and q_natSocAuth
 assert.equal(g.q_geolibRent.explanation,g.q_lvt.explanation);assert.match(g.q_conNation.explanation,/does not require putting the nation above religion/); // R86
 // R70: q_abolish, q_hierarchy and q_rulesDiscretion gained explanations
 assert.match(data.ideologies.Jacobinism.description,/the sorter’s questions on revolution and on religion in public life are simplified route criteria/); // R82
});

test('R69: pro layout keeps every edge adjacent',()=>{
 const pos=new Map(layout.pro.cells.map(c=>[c.key,c]));
 assert.equal(pos.size,207); // R71
 const sf=pos.get('question:q_stateFunctions'),ab=pos.get('question:q_abolish');
 assert.equal(Math.max(Math.abs(sf.column-ab.column),Math.abs(sf.row-ab.row)),1);
 assert.equal(layout.pro.crossings,5); // R71 relayout; R82: +1
});
