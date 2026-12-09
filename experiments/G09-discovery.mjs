import {pathToFileURL} from 'node:url';
function discovery(){
 const rand=seed=>{let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};
 // Cross-environment law identification: infer a shared normalized generator from noisy observations,
 // compare independently fitted polynomials; transformed observations calibrated by two disclosed anchors.
 const solve=(a,b)=>{let m=a.map((r,i)=>[...r,b[i]]);for(let j=0;j<b.length;j++){let k=j;for(let i=j+1;i<b.length;i++)if(Math.abs(m[i][j])>Math.abs(m[k][j]))k=i;[m[j],m[k]]=[m[k],m[j]];let v=m[j][j];if(Math.abs(v)<1e-12)throw Error("singular");for(let c=j;c<=b.length;c++)m[j][c]/=v;for(let i=0;i<b.length;i++)if(i!==j){let w=m[i][j];for(let c=j;c<=b.length;c++)m[i][c]-=w*m[j][c]}}return m.map(r=>r.at(-1))};
 const fit=(d,degree)=>{let k=degree+1;let a=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>d.reduce((s,[x])=>s+x**(i+j),0)));let b=Array.from({length:k},(_,i)=>d.reduce((s,[x,y])=>s+y*x**i,0));return solve(a,b)};
 const pred=(p,x)=>p.reduce((s,v,i)=>s+v*x**i,0);
 const mse=(p,d)=>d.reduce((s,[x,y])=>s+(pred(p,x)-y)**2,0)/d.length;
 const families={quadratic:x=>.2+.3*x-.5*x*x,cubic:x=>.1-.2*x+.4*x**3,alien:x=>Math.sin(3*x),alias:x=>.2+.3*x-.5*x*x+(Math.abs(x)>1?.4:0)};
 const lawRows=[];
 for(let seed=1;seed<=24;seed++)for(const family of ["quadratic","cubic"])for(const noise of [0,.08]){
  const r=rand(seed+1000*(family==="cubic")+10000*(noise>0));
  const sample=(f,n,low,high)=>Array.from({length:n},(_,i)=>{let x=low+(high-low)*(i+.2+.6*r())/n;return[x,f(x)+noise*(2*r()-1)]});
  // environments use different affine sensor units, independently calibrated; calibration not discovered.
  const env=(f,n,low,high)=>{let scale=.5+3*r(),shift=-3+6*r();return sample(f,n,low,high).map(([x,y])=>[(scale*x+shift-shift)/scale,(scale*y+shift-shift)/scale])};
  const f=families[family],train=[env(f,12,-1,1),env(f,12,-1,1),env(f,12,-1,1)].flat(),valid=env(f,20,-1,1);
  const chosen=[1,2,3].map(d=>({d,p:fit(train,d)})).map(o=>({...o,score:mse(o.p,valid)+.0005*o.d})).sort((a,b)=>a.score-b.score)[0];
  for(const target of [family,"alien",...(family==="quadratic"?["alias"]:[])]){
   const calibration=env(families[target],8,-1,1),test=env(families[target],32,-1.8,1.8);
   const local=fit(calibration,3),err=mse(chosen.p,calibration),localErr=mse(local,calibration),accept=err<=Math.max(.004,localErr+.004);
   lawRows.push({seed,family,noise,target,degree:chosen.d,accept,sourceCoefficients:chosen.p,calibrationMSE:err,transferMSE:mse(chosen.p,test),localMSE:mse(local,test),same:target===family});
  }
 }
 // Coupled phase observations vs common input: randomized intervention on A, response of B.
 const phaseRows=[];
 for(let seed=1;seed<=40;seed++)for(const kind of ["coupled","common-driver","independent"]){
  const r=rand(seed),phaseA=r()*6.28,phaseB=r()*6.28;
  function run(intervene){let a=phaseA,b=phaseB,cs=0,ss=0;const bHist=[];for(let t=0;t<240;t++){let driver=.04*Math.sin(t*.07);if(intervene&&t===120)a+=1.2;let da=.11+(kind==="common-driver"?driver:0),db=.12+(kind==="common-driver"?driver:0)+(kind==="coupled"?.05*Math.sin(a-b):0);a+=da;b+=db;cs+=Math.cos(a-b);ss+=Math.sin(a-b);bHist.push(b)}return {plv:Math.hypot(cs,ss)/240,bHist}}
  const a=run(false),b=run(true),response=Math.max(...a.bHist.slice(120).map((v,i)=>Math.abs(v-b.bHist[i+120])));
  phaseRows.push({seed,kind,plv:a.plv,response,detected:response>1e-6});
 }
 // audit G06b against same normalized family and adaptive drift detection; new seeds/scales.
 const ruleRows=[];
 for(let seed=401;seed<=432;seed++)for(const scale of [.25,1,3,8])for(const drift of [false,true]){
  let r=rand(seed);const seq=Array.from({length:80},(_,t)=>{const x=scale*(2*r()-1),w=drift&&t>=40?-2:2;return{x,y:w*x+.01*scale*(2*r()-1)}});
  for(const mode of ["nlms","g06b","adaptive-reset"]){let w=0,loss=0,det=0,previous=null;for(const {x,y} of seq){let e=y-w*x;loss+=e*e/(scale*scale);let ratio=Math.abs(x)>.2*scale?y/x:null;if(mode==="adaptive-reset"&&ratio!==null&&previous!==null&&Math.abs(ratio-previous)>1){w=0;det++}if(ratio!==null)previous=ratio;let decay=mode==="g06b"?.05:0;w=(1-decay)*w+.8*(y-w*x)*x/(1+x*x)}ruleRows.push({seed,scale,drift,mode,loss:loss/seq.length,resets:det})}
 }
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 return {schema:"logos.discovery.v1",synthetic:true,lawRows,phaseRows,ruleRows,summary:{law:{total:lawRows.length,sameAccepted:lawRows.filter(r=>r.same&&r.accept).length,sameTotal:lawRows.filter(r=>r.same).length,alienAccepted:lawRows.filter(r=>r.target==="alien"&&r.accept).length,aliasAccepted:lawRows.filter(r=>r.target==="alias"&&r.accept).length,aliasTotal:lawRows.filter(r=>r.target==="alias").length,transferWins:lawRows.filter(r=>r.same&&r.transferMSE<r.localMSE).length},phase:{cases:phaseRows.length,correct:phaseRows.filter(r=>r.detected===(r.kind==="coupled")).length,plvByKind:Object.fromEntries(["coupled","common-driver","independent"].map(k=>[k,mean(phaseRows.filter(r=>r.kind===k).map(r=>r.plv))]))},rules:[false,true].map(drift=>({drift,...Object.fromEntries(["nlms","g06b","adaptive-reset"].map(m=>[m,mean(ruleRows.filter(r=>r.drift===drift&&r.mode===m).map(r=>r.loss))]))}))},limits:["Synthetic known polynomial families and supplied affine calibration, not general unknown coordinate recovery; alias control deliberately indistinguishable inside support.","Phase intervention assumes exact simulator and no observation noise; observational PLV alone cannot identify cause.","Update-rule comparison uses new synthetic scalar episodes; reset threshold stipulated, not learned; no independent replication, physical or cosmic claim."]};
}
export {discovery};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(discovery(),null,2));

