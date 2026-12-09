// G03: exact affine-conjugacy and non-identifiability, no model/API.
import {pathToFileURL} from 'node:url';
export function experiment(){
 const pairs=[{a:2,b:3},{a:-3,b:7},{a:5,b:-2}];
 const f=x=>x*x+1;
 const rows=[];
 for(const {a,b} of pairs){const h=x=>a*x+b;for(let x=-5;x<=5;x++){const y=h(x);const left=h(f(x));const right=(y-b)*(y-b)/a+a+b;rows.push({a,b,x,y,left,right,exact:left===right});}}
 const observed=[-2,-1,0,1,2];
 const alternative=x=>f(x)+observed.reduce((p,z)=>p*(x-z),1);
 const alias=Array.from({length:11},(_,i)=>i-5).map(x=>({x,observed:observed.includes(x),f:f(x),g:alternative(x),same:f(x)===alternative(x)}));
 return {id:'G03',synthetic:true,rows,alias,summary:{conjugacyChecks:rows.length,exact:rows.filter(r=>r.exact).length,observedAgreement:alias.filter(r=>r.observed&&r.same).length,unobservedDisagreement:alias.filter(r=>!r.observed&&!r.same).length}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(experiment(),null,2));
