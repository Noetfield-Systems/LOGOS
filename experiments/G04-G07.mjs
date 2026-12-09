import {readFileSync} from 'node:fs';
function g04(data){
 const rnd=seed=>{let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}};
 const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function stat(a){const mu=a.reduce((s,x)=>s+x,0)/a.length,sd=Math.sqrt(a.reduce((s,x)=>s+(x-mu)**2,0)/a.length);let z=a.map(x=>(x-mu)/sd);const ac=Array.from({length:20},(_,i)=>{let k=i+1;return z.slice(k).reduce((s,x,j)=>s+x*z[j],0)/(z.length-k)});let rec=0,total=0;for(let i=0;i<z.length;i++)for(let j=i+2;j<z.length;j++){total++;if(Math.abs(z[i]-z[j])<=0.2)rec++}return{lag1:ac[0],strongestLag5to20:ac.slice(4).indexOf(Math.max(...ac.slice(4)))+5,maxLag5to20:Math.max(...ac.slice(4)),recurrence:rec/total}}
 const series={sunspots:data.sunspots.values,unemployment:data.unemployment.values,unemploymentDifference:data.unemployment.values.slice(1).map((v,i)=>v-data.unemployment.values[i])};
 const rows=Object.entries(series).map(([name,a],i)=>{let obs=stat(a);let r=rnd(100+i);let nulls=Array.from({length:199},()=>stat(shuffle(a,r)));return{name,n:a.length,observed:obs,shuffleExceedances:nulls.filter(n=>n.maxLag5to20>=obs.maxLag5to20).length,shuffleP:(1+nulls.filter(n=>n.maxLag5to20>=obs.maxLag5to20).length)/200,nulls}});
 return{id:"G04",rows,limitations:"Exploratory historical snapshots with different time units; point shuffles destroy autocorrelation and do not establish periodicity or common cause. No out-of-sample test or investment use."};
}

function g05(){
 // Enumerate ASTs over u,v,1, using +,-,* and exact semantic dedup on a fixed discovery set.
 const tr=[[-2,-1],[-1,2],[0,-2],[1,1],[2,-1],[3,2]],va=[[4,-3],[-3,4],[2,5]],te=[[-5,-4],[6,2],[0,7],[5,-6]];
 const ops=[["+",(a,b)=>a+b],["-",(a,b)=>a-b],["*",(a,b)=>a*b]],seen=new Set(),all=[],buckets={1:[],3:[],5:[],7:[]};let generated=0;
 function add(s,f,n){generated++;let sig=tr.map(p=>f(...p)).join(",");if(seen.has(sig))return;seen.add(sig);let o={s,f,n};buckets[n].push(o);all.push(o)}
 add("u",(u,v)=>u,1);add("v",(u,v)=>v,1);add("1",()=>1,1);
 for(const n of [3,5,7])for(let i=1;i<n-1;i+=2){let j=n-1-i;for(const a of buckets[i])for(const b of buckets[j])for(const [op,f] of ops)add("("+a.s+op+b.s+")",(u,v)=>f(a.f(u,v),b.f(u,v)),n)}
 const targets=[["quadratic",(u,v)=>u*u+v],["bilinear",(u,v)=>u*v-u],["cubic",(u,v)=>u*u*u+v],["absolute",(u,v)=>Math.abs(u-v)]];
 const rows=[];
 for(const [family,target] of targets){
  let lib=null;for(let task=0;task<8;task++){
   // Different affine coordinate bindings, given to both methods, not learned.
   const a=task+1,b=task%3-1,c=1+task%2,d=2-task;
   const bind=([x,y])=>[a*x+b,c*y+d],sets=[tr,va,te].map(ps=>ps.map(bind));
   for(const mode of ["fixed","adaptive"]){
    let work=0,found=null;const candidates=mode==="adaptive"&&lib?[lib,...all.filter(o=>o!==lib)]:all;
    for(const o of candidates){work+=o.n*sets[0].length;if(!sets[0].every(p=>o.f(...p)===target(...p)))continue;work+=o.n*sets[1].length;if(sets[1].every(p=>o.f(...p)===target(...p))){found=o;break}}
    const verified=!!found&&sets[2].every(p=>found.f(...p)===target(...p));if(found)work+=found.n*sets[2].length;
    if(mode==="adaptive"&&found){if(found!==lib)work+=found.n;lib=found}
    rows.push({family,task,mode,binding:[a,b,c,d],expression:found?.s??null,verified,work})
   }
  }
 }
 return{id:"G05",grammarCandidates:all.length,generated,rows,summary:["fixed","adaptive"].map(mode=>{const r=rows.filter(x=>x.mode===mode);return{mode,total:r.length,solved:r.filter(x=>x.verified).length,work:r.reduce((a,x)=>a+x.work,0)}}),limitations:"Supplied affine bindings, grouped curricula and fixed grammar; candidate generation shared by both methods and separately counted, not charged to per-task AST work. No random-retention or mixed curricula yet; this is abstraction reuse, not free-form algorithm invention."};
}

