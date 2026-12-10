(function () {
  const STORAGE_KEY = "maths_ds_labs_progress_v1";

  let deps = null;
  const uiState = {
    activeLab: "lab1", // lab1 | lab2
    selectedExByLab: { lab1: "0.1", lab2: "0.1" },
    activeExp: 1,
    presentationMode: false,
    showVideoByEx: {},
    showCodeByEx: {},
    animTimer: null,
    sb: {
      axisMode: "col_mean",
      movieIdx: 9,
      userIdx: 3,
      simdN: 5000,
      fPreset: "rot",
      fDeg: 30,
      caseMode: "S_incons",
      lineT: 1,
      luK: 300,
      compS: 1,
      compT: -1,
      wineDrop: 13,
    },
  };

  const MOVIES = ["Inception", "The Matrix", "Interstellar", "Titanic", "The Notebook", "La La Land", "Toy Story", "Finding Nemo", "Avengers: Endgame", "Festival Short"];
  const R_MAT = [
    [5,5,4,0,0,1,0,0,4,5],[4,5,5,1,0,0,0,0,5,0],[5,4,5,0,1,0,2,0,4,0],[4,0,5,0,0,2,0,1,5,0],
    [1,0,0,5,5,4,0,0,0,0],[0,1,0,4,5,5,1,0,0,0],[0,0,1,5,4,5,0,2,0,0],[0,0,0,1,0,2,5,5,2,0],
    [0,1,0,0,2,0,5,4,1,0],[0,0,0,2,0,1,4,5,0,0],[5,5,5,4,5,5,5,4,5,5],[2,0,0,0,0,0,0,0,0,1],[2,2,1,0,0,1,0,0,1,2]
  ];
  const USER_LABELS = [
    "User 0 (Sci-Fi)", "User 1 (Sci-Fi)", "User 2 (Sci-Fi)", "User 3 (No Matrix)",
    "User 4 (Romance)", "User 5 (Romance)", "User 6 (Romance)",
    "User 7 (Family)", "User 8 (Family)", "User 9 (Family)",
    "User 10 (Generous)", "User 11 (Sparse)", "User 12 (Harsh Twin of 0)"
  ];

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (_) { return {}; }
  }

  function saveProgress(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (_) {}
  }

  function getCurriculum() {
    return window.LABS_CURRICULUM || {};
  }

  function getVideoMeta(slug) {
    return (deps?.DATA?.videos || []).find((v) => v.slug === slug) || null;
  }

  function fmtDur(sec) {
    if (!sec && sec !== 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function stopLabAnim() {
    if (uiState.animTimer) {
      clearTimeout(uiState.animTimer);
      uiState.animTimer = null;
    }
    const btn = document.getElementById("labAnimateBtn");
    const lbl = document.getElementById("labAnimateLabel");
    if (btn) btn.classList.remove("playing");
    if (lbl) lbl.textContent = "Animate Step-by-Step";
    document.querySelectorAll("#labExpCanvas .stage-dimmed, #labExpCanvas .stage-focused").forEach((el) => {
      el.classList.remove("stage-dimmed", "stage-focused");
    });
  }

  function runLabAnim() {
    if (uiState.animTimer) { stopLabAnim(); return; }
    const ids = ["lab-vis-stage", "lab-exp-summary"];
    const btn = document.getElementById("labAnimateBtn");
    const lbl = document.getElementById("labAnimateLabel");
    if (btn) btn.classList.add("playing");

    const phases = [
      { label: "Visual Concept", focus: ["lab-vis-stage"] },
      { label: "Key Takeaway", focus: ["lab-exp-summary"] },
    ];
    let i = 0;
    function next() {
      if (i >= phases.length) { stopLabAnim(); return; }
      const p = phases[i];
      if (lbl) lbl.textContent = `${i + 1}/2: ${p.label}`;
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove("stage-dimmed", "stage-focused");
        el.classList.add(p.focus.includes(id) ? "stage-focused" : "stage-dimmed");
      });
      i += 1;
      uiState.animTimer = setTimeout(next, 1450);
    }
    next();
  }

  function miniMat(rows, title = "", hiRows = [], hiCols = []) {
    const cols = rows[0] ? rows[0].length : 2;
    return `
      <div class="mat-mini-wrap">
        ${title ? `<div class="mat-mini-title">${deps.esc(title)}</div>` : ""}
        <div class="mat-mini-grid" style="grid-template-columns:repeat(${cols}, minmax(34px, auto))">
          ${rows.map((r, ri) => r.map((v, ci) => `<div class="mat-mini-cell ${hiRows.includes(ri) || hiCols.includes(ci) ? "cell-pivot" : ""}">${v}</div>`).join("")).join("")}
        </div>
      </div>`;
  }

  function svgFShape(M, caption) {
    const F = [[0, .6, .6, 1.4, 1.4, .6, .6, 1.8, 1.8, 0], [0, 0, 1.0, 1.0, 1.5, 1.5, 2.0, 2.0, 2.6, 2.6]];
    const W = 280, H = 220, cx = 115, cy = 155, sc = 28;
    const mx = (x) => cx + x * sc;
    const my = (y) => cy - y * sc;
    const mul = (x, y) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
    const origPts = F[0].map((x, i) => `${mx(x)},${my(F[1][i])}`).join(" ");
    const transPts = F[0].map((x, i) => { const [tx, ty] = mul(x, F[1][i]); return `${mx(tx)},${my(ty)}`; }).join(" ");
    const e1 = mul(1, 0), e2 = mul(0, 1);
    const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage">
          <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="var(--border)" stroke-width="1.2" />
          <line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" stroke="var(--border)" stroke-width="1.2" />
          <polygon points="${origPts}" fill="rgba(100,116,139,0.22)" stroke="var(--text-muted)" stroke-dasharray="3 3" stroke-width="1.4" />
          <polygon points="${transPts}" fill="rgba(37,99,235,0.32)" stroke="#2563eb" stroke-width="2" />
          <line x1="${cx}" y1="${cy}" x2="${mx(e1[0])}" y2="${my(e1[1])}" stroke="#2563eb" stroke-width="2.5" />
          <circle cx="${mx(e1[0])}" cy="${my(e1[1])}" r="3.5" fill="#2563eb" />
          <line x1="${cx}" y1="${cy}" x2="${mx(e2[0])}" y2="${my(e2[1])}" stroke="#ea580c" stroke-width="2.5" />
          <circle cx="${mx(e2[0])}" cy="${my(e2[1])}" r="3.5" fill="#ea580c" />
          <text x="10" y="18" fill="var(--text-muted)" font-size="10.5" font-family="JetBrains Mono, monospace">det M = ${det.toFixed(2)}</text>
        </svg>
        <span class="muted" style="font-size:0.78rem">${deps.esc(caption || "")}</span>
      </div>`;
  }

  function renderVisualDiagram(vis) {
    const { esc } = deps;
    if (!vis) return "";
    if (vis.kind === "axis_grid") {
      return `
        <div class="exp-eq-row" style="gap:14px">
          ${miniMat(vis.mat, "Matrix A (3×3)")}
          <span>→</span>
          ${miniMat([vis.vec], vis.mode === "col_mean" ? "axis=0 means (3,)" : "row norms (3,1)", [0])}
          ${vis.out ? `<span>=</span>${miniMat(vis.out, "A_centered")}` : ""}
        </div>`;
    }
    if (vis.kind === "mat_vec") {
      return `
        <div class="exp-eq-row" style="gap:14px">
          ${miniMat(vis.mat, "A")}
          <span>×</span>
          ${miniMat(vis.vec.map((v) => [v]), "x")}
          <span>=</span>
          ${miniMat(vis.out.map((v) => [v]), "A @ x", [0, 1, 2])}
        </div>`;
    }
    if (vis.kind === "shape_box") {
      return `
        <div style="text-align:center;font-family:var(--font-mono)">
          <div style="display:inline-flex;flex-direction:column;align-items:center;padding:16px 26px;border:2px solid var(--border-strong);border-radius:12px;background:var(--surface-2)">
            <strong style="font-size:1.3rem;color:var(--accent)">${vis.rows} × ${vis.cols}</strong>
            <span class="muted" style="font-size:0.78rem">${esc(vis.rowLbl)} · ${esc(vis.colLbl)}</span>
          </div>
        </div>`;
    }
    if (vis.kind === "bar_compare") {
      return `
        <div style="width:100%">
          <div style="font-weight:700;font-size:0.84rem;margin-bottom:8px">${esc(vis.title)}</div>
          ${vis.items.map(([lbl, val]) => {
            const pct = Math.max(4, Math.round((val / vis.max) * 100));
            return `
              <div class="flop-row">
                <div class="flop-label"><strong>${esc(lbl)}</strong><span>${val}</span></div>
                <div class="flop-bar-track"><div class="flop-bar bar-a" style="width:${pct}%">${val}</div></div>
              </div>`;
          }).join("")}
        </div>`;
    }
    if (vis.kind === "f_shape") {
      return svgFShape(vis.M, vis.caption);
    }
    if (vis.kind === "rref_grid") {
      return `
        <table class="rref-table">
          <thead><tr><th>x₁ (0)</th><th>x₂ (1)</th><th>x₃ (2)</th><th>RHS</th></tr></thead>
          <tbody>
            ${vis.rows.map((r) => `<tr>${r.map((v, c) => `<td class="${vis.pivots.includes(c) && v === 1 ? "cell-pivot" : ""}">${v}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>`;
    }
    return `
      <div style="text-align:center">
        <div style="font-weight:800;font-size:0.94rem;margin-bottom:8px">${esc(vis.headline || "")}</div>
        <div style="font-family:var(--font-mono);font-size:0.86rem;padding:10px 14px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border)">${esc(vis.formula || "")}</div>
        <p class="muted" style="margin-top:8px;font-size:0.78rem">${esc(vis.caption || "")}</p>
      </div>`;
  }

  function renderSandbox(kind) {
    const sb = uiState.sb;
    if (kind === "axis_broadcast") {
      const m = sb.axisMode;
      const outMap = {
        col_mean: { desc: "A.mean(axis=0) = [4., 5., 6.] → A - mean gives col means [0., 0., 0.]", ok: true },
        row_mean: { desc: "A.mean(axis=1) = [2., 5., 8.] → Broadcasting A - mean subtracts across wrong axis!", ok: false },
        kd_true: { desc: "norm(axis=1, keepdims=True) has shape (3, 1) → each row divided by ITSELF → norms = [1., 1., 1.]", ok: true },
        kd_false: { desc: "norm(axis=1) without keepdims has shape (3,) → broadcasts across rows → WRONG norms!", ok: false },
      };
      const cur = outMap[m] || outMap.col_mean;
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive NumPy Broadcasting Lab</span><h4>Test axis=0/1 &amp; keepdims=True/False</h4></div>
            <div class="sandbox-controls">
              <button type="button" class="pill ${m === "col_mean" ? "active" : ""}" data-lab-sb="axisMode:col_mean">mean(axis=0)</button>
              <button type="button" class="pill ${m === "row_mean" ? "active" : ""}" data-lab-sb="axisMode:row_mean">mean(axis=1)</button>
              <button type="button" class="pill ${m === "kd_true" ? "active" : ""}" data-lab-sb="axisMode:kd_true">keepdims=True</button>
              <button type="button" class="pill ${m === "kd_false" ? "active" : ""}" data-lab-sb="axisMode:kd_false">keepdims=False</button>
            </div>
          </div>
          <div class="sandbox-body"><div class="sandbox-result ${cur.ok ? "ok" : "bad"}">${cur.desc}</div></div>
        </div>`;
    }
    if (kind === "movie_avg") {
      const j = sb.movieIdx;
      const col = R_MAT.map((r) => r[j]);
      const raters = col.filter((v) => v > 0);
      const wrong = (col.reduce((a, b) => a + b, 0) / col.length).toFixed(2);
      const right = (raters.reduce((a, b) => a + b, 0) / raters.length).toFixed(2);
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Movie Ratings Inspector</span><h4>Compare Wrong R.mean(axis=0) vs True Average</h4></div>
            <div class="sandbox-controls">
              <select id="labMovieSel" class="sandbox-select">${MOVIES.map((nm, i) => `<option value="${i}" ${i === j ? "selected" : ""}>${nm}</option>`).join("")}</select>
            </div>
          </div>
          <div class="sandbox-body exp-eq-row" style="gap:12px">
            <div class="sandbox-result bad">Wrong R.mean(): <strong>${wrong}</strong> (divides by 13)</div>
            <div class="sandbox-result ok">True Avg: <strong>${right}</strong> (${raters.length} actual raters)</div>
          </div>
        </div>`;
    }
    if (kind === "cosine_recommender") {
      const u = sb.userIdx;
      const norm = (v) => Math.hypot(...v);
      const cos = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / (norm(a) * norm(b));
      const euc = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
      const cTop = R_MAT.map((r, i) => [i, cos(R_MAT[u], r)]).filter(([i]) => i !== u).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const eTop = R_MAT.map((r, i) => [i, euc(R_MAT[u], r)]).filter(([i]) => i !== u).sort((a, b) => a[1] - b[1]).slice(0, 3);
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Similarity Explorer</span><h4>Compare Cosine vs Euclidean Nearest Neighbours</h4></div>
            <div class="sandbox-controls">
              <select id="labUserSel" class="sandbox-select">${USER_LABELS.map((nm, i) => `<option value="${i}" ${i === u ? "selected" : ""}>${nm}</option>`).join("")}</select>
            </div>
          </div>
          <div class="sandbox-body exp-eq-row" style="gap:12px">
            <div class="sandbox-result ok">Cosine Top-3: ${cTop.map(([i, s]) => `U${i} (${s.toFixed(2)})`).join(", ")}</div>
            <div class="sandbox-result bad">Euclid Top-3: ${eTop.map(([i, d]) => `U${i} (d=${d.toFixed(2)})`).join(", ")}</div>
          </div>
        </div>`;
    }
    if (kind === "simd_speed") {
      const n = sb.simdN;
      const ops = n * 200;
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Vectorisation Scale</span><h4>Python Scalar Loop vs Compiled NumPy @</h4></div>
            <div class="sandbox-controls">
              ${[400, 2000, 5000].map((v) => `<button type="button" class="pill ${n === v ? "active" : ""}" data-lab-sb="simdN:${v}">${v} users</button>`).join("")}
            </div>
          </div>
          <div class="sandbox-body"><div class="sandbox-result ok">${n} users × 200 movies = ${ops.toLocaleString()} multiply-adds → 1 BLAS call via <code>Rbig @ q</code> (~100×–500× faster than loops)</div></div>
        </div>`;
    }
    if (kind === "f_transform") {
      const deg = sb.fDeg;
      const t = (deg * Math.PI) / 180;
      const presets = {
        rot: { M: [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]], cap: `Rotation ${deg}° (det=+1)` },
        proj: { M: [[0.5, 0.5], [0.5, 0.5]], cap: "Projection onto y=x (det=0)" },
        shear: { M: [[1, 1], [0, 1]], cap: "Shear x' = x+y (det=+1)" },
        scale: { M: [[2, 0], [0, 0.5]], cap: "Scaling (2, 0.5) (det=+1)" },
        refl: { M: [[1, 0], [0, -1]], cap: "Reflection across x-axis (det=-1)" },
        target: { M: [[2, -1], [1, 1]], cap: "Challenge M_target (det=+3)" },
      };
      const cur = presets[sb.fPreset] || presets.rot;
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive F-Shape 2D Playground</span><h4>Inspect Transformed Grid, Basis Vectors &amp; det(M)</h4></div>
            <div class="sandbox-controls">
              ${Object.entries(presets).map(([k, v]) => `<button type="button" class="pill ${sb.fPreset === k ? "active" : ""}" data-lab-sb="fPreset:${k}">${k.toUpperCase()}</button>`).join("")}
              ${sb.fPreset === "rot" ? `<input type="range" min="0" max="360" step="15" value="${deg}" id="labFdegSlider" />` : ""}
            </div>
          </div>
          <div class="sandbox-body" style="display:flex;justify-content:center">${svgFShape(cur.M, cur.cap)}</div>
        </div>`;
    }
    if (kind === "solve_cases") {
      const m = sb.caseMode;
      const map = {
        G: { txt: "Matrix G (pivots=3, cols=3): rA=3, rAb=3, n=3 → ONE SOLUTION: [1, 2, 3]", ok: true },
        S_cons: { txt: "Matrix S, b=[6, 14, 20]: rA=2, rAb=2, n=3 → INFINITELY MANY SOLUTIONS (consistent!)", ok: true },
        S_incons: { txt: "Matrix S, b=[6, 14, 21]: rA=2 < rAb=3 → NO SOLUTION (np.linalg.solve raises LinAlgError!)", ok: false },
      };
      const cur = map[m] || map.S_incons;
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Rank Classifier</span><h4>Compare G vs Singular S with Consistent &amp; Inconsistent b</h4></div>
            <div class="sandbox-controls">
              <button type="button" class="pill ${m === "G" ? "active" : ""}" data-lab-sb="caseMode:G">G (Invertible)</button>
              <button type="button" class="pill ${m === "S_cons" ? "active" : ""}" data-lab-sb="caseMode:S_cons">S + [6,14,20]</button>
              <button type="button" class="pill ${m === "S_incons" ? "active" : ""}" data-lab-sb="caseMode:S_incons">S + [6,14,21]</button>
            </div>
          </div>
          <div class="sandbox-body"><div class="sandbox-result ${cur.ok ? "ok" : "bad"}">${cur.txt}</div></div>
        </div>`;
    }
    if (kind === "rref_line") {
      const t = sb.lineT;
      const sol = [3 - 2 * t, t, 1];
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Parametric Line Tester</span><h4>Slide t = <span id="labLineTVal">${t}</span> on x(t) = (3 - 2t, t, 1)</h4></div>
            <div class="sandbox-controls"><input type="range" min="-3" max="3" step="1" value="${t}" id="labLineTSlider" /></div>
          </div>
          <div class="sandbox-body"><div id="labLineOut" class="sandbox-result ok">sol(${t}) = [${sol.join(", ")}] → A₂ @ sol = [4, 9, 5] ✓ Exact Match!</div></div>
        </div>`;
    }
    if (kind === "lu_steps") {
      const k = sb.luK;
      const n = 800;
      const slowOps = Math.round((k * (n ** 3)) / 3 / 1e6);
      const fastOps = Math.round(((n ** 3) / 3 + k * (n ** 2)) / 1e6);
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive LU Reuse Estimator (n = 800)</span><h4>Compare k = <span id="labLuKVal">${k}</span> Right-Hand Sides</h4></div>
            <div class="sandbox-controls"><input type="range" min="1" max="300" step="10" value="${k}" id="labLuKSlider" /></div>
          </div>
          <div class="sandbox-body">
            <div id="labLuOut" class="sandbox-result ok">Repeated solve(): ~${slowOps.toLocaleString()}M ops &nbsp;|&nbsp; lu_factor once + lu_solve: ~${fastOps.toLocaleString()}M ops (~${(slowOps / Math.max(fastOps, 1)).toFixed(1)}× fewer ops!)</div>
          </div>
        </div>`;
    }
    if (kind === "complete_sol") {
      const s = sb.compS, t = sb.compT;
      const x = [3 - 2 * s - 3 * t, s, 1 - t, t];
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><span class="panel-eyebrow">Interactive Complete Solution Explorer</span><h4>x = x_p + s·n₁ + t·n₂ = [3,0,1,0] + s[-2,1,0,0] + t[-3,0,-1,1]</h4></div>
            <div class="sandbox-controls">
              <label class="toolbar-lbl">s=<span id="labCompSVal">${s}</span> <input type="range" min="-3" max="3" value="${s}" id="labCompSSlider" /></label>
              <label class="toolbar-lbl">t=<span id="labCompTVal">${t}</span> <input type="range" min="-3" max="3" value="${t}" id="labCompTSlider" /></label>
            </div>
          </div>
          <div class="sandbox-body"><div id="labCompOut" class="sandbox-result ok">x = [${x.join(", ")}] → A · x = [3, 7, 4] = b ✓ Exact!</div></div>
        </div>`;
    }
    // wine_suspects
    const suspects = new Set([0, 5, 6, 13, 14]);
    const drop = sb.wineDrop;
    const isSusp = suspects.has(drop);
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Leave-One-Out Rank Detector (Wine Xr: 178×15)</span><h4>Click Any Column 0..14 to Drop It and Check Rank</h4></div>
        </div>
        <div class="sandbox-body" style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${Array.from({ length: 15 }, (_, j) => `<button type="button" class="pill ${j === drop ? "active" : ""}" data-lab-sb="wineDrop:${j}">Col ${j}${suspects.has(j) ? "*" : ""}</button>`).join("")}
          </div>
          <div class="sandbox-result ${isSusp ? "bad" : "ok"}">
            ${isSusp
              ? `Dropped Col ${drop}: rank stays <strong>13</strong>! → Suspect redundant dependency (${drop === 0 || drop === 13 ? "{0, 13} Alcohol pair" : "{5, 6, 14} Phenol sum"})`
              : `Dropped Col ${drop}: rank drops to <strong>12</strong>! → Essential independent feature`}
          </div>
        </div>
      </div>`;
  }

  function render() {
    if (!deps) return;
    stopLabAnim();
    const cur = getCurriculum();
    const lab = cur[uiState.activeLab] || cur.lab1;
    if (!lab) return;

    const { esc, toUrl } = deps;
    const bannerEl = document.getElementById("labsBanner");
    const listEl = document.getElementById("labsExerciseList");
    const workspaceEl = document.getElementById("labsWorkspace");
    const layoutEl = document.getElementById("labsLayout");
    const badgeEl = document.getElementById("labsNavBadge");
    if (!bannerEl || !listEl || !workspaceEl) return;

    const totalAll = (cur.lab1?.exercises.length || 0) + (cur.lab2?.exercises.length || 0);
    if (badgeEl) badgeEl.textContent = String(totalAll);

    if (layoutEl) layoutEl.classList.toggle("presentation-mode", uiState.presentationMode);

    document.querySelectorAll("[data-lab-switch]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.labSwitch === lab.id);
    });

    const progress = loadProgress();
    bannerEl.innerHTML = `
      <div class="assign-topbar-left">
        <span class="panel-eyebrow">HANDS-ON CODING LAB ${lab.number} • ${esc(lab.date)}</span>
        <h2>${esc(lab.title)}</h2>
      </div>
      <div class="assign-topbar-right">
        <div class="assign-progress-pill">
          <span class="assign-dot-live"></span>
          <span>${lab.exercises.length} Exercises · Video + Interactive</span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="toggleLabPresBtn">
          ${uiState.presentationMode ? "Exit Presentation" : "🖥 Presentation Mode"}
        </button>
      </div>
    `;

    const selId = uiState.selectedExByLab[lab.id] || lab.exercises[0].id;
    const activeEx = lab.exercises.find((e) => e.id === selId) || lab.exercises[0];
    uiState.selectedExByLab[lab.id] = activeEx.id;

    listEl.innerHTML = lab.exercises
      .map((ex) => {
        const key = `${lab.id}:${ex.id}`;
        const p = progress[key];
        const v = getVideoMeta(ex.videoSlug);
        const isActive = ex.id === activeEx.id;
        return `
          <button type="button" class="nav-item ${isActive ? "active" : ""}" data-select-lab-ex="${esc(ex.id)}">
            <div class="q-nav-top">
              <span class="q-badge-sm">${esc(ex.id)}</span>
              <strong>${esc(ex.title)}</strong>
            </div>
            <div class="q-nav-meta">
              ${p?.isCorrect ? `<span class="q-status-done">✓ Verified</span>` : `<span>${esc(ex.part.split("·")[0].trim())}</span>`}
              ${v ? ` · 🎬 ${fmtDur(v.durationSec)}` : ""}
            </div>
          </button>`;
      })
      .join("");

    const key = `${lab.id}:${activeEx.id}`;
    const exProg = progress[key] || { selected: null, checked: false, isCorrect: false };
    const vid = getVideoMeta(activeEx.videoSlug);
    const showVideo = Boolean(uiState.showVideoByEx[key]);
    const showCode = Boolean(uiState.showCodeByEx[key]);
    const activeExp = Math.min(uiState.activeExp, activeEx.options.length);
    const curOpt = activeEx.options[activeExp - 1];

    const videoDrawer =
      showVideo && vid
        ? `<div class="q-drawer">
             <div class="q-drawer-head">
               <span>Explainer Video: ${esc(vid.title)} (${fmtDur(vid.durationSec)})</span>
               <div style="display:flex;gap:8px">
                 <button type="button" class="btn btn-sm btn-secondary" data-open-video="${esc(vid.slug)}">Open Full Player ↗</button>
                 <button type="button" class="btn btn-sm btn-outline" id="closeLabVidBtn">Close ✕</button>
               </div>
             </div>
             <video controls preload="metadata" poster="${vid.coverPath ? toUrl(vid.coverPath) : ""}" style="width:100%;max-height:420px;border-radius:10px;background:#000">
               <source src="${toUrl(vid.videoPath)}" type="video/mp4" />
               ${vid.vttPath ? `<track kind="subtitles" srclang="en" label="English" src="${toUrl(vid.vttPath)}" default />` : ""}
             </video>
           </div>`
        : "";

    const codeDrawer = showCode
      ? `<div class="q-drawer">
           <div class="q-drawer-head">
             <span>Verified Instructor Code &amp; Output</span>
             <div style="display:flex;gap:8px">
               <button type="button" class="btn btn-sm btn-secondary" id="copyLabCodeBtn">📋 Copy</button>
               <button type="button" class="btn btn-sm btn-outline" id="closeLabCodeBtn">Close ✕</button>
             </div>
           </div>
           <pre class="assign-code-pre"><code class="language-python">${esc(activeEx.solutionCode)}</code></pre>
           <pre class="assign-code-pre" style="margin-top:8px">${esc(activeEx.expectedOutput)}</pre>
         </div>`
      : "";

    const optionsHtml = activeEx.options
      .map((opt, idx) => {
        const expNum = idx + 1;
        const isPicked = exProg.selected === opt.id;
        const isInspecting = activeExp === expNum;
        let cls = isInspecting ? "inspecting" : "";
        let badge = "";
        if (exProg.checked) {
          if (isPicked && opt.ok) { cls = "opt-correct"; badge = `<span class="badge badge-available">✓ Correct</span>`; }
          else if (isPicked && !opt.ok) { cls = "opt-wrong"; badge = `<span class="badge badge-danger">✕ Trap</span>`; }
          else if (!isPicked && opt.ok) { cls = "opt-missed"; badge = `<span class="badge badge-upcoming">Answer</span>`; }
        }
        return `
          <div class="mcq-opt-card ${cls}">
            <div class="mcq-opt-row">
              <label class="mcq-opt-label">
                <input type="radio" name="labMcqOpt" value="${esc(opt.id)}" ${isPicked ? "checked" : ""} data-lab-opt="${esc(opt.id)}" />
                <span class="mcq-opt-text">${esc(opt.id)}) ${esc(opt.label)}</span>
              </label>
              <div class="mcq-opt-right">
                ${badge}
                <button type="button" class="exp-inspect-btn ${isInspecting ? "active" : ""}" data-lab-exp="${expNum}">EXP ${expNum}</button>
              </div>
            </div>
            ${exProg.checked ? `<div class="mcq-opt-explain">${esc(opt.expNote)}</div>` : ""}
          </div>`;
      })
      .join("");

    const verifyBanner = exProg.checked
      ? `<div class="verify-box ${exProg.isCorrect ? "ok" : "warn"}">
           ${exProg.isCorrect
             ? `<strong>✓ Verified!</strong> ${esc(activeEx.options.find((o) => o.ok)?.expNote || "")}`
             : `<strong>Check EXP 1:</strong> Look closely at why the other options fail or hit subtle NumPy/rank traps.`}
         </div>`
      : "";

    workspaceEl.innerHTML = `
      <div class="q-banner-card">
        <div class="q-banner-main">
          <div>
            <div class="q-title-row">
              <span class="q-num-pill">Ex ${esc(activeEx.id)}</span>
              <h3>${esc(activeEx.title)}</h3>
              <span class="badge badge-available">✓ Video + Interactive</span>
            </div>
            <div class="q-statement-line">${esc(activeEx.prompt)}</div>
            <pre class="assign-code-pre" style="margin-top:10px"><code class="language-python">${esc(activeEx.codeStub)}</code></pre>
          </div>
          <div class="q-banner-actions">
            ${vid ? `<button type="button" class="btn btn-sm btn-primary" id="toggleLabVidBtn">${showVideo ? "Hide Video" : `▶ Video (${fmtDur(vid.durationSec)})`}</button>` : ""}
            <button type="button" class="btn btn-sm btn-secondary" id="toggleLabCodeBtn">💻 Solution Code</button>
          </div>
        </div>
        ${videoDrawer}
        ${codeDrawer}
      </div>

      <div class="exp-split-grid">
        <div class="assign-panel mcq-panel">
          <div>
            <div class="mcq-panel-top">
              <span class="panel-eyebrow">${esc(activeEx.part)}</span>
              <button type="button" class="btn btn-sm btn-outline" id="selectLabAnsBtn" style="padding:3px 9px;font-size:0.75rem;white-space:nowrap">Show Answer</button>
            </div>
            <h4>Choose the Correct Line / Output</h4>
            <div class="mcq-list">${optionsHtml}</div>
          </div>

          <div class="mcq-footer">
            ${verifyBanner}
            <div class="mcq-btn-row">
              <button type="button" class="btn btn-primary" id="verifyLabBtn">Verify Answer</button>
              <button type="button" class="btn btn-secondary" id="clearLabBtn">Clear</button>
            </div>
          </div>
        </div>

        <div class="assign-panel exp-stage-panel">
          <div class="exp-tabbar">
            <div class="exp-tabs-group">
              ${activeEx.options.map((o, i) => `<button type="button" class="exp-tab-btn ${activeExp === i + 1 ? "active" : ""}" data-lab-exp="${i + 1}">EXP ${i + 1} (${o.id})</button>`).join("")}
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              ${vid ? `<button type="button" class="btn btn-sm btn-outline" id="quickWatchVidBtn">▶ Watch Video</button>` : ""}
              <button type="button" class="btn btn-animate" id="labAnimateBtn">▶ <span id="labAnimateLabel">Animate Step-by-Step</span></button>
            </div>
          </div>
          <div id="labExpCanvas" class="exp-canvas">
            <div class="exp-slide-head">
              <span class="badge ${curOpt.ok ? "badge-available" : "badge-danger"}">EXP ${activeExp} • OPTION ${curOpt.id} IS ${curOpt.ok ? "CORRECT ✓" : "A TRAP ✕"}</span>
              <h4>${esc(curOpt.expTitle)}</h4>
              <p class="muted"><code>${esc(curOpt.label)}</code></p>
            </div>
            <div id="lab-vis-stage" class="exp-stage-box">${renderVisualDiagram(activeEx.visual)}</div>
            <div id="lab-exp-summary" class="exp-summary-card ${curOpt.ok ? "cream" : "rose"}">
              <div><strong>${curOpt.ok ? "✓ Why this works:" : "✕ Why this fails:"}</strong> ${esc(curOpt.expNote)}</div>
              <div><strong>Verified Output:</strong> <code>${esc(activeEx.expectedOutput.replace(/\n/g, " | "))}</code></div>
            </div>
          </div>
        </div>
      </div>

      ${renderSandbox(activeEx.sandbox)}
    `;

    if (window.hljs) {
      workspaceEl.querySelectorAll("pre code.language-python").forEach((b) => window.hljs.highlightElement(b));
    }
    const copyBtn = document.getElementById("copyLabCodeBtn");
    if (copyBtn) copyBtn.onclick = () => deps.copyToClipboard(activeEx.solutionCode, copyBtn);
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const sw = e.target.closest("[data-lab-switch]");
      if (sw) { uiState.activeLab = sw.dataset.labSwitch; uiState.activeExp = 1; render(); return; }

      const openLabBtn = e.target.closest("[data-open-lab]");
      if (openLabBtn) {
        uiState.activeLab = openLabBtn.dataset.openLab || "lab1";
        uiState.activeExp = 1;
        deps.switchTab("labs");
        render();
        return;
      }

      const selEx = e.target.closest("[data-select-lab-ex]");
      if (selEx) { uiState.selectedExByLab[uiState.activeLab] = selEx.dataset.selectLabEx; uiState.activeExp = 1; render(); return; }

      const expBtn = e.target.closest("[data-lab-exp]");
      if (expBtn) { uiState.activeExp = Number(expBtn.dataset.labExp); render(); return; }

      if (e.target.closest("#toggleLabPresBtn")) { uiState.presentationMode = !uiState.presentationMode; render(); return; }

      const cur = getCurriculum();
      const lab = cur[uiState.activeLab] || cur.lab1;
      const ex = lab?.exercises.find((x) => x.id === uiState.selectedExByLab[lab.id]) || lab?.exercises[0];
      const key = ex ? `${lab.id}:${ex.id}` : "";

      if (e.target.closest("#toggleLabVidBtn") || e.target.closest("#quickWatchVidBtn")) {
        uiState.showVideoByEx[key] = !uiState.showVideoByEx[key];
        render();
        return;
      }
      if (e.target.closest("#closeLabVidBtn")) { uiState.showVideoByEx[key] = false; render(); return; }
      if (e.target.closest("#toggleLabCodeBtn")) { uiState.showCodeByEx[key] = !uiState.showCodeByEx[key]; render(); return; }
      if (e.target.closest("#closeLabCodeBtn")) { uiState.showCodeByEx[key] = false; render(); return; }
      if (e.target.closest("#labAnimateBtn")) { runLabAnim(); return; }

      if (e.target.closest("#selectLabAnsBtn") && ex) {
        const rightOpt = ex.options.find((o) => o.ok);
        const prog = loadProgress();
        prog[key] = { selected: rightOpt.id, checked: true, isCorrect: true };
        saveProgress(prog);
        render();
        return;
      }
      if (e.target.closest("#verifyLabBtn") && ex) {
        const prog = loadProgress();
        const picked = prog[key]?.selected || null;
        const rightOpt = ex.options.find((o) => o.ok);
        prog[key] = { selected: picked, checked: true, isCorrect: picked === rightOpt?.id };
        saveProgress(prog);
        render();
        return;
      }
      if (e.target.closest("#clearLabBtn") && ex) {
        const prog = loadProgress();
        delete prog[key];
        saveProgress(prog);
        render();
        return;
      }

      const sbBtn = e.target.closest("[data-lab-sb]");
      if (sbBtn) {
        const [k, v] = sbBtn.dataset.labSb.split(":");
        uiState.sb[k] = isNaN(Number(v)) ? v : Number(v);
        render();
      }
    });

    document.addEventListener("change", (e) => {
      const opt = e.target.closest("[data-lab-opt]");
      if (opt) {
        const cur = getCurriculum();
        const lab = cur[uiState.activeLab] || cur.lab1;
        const exId = uiState.selectedExByLab[lab.id];
        const key = `${lab.id}:${exId}`;
        const prog = loadProgress();
        prog[key] = { selected: opt.value, checked: false, isCorrect: false };
        saveProgress(prog);
        render();
        return;
      }
      if (e.target.id === "labMovieSel") { uiState.sb.movieIdx = Number(e.target.value); render(); return; }
      if (e.target.id === "labUserSel") { uiState.sb.userIdx = Number(e.target.value); render(); }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "labFdegSlider") { uiState.sb.fDeg = Number(e.target.value); render(); return; }
      if (e.target.id === "labLineTSlider") {
        const t = Number(e.target.value);
        uiState.sb.lineT = t;
        const vEl = document.getElementById("labLineTVal");
        const oEl = document.getElementById("labLineOut");
        if (vEl) vEl.textContent = String(t);
        if (oEl) oEl.textContent = `sol(${t}) = [${3 - 2 * t}, ${t}, 1] → A₂ @ sol = [4, 9, 5] ✓ Exact Match!`;
        return;
      }
      if (e.target.id === "labLuKSlider") {
        const k = Number(e.target.value);
        uiState.sb.luK = k;
        const n = 800;
        const slowOps = Math.round((k * (n ** 3)) / 3 / 1e6);
        const fastOps = Math.round(((n ** 3) / 3 + k * (n ** 2)) / 1e6);
        const vEl = document.getElementById("labLuKVal");
        const oEl = document.getElementById("labLuOut");
        if (vEl) vEl.textContent = String(k);
        if (oEl) oEl.innerHTML = `Repeated solve(): ~${slowOps.toLocaleString()}M ops &nbsp;|&nbsp; lu_factor once + lu_solve: ~${fastOps.toLocaleString()}M ops (~${(slowOps / Math.max(fastOps, 1)).toFixed(1)}× fewer ops!)`;
        return;
      }
      if (e.target.id === "labCompSSlider" || e.target.id === "labCompTSlider") {
        const s = Number(document.getElementById("labCompSSlider")?.value ?? uiState.sb.compS);
        const t = Number(document.getElementById("labCompTSlider")?.value ?? uiState.sb.compT);
        uiState.sb.compS = s; uiState.sb.compT = t;
        const x = [3 - 2 * s - 3 * t, s, 1 - t, t];
        const sEl = document.getElementById("labCompSVal");
        const tEl = document.getElementById("labCompTVal");
        const oEl = document.getElementById("labCompOut");
        if (sEl) sEl.textContent = String(s);
        if (tEl) tEl.textContent = String(t);
        if (oEl) oEl.textContent = `x = [${x.join(", ")}] → A · x = [3, 7, 4] = b ✓ Exact!`;
      }
    });
  }

  window.LabsStudio = {
    init(injectedDeps) {
      deps = injectedDeps;
      bindEvents();
      render();
    },
    render,
    selectExercise(labId, exId) {
      if (labId) uiState.activeLab = labId;
      if (exId) uiState.selectedExByLab[uiState.activeLab] = exId;
      uiState.activeExp = 1;
      render();
    },
  };
})();
