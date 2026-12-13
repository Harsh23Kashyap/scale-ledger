import gzip,json,subprocess,sys,time,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
 dest=ROOT/'results'/sys.argv[1];dest.mkdir(parents=True,exist_ok=False)
 cohort=json.loads((ROOT/'inputs/cohort.json').read_text());exe=ROOT/'qa/native-pack';started=time.time();timings=[]
 for case in cohort['cases']:
  records=[]
  for k in cohort['scales']:
   text=f"{case['count']} {k}\n"
   for c in case['charts']:text+=f"{len(c['uv'])} {len(c['indices'])}\n"+' '.join(str(v) for uv in c['uv'] for v in uv)+'\n'+' '.join(map(str,c['indices']))+'\n'
   before=time.perf_counter();r=subprocess.run([str(exe)],input=text,text=True,capture_output=True,check=True,timeout=120);elapsed=time.perf_counter()-before
   record={'case':case['id'],'k':k,**json.loads(r.stdout)};records.append(record);timings.append({'case':case['id'],'k':k,'wall_seconds':elapsed})
  with (dest/(case['id']+'.json.gz')).open('wb') as raw:
   with gzip.GzipFile(filename='',mode='wb',fileobj=raw,mtime=0) as f:f.write((json.dumps(records,separators=(',',':'))+'\n').encode())
  print(case['id'],len(records),'saved',flush=True)
 (dest/'timing.json').write_text(json.dumps({'elapsed_seconds':time.time()-started,'calls':timings},indent=2)+'\n')
 (dest/'COMPLETE.json').write_text(json.dumps({'cases':len(cohort['cases']),'native_calls':len(timings),'input_sha256':hashlib.sha256((ROOT/'inputs/cohort.json').read_bytes()).hexdigest()},indent=2)+'\n')
if __name__=='__main__':main()
