#!/usr/bin/env python3
"""G22: screen satellite catalogues for low-order period commensurabilities."""
import argparse
import csv
import itertools
import json
import math
from pathlib import Path

def load_catalog(path):
    rows=list(csv.DictReader(Path(path).open(newline="",encoding="utf-8")))
    out=[]; seen=set()
    for r in rows:
        x={"primary":r["primary"].strip(),"body":r["body"].strip(),
           "semi_major_axis_1000km":float(r["semi_major_axis_1000km"]),
           "period_days":float(r["period_days"]),"source_id":r["source_id"].strip()}
        if not x["primary"] or not x["body"] or x["period_days"]<=0 or x["semi_major_axis_1000km"]<=0:
            raise ValueError("invalid orbital catalogue record")
        k=(x["primary"],x["body"])
        if k in seen: raise ValueError("duplicate body in primary group: "+str(k))
        seen.add(k);out.append(x)
    return out

def best_small_ratio(value,max_term=8):
    if value<=1 or max_term<2: return None
    best=None
    for q in range(1,max_term+1):
        for p in range(q+1,max_term+1):
            if math.gcd(p,q)!=1: continue
            target=p/q;err=abs(value-target)/target
            c={"p":p,"q":q,"ratio":target,"relative_error":err}
            if best is None or (err,p+q,q)<(best["relative_error"],best["p"]+best["q"],best["q"]):best=c
    return best

def scan_pairs(bodies,max_term=8,tolerance=.01):
    groups={}
    for x in bodies:groups.setdefault(x["primary"],[]).append(x)
    result=[]
    for primary,items in groups.items():
        ordered=sorted(items,key=lambda x:x["semi_major_axis_1000km"])
        for inner,outer in itertools.combinations(ordered,2):
            ratio=outer["period_days"]/inner["period_days"];b=best_small_ratio(ratio,max_term)
            if b and b["relative_error"]<=tolerance:
                result.append({"primary":primary,"inner_body":inner["body"],"outer_body":outer["body"],
                    "inner_period_days":inner["period_days"],"outer_period_days":outer["period_days"],
                    "period_ratio_outer_over_inner":ratio,"candidate_ratio":str(b["p"])+":"+str(b["q"]),
                    "candidate_fraction":[b["p"],b["q"]],"relative_error":b["relative_error"],
                    "relative_error_percent":b["relative_error"]*100,
                    "source_ids":sorted({inner["source_id"],outer["source_id"]}),
                    "classification":"period_commensurability_candidate_only"})
    return sorted(result,key=lambda x:(x["primary"],x["relative_error"],x["inner_body"],x["outer_body"]))

def scan_laplace_triplets(bodies,tolerance=.01):
    groups={}
    for x in bodies:groups.setdefault(x["primary"],[]).append(x)
    result=[]
    for primary,items in groups.items():
        ordered=sorted(items,key=lambda x:x["semi_major_axis_1000km"])
        for a,b,c in itertools.combinations(ordered,3):
            n1,n2,n3=(1/x["period_days"] for x in (a,b,c))
            det=n1-3*n2+2*n3;rel=det/n2
            if abs(rel)<=tolerance:
                result.append({"primary":primary,"ordered_bodies":[a["body"],b["body"],c["body"]],
                    "mean_motion_per_day":[n1,n2,n3],"laplace_combination_cycles_per_day":det,
                    "relative_detuning_normalized_by_middle_mean_motion":rel,
                    "absolute_relative_detuning":abs(rel),
                    "classification":"laplace_type_period_detuning_candidate_not_dynamical_confirmation",
                    "source_ids":sorted({a["source_id"],b["source_id"],c["source_id"]})})
    return sorted(result,key=lambda x:(x["primary"],x["absolute_relative_detuning"]))

def analyze(catalog,provenance,max_term=8,tolerance=.01,triple_tolerance=.01):
    pairs=scan_pairs(catalog,max_term,tolerance);triples=scan_laplace_triplets(catalog,triple_tolerance)
    return {"experiment":"LOGOS G22 — low-order orbital-period commensurability scan",
      "status":"executed_on_curated_source_backed_satellite_catalog","catalog_records":len(catalog),
      "primary_systems":sorted({x["primary"] for x in catalog}),
      "pair_scan":{"max_numerator_and_denominator":max_term,"relative_error_tolerance":tolerance,"candidate_count":len(pairs),"candidates":pairs},
      "three_body_scan":{"combination":"n_inner - 3*n_middle + 2*n_outer","normalized_detuning_tolerance":triple_tolerance,"candidate_count":len(triples),"candidates":triples},
      "data_provenance":provenance,
      "interpretation_limits":[
        "A near-integer period ratio is a commensurability candidate, not proof of a dynamical mean-motion resonance.",
        "Dynamical confirmation needs resonant-angle time series, libration/circulation analysis and often N-body or phase-space/separatrix analysis.",
        "A small Laplace-type frequency detuning does not prove libration of the corresponding angle.",
        "The included catalogue is a curated 18-object subset, not a census of satellites or exoplanets.",
        "Source-reported precision is retained; the computation does not create additional significant figures."]}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--catalog",default="experiments/G22-period-catalog.csv")
    p.add_argument("--provenance",default="experiments/G22-data-provenance.json")
    p.add_argument("--max-term",type=int,default=8)
    p.add_argument("--tolerance-percent",type=float,default=1.0)
    p.add_argument("--triple-tolerance-percent",type=float,default=1.0)
    p.add_argument("--output",default="experiments/G22-results.json")
    a=p.parse_args()
    if a.max_term<2 or a.tolerance_percent<0 or a.triple_tolerance_percent<0:p.error("invalid search parameters")
    data=load_catalog(a.catalog);prov=json.loads(Path(a.provenance).read_text(encoding="utf-8"))
    r=analyze(data,prov,a.max_term,a.tolerance_percent/100,a.triple_tolerance_percent/100)
    Path(a.output).write_text(json.dumps(r,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"catalog_records":r["catalog_records"],"pair_candidates":r["pair_scan"]["candidate_count"],"three_body_candidates":r["three_body_scan"]["candidate_count"]},indent=2))

if __name__=="__main__":main()
