export function g03(){
 const families=[["q-minus2",z=>z*z-2,-2],["q-zero",z=>z*z,0],["q-plus3",z=>z*z+3,3],["cubic",z=>z*z*z+1,null],["absolute",z=>Math.abs(z),null],["alias",z=>z*z+(Math.abs(z)>5?1:0),null]];
 const train=[-3,-2,-1,0,1,2,3],validation=[-5,-4,4,5],test=[-10,-8,-6,6,8,10],rows=[];
 for(const [family,f,truth] of families)for(let seed=0;seed<12;seed++){
  const scale=[-7,-3,2,5][seed%4],shift=11*seed-53;
  const data=xs=>xs.map(z=>[scale*z+shift,scale*f(z)+shift]);
  const tr=data(train),va=data(validation),te=data(test);
  const [[x0,y0],[x1,y1],[x2,y2]]=tr,h=x1-x0;
  const a=(y2-2*y1+y0)/(2*h*h),b=(y1-y0)/h-a*(2*x0+h),c=y0-a*x0*x0-b*x0;
  const predict=x=>(a*x+b)*x+c;
  const maxError=ds=>Math.max(...ds.map(([x,y])=>Math.abs(predict(x)-y)));
  const trainingError=maxError(tr),validationError=maxError(va),testError=maxError(te);
  const accepted=Math.abs(a)>1e-10&&trainingError<1e-8&&validationError<1e-8;
  const invariant=accepted?a*c+b/2-b*b/4:null;
  const verified=accepted&&testError<1e-8;
  rows.push({family,seed,scale,shift,expectedInvariant:truth,training:tr,validation:va,test:te,coefficients:{a,b,c},trainingError,validationError,testError,accepted,invariant,verified,recovered:verified&&truth!==null&&Math.abs(invariant-truth)<1e-8});
 }
 const clean=rows.filter(r=>r.expectedInvariant!==null);
 const pairs={same:0,different:0,rawCorrect:0,canonicalCorrect:0,rawTruePositive:0,canonicalTruePositive:0};
 for(let i=0;i<clean.length;i++)for(let j=i+1;j<clean.length;j++){
  const a=clean[i],b=clean[j],same=a.family===b.family;
  const raw=Object.keys(a.coefficients).every(k=>Math.abs(a.coefficients[k]-b.coefficients[k])<1e-8);
  const canon=Math.abs(a.invariant-b.invariant)<1e-8;
  pairs[same?"same":"different"]++;if(raw===same)pairs.rawCorrect++;if(canon===same)pairs.canonicalCorrect++;if(same&&raw)pairs.rawTruePositive++;if(same&&canon)pairs.canonicalTruePositive++;
 }
 const summary=families.map(([family])=>{const r=rows.filter(x=>x.family===family);return{family,total:r.length,accepted:r.filter(x=>x.accepted).length,verified:r.filter(x=>x.verified).length,recovered:r.filter(x=>x.recovered).length}});
 return {id:"G03",synthetic:true,protocol:"One-dimensional quadratic maps under unknown invertible affine coordinates. Fit from first three training transitions, check remaining training and validation, then held-out tests. Designed independent state-transition samples, not contiguous trajectories; exact noiseless synthetic outputs and numerical tolerance 1e-8. No pretrained models.",rows,summary,pairs};
}
if(process.argv[1]?.endsWith('/G03.mjs'))console.log(JSON.stringify(g03(),null,2));
