"""Author connected polyomino charts without looking at packing outcomes."""
import hashlib,json,random
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SHAPES={
 'rectangle':[(x,y) for x in range(4) for y in range(3)],
 'elbow':[(x,y) for x in range(5) for y in range(5) if x<2 or y<2],
 'tee':[(x,y) for x in range(5) for y in range(5) if y>=3 or 1<=x<=2],
 'cup':[(x,y) for x in range(5) for y in range(5) if x==0 or x==4 or y<2],
 'stair':[(x,y) for x in range(5) for y in range(5) if x<=y<=x+2],
 'ring':[(x,y) for x in range(5) for y in range(5) if x in (0,4) or y in (0,4)]}
def mesh(cells,sx,sy,flip):
 coords=sorted({(x+dx,y+dy) for x,y in cells for dx,dy in [(0,0),(1,0),(1,1),(0,1)]})
 lookup={p:i for i,p in enumerate(coords)};tri=[]
 for x,y in sorted(cells):
  a,b,c,d=[lookup[p] for p in [(x,y),(x+1,y),(x+1,y+1),(x,y+1)]];tri += [a,b,c,a,c,d]
 uv=[[round((y if flip else x)*sx,6),round((x if flip else y)*sy,6)] for x,y in coords]
 return {'uv':uv,'indices':tri}
def main():
 cases=[]
 for family in SHAPES:
  for count in (16,24,32,40):
   for variant in (0,1):
    ident=f'{family}-{count}-{variant}';seed=int.from_bytes(hashlib.sha256(('scale-ledger-v1/'+ident).encode()).digest()[:8],'big');rng=random.Random(seed);charts=[]
    for i in range(count):
     shape=family if variant==0 else rng.choice(list(SHAPES));sx=rng.choice((.75,1,1.25,1.5));sy=rng.choice((.75,1,1.25,1.5));m=mesh(SHAPES[shape],sx,sy,bool(rng.randrange(2)));charts.append({'shape':shape,**m})
    cases.append({'id':ident,'family':family,'count':count,'variant':variant,'charts':charts})
 document={'schema':1,'authored_not_paper_assets':True,'cases':cases,'scales':list(range(1,65)),'resolution':128,'base_texels_per_unit':6,'padding':1}
 dest=ROOT/'inputs/cohort.json';dest.parent.mkdir(exist_ok=True);dest.write_text(json.dumps(document,separators=(',',':'))+'\n');print(len(cases),'cases',sum(x['count'] for x in cases),'charts')
if __name__=='__main__':main()
