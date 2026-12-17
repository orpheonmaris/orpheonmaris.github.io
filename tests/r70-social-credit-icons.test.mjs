import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const data=JSON.parse(read('data/quiz-data.json')),js=read('ideosorter.js'),html=read('index.html');
const g=data.graph,I=data.ideologies;

test('R70: Social Credit and its question are gone, with their artwork',()=>{
 assert.equal(I['Social Credit'],undefined);assert.equal(g.q_creditDividend,undefined);
 const s=JSON.stringify(data);assert.ok(!s.includes('Social Credit')&&!s.includes('q_creditDividend')&&!s.includes('social-credit'));
 for(const p of ['assets/thumbs/social-credit.webp','assets/display/social-credit.webp','assets/expanded/flags/social-credit.svg']) assert.ok(!existsSync(resolve(root,p)),p);
 assert.deepEqual(g.q_revolution.choices.map(c=>[c.label,c.type==='result'?c.ideology:c.id]),[['Yes','Jacobinism'],['No','q_lvt']]);
 assert.ok(!/\b197\b|\b182\b/.test(html));
});

test('R70: explanations only where the wording needs one',()=>{
 assert.match(g.q_abolish.explanation,/basic income, a land-rent dividend/);
 assert.match(g.q_hierarchy.explanation,/monarchy, an aristocracy or an established church/);
 assert.match(g.q_rulesDiscretion.explanation,/^Fixed rules means a stable legal framework/);
});

test('R70: every answer on the site resolves to an existing, non-placeholder icon',()=>{
 const grab=n=>eval('('+js.match(new RegExp('const '+n+' = (new Set\\(\\[[\\s\\S]*?\\]\\)|\\{[\\s\\S]*?\\n  \\});'))[1]+')');
 const q=grab('quarkIconLabels'),l=grab('leftIconLabels'),o=grab('answerIconOverrides');
 const missing=[];
 for(const [id,n] of Object.entries(g)) for(const c of n.choices){
  const k=c.label.toLowerCase();
  const p=o[`${id}:${k}`]||(q.has(k)?`/assets/quark/buttons/${k}.svg`:l.has(k)?`/assets/left/buttons/${k}.svg`:(k==='no state'||k==='the state should not exist')?'/assets/quark/buttons/nostate.svg':null);
  if(!p||!existsSync(resolve(root,'.'+p))) missing.push(`${id}:${c.label}`);
 }
 assert.deepEqual(missing,[]);
 assert.equal(o['q_investment:state-owned companies'],'/assets/icons/custom/state-enterprise.svg');
 assert.equal(o['q_investment:private firms under national plans'],'/assets/icons/custom/planned-enterprise.svg');
 assert.equal(o['q_investment:private firms and markets'],'/assets/left/buttons/trade.svg');
 assert.equal(o['q_rulesDiscretion:fixed rules'],'/assets/icons/custom/fixed-rules.svg');
 assert.equal(o['q_rulesDiscretion:official discretion'],'/assets/icons/custom/official-discretion.svg');
});
