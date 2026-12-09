"""G14: a small PMLB evaluation, not the official SRBench protocol."""
import csv, gzip, hashlib, io, json, math, pathlib, sys, time, urllib.request
import numpy as np
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import Ridge
from sklearn.ensemble import ExtraTreesRegressor
from sklearn.pipeline import make_pipeline

ROOT = pathlib.Path(__file__).resolve().parent
manifest = json.loads((ROOT/'G14-inputs.json').read_text())
def get_data(item):
    url = item['url']
    with urllib.request.urlopen(url, timeout=90) as f:
        raw = f.read()
    assert hashlib.sha256(raw).hexdigest() == item['sha256'], item['id']
    rd = csv.DictReader(io.StringIO(gzip.decompress(raw).decode()), delimiter='\t')
    assert 'target' in rd.fieldnames
    names = [n for n in rd.fieldnames if n != 'target']
    rows = np.array([[float(row[n]) for n in names+['target']] for row in rd])
    assert np.isfinite(rows).all()
    return rows[:,:-1],rows[:,-1],names
def features(x):
    # Common fixed grammar for every dataset, no formula metadata.
    v=[]; labels=[]
    def add(a,n):
        v.append(np.nan_to_num(a,nan=0,posinf=1e10,neginf=-1e10).clip(-1e10,1e10));labels.append(n)
    for i in range(x.shape[1]):
        z=x[:,i]
        for fn,name in [(lambda z:z,'x'),(lambda z:z*z,'square'),(lambda z:z**3,'cube'),(np.sin,'sin'),(np.cos,'cos'),(lambda z:np.sqrt(abs(z)),'sqrtabs'),(lambda z:np.log(np.maximum(abs(z),1e-9)),'logabs'),(lambda z:np.exp(-z*z/2),'exp(-square/2)'),(lambda z:z/(z*z+1e-12),'reciprocal')]:
            add(fn(z),f'{name}({i})')
        for j in range(i):
            a=x[:,j];b=z
            for val,n in [(a*b,'product'),(a-b,'difference'),(a+b,'sum'),(a*b/(b*b+1e-12),'ratio'),(a*b/(a*a+1e-12),'reverse_ratio'),((a-b)**2,'squared_difference')]:
                add(val,f'{n}({j},{i})')
    return np.column_stack(v),labels
def mse(a,b):return float(np.mean((a-b)**2))
def run():
    records=[]
    for item in manifest['datasets']:
        X,y,names=get_data(item)
        for seed in [202,203,204]:
            rng=np.random.default_rng(seed);ix=rng.permutation(len(y));tr,va,te=ix[:512],ix[512:1024],ix[1024:3072]
            denom=max(float(np.var(y[te])),1e-30)
            for method in ['linear','polynomial2','extra_trees','grammar_greedy']:
                start=time.perf_counter()
                if method=='grammar_greedy':
                    ft,labels=features(X[tr]);fv,_=features(X[va]);fe,_=features(X[te]);mu=ft.mean(0);sd=np.maximum(ft.std(0),1e-12);ft=(ft-mu)/sd;fv=(fv-mu)/sd;fe=(fe-mu)/sd
                    chosen=[];best=None;res=y[tr]-np.mean(y[tr]);work=0
                    for k in range(1,9):
                        score=np.abs(ft.T@res);work+=ft.size;score[chosen]=-1;chosen.append(int(np.argmax(score)))
                        design=np.column_stack([np.ones(len(tr)),ft[:,chosen]])
                        b=np.linalg.lstsq(design,y[tr],rcond=1e-10)[0];res=y[tr]-design@b
                        pred=np.column_stack([np.ones(len(va)),fv[:,chosen]])@b
                        loss=mse(pred,y[va])
                        if best is None or loss<best[0]:best=(loss,chosen.copy(),b.copy())
                    loss,selected,b=best;pred=np.column_stack([np.ones(len(te)),fe[:,selected]])@b;size=len(selected);detail={'features':[labels[j] for j in selected],'scaled_coefficients':b.tolist(),'acquisition_feature_dot_products':work}
                else:
                    options=[]
                    for alpha in ([.0001,.01,1] if method!='extra_trees' else [3,8,20]):
                        if method=='linear':model=make_pipeline(StandardScaler(),Ridge(alpha=alpha))
                        elif method=='polynomial2':model=make_pipeline(PolynomialFeatures(2,include_bias=False),StandardScaler(),Ridge(alpha=alpha))
                        else:model=ExtraTreesRegressor(n_estimators=48,min_samples_leaf=alpha,random_state=seed,n_jobs=1)
                        model.fit(X[tr],y[tr]);options.append((mse(model.predict(X[va]),y[va]),alpha,model))
                    loss,alpha,model=min(options,key=lambda x:x[0]);pred=model.predict(X[te]);size=None;detail={'parameter':alpha}
                row={'dataset':item['id'],'seed':seed,'method':method,'n_source':len(y),'n_train':len(tr),'n_validation':len(va),'n_test':len(te),'nrmse':math.sqrt(mse(pred,y[te])/denom),'r2':1-mse(pred,y[te])/denom,'validation_mse':loss,'terms':size,'seconds':time.perf_counter()-start,'detail':detail}
                records.append(row)
            print('G14_RESULT '+json.dumps({'dataset':item['id'],'seed':seed,'metrics':{r['method']:r['nrmse'] for r in records[-4:]}}),flush=True)
    out={'schema':'logos.pmlb-pilot.v1','rows':records,'scope':'Six externally authored synthetic PMLB Feynman datasets, three splits; not official SRBench, known public task families, fixed same-author grammar, prediction not symbolic equivalence.'}
    pathlib.Path(sys.argv[1]).write_text(json.dumps(out,indent=2))
    print('G14_SUMMARY '+json.dumps({'n':len(records),'mean_nrmse':{m:float(np.mean([r['nrmse'] for r in records if r['method']==m])) for m in ['linear','polynomial2','extra_trees','grammar_greedy']},'grammar_wins':sum(min(records[i:i+4],key=lambda r:r['nrmse'])['method']=='grammar_greedy' for i in range(0,len(records),4))}),flush=True)
if __name__=='__main__':run()

