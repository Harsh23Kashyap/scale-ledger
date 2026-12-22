"use strict";
const $ = (id) => document.getElementById(id);
let study,
  row,
  records,
  policy = "binary",
  k = 55,
  position = 0,
  timer = null,
  generation = 0;
const cache = new Map(),
  notes = new Map();
const colors = [
  "#b78da8",
  "#8caac1",
  "#b7ba8d",
  "#baa48b",
  "#a49ac1",
  "#87b3a6",
  "#b5a0a4",
  "#8f9fae",
];
const descriptions = {
  binary:
    "Binary assumes lower scales are feasible. Its final answer may miss a later feasible island.",
  certified:
    "Binary first, then inspect unqueried higher scales downward. Complete quality by construction.",
  descending:
    "Start at 64 and stop at the first feasible scale. A strong, simpler control.",
  complete:
    "Inspect all 64 candidates. The full saved trace is the reference control.",
};
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Replay queries";
  $("play").setAttribute("aria-pressed", "false");
}
function queries() {
  return policy === "complete"
    ? Array.from({ length: 64 }, (_, i) => i + 1)
    : row[policy + "_queries"];
}
function storageKey() {
  return "scale-ledger-note/" + row.case;
}
function readNote() {
  if (notes.has(storageKey())) return notes.get(storageKey());
  try {
    return localStorage.getItem(storageKey()) || "";
  } catch {
    return "";
  }
}
function listCases() {
  if (!study) return;
  const list = study.rows.filter(
    (r) =>
      ($("family").value === "all" || r.family === $("family").value) &&
      ($("filter").value === "all" ||
        ($("filter").value === "miss"
          ? r.binary_best < r.complete_best
          : r.monotonicity_violation)),
  );
  $("cases").replaceChildren();
  for (const r of list) {
    const b = document.createElement("button");
    b.textContent = r.family + " · " + r.count + " charts";
    const small = document.createElement("small");
    small.textContent =
      (r.variant ? "Mixed" : "Same shape") +
      " · " +
      r.binary_best +
      " → " +
      r.complete_best;
    b.append(small);
    b.setAttribute(
      "aria-label",
      r.case + ", binary " + r.binary_best + ", complete " + r.complete_best,
    );
    b.setAttribute("aria-pressed", String(r === row));
    b.onclick = () => loadCase(r);
    $("cases").append(b);
  }
  $("case-count").textContent = list.length + " cases";
  if (!list.length) {
    generation++;
    stop();
    $("retry").hidden = true;
    $("case-title").textContent = "No case selected";
    records = null;
    row = null;
    $("loaded").hidden = true;
    $("review").disabled = $("export").disabled = true;
    $("status").textContent =
      "No cases match these filters. Change a filter to continue.";
  } else if (!list.includes(row)) loadCase(list[0]);
}
async function loadCase(next) {
  const token = ++generation;
  stop();
  row = next;
  records = null;
  position = 0;
  k = Math.max(1, row.complete_best);
  $("loaded").hidden = true;
  $("review").disabled = $("export").disabled = true;
  $("retry").hidden = true;
  $("case-title").textContent = row.case;
  $("status").textContent = "Loading saved native packings…";
  listCases();
  try {
    let saved = cache.get(next.case);
    if (!saved) {
      const response = await fetch("data/" + next.case + ".json.gz");
      if (!response.ok)
        throw Error("Saved data returned HTTP " + response.status);
      const bytes = await response.arrayBuffer();
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
        (x) => x.toString(16).padStart(2, "0"),
      ).join("");
      if (hash !== next.source_sha256)
        throw Error("Saved data hash does not match the study manifest");
      saved = JSON.parse(
        await new Response(
          new Blob([bytes])
            .stream()
            .pipeThrough(new DecompressionStream("gzip")),
        ).text(),
      );
      if (
        saved.length !== 64 ||
        saved.some((r, i) => r.case !== next.case || r.k !== i + 1)
      )
        throw Error("Saved trace is incomplete");
      cache.set(next.case, saved);
      if (cache.size > 3) cache.delete(cache.keys().next().value);
    }
    if (token !== generation) return;
    records = saved;
    $("loaded").hidden = false;
    $("review").disabled = $("export").disabled = false;
    $("status").textContent =
      "64 native packings verified against the saved source hash.";
    render();
  } catch (e) {
    if (token !== generation) return;
    $("status").textContent =
      e.message + ". Evidence is unavailable; retry to continue.";
    $("retry").hidden = false;
  }
}
function boundaryPath(mesh) {
  const edges = new Map();
  for (let i = 0; i < mesh.indices.length; i += 3)
    for (const [a, b] of [
      [mesh.indices[i], mesh.indices[i + 1]],
      [mesh.indices[i + 1], mesh.indices[i + 2]],
      [mesh.indices[i + 2], mesh.indices[i]],
    ]) {
      const key = [Math.min(a, b), Math.max(a, b)].join(":");
      if (edges.has(key)) edges.delete(key);
      else edges.set(key, [a, b]);
    }
  const outgoing = new Map();
  for (const [a, b] of edges.values()) {
    if (!outgoing.has(a)) outgoing.set(a, []);
    outgoing.get(a).push(b);
  }
  let d = "";
  let remaining = edges.size;
  while (remaining > 0) {
    const start = [...outgoing.entries()].find(([, v]) => v.length)?.[0];
    if (start === undefined) throw Error("Invalid boundary");
    let a = start;
    const p = mesh.vertices[a].uv;
    d += "M" + p[0] + "," + (128 - p[1]);
    do {
      const b = outgoing.get(a)?.pop();
      if (b === undefined) throw Error("Open chart boundary");
      remaining--;
      const q = mesh.vertices[b].uv;
      d += "L" + q[0] + "," + (128 - q[1]);
      a = b;
    } while (a !== start && remaining > 0);
    d += "Z";
  }
  return d;
}
function drawAtlas() {
  const r = records[k - 1],
    old = Number($("atlas").value) || 0;
  $("atlas").replaceChildren();
  for (let a = 0; a < r.atlas_count; a++) {
    const option = document.createElement("option");
    option.value = a;
    option.textContent = a + 1 + " of " + r.atlas_count;
    $("atlas").append(option);
  }
  $("atlas").value = Math.min(old, r.atlas_count - 1);
  drawPaths();
  $("scale").value = k;
  $("scale-label").textContent =
    k + "/64 · " + ((6 * k) / 64).toFixed(4) + " requested texels/unit";
  $("placement-detail").textContent =
    r.chart_count +
    " charts across " +
    r.atlas_count +
    " sub-atlas" +
    (r.atlas_count === 1 ? "" : "es") +
    ". Native rounded layout, 128 × 128 texels.";
}
function drawPaths() {
  if (!records) return;
  const r = records[k - 1],
    a = Number($("atlas").value),
    svg = $("atlas-svg");
  svg.replaceChildren();
  svg.setAttribute(
    "aria-label",
    row.case +
      ", scale " +
      k +
      " of64, sub-atlas " +
      (a + 1) +
      " of" +
      r.atlas_count,
  );
  r.meshes.forEach((m, i) => {
    if (m.vertices[0].atlas !== a) return;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", boundaryPath(m));
    p.setAttribute("fill", colors[i % colors.length]);
    const t = document.createElementNS("http://www.w3.org/2000/svg", "title");
    t.textContent = "Chart " + (i + 1);
    p.append(t);
    svg.append(p);
  });
}
function render() {
  if (!records) return;
  const q = queries(),
    visited = new Set(q.slice(0, position));
  document
    .querySelectorAll("[data-policy]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.policy === policy)),
    );
  $("policy-description").textContent = descriptions[policy];
  $("query-position").textContent = position + " / " + q.length + " queries";
  $("step").disabled = position >= q.length;
  $("play").disabled =
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    position >= q.length;
  $("play").title = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "Reduced motion: use Next query"
    : "";
  $("strip").replaceChildren();
  row.feasible.forEach((good, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    b.className = (good ? "good " : "") + (visited.has(i + 1) ? "queried" : "");
    b.setAttribute(
      "aria-label",
      "Scale " +
        (i + 1) +
        ": " +
        (good ? "one atlas" : "multiple atlases") +
        (visited.has(i + 1) ? ", queried" : ", not queried"),
    );
    b.setAttribute("aria-pressed", String(k === i + 1));
    b.onclick = () => {
      stop();
      k = i + 1;
      render();
    };
    $("strip").append(b);
  });
  drawAtlas();
  const url = new URL(location.href);
  url.searchParams.set("case", row.case);
  url.searchParams.set("k", k);
  url.searchParams.set("policy", policy);
  history.replaceState(null, "", url);
}
function step() {
  if (!records) return;
  const q = queries();
  if (position < q.length) {
    k = q[position++];
    render();
  }
  if (position >= q.length) stop();
}
function openNote() {
  if (!records) return;
  stop();
  $("note-context").textContent = row.case;
  $("note").value = readNote();
  $("ui-editor-modal").showModal();
  $("note").focus();
}
$("family").onchange = $("filter").onchange = () => {
  stop();
  listCases();
};
$("retry").onclick = () => (study && row ? loadCase(row) : init());
document.querySelectorAll("[data-policy]").forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      policy = b.dataset.policy;
      position = 0;
      render();
    }),
);
$("scale").oninput = () => {
  stop();
  k = Number($("scale").value);
  render();
};
$("atlas").onchange = drawPaths;
$("step").onclick = () => {
  stop();
  step();
};
$("reset").onclick = () => {
  stop();
  position = 0;
  render();
};
$("play").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  if (!records) return;
  if (position >= queries().length) position = 0;
  $("play").textContent = "Pause";
  $("play").setAttribute("aria-pressed", "true");
  timer = setInterval(step, 650);
};
new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) stop();
}).observe($("strip"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
  "change",
  () => {
    stop();
    render();
  },
);
$("review").onclick = openNote;
$("save").onclick = () => {
  if (!records) return;
  notes.set(storageKey(), $("note").value);
  try {
    localStorage.setItem(storageKey(), $("note").value);
    $("export-status").textContent = "Review note saved locally.";
  } catch {
    $("export-status").textContent =
      "Browser storage unavailable; your note is kept in this tab and included in exports.";
  }
};
$("export").onclick = () => {
  if (!records) return;
  stop();
  const payload = {
    schema: 1,
    case: row.case,
    k,
    policy,
    queried: queries().slice(0, position),
    source_sha256: row.source_sha256,
    record: records[k - 1],
    note: readNote(),
    scope: "Saved authored native diagnostic; not arbitrary-mesh certification",
  };
  const blob = new Blob([JSON.stringify(payload, null, 2) + "\n"], {
      type: "application/json",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "scale-ledger-" + row.case + "-" + k + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent =
    "Saved record exported with source hash and personal note.";
};
$("text-size").onclick = () => {
  const large =
    document.documentElement.style.getPropertyValue("--font-scale") === "1.25";
  document.documentElement.style.setProperty(
    "--font-scale",
    large ? "1" : "1.25",
  );
  $("text-size").textContent = large ? "Larger text" : "Normal text";
  $("text-size").setAttribute("aria-pressed", String(!large));
};
$("theme").onclick = () => {
  document.body.classList.toggle("dark");
  $("theme").setAttribute(
    "aria-pressed",
    String(document.body.classList.contains("dark")),
  );
  $("theme").textContent = document.body.classList.contains("dark")
    ? "Light view"
    : "Dark view";
};
document.addEventListener("keydown", (e) => {
  if (
    (e.metaKey || e.ctrlKey) &&
    e.key === "e" &&
    records &&
    !$("ui-editor-modal").open &&
    !(
      e.target instanceof Element &&
      e.target.closest("input, textarea, select, [contenteditable]")
    )
  ) {
    e.preventDefault();
    openNote();
  }
  if (e.key === "Escape") stop();
});
async function init() {
  $("family").disabled = $("filter").disabled = true;
  try {
    const response = await fetch("study.json");
    if (!response.ok) throw Error("Study manifest HTTP " + response.status);
    study = await response.json();
    $("family").disabled = $("filter").disabled = false;
    const params = new URL(location.href).searchParams;
    row =
      study.rows.find((r) => r.case === params.get("case")) ||
      study.rows.find((r) => r.binary_best < r.complete_best);
    policy = Object.hasOwn(descriptions, params.get("policy"))
      ? params.get("policy")
      : "binary";
    $("all-cases").replaceChildren();
    for (const r of study.rows) {
      const tr = document.createElement("tr");
      for (const value of [
        r.case,
        r.binary_best,
        r.complete_best,
        r.monotonicity_violation ? "No" : "Yes",
      ]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      $("all-cases").append(tr);
    }
    $("results-table").textContent =
      "Binary misses: 5 / 48. Non-monotone traces: 7 / 48. Largest-feasible-scale reference: all 64 candidates.";
    await loadCase(row);
    if (params.has("k") && records) {
      k = Math.max(1, Math.min(64, Number(params.get("k")) || 1));
      render();
    }
  } catch (e) {
    $("status").textContent = e.message;
    $("retry").hidden = false;
  }
}
init();
