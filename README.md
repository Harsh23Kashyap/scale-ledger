# Scale Ledger

Inspect the scales a heuristic packing search skips.

[Interactive inspector](https://harsh23kashyap.github.io/scale-ledger/) · [TABI paper](https://arxiv.org/abs/2602.07782) · [Native Xatlas](https://github.com/jpcy/xatlas)

## Finding

On 48 authored chart sets, a specified binary search missed the largest feasible scale in 5 cases. Seven traces were non-monotone. Checking skipped higher scales recovered the complete answer, but averaged 25.98 queries versus 23.69 for the stronger simple descending control. Binary alone averaged 6.02, complete search 64. Mean recovered scale step 0.2292/64; descriptive six-family bootstrap 95% interval [0.0833, 0.3750]. Five gains, zero losses, 43 ties. Certification matches complete quality by construction, not through a new packing algorithm.

Each first/fresh run executed 3,072 native packings. The independent checker passed both. All 51 scientific result files are byte-identical; wall timing logs are separate. See PROTOCOL.md, FREEZE.json, REPRODUCTION.json and results/.

## Scope

Motivated by the Xatlas binary-search baseline described in TABI (Gu, Vining and Sheffer, 2026). The full 22-page manuscript and appendices were read. The authors' exact search implementation and TABI GPU source were unavailable. This is not their benchmark reproduction or a correction to their reported results. No original paper models are redistributed.

Native rounding changes chart extents; all authored charts stay below the separately verified automatic shrink cap. Structural/bounds/source-index checks do not certify continuous gutter geometry or a no-overlap theorem. Query counts are replay counts, not measured runtime. Six authored families do not support a natural-task population claim.

## Reproduce

Python 3.12+ and C++11 compiler; no Python third-party packages needed.

Obtain the MIT native baseline separately:

```sh
git clone https://github.com/jpcy/xatlas author-code-xatlas
git -C author-code-xatlas checkout f700c7790aaa030e794b52ba7791a05c085faf0c
mkdir -p qa
clang++ -std=c++11 -O2 -pthread analysis/pack.cpp author-code-xatlas/source/xatlas/xatlas.cpp -o qa/native-pack
python3 analysis/run_study.py reproduction
python3 analysis/check_study.py reproduction
python3 analysis/summarize.py reproduction
```

The destination must not already exist. Keep saved first/fresh evidence intact. Native source hashes are in FREEZE.json; the external checkout is not bundled. Compiler/platform differences may change native heuristic results; the saved finding is for the recorded arm64 macOS environment.

```sh
python3 verify_release.py
python3 -m http.server 8000 --directory website
```

Open localhost:8000. Browser requires DecompressionStream and WebCrypto (HTTPS or localhost). Data loads per case, with a three-case cache. Notes remain local and export with the exact record and source hash. The browser replays saved results, not a live packer.

## Provenance and licence

Own source and authored charts: MIT, see LICENSE. Xatlas source is obtained separately under its upstream MIT licence. TABI manuscript remains with its authors/publisher; no paper PDF/figures, copied models or profile pages are included. Private execution-history IDs document local pre-execution commits; the public repository is a reviewed snapshot.
