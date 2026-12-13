import hashlib,json,gzip
from pathlib import Path
R=Path(__file__).resolve().parent
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
seal=json.loads((R/'SCIENTIFIC_SEAL.json').read_text())
for p,h in seal.items():assert sha(R/p)==h,p
manifest=json.loads((R/'WEBSITE_RELEASE.json').read_text())
assert manifest=={str(p.relative_to(R)):sha(p) for p in (R/'website').rglob('*') if p.is_file()}
study=json.loads((R/'website/study.json').read_text());source=json.loads((R/'results/first/independent-check.json').read_text())
assert study['summary']==json.loads((R/'results/first/summary.json').read_text())
for row,raw in zip(study['rows'],source['rows']):
 assert all(row[k]==v for k,v in raw.items())
 p=R/'results/first'/(row['case']+'.json.gz');projection=R/'website/data'/p.name
 assert p.read_bytes()==projection.read_bytes()
 assert row['source_sha256']==sha(p)
 assert len(json.loads(gzip.decompress(projection.read_bytes())))==64
assert len(study['rows'])==48
print(json.dumps({'passed':True,'science_seals':len(seal),'runtime_files':len(manifest),'native_records':3072}))
