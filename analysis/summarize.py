import json,random,statistics,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
 dest=ROOT/'results'/sys.argv[1];rows=json.loads((dest/'independent-check.json').read_text())['rows'];families=sorted({r['family'] for r in rows});groups={f:[r for r in rows if r['family']==f] for f in families};rng=random.Random(20261213);boots=[]
 for _ in range(10000):
  sample=[r for f in rng.choices(families,k=len(families)) for r in groups[f]];boots.append(statistics.mean(r['certified_best']-r['binary_best'] for r in sample))
 boots.sort();delta=[r['certified_best']-r['binary_best'] for r in rows]
 out={'cases':48,'native_calls':3072,'primary_mean_k_gain':statistics.mean(delta),'descriptive_family_bootstrap_95pct':[boots[249],boots[9749]],'binary_miss_cases':sum(d>0 for d in delta),'gains':sum(d>0 for d in delta),'losses':sum(d<0 for d in delta),'ties':sum(d==0 for d in delta),'monotonicity_violation_cases':sum(r['monotonicity_violation'] for r in rows),'mean_queries':{p:statistics.mean(len(r[p+'_queries']) for r in rows) for p in ('binary','certified','descending')},'complete_queries':64,'scope':'Authored native-baseline diagnostic; certification equals complete quality by construction; query counts are replay counts, not measured runtime'}
 (dest/'summary.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
if __name__=='__main__':main()
