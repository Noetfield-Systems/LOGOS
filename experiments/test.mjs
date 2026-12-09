import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';import {g03} from './G03.mjs';
const saved=async id=>JSON.parse(await readFile(new URL('./'+id+'-results.json',import.meta.url),'utf8'));
const original=JSON.parse(execFileSync(process.execPath,['experiments/run.mjs'],{encoding:'utf8'}));
for(const id of ['G01','G02'])assert.deepEqual(original[id],await saved(id),id+' reproduction');
const r=g03();assert.deepEqual(r,await saved('G03'));assert.equal(r.rows.length,72);assert.deepEqual(r.summary.map(x=>x.recovered),[12,12,12,0,0,0]);assert.deepEqual(r.summary.map(x=>x.accepted),[12,12,12,0,0,12]);assert.deepEqual(r.summary.map(x=>x.verified),[12,12,12,0,0,0]);assert.equal(r.pairs.canonicalCorrect,r.pairs.same+r.pairs.different);console.log('PASS G01/G02/G03 full raw reproduction; 72 G03 cases and 630 derived pair comparisons; alias failures retained');
