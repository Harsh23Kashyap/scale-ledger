#include "../author-code-xatlas/source/xatlas/xatlas.h"
#include <cstdio>
#include <cstdlib>
#include <vector>
// Separate authored API fixture, not a study cohort or paper asset.
int main(int argc, char **argv) {
  const float density = argc > 1 ? std::atof(argv[1]) : 6.0f;
  const float side = argc > 2 ? std::atof(argv[2]) : 4.25f;
  xatlas::SetPrint(nullptr, false);
  auto *atlas = xatlas::Create();
  std::vector<float> uv{0,0,side,0,side,2.75f,0,2.75f};
  std::vector<unsigned> indices{0,1,2,0,2,3};
  for (int i=0;i<2;i++) {
    xatlas::UvMeshDecl mesh;
    mesh.vertexUvData=uv.data();mesh.vertexCount=4;mesh.vertexStride=2*sizeof(float);
    mesh.indexData=indices.data();mesh.indexCount=6;mesh.indexFormat=xatlas::IndexFormat::UInt32;
    if (xatlas::AddUvMesh(atlas,mesh)!=xatlas::AddMeshError::Success) return 2;
  }
  xatlas::ComputeCharts(atlas);
  xatlas::PackOptions options;
  options.resolution=128;options.texelsPerUnit=density;options.padding=1;
  options.rotateChartsToAxis=false;options.rotateCharts=true;options.createImage=true;
  xatlas::PackCharts(atlas,options);
  std::printf("{\"width\":%u,\"height\":%u,\"atlas_count\":%u,\"chart_count\":%u,\"meshes\":[",atlas->width,atlas->height,atlas->atlasCount,atlas->chartCount);
  for(unsigned m=0;m<atlas->meshCount;m++) {
    if(m)std::printf(","); const auto &mesh=atlas->meshes[m];
    std::printf("{\"charts\":%u,\"vertices\":[",mesh.chartCount);
    for(unsigned v=0;v<mesh.vertexCount;v++) {
      if(v)std::printf(",");const auto &p=mesh.vertexArray[v];
      std::printf("{\"xref\":%u,\"atlas\":%d,\"chart\":%d,\"uv\":[%.9g,%.9g]}",p.xref,p.atlasIndex,p.chartIndex,p.uv[0],p.uv[1]);
    }
    std::printf("]}");
  }
  std::printf("]}\n");xatlas::Destroy(atlas);
}
