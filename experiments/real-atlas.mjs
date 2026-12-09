import{readFileSync}from'node:fs';import{pathToFileURL}from'node:url';
function realAtlas(raw){
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
 function solve(a){const n=a.length;for(let j=0;j<n;j++){let p=j;for(let k=j+1;k<n;k++)if(Math.abs(a[k][j])>Math.abs(a[p][j]))p=k;[a[j],a[p]]=[a[p],a[j]];let d=a[j][j];if(Math.abs(d)<1e-12)throw Error("singular");for(let k=j;k<=n;k++)a[j][k]/=d;for(let i=0;i<n;i++)if(i!==j){let f=a[i][j];for(let k=j;k<=n;k++)a[i][k]-=f*a[j][k]}}return a.map(r=>r[n])}
 const specs=[["sunspots",1,5,20],["unemployment",10,8,48],["co2",1,30,75]],series=[];
 for(let k=0;k<3;k++){let [id,col,minPeriod,maxPeriod]=specs[k],rows=raw[k].trim().split(/\r?\n/).slice(1).map((line,t)=>{let cells=line.split(",");return{t,y:cells[col]===""?null:Number(cells[col])}}),N=rows.length,cut=Math.floor(N*.8),train=rows.slice(0,cut).filter(r=>r.y!==null),test=rows.slice(cut).filter(r=>r.y!==null),center=mean(train.map(r=>r.t)),scale=N;
 function design(t,p){let b=[1,(t-center)/scale];if(p)b.push(Math.sin(2*Math.PI*t/p),Math.cos(2*Math.PI*t/p));return b}
 function fit(d,p){let n=p?4:2;return solve(Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>d.reduce((s,r)=>{let b=design(r.t,p);return s+b[i]*(j===n?r.y:b[j])},0))))}
 function predict(b,t,p){return design(t,p).reduce((s,v,i)=>s+v*b[i],0)}
 let innerCut=Math.floor(cut*.8),dev=train.filter(r=>r.t<innerCut),valid=train.filter(r=>r.t>=innerCut),candidates=[];for(let p=minPeriod;p<=maxPeriod;p+=.25){let b=fit(dev,p);candidates.push({p,score:mean(valid.map(r=>(predict(b,r.t,p)-r.y)**2))})}candidates.sort((a,b)=>a.score-b.score);let p=candidates[0].p,b=fit(train,p),trend=fit(train,null),mu=mean(train.map(r=>r.y)),last=train.at(-1).y;
 // AR(1) around fitted trend: only adjacent observed training pairs.
 let xs=[],ys=[];for(let i=1;i<train.length;i++)if(train[i].t===train[i-1].t+1){xs.push(train[i-1].y-predict(trend,train[i-1].t,null));ys.push(train[i].y-predict(trend,train[i].t,null))}let phi=Math.max(-.999,Math.min(.999,xs.reduce((s,v,i)=>s+v*ys[i],0)/xs.reduce((s,v)=>s+v*v,0)));
 let forecasts=test.map(r=>({...r,harmonic:predict(b,r.t,p),trend:predict(trend,r.t,null),mean:mu,persistence:last,ar1:predict(trend,r.t,null)+phi**(r.t-train.at(-1).t)*(last-predict(trend,train.at(-1).t,null))}));let rmse=Object.fromEntries(["harmonic","trend","mean","persistence","ar1"].map(m=>[m,Math.sqrt(mean(forecasts.map(r=>(r[m]-r.y)**2)))]));
 series.push({id,N,missing:rows.filter(r=>r.y===null).length,cut,train:train.length,test:test.length,periodSamples:p,phi,coeff:b,rmse,forecasts,candidates})}
 return{schema:"logos.real-atlas.v1",series,limits:["Historical datasets, one final contiguous holdout per series, period selected on an inner temporal validation split. Missing CO2 values excluded without interpolation; t retains original weekly grid.","Different units, sample rates and physical mechanisms. No shared law or economic prediction claim; no causal identification, no equal-resource comparison.","Historical macrodata revised snapshot, not real-time vintage data. No financial trading use."]};
}
export function runAtlas(){return realAtlas(['sunspots','unemployment','co2'].map(id=>readFileSync(new URL('./real-data/'+id+'.csv',import.meta.url),'utf8')))}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(runAtlas(),null,2));

