import assert from 'node:assert/strict';import{readFile,access}from'node:fs/promises';import{execFileSync}from'node:child_process';
execFileSync(process.execPath,['experiments/test.mjs'],{stdio:'inherit'});execFileSync(process.execPath,['site/build.mjs'],{stdio:'inherit'});const idx=JSON.parse(await readFile('docs/research-index.json','utf8'));assert(idx.research.length>=11);for(const r of idx.research)await access('dist/research/'+r.id+'/index.html');for(const r of idx.publications)await access('dist/publications/'+r.id.toLowerCase()+'/index.html');for(const r of ['','research/','publications/','hypotheses/','lab/','registration/','editorial/'])await access('dist/'+r+'index.html');console.log('PASS reproducibility and portal routes');
for(const r of ['cite/','provenance/','dialogue/','lab/g08/'])await access('dist/'+r+'index.html');for(const e of idx.experiments.filter(e=>e.data))await access('dist/data/'+e.id+'-results.json');await access('dist/claim-provenance.json');

for(const route of ['architecture/','lab/g09/'])await access('dist/'+route+'index.html');


await access('dist/lab/next/index.html');await access('dist/law-atlas.json');


await access('dist/lab/g13/index.html');


for(const route of ['lab/g14/','lab/g15/','research/theology/','observatory/'])await access('dist/'+route+'index.html');


for(const route of ['observatory/g18/','lab/g21/','lab/g22/','lab/g23/','lab/g24/','lab/g25/','lab/g26/','lab/g27/','lab/g28/','lab/g29/','lab/g30/','lab/g31/','lab/g32/','research/16/','research/17/','research/18/','research/19/','research/20/','research/21/','research/22/','research/23/','research/24/','research/25/'])await access('dist/'+route+'index.html');
for(const f of ['G21-results.json','G22-results.json','G23-results.json','G21-data-provenance.json','G22-data-provenance.json','G22-period-catalog.csv'])await access('dist/data/'+f);
await access('dist/lab-assets/G21-box-counting-fit.svg');
