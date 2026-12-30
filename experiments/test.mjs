import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';import {g03} from './G03.mjs';
const saved=async id=>JSON.parse(await readFile(new URL('./'+id+'-results.json',import.meta.url),'utf8'));
const original=JSON.parse(execFileSync(process.execPath,['experiments/run.mjs'],{encoding:'utf8'}));
for(const id of ['G01','G02'])assert.deepEqual(original[id],await saved(id),id+' reproduction');
const r=g03();assert.deepEqual(r,await saved('G03'));assert.equal(r.rows.length,72);assert.deepEqual(r.summary.map(x=>x.recovered),[12,12,12,0,0,0]);assert.deepEqual(r.summary.map(x=>x.accepted),[12,12,12,0,0,12]);assert.deepEqual(r.summary.map(x=>x.verified),[12,12,12,0,0,0]);assert.equal(r.pairs.canonicalCorrect,r.pairs.same+r.pairs.different);console.log('PASS G01/G02/G03 full raw reproduction; 72 G03 cases and 630 derived pair comparisons; alias failures retained');

const {run}=await import('./G04-G07.mjs');const newer=run();for(const [id,output] of Object.entries(newer)){const prior=await saved(id);function compare(a,b){if(typeof a==='number'&&typeof b==='number'){assert.ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),id+' numeric mismatch');return}if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(a[k],b[k]);return}assert.deepEqual(a,b)}compare(output,prior)}console.log('PASS G04–G07 raw reproduction (numeric tolerance 1e-10)');


const {g06b}=await import('./G06b.mjs');const follow=g06b(),ref=await saved('G06b');assert.equal(follow.rows.length,600);function approx(a,b){if(typeof a==='number'&&typeof b==='number'){assert.ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)));return}if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))approx(a[k],b[k]);return}assert.deepEqual(a,b)}approx(follow,ref);console.log('PASS G06b reproduction');


const {discovery}=await import('./G09-discovery.mjs');const g09=discovery();approx(g09,await saved('G09'));assert.equal(g09.phaseRows.length,120);assert(g09.lawRows.some(r=>r.target==='alias'&&r.accept));console.log('PASS G09 reproduction and alias negative control');


const {runNext}=await import('./next-lab.mjs');function nextCompare(a,b,path){if(typeof a==='number'&&typeof b==='number'){assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=(path.startsWith('G10.')?1e-7:1e-10)*Math.max(1,Math.abs(b)),path+': '+a+' vs '+b);return}if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.deepEqual(Object.keys(a),Object.keys(b),path);for(const k of Object.keys(a))nextCompare(a[k],b[k],path+'.'+k);return}assert.equal(a,b,path)}for(const item of runNext())nextCompare(item,await saved(item.id),item.id);console.log('PASS G08/G10/G11/G12 complete raw replay');




const {runAtlas}=await import('./real-atlas.mjs');nextCompare(runAtlas(),await saved('G13'),'G13');const {createHash}=await import('node:crypto');const provenance=JSON.parse(await readFile('experiments/real-data/provenance.json','utf8'));for(const p of provenance.sources){const bytes=await readFile(p.local);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),p.blob)}console.log('PASS G13 raw replay and upstream data blob identity');


execFileSync(process.execPath,['observatory/test.mjs'],{stdio:'inherit'});


const {geometry}=await import('./G15-geometry.mjs');nextCompare(geometry(),await saved('G15'),'G15');console.log('PASS G15 geometry and finite counterexample replay');



const g16=JSON.parse(execFileSync(process.execPath,['experiments/G16-369-arithmetic.mjs'],{encoding:'utf8'}));assert.deepEqual(g16,await saved('G16'));assert.equal(g16.method.totalAssertions,150000);assert.deepEqual(g16.results.powersOfTwoModulo9.values,[1,2,4,8,7,5]);assert.equal(g16.results.decimalRepetendOfOneSeventh.digits,'142857');assert.deepEqual([...new Set(g16.results.multiplesOfThreeDigitalRoots.map(x=>x.digitalRoot))],[3,6,9]);console.log('PASS G16 exact arithmetic: 150,000 base-general digital-root assertions and distinct 3-6-9 cycles');


const g20Calculated=JSON.parse(execFileSync(process.execPath,['experiments/G20-kepler223-ratio-check.mjs'],{encoding:'utf8'}));
const g20Archived=JSON.parse(await readFile(new URL('./G20-kepler223-ratio-results.json',import.meta.url),'utf8'));
assert.deepEqual(g20Calculated,g20Archived,'G20-A sourced ratio replay');
assert.deepEqual(g20Calculated.comparisons.map(x=>x.targetRatio),[4/3,3/2,4/3]);
assert(g20Calculated.comparisons.every(x=>Math.abs(x.outerToInnerPeriodRatio-x.targetRatio)<0.002));
console.log('PASS G20-A Kepler-223 period-ratio arithmetic reproduced from sourced NASA Exoplanet Archive DR25 central periods');


execFileSync(process.execPath,['experiments/G20-resonance-dynamics.test.mjs'],{stdio:'inherit'});


const {runG34,verifyG34}=await import('./G34-process-relational-systems.mjs');
const g34=runG34();verifyG34(g34);
const g34Archive=JSON.parse(await readFile(new URL('./G34-process-relational-systems-results.json',import.meta.url),'utf8'));
assert.deepEqual(g34.parameters,g34Archive.parameters);
for(const [name,scenario] of Object.entries(g34.scenarios)) for(const field of ['componentCount','globalVariance','withinComponentVariance','betweenComponentVariance','varianceReduction']) assert.equal(scenario[field],g34Archive.summary[name][field],name+' '+field+' archived output');
console.log('PASS G34 deterministic topology comparison, variance decomposition, bounded states and archived summary reproduction');
