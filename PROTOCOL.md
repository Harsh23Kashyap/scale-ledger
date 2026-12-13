# Scale Ledger: prospective native packing search audit

## Question and scope

TABI (Gu, Vining and Sheffer, arXiv2602.07782v1, fully read) evaluates 64 scales and describes an Xatlas baseline using binary search. Does a specified native Xatlas heuristic configuration exhibit monotone single-atlas feasibility over 64 discrete requested scales on an authored chart suite? What quality and query-count tradeoff results from checking candidates skipped by binary search?

This is an audit of a referenced baseline component, not a TABI implementation, original benchmark reproduction, paper-result correction, new packing algorithm or GPU performance comparison. The authors' exact Xatlas search implementation was unavailable. The binary algorithm below is ours and only paper-motivated.

## Frozen cohort

48 cases: six connected polyomino shape families × four chart counts (16/24/32/40) × homogeneous/mixed variants. A SHA256-derived deterministic seed selects scales and transposes before any packing. Meshes are authored, share vertices within each chart and contain no copied paper models. Family is the prespecified resampling cluster (six clusters, limited population inference). Inputs include holes and concavities. No cases removed after outcomes. Each chart dimension is at most 7.5 input units, hence at most45 requested texels; this is below the native127-texel cap verified in a separate fixture.

## Native configuration and outcomes

Pinned Xatlas f700c7790aaa030e794b52ba7791a05c085faf0c; fresh Atlas per case/scale. AddUvMesh per chart, ComputeCharts, then PackCharts. Resolution128; requested texelsPerUnit=6*k/64 for k1..64. Padding1, bilineartrue, blockAlignfalse, bruteForcefalse, createImagefalse, rotateChartsToAxisfalse, rotateChartstrue, maxChartSize0. Native integer extent rounding remains and is disclosed; requested scale is not exact uniform final geometry. Retain every output vertex/xref/atlas and triangle index. Successful native feasibility means atlasCount1 with all input charts represented; independent checks must validate structure, finite coordinates and bounds. This does not certify a continuous geometric gutter or no-overlap theorem. Native packer raster padding is not equated with TABI's gutter implementation.

## Search policies, fixed before outcomes

Evaluate all3072case/scale combinations once to obtain the full reference trace. Report actual execution timing separately, never use replay query counts as measured runtime.

Binary: lo1,hi64,best0; while lo<=hi query floor((lo+hi)/2); feasible moves lo=mid+1 and best=mid; infeasible moves hi=mid-1. Unqueried scales are not inferred to be verified.

Certified descending: run binary, then query every previously unqueried scale from64 down to best+1; stop at first feasible (or retain best). This matches complete-search best by construction, not learned or novel quality improvement. Count unique queried candidates. Complete control queries64. Report largest feasible scale0 when none succeeds. Also report descending-from64 alone as an established strong query-count control.

Primary: mean certified-minus-binary largest feasible k, including all48cases; count cases where binary misses the complete maximum. Secondary: monotonicity violation cases (some infeasible k below later feasible k), scale/64 differences, query counts for all four policies and paired gains/losses/ties. No fabricated positive outcome: zero misses is valid. Bootstrap10000 family-cluster draws with replacement, seed20261213, for mean paired k difference; six authored clusters provide descriptive uncertainty only, not a natural-task claim.

## Integrity and reproduction

Freeze this protocol, generator, full cohort, native revision, runner and independent checker before study execution. Separate small authored API preflight is excluded. Independent checker reconstructs search sequences from raw outputs, checks all meshes/indices/xrefs/coordinates and recomputes summary. Fresh full native run uses unchanged inputs and executable source; compare raw scientific output bytes. Preserve failures, no opportunistic reruns or case tuning. Publish negative cases and all scientific raw outputs. Browser application replays saved results and supports review/export; it does not run Xatlas or certify arbitrary uploads.
