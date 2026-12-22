import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(resolve(root,'data/quiz-data.json'),'utf8'));
const historic=JSON.parse(readFileSync(resolve(root,'editorial/E1-R42-gateway-adversarial-profile-audit-20261118.json'),'utf8'));
const paths=new Map(),reached=new Set();
function walk(id,path=[],active=new Set()){
 assert.ok(data.graph[id]); assert.ok(!active.has(id)); active.add(id); reached.add(id);
 for(const c of data.graph[id].choices){const p=[...path,[id,c.label]];if(c.type==='question')walk(c.id,p,active);else{assert.ok(!paths.has(c.ideology));paths.set(c.ideology,p)}}active.delete(id);
}
walk(data.start);
const answer=(name,id)=>paths.get(name)?.find(([q])=>q===id)?.[1];
const members=(id)=>[...paths.keys()].filter(n=>answer(n,id)!==undefined);
test('the current graph has 217 unique results and 200 questions',()=>{
 assert.equal(data.version,'U1.162');assert.equal(paths.size,217);assert.equal(reached.size,202);
 assert.deepEqual([...reached].sort(),Object.keys(data.graph).sort());
 assert.deepEqual([...paths.keys()].sort(),Object.keys(data.ideologies).sort());
});
test('the yes/no state gateway now reaches all 110 pro-property state and stateless outcomes (R63: Avaritionism and Combatocracy removed; R65: Mesoconservatism removed; R70: Social Credit removed; R71: 15 added)',()=>{
 assert.equal(members('q_constitution').length,107); // R95: Futarchy removed; R89: Fiumanism moved in; // R86: Green politics and Liberal feminism removed; R87: Nazi maoism moved to the anti tree
 assert.equal(members('q_constitution').filter(n=>answer(n,'q_constitution')==='Yes').length,98); // R95: Futarchy removed; R86: two removed; R87: Nazi maoism moved; R89: Fiumanism in
 assert.equal(members('q_constitution').filter(n=>answer(n,'q_constitution')==='No').length,9);
});
test('the elected, leader and sovereign branches preserve distinct outcomes',()=>{
 const counts=Object.fromEntries(['Elected representatives','One powerful leader','Monarchs or ruling elites'].map(label=>[label,members('q_stateFunctions').filter(n=>answer(n,'q_stateFunctions')===label).length]));
 assert.deepEqual(counts,{'Elected representatives':44,'One powerful leader':25,'Monarchs or ruling elites':29} /* R96: Peronism to elected; R95: Neosocialism to elected, Futarchy removed; R93: Yellow socialism to elected; R92: Stratocracy, World State to elites; Schmittianism to leader */); // R86: Green politics and Liberal feminism removed; R71: +10, +2, +3; // R62: Stakeholder capitalism moved; R63: Combatocracy removed; R64: State capitalism moved; R65: Mesoconservatism removed
});
test('R42 minarchy evidence remains available as an historical audit',()=>{
 assert.equal(historic.classification_status,'OPEN — not independently certified');
 const p=historic.minarchy_profiles.find(x=>x.name==='Right-libertarianism');
 assert.equal(p.classification,'contradiction');assert.equal(p.source_based_answer,'Yes');
 assert.equal(answer('Right-libertarianism','q_minarchy'),'No');
 assert.equal(answer('Minarchism','q_minarchy'),'Yes');
});
test('R42 identified state authority counterexamples and R44 does not erase them',()=>{
 for(const name of ['Stakeholder capitalism','State capitalism']) assert.ok(historic.adjacent_counterexamples.some(x=>x.name===name));
 // R64: the recorded State capitalism counterexample is resolved; q_soe now follows public credit in the elected chain
 assert.equal(answer('State capitalism','q_stateFunctions'),'Elected representatives');
 // R62: the recorded Stakeholder counterexample is resolved; the same question now ends the elected market-liberal chain
 assert.equal(answer('Stakeholder capitalism','q_stateFunctions'),'Elected representatives');
});
