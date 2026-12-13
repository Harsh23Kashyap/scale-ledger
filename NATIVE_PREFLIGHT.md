# Native baseline preflight

The separate two-rectangle fixture compiled with Apple Clang 21 on arm64 macOS. It calls AddUvMesh, ComputeCharts and PackCharts on a fresh atlas, with resolution 128, padding 1, bilinear padding enabled, chart rotation enabled and rotation-to-axis disabled. No study cohort was evaluated.

Two fresh processes produced byte-identical output. Requested rectangle edges of 25.5 and 16.5 texels became 26 and 17 texels. An intentionally oversized 240-texel edge was reduced to 127 texels despite maxChartSize remaining zero. This confirms that a successful single-atlas result alone cannot certify that requested scale was retained. The study must prevent this size cap and disclose native integer extent rounding.

The fixture is authored locally. Xatlas revision f700c7790aaa030e794b52ba7791a05c085faf0c is the referenced baseline, not TABI code. Its README and MIT license were read fully; selected packing/RNG/API implementation blocks were inspected. The entire implementation was not read. Raw outputs and the independent numerical assertion report are in qa/native-preflight-*.json. No TABI algorithm, original benchmark or GPU timing has been reproduced.
