function g06b(){
 const etas=[0.025,0.05,0.1,0.2,0.4,0.8],rules=[];for(const eta of etas)for(const norm of [0,1])for(const decay of [0,0.05])rules.push({eta,norm,decay});
 function episode(rule,seed,scale,drift){let x=seed>>>0,r=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296},w=0,err=0;for(let t=0;t<50;t++){let a=scale*(2*r()-1),truth=(t>=25&&drift?-2:2)+0.2*(seed%3),y=truth*a,e=y-w*a;err+=e*e/(scale*scale);w=(1-rule.decay)*w+rule.eta*e*a/(rule.norm?1+a*a:1)}return err/50}
 const conditions=[0.5,2,4].flatMap(scale=>[false,true].map(drift=>({scale,drift})));
 const train=rules.map(rule=>{let losses=conditions.map(({scale,drift})=>Array.from({length:8},(_,i)=>episode(rule,201+i,scale,drift)).reduce((s,v)=>s+v,0)/8);return {rule,losses,worst:Math.max(...losses)}}).sort((a,b)=>a.worst-b.worst);
 const robust=train[0].rule,sgd=train.find(x=>x.rule.norm===0&&x.rule.decay===0).rule,original={eta:0.8,norm:0,decay:0};const rows=[];
 for(const scale of [0.25,1,3,5,8])for(const drift of [false,true])for(let seed=301;seed<=320;seed++)for(const [mode,rule] of [["robust",robust],["tunedSGD",sgd],["original",original]])rows.push({scale,drift,seed,mode,loss:episode(rule,seed,scale,drift)});
 return{id:"G06b",train,robust,sgd,original,rows,summary:[0.25,1,3,5,8].flatMap(scale=>[false,true].map(drift=>({scale,drift,...Object.fromEntries(["robust","tunedSGD","original"].map(mode=>[mode,rows.filter(r=>r.scale===scale&&r.drift===drift&&r.mode===mode).reduce((s,r)=>s+r.loss,0)/20]))}))),limitations:"Post-hoc follow-up prompted by G06 failures; different seeds, scale-normalized MSE, minimax selection across six supplied conditions; 1152 selection episodes and 600 test episodes, all synthetic. Not a preregistered independent replication or new learning law."}
}
export {g06b};
if(process.argv[1]?.endsWith('/G06b.mjs'))console.log(JSON.stringify(g06b(),null,2));