function g06(){
 const rules=[];for(const eta of [0.025,0.05,0.1,0.2,0.4,0.8])for(const norm of [0,1])for(const decay of [0,0.05])rules.push({eta,norm,decay});
 function episode(rule,seed,scale,drift){let x=seed>>>0,r=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296},w=0,err=0;for(let t=0;t<50;t++){const a=scale*(2*r()-1),truth=(t>=25&&drift?-2:2)+0.2*(seed%3);const y=truth*a,e=y-w*a;err+=e*e;w=(1-rule.decay)*w+rule.eta*e*a/(rule.norm?1+a*a:1);if(!Number.isFinite(w))return 1e100}return err/50}
 const train=rules.map(rule=>({rule,loss:[1,2,3,4,5,6,7,8].reduce((s,seed)=>s+episode(rule,seed,seed%2?0.5:2,false),0)/8})).sort((a,b)=>a.loss-b.loss);
 const best=train[0].rule,base={eta:0.1,norm:0,decay:0},rows=[];
 for(const scale of [0.25,1,3,5])for(const drift of [false,true])for(let seed=101;seed<=120;seed++)for(const [mode,rule] of [["fixed",base],["selected",best]])rows.push({scale,drift,seed,mode,loss:episode(rule,seed,scale,drift)});
 return{id:"G06",train,selected:best,baseline:base,rows,summary:[0.25,1,3,5].flatMap(scale=>[false,true].map(drift=>{const r=rows.filter(x=>x.scale===scale&&x.drift===drift);return{scale,drift,fixed:r.filter(x=>x.mode==="fixed").reduce((s,x)=>s+x.loss,0)/20,selected:r.filter(x=>x.mode==="selected").reduce((s,x)=>s+x.loss,0)/20}})),limitations:"Selection from 24 researcher-supplied update rules; not invention of a new learning law. 192 training episodes; evaluation 320 episodes. Baseline fixed SGD; no tuned SGD comparator, no measured CPU or energy."};
}

function g07(){
 function mi(rows,keys){let joint={},px={},py={};for(const r of rows){let x=keys.map(k=>r[k]).join(","),y=String(r.z),j=x+"|"+y; joint[j]=(joint[j]??0)+r.p;px[x]=(px[x]??0)+r.p;py[y]=(py[y]??0)+r.p}return Object.entries(joint).reduce((s,[j,p])=>{const[x,y]=j.split("|");return s+(p? p*Math.log2(p/(px[x]*py[y])):0)},0)}
 const rows=[];for(const model of ["xor","copy","independent"])for(const noise of [0,0.1,0.25,0.5]){
  let dist=[];for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z0=0;z0<2;z0++)for(let flip=0;flip<2;flip++){let z=model==="xor"?(x^y):model==="copy"?x:z0;dist.push({x,y,z:z^flip,p:(flip?noise:1-noise)/8})}
  rows.push({model,noise,Ix:mi(dist,["x"]),Iy:mi(dist,["y"]),Ixy:mi(dist,["x","y"])})
 }
 return{id:"G07",rows,limitations:"Exact finite probability enumeration; no physical channel discovery, semantic information or cosmic intelligence inferred. This is joint access versus marginal access, not a new information theorem."};
}
export {g04,g05,g06,g07};
export function run(){return {G04:g04(JSON.parse(readFileSync(new URL('./G04-data.json',import.meta.url),'utf8'))),G05:g05(),G06:g06(),G07:g07()}}
if(process.argv[1]?.endsWith('/G04-G07.mjs'))console.log(JSON.stringify(run(),null,2));
