#include "../author-code-xatlas/source/xatlas/xatlas.h"
#include <iostream>
#include <iomanip>
#include <vector>
#include <cmath>
int main(){
 xatlas::SetPrint(nullptr,false);unsigned n,k;
 if(!(std::cin>>n>>k)||!n||k<1||k>64)return 2;
 auto *atlas=xatlas::Create();
 for(unsigned m=0;m<n;m++){
  unsigned nv,ni;std::cin>>nv>>ni;std::vector<float>uv(2*nv);std::vector<unsigned>idx(ni);
  for(auto &x:uv)std::cin>>x;for(auto &x:idx)std::cin>>x;
  xatlas::UvMeshDecl d;d.vertexUvData=uv.data();d.vertexCount=nv;d.vertexStride=2*sizeof(float);d.indexData=idx.data();d.indexCount=ni;d.indexFormat=xatlas::IndexFormat::UInt32;
  if(!std::cin||xatlas::AddUvMesh(atlas,d)!=xatlas::AddMeshError::Success)return 3;
 }
 xatlas::ComputeCharts(atlas);xatlas::PackOptions p;p.resolution=128;p.texelsPerUnit=6.0f*k/64;p.padding=1;p.rotateChartsToAxis=false;p.rotateCharts=true;
 xatlas::PackCharts(atlas,p);
 std::cout<<std::setprecision(9)<<"{\"width\":"<<atlas->width<<",\"height\":"<<atlas->height<<",\"atlas_count\":"<<atlas->atlasCount<<",\"chart_count\":"<<atlas->chartCount<<",\"meshes\":[";
 for(unsigned m=0;m<atlas->meshCount;m++){
  if(m)std::cout<<",";auto &mesh=atlas->meshes[m];std::cout<<"{\"chart_count\":"<<mesh.chartCount<<",\"vertices\":[";
  for(unsigned v=0;v<mesh.vertexCount;v++){if(v)std::cout<<",";auto &q=mesh.vertexArray[v];std::cout<<"{\"xref\":"<<q.xref<<",\"atlas\":"<<q.atlasIndex<<",\"chart\":"<<q.chartIndex<<",\"uv\":["<<q.uv[0]<<","<<q.uv[1]<<"]}";}
  std::cout<<"],\"indices\":[";for(unsigned i=0;i<mesh.indexCount;i++){if(i)std::cout<<",";std::cout<<mesh.indexArray[i];}std::cout<<"]}";
 }
 std::cout<<"]}\n";xatlas::Destroy(atlas);
}
