"""Reconstruct searches independently from saved native meshes and full traces."""
import gzip,json,math,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def policies(trace):
 good={i+1 for i,x in enumerate(trace) if x};lo,hi,best=1,64,0;seen=[]
 while lo<=hi:
  mid=(lo+hi)//2;seen.append(mid)
  if mid in good:best=mid;lo=mid+1
  else:hi=mid-1
 certified=list(seen);certbest=best
 for k in range(64,best,-1):
  if k not in certified:certified.append(k)
  if k in good:certbest=k;break
 desc=[];dbest=0
 for k in range(64,0,-1):
  desc.append(k)
  if k in good:dbest=k;break
 oracle=max(good,default=0);assert certbest==dbest==oracle
 return {'binary_best':best,'certified_best':certbest,'complete_best':oracle,'binary_queries':seen,'certified_queries':certified,'descending_queries':desc,'monotonicity_violation':any(not trace[i] and any(trace[i+1:]) for i in range(63))}
def main():
 dest=ROOT/'results'/sys.argv[1];cohort=json.loads((ROOT/'inputs/cohort.json').read_text());rows=[]
 assert json.loads((dest/'COMPLETE.json').read_text())['native_calls']==3072
 for case in cohort['cases']:
  records=json.loads(gzip.decompress((dest/(case['id']+'.json.gz')).read_bytes()));assert [r['k'] for r in records]==list(range(1,65));trace=[]
  for r in records:
   assert r['case']==case['id'];assert r['width']==r['height']==128;assert len(r['meshes'])==r['chart_count']==case['count'];assert r['atlas_count']>=1
   for original,m in zip(case['charts'],r['meshes']):
    assert m['chart_count']==1;vertices=m['vertices'];assert {v['xref'] for v in vertices}==set(range(len(original['uv'])));assert len(m['indices'])==len(original['indices']);assert all(0<=i<len(vertices) for i in m['indices'])
    assert all(0<=v['atlas']<r['atlas_count'] and v['chart']>=0 and all(math.isfinite(x) and -.0001<=x<=128.0001 for x in v['uv']) for v in vertices)
    for i in range(0,len(m['indices']),3):assert [vertices[j]['xref'] for j in m['indices'][i:i+3]]==original['indices'][i:i+3]
   trace.append(r['atlas_count']==1)
  rows.append({'case':case['id'],'family':case['family'],'feasible':trace,**policies(trace)})
 report={'status':'passed','cases':48,'native_outputs_checked':3072,'scope':'Structural, source-index, finite-coordinate and fixed-bounds validation; not a continuous gutter or overlap certificate','rows':rows}
 (dest/'independent-check.json').write_text(json.dumps(report,indent=2)+'\n');print('passed48cases3072native outputs',flush=True)
if __name__=='__main__':main()
