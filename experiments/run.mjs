function experiment(){
  // Two paths with exactly the same event counts and endpoint; only order changes.
  const events=[[1,0],[0,1],[-1,0],[0,-1]];
  function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
  function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function features(seq){let x=0,y=0,area=0;for(const i of seq){const [dx,dy]=events[i];area+=(x*dy-y*dx)/2;x+=dx;y+=dy}return {endpoint:[x,y],area,counts:events.map((_,i)=>seq.filter(j=>j===i).length)}}
  const rows=[];
  for(let seed=1;seed<=100;seed++){
    const r=rng(seed), shift=Math.floor(r()*4), cycles=3+Math.floor(r()*6);
    for(const label of ["clockwise","counterclockwise","shuffled"]){
      let order=Array.from({length:4},(_,i)=>(shift+(label==="counterclockwise"?-i:i)+4)%4);
      let seq=Array.from({length:cycles},()=>order).flat();
      if(label==="shuffled")seq=shuffle(seq,r);
      const f=features(seq);rows.push({seed,label,cycles,sequence:seq,...f,prediction:f.area>0?"clockwise":f.area<0?"counterclockwise":"undetermined"});
    }
  }
  const ordered=rows.filter(r=>r.label!=="shuffled");
  const shuffled=rows.filter(r=>r.label==="shuffled");
  return {id:"G01",synthetic:true,rows,summary:{trials:rows.length,ordered:ordered.length,correctOrder:ordered.filter(r=>r.label===r.prediction).length,endpointOnlyBalancedAccuracy:0.5,shuffledNonzeroArea:shuffled.filter(r=>r.area!==0).length,shuffledSameMagnitudeAsOrdered:shuffled.filter(r=>Math.abs(r.area)===r.cycles).length}};
}

function spectralExperiment(){
  // Frequency grid is fixed before generating phases; exact integer-bin sinusoids.
  const N=256, rows=[];
  function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
  function spectrum(x){return Array.from({length:32},(_,j)=>{let k=j+1,re=0,im=0;for(let t=0;t<N;t++){let a=2*Math.PI*k*t/N;re+=x[t]*Math.cos(a);im-=x[t]*Math.sin(a)}return {k,power:re*re+im*im}}).sort((a,b)=>b.power-a.power)}
  for(let seed=1;seed<=40;seed++){
    let r=rng(seed);let k1=2+Math.floor(r()*8),k2=14+Math.floor(r()*10);
    for(const noise of [0,0.5,2,5]){
      const p=r()*2*Math.PI,q=r()*2*Math.PI;
      const x=Array.from({length:N},(_,t)=>Math.sin(2*Math.PI*k1*t/N+p)+0.6*Math.sin(2*Math.PI*k2*t/N+q)+noise*(2*r()-1));
      const peaks=spectrum(x).slice(0,2).map(o=>o.k).sort((a,b)=>a-b);
      rows.push({seed,noise,truth:[k1,k2],peaks,correct:peaks[0]===k1&&peaks[1]===k2});
    }
  }
  return {id:"G02",synthetic:true,N,rows,summary:[0,0.5,2,5].map(noise=>({noise,total:rows.filter(r=>r.noise===noise).length,correct:rows.filter(r=>r.noise===noise&&r.correct).length}))};
}

console.log(JSON.stringify({G01:experiment(),G02:spectralExperiment()},null,2));

