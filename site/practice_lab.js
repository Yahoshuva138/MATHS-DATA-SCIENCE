/* Interactive Practice Studio (Sessions 1–7, Q1–Q33) */
(function () {
  "use strict";

  const STORAGE_KEY = "maths_ds_practice_progress_v1";

  const GROUP_LABELS = {
    all: "All Sessions (S1–S7)",
    vectors: "S1–2 · Vectors & Geometry",
    matrices: "S3–5 · Matrices & Maps",
    systems: "S6 · Elimination & Systems",
    subspaces: "S7 · Span, Rank & Subspaces",
  };

  let deps = null;
  let questions = [];
  let qByNum = {};
  let meta = null;
  let globalPdfBound = false;

  const uiState = {
    activeQ: "01",
    groupFilter: "all",
    statusFilter: "all",
    activeExpByQ: {},
    showCodeDrawer: {},
    presentationMode: false,
    animTimer: null,
    animStep: -1,
    animPlaying: false,
    // Interactive sandbox state
    vecPreset: "q7",
    vecScale: 1.2,
    affineT: 0.25,
    matPreset: "q16_sf",
    matA: 1,
    matB: -1,
    matC: 0,
    matD: -1,
    sysT: 1.0,
    sysPreset: "q24",
    subM: 3,
    subN: 4,
    subR: 2,
  };

  let progress = loadProgress();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { questions: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function ensureQProg(qNum) {
    if (!progress.questions[qNum]) {
      progress.questions[qNum] = { selected: [], checked: false, isCorrect: false };
    }
    return progress.questions[qNum];
  }

  function stopAnimTimer() {
    if (uiState.animTimer) {
      clearInterval(uiState.animTimer);
      uiState.animTimer = null;
    }
    uiState.animPlaying = false;
    uiState.animStep = -1;
  }

  function fmtInline(text) {
    const safe = deps.esc(String(text || ""));
    return safe
      .replace(/`([^`]+)`/g, '<span class="q-chip">$1</span>')
      .replace(/\^([0-9T-]+)/g, "<sup>$1</sup>")
      .replace(/_([0-9a-zA-Z]+)/g, "<sub>$1</sub>")
      .replace(/\|\|/g, "‖");
  }

  function matHtml(rows, opts = {}) {
    const { title = "", cols = (rows[0] || []).length, pivotCoords = [], badCoords = [], freeCols = [] } = opts;
    const pSet = new Set(pivotCoords.map(([r, c]) => `${r},${c}`));
    const bSet = new Set(badCoords.map(([r, c]) => `${r},${c}`));
    const fSet = new Set(freeCols);
    const cells = rows
      .map((row, r) =>
        row
          .map((val, c) => {
            const key = `${r},${c}`;
            const cls = bSet.has(key)
              ? "cell-bad"
              : pSet.has(key)
              ? "cell-pivot"
              : fSet.has(c)
              ? "cell-free"
              : "";
            return `<div class="mat-mini-cell ${cls}">${deps.esc(String(val))}</div>`;
          })
          .join("")
      )
      .join("");
    return `
      <div class="mat-mini-wrap">
        ${title ? `<div class="mat-mini-title">${deps.esc(title)}</div>` : ""}
        <div class="mat-mini-grid" style="grid-template-columns:repeat(${cols},minmax(34px,auto))">${cells}</div>
      </div>`;
  }

  function dimBox(sym, shapeStr, sub, cls = "") {
    return `
      <div class="mat-box-col">
        <div class="mat-rect ${cls}" style="min-width:74px;min-height:54px;padding:6px 10px">
          <div class="mat-sym">${deps.esc(sym)}</div>
          <div class="dim-tag">${deps.esc(shapeStr)}</div>
        </div>
        ${sub ? `<div class="mat-sub">${deps.esc(sub)}</div>` : ""}
      </div>`;
  }

  // Shared 2D Cartesian SVG plotter supporting points, segments, vectors, unit square, hyperplanes
  function svg2dPlot(cfg = {}) {
    const {
      xMin = -6,
      xMax = 6,
      yMin = -6,
      yMax = 6,
      vectors = [],
      segments = [],
      polygons = [],
      points = [],
      lines = [],
      caption = "",
      height = 240,
    } = cfg;
    const w = 340;
    const h = height;
    const pad = 26;
    const mapX = (x) => pad + ((x - xMin) / (xMax - xMin)) * (w - 2 * pad);
    const mapY = (y) => h - pad - ((y - yMin) / (yMax - yMin)) * (h - 2 * pad);

    const gridLines = [];
    const stepX = xMax - xMin > 16 ? 2 : 1;
    const stepY = yMax - yMin > 16 ? 2 : 1;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += stepX) {
      const px = mapX(x);
      gridLines.push(
        `<line x1="${px}" y1="${pad}" x2="${px}" y2="${h - pad}" stroke="${x === 0 ? "#64748b" : "#94a3b8"}" stroke-width="${x === 0 ? 1.5 : 0.6}" opacity="${x === 0 ? 0.7 : 0.28}" />`
      );
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += stepY) {
      const py = mapY(y);
      gridLines.push(
        `<line x1="${pad}" y1="${py}" x2="${w - pad}" y2="${py}" stroke="${y === 0 ? "#64748b" : "#94a3b8"}" stroke-width="${y === 0 ? 1.5 : 0.6}" opacity="${y === 0 ? 0.7 : 0.28}" />`
      );
    }

    const polySvg = polygons
      .map((p) => {
        const pts = p.pts.map(([x, y]) => `${mapX(x)},${mapY(y)}`).join(" ");
        return `<polygon points="${pts}" fill="${p.fill || "rgba(37,99,235,0.16)"}" stroke="${p.stroke || "#2563eb"}" stroke-width="${p.sw || 2}" ${p.dash ? `stroke-dasharray="${p.dash}"` : ""} />`;
      })
      .join("");

    const infLines = lines
      .map((ln) => {
        const x1 = mapX(ln.x1);
        const y1 = mapY(ln.y1);
        const x2 = mapX(ln.x2);
        const y2 = mapY(ln.y2);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ln.color || "#0ea5e9"}" stroke-width="${ln.sw || 2.2}" ${ln.dash ? `stroke-dasharray="${ln.dash}"` : ""} />${
          ln.label ? `<text x="${(x1 + x2) / 2 + 6}" y="${(y1 + y2) / 2 - 6}" font-size="11" font-weight="700" fill="${ln.color || "#0ea5e9"}">${deps.esc(ln.label)}</text>` : ""
        }`;
      })
      .join("");

    const segSvg = segments
      .map(
        (s) =>
          `<line x1="${mapX(s.x1)}" y1="${mapY(s.y1)}" x2="${mapX(s.x2)}" y2="${mapY(s.y2)}" stroke="${s.color || "#64748b"}" stroke-width="${s.sw || 2}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""} />`
      )
      .join("");

    const vecSvg = vectors
      .map((v, i) => {
        const sx = v.ox ?? 0;
        const sy = v.oy ?? 0;
        const x1 = mapX(sx);
        const y1 = mapY(sy);
        const x2 = mapX(sx + v.x);
        const y2 = mapY(sy + v.y);
        const mid = `p-arr-${i}-${v.color.replace("#", "")}`;
        return `
          <defs><marker id="${mid}" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto"><polygon points="0 0, 8 3.5, 0 7" fill="${v.color}" /></marker></defs>
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v.color}" stroke-width="${v.sw || 2.5}" ${v.dash ? `stroke-dasharray="${v.dash}"` : ""} marker-end="url(#${mid})" />
          ${v.label ? `<text x="${x2 + (v.dx ?? 6)}" y="${y2 + (v.dy ?? -5)}" font-size="11" font-weight="700" fill="${v.color}">${deps.esc(v.label)}</text>` : ""}`;
      })
      .join("");

    const ptSvg = points
      .map((p) => {
        const px = mapX(p.x);
        const py = mapY(p.y);
        return `<circle cx="${px}" cy="${py}" r="${p.r || 4.5}" fill="${p.color || "#2563eb"}" stroke="#fff" stroke-width="1.4" />${
          p.label ? `<text x="${px + (p.dx ?? 6)}" y="${py + (p.dy ?? -6)}" font-size="11" font-weight="700" fill="${p.color || "#2563eb"}">${deps.esc(p.label)}</text>` : ""
        }`;
      })
      .join("");

    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:100%">
        <svg viewBox="0 0 ${w} ${h}" class="svg-2d-stage" style="width:100%;max-width:380px;height:auto">
          ${gridLines.join("")}
          ${polySvg}
          ${infLines}
          ${segSvg}
          ${vecSvg}
          ${ptSvg}
        </svg>
        ${caption ? `<div class="mat-sub" style="text-align:center">${deps.esc(caption)}</div>` : ""}
      </div>`;
  }

  function renderQuestionVisual(q, optIdx) {
    const qn = q.number;
    const analysis = q.solution.optionAnalysis[optIdx];
    const expNum = optIdx + 1;

    // 1. VECTORS & GEOMETRY (Q01 - Q09)
    if (qn === "01") {
      const vecs = [{ x: 6, y: -8, color: "#2563eb", label: "v=(6,-8)" }];
      const segs = [];
      if (expNum === 1 || expNum === 4) {
        segs.push({ x1: 0, y1: 0, x2: 6, y2: 0, color: "#d97706", dash: "4 3" });
        segs.push({ x1: 6, y1: 0, x2: 6, y2: -8, color: "#d97706", dash: "4 3" });
      }
      if (expNum === 3) vecs.push({ x: 12, y: -16, color: "#dc2626", dash: "5 3", label: "2v=(12,-16)", dx: -56, dy: 14 });
      if (expNum === 5) vecs.push({ x: 0.6, y: -0.8, color: "#059669", label: "v̂=(0.6,-0.8)", dy: 14 });
      const xmax = expNum === 3 ? 14 : 9;
      const ymin = expNum === 3 ? -18 : -10;
      return svg2dPlot({
        xMin: -2,
        xMax: xmax,
        yMin: ymin,
        yMax: 2,
        vectors: vecs,
        segments: segs,
        caption: "‖v‖₂ = 10 (hypotenuse) vs ‖v‖₁ = |6|+|-8| = 14 (taxicab path)",
      });
    }
    if (qn === "02") {
      return svg2dPlot({
        xMin: -5,
        xMax: 8,
        yMin: -9,
        yMax: 12,
        lines: [{ x1: -4, y1: -9, x2: 6.5, y2: 12, color: "#94a3b8", dash: "4 4", label: "Affine line (c1+c2=1)" }],
        segments: [{ x1: 1, y1: 1, x2: 5, y2: 9, color: "#059669", sw: 4 }],
        points: [
          { x: 1, y: 1, color: "#2563eb", label: "a=(1,1)", dx: 7, dy: 4 },
          { x: 5, y: 9, color: "#2563eb", label: "b=(5,9)", dx: -44, dy: -8 },
          { x: -3, y: -7, color: expNum === 1 ? "#d97706" : "#64748b", label: "2a-b=(-3,-7)" },
          { x: 4, y: 7, color: expNum === 3 ? "#059669" : "#64748b", label: "0.25a+0.75b=(4,7)", dx: -95, dy: -4 },
          { x: 3, y: 5, color: expNum === 5 ? "#dc2626" : "#059669", label: "mid=(3,5)", dx: 6, dy: 8 },
          { x: 6, y: 10, color: expNum === 2 ? "#dc2626" : "#94a3b8", label: "a+b=(6,10)", dx: -42, dy: 12 },
        ],
        caption: "Green segment = Convex (c_i >= 0, sum=1). Dashed line = Affine (sum=1).",
      });
    }
    if (qn === "03") {
      return `
        <div style="display:flex;flex-direction:column;gap:12px;width:100%">
          ${matHtml(
            [
              ["Vector", "Math", "Sci", "Eng"],
              ["p", 80, 70, 90],
              ["q", 70, 70, 100],
              ["r", 60, 50, 70],
            ],
            { title: "Subject Marks Vectors in R^3", cols: 4, pivotCoords: [[1, 0], [2, 0]] }
          )}
          <div class="exp-views-2col">
            <div class="mat-mini-wrap">
              <div class="mat-mini-title">d(p, q) vs d(p, r)</div>
              <div class="dim-note-pill">‖p-q‖₂ = √(10²+0²+10²) = √200 ≈ 14.14</div>
              <div class="dim-note-pill" style="margin-top:4px">‖p-r‖₂ = √(20²+20²+20²) = √1200 ≈ 34.64</div>
            </div>
            <div class="mat-mini-wrap">
              <div class="mat-mini-title">L1 vs d(q, r)</div>
              <div class="dim-note-bad">‖p-q‖₁ = |10|+|0|+|-10| = 20</div>
              <div class="dim-note-bad" style="margin-top:4px">‖q-r‖₂ = √(10²+20²+30²) = √1400 ≈ 37.42</div>
            </div>
          </div>
        </div>`;
    }
    if (qn === "04") {
      const vecs = [
        { x: 3, y: 4, color: "#2563eb", label: "v=(3,4)", dx: -40, dy: -6 },
        { x: 1, y: -2, color: "#0ea5e9", label: "w=(1,-2)", dy: 14 },
      ];
      if (expNum === 1) vecs.push({ x: 5, y: 10, color: "#059669", label: "2v-w=(5,10)", dx: -68, dy: 4 });
      if (expNum === 3) vecs.push({ x: 4, y: 2, color: "#059669", label: "v+w=(4,2)" });
      if (expNum === 5) vecs.push({ x: -3, y: -4, color: "#059669", label: "-v=(-3,-4)", dx: 6, dy: 10 });
      return svg2dPlot({
        xMin: -5,
        xMax: 7,
        yMin: -5,
        yMax: 11,
        vectors: vecs,
        segments: [
          { x1: 3, y1: 4, x2: 4, y2: 2, color: "#94a3b8", dash: "4 3" },
          { x1: 1, y1: -2, x2: 4, y2: 2, color: "#94a3b8", dash: "4 3" },
        ],
        caption: "‖v‖ = √(3²+4²) = 5; -v reverses direction while preserving length 5.",
      });
    }
    if (qn === "05" || qn === "06") {
      if (qn === "05") {
        return matHtml(
          [
            ["Coord", "a", "b", "a_i * b_i"],
            ["i = 1", 2, 1, 2],
            ["i = 2", -1, 2, -2],
            ["i = 3", 2, -2, -4],
            ["Sum / Norm", "‖a‖=3", "‖b‖=3", "a·b = -4"],
          ],
          { title: "Dot Product & Angle in R^3", cols: 4, pivotCoords: [[4, 3]], badCoords: expNum === 1 || expNum === 3 ? [[4, 3]] : [] }
        );
      }
      return matHtml(
        [
          ["Vector / Check", "Coords", "‖·‖²", "Dot Product"],
          ["u", "(2, 1, -1)", 6, "u·v = 2-1-1 = 0"],
          ["v", "(1, -1, 1)", 3, "u ⟂ v (orthogonal!)"],
          ["w", "(1, 2, 0)", 5, "u·w = 2+2+0 = 4"],
          ["u + v", "(3, 0, 0)", 9, "6 + 3 = 9 (Pythagoras)"],
        ],
        { title: "Orthogonality & Pythagoras in R^3", cols: 4, pivotCoords: [[1, 3], [4, 2]] }
      );
    }
    if (qn === "07") {
      return svg2dPlot({
        xMin: -3,
        xMax: 6,
        yMin: -1,
        yMax: 7,
        vectors: [
          { x: 2, y: 6, color: "#2563eb", label: "x=(2,6)", dx: 6, dy: 2 },
          { x: 3, y: 1, color: "#0ea5e9", label: "y=(3,1)", dy: 14 },
          { x: 3.6, y: 1.2, color: "#059669", sw: 3.2, label: "p=(3.6,1.2)", dy: -10 },
          { ox: 3.6, oy: 1.2, x: -1.6, y: 4.8, color: "#d97706", dash: "4 3", label: "r=x-p=(-1.6,4.8)", dx: 6, dy: 4 },
        ],
        points: [{ x: 3.6, y: 1.2, color: "#059669" }],
        caption: "(x·y)/(y·y) = 12/10 = 1.2 ⇒ p = 1.2 y = (3.6, 1.2); r·y = -4.8 + 4.8 = 0",
      });
    }
    if (qn === "08") {
      return svg2dPlot({
        xMin: -2,
        xMax: 6,
        yMin: -4,
        yMax: 6,
        lines: [{ x1: -1.5, y1: -6, x2: 4.5, y2: 6, color: "#2563eb", label: "2x - y = 3" }],
        vectors: [{ ox: 2, oy: 1, x: 1.2, y: -0.6, color: "#059669", label: "w=(2,-1)" }],
        points: [
          { x: 1, y: -1, color: "#2563eb", label: "Q(1,-1) s=0" },
          { x: 4, y: 1, color: "#059669", label: "P(4,1) s=+4", dx: -44, dy: -8 },
          { x: 0, y: 2, color: "#dc2626", label: "R(0,2) s=-5" },
        ],
        caption: "Distance d(P, line) = |s(P)|/‖w‖ = 4/√5 ≈ 1.789",
      });
    }
    if (qn === "09") {
      return svg2dPlot({
        xMin: -1,
        xMax: 5,
        yMin: -2,
        yMax: 5,
        vectors: [
          { x: 2, y: 4, color: "#0ea5e9", label: "b=(2,4) cos(a,b)=1", dx: -68, dy: -6 },
          { x: 1, y: 2, color: "#2563eb", sw: 3.2, label: "a=(1,2)" },
          { x: 2, y: -1, color: "#d97706", label: "c=(2,-1) cos=0", dx: 6, dy: 4 },
        ],
        caption: "Scaling b->10b keeps direction (cos=1) but increases ‖a-10b‖₂ from √5 to 19√5",
      });
    }

    // 2. MATRICES & LINEAR MAPS (Q10 - Q19)
    if (qn === "10") {
      return svg2dPlot({
        xMin: -2,
        xMax: 3,
        yMin: -1,
        yMax: 3,
        polygons: [
          { pts: [[0, 0], [1, 0], [1, 1], [0, 1]], fill: "rgba(100,116,139,0.14)", stroke: "#64748b", dash: "4 3" },
          { pts: [[0, 0], [0, 2], [-1, 2], [-1, 0]], fill: "rgba(37,99,235,0.18)", stroke: "#2563eb" },
        ],
        vectors: [
          { x: 0, y: 2, color: "#2563eb", label: "T(e1)=(0,2)" },
          { x: -1, y: 0, color: "#059669", label: "T(e2)=(-1,0)", dx: -58, dy: 14 },
        ],
        caption: "Area(unit square)=1 -> Area(image)=|det[[0,-1],[2,0]]| = +2",
      });
    }
    if (qn === "11") {
      return matHtml(
        [
          ["Map T(x,y)", "T(0,0)=(0,0)?", "T(ku)=kT(u)?", "Linear Matrix?"],
          ["(x+1, y)", "NO (1,0)", "Breaks", "Affine shift (False)"],
          ["(xy, y)", "Yes", "NO (k^2 xy)", "Bilinear/Nonlinear"],
          ["(2y, -x)", "Yes", "Yes", "[[0,2],[-1,0]] ✓"],
          ["(x+y, 2x)", "Yes", "Yes", "[[1,1],[2,0]] ✓"],
          ["(|x|, y)", "Yes", "NO (-1)->(+1)", "Abs kink (False)"],
        ],
        { title: "Linearity Axioms Test T(cu+dv) = cT(u)+dT(v)", cols: 4, pivotCoords: [[3, 3], [4, 3]], badCoords: [[1, 1], [2, 2], [5, 2]] }
      );
    }
    if (qn === "12") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[2, 1, 0], [1, 3, 1]], { title: "A (2 x 3)", pivotCoords: [[0, 0], [1, 1]] })}
          <div class="mat-sym">×</div>
          ${matHtml([[1], [2], [-1]], { title: "x (3 x 1)" })}
          <div class="mat-sym">=</div>
          ${matHtml([[4], [6]], { title: "Ax = 1c1+2c2-1c3", pivotCoords: [[0, 0], [1, 0]] })}
        </div>`;
    }
    if (qn === "13") {
      return matHtml(
        [
          ["Candidate Matrix", "ad - bc", "Rank", "Invertible?"],
          ["[[1,2],[2,4]]", "4 - 4 = 0", 1, "No (Singular)"],
          ["[[0,1],[1,0]]", "0 - 1 = -1", 2, "Yes (Swap) ✓"],
          ["[[1,1],[1,1]]", "1 - 1 = 0", 1, "No (Singular)"],
          ["[[2,1],[1,1]]", "2 - 1 = +1", 2, "Yes (Inverse) ✓"],
          ["[[3,0],[0,0]]", "0 - 0 = 0", 1, "No (Zero row)"],
        ],
        { title: "2x2 Invertibility via Determinant ad - bc != 0", cols: 4, pivotCoords: [[2, 3], [4, 3]], badCoords: [[1, 1], [3, 1], [5, 1]] }
      );
    }
    if (qn === "14") {
      const flows = [
        `${dimBox("A", "3 × 5", "axis=0 sums 3 rows")} <div class="mat-sym">→</div> ${dimBox("sum(0)", "(5,)", "Valid ✓", "mat-coral")}`,
        `${dimBox("A", "3 × 5", "")} <div class="mat-sym">@</div> ${dimBox("A", "3 × 5", "5 != 3 mismatch", "mat-undef")}`,
        `${dimBox("A", "3 × 5", "")} <div class="mat-sym">.T →</div> ${dimBox("A.T", "5 × 3", "Swapped ✓")}`,
        `${dimBox("A", "3 × 5", "")} <div class="mat-sym">@</div> ${dimBox("A.T", "5 × 3", "5==5 ok")} <div class="mat-sym">→</div> ${dimBox("A@A.T", "3 × 3", "Valid ✓")}`,
        `${dimBox("A", "3 × 5", "axis=1 averages 5 cols")} <div class="mat-sym">→</div> ${dimBox("mean(1)", "(3,)", "Not (5,)!", "mat-undef")}`,
      ];
      return `<div class="exp-eq-row">${flows[optIdx]}</div>`;
    }
    if (qn === "15") {
      return matHtml(
        [
          ["Expression (a=[3,4], b=[1,2])", "Operation", "Output"],
          ["a / np.linalg.norm(a)", "Normalize length 5", "[0.6, 0.8] (norm=1) ✓"],
          ["np.dot(a, b)", "Inner product", "11 (scalar, not [3,8])"],
          ["np.linalg.norm(a)", "sqrt(3^2 + 4^2)", "5.0 ✓"],
          ["a @ b", "Matrix/dot operator", "11 ✓"],
          ["a * b", "Elementwise Hadamard", "[3, 8] (array, not 11)"],
        ],
        { title: "NumPy Vector Operations: * vs @ vs dot()", cols: 3, pivotCoords: [[1, 2], [3, 2], [4, 2]], badCoords: [[2, 2], [5, 2]] }
      );
    }
    if (qn === "16") {
      return `
        <div style="display:flex;flex-direction:column;gap:12px;width:100%;align-items:center">
          <div class="exp-eq-row">
            ${matHtml([[1, 0], [0, -1]], { title: "F (Flip y)" })}
            <div class="mat-sym">@</div>
            ${matHtml([[1, 1], [0, 1]], { title: "S (Shear x)" })}
            <div class="mat-sym">=</div>
            ${matHtml([[1, 1], [0, -1]], { title: "FS (Shear first, then Flip)", pivotCoords: [[0, 1]] })}
            <div class="mat-sym">!=</div>
            ${matHtml([[1, -1], [0, -1]], { title: "SF (Flip first, then Shear)", pivotCoords: [[0, 1]] })}
          </div>
          ${svg2dPlot({
            xMin: -1,
            xMax: 4.5,
            yMin: -3,
            yMax: 3.5,
            height: 175,
            vectors: [
              { x: 1, y: 2, color: "#64748b", label: "p=(1,2)" },
              { ox: 1, oy: 2, x: 2, y: 0, color: "#0ea5e9", dash: "4 3", label: "S->(3,2)" },
              { ox: 3, oy: 2, x: 0, y: -4, color: "#059669", dash: "4 3", label: "F->(3,-2)", dx: 6, dy: 2 },
            ],
            points: [{ x: 3, y: -2, color: "#059669", label: "FS(1,2)=(3,-2)" }],
            caption: "Apply shear S first: (1,2)->(3,2), then flip F: (3,2)->(3,-2) = FS",
          })}
        </div>`;
    }
    if (qn === "17") {
      return `
        <div class="exp-eq-row">
          ${dimBox("(AB)^T", "p × m", "Transpose of (m×n)(n×p)")}
          <div class="mat-sym">=</div>
          ${dimBox("B^T", "p × n", "")}
          <div class="mat-sym">@</div>
          ${dimBox("A^T", "n × m", "Reversed order!")}
          <div style="width:100%"></div>
          ${dimBox("A^T A", "n × n", "Always symmetric ✓", "mat-coral")}
          ${dimBox("A A^T", "m × m", "Not n x n!", "mat-undef")}
        </div>`;
    }
    if (qn === "18" || qn === "19") {
      if (qn === "18") {
        return matHtml(
          [
            ["Identity (det A=2, det B=5)", "Rule", "Value"],
            ["det(A^T)", "det(A^T) = det(A)", "2 ✓"],
            ["det(A^2)", "(det A)^2 = 2^2", "4 (!= 2)"],
            ["det(AB)", "det(A) * det(B)", "10 ✓"],
            ["det(A + B)", "Not additive!", "Unknown (!= 7)"],
            ["det(A^-1 B)", "(1 / det A) * det B", "2.5 ✓"],
          ],
          { title: "Determinant Multiplicativity (3x3)", cols: 3, pivotCoords: [[1, 2], [3, 2], [5, 2]], badCoords: [[2, 2], [4, 2]] }
        );
      }
      return `
        <div class="exp-eq-row">
          ${matHtml([[1, 2], [3, 8]], { title: "A (det = 2)", pivotCoords: [[0, 0]] })}
          <div class="mat-sym">→</div>
          ${matHtml([[1, 2], [0, 2]], { title: "R2 - 3R1 (det = 2)", pivotCoords: [[0, 0], [1, 1]] })}
          <div class="mat-sym">|</div>
          ${matHtml([[3, 8], [1, 2]], { title: "Swap R1<->R2 (det = -2)", badCoords: [[0, 0]] })}
        </div>`;
    }

    // 3. SYSTEMS & ELIMINATION (Q20 - Q25)
    if (qn === "20") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[0, 1], [1, 0]], { title: "P (Permutation)", pivotCoords: [[0, 1], [1, 0]] })}
          <div class="mat-sym">×</div>
          ${matHtml([[0, 1], [2, 3]], { title: "A (zero pivot!)", badCoords: [[0, 0]] })}
          <div class="mat-sym">=</div>
          ${matHtml([[2, 3], [0, 1]], { title: "U (det A = -2)", pivotCoords: [[0, 0], [1, 1]] })}
        </div>`;
    }
    if (qn === "21") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[1, 2, 1], [2, 4, 3], [1, 1, 1]], { title: "A (Start)", pivotCoords: [[0, 0]] })}
          <div class="mat-sym">→</div>
          ${matHtml([[1, 2, 1], [0, 0, 1], [0, -1, 0]], { title: "0 in Pivot 2!", pivotCoords: [[0, 0]], badCoords: [[1, 1]] })}
          <div class="mat-sym">swap</div>
          ${matHtml([[1, 2, 1], [0, -1, 0], [0, 0, 1]], { title: "U (det=+1)", pivotCoords: [[0, 0], [1, 1], [2, 2]] })}
        </div>`;
    }
    if (qn === "22") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[1, 0, 0], [3, 1, 0], [2, 1, 1]], { title: "L (l21=3,l31=2,l32=1)", badCoords: [] })}
          <div class="mat-sym">×</div>
          ${matHtml([[1, 2, 1], [0, -1, -1], [0, 0, 3]], { title: "U (pivots 1,-1,3)", pivotCoords: [[0, 0], [1, 1], [2, 2]] })}
          <div class="mat-sym">⇒</div>
          ${matHtml([[1], [2], [1]], { title: "Solution x (det=-3)", pivotCoords: [[0, 0], [1, 0], [2, 0]] })}
        </div>`;
    }
    if (qn === "23") {
      return matHtml(
        [
          ["Metric (A is 3x5, r=3)", "Formula", "Value"],
          ["Pivots / Rank", "r = m", "3 (3 pivot cols) ✓"],
          ["Free variables", "n - r = 5 - 3", "2 (not 3!) ✓"],
          ["Nullity dim N(A)", "n - r", "2 > 0 ⇒ non-zero x in N(A) ✓"],
          ["Existence C(A)", "r = m = 3", "C(A) = R^3 (all b solvable) ✓"],
          ["Uniqueness", "free = 0?", "False (infinitely many)"],
        ],
        { title: "Full Row Rank Geometry (m=3 < n=5)", cols: 3, pivotCoords: [[1, 2], [2, 2], [3, 2], [4, 2]], badCoords: [[5, 2]] }
      );
    }
    if (qn === "24") {
      return `
        <div style="display:flex;flex-direction:column;gap:10px;width:100%">
          ${matHtml(
            [
              ["1", "0", "2", "3"],
              ["0", "1", "-1", "1"],
            ],
            { title: "RREF [ A | b ]  (x1=pivot, x2=pivot, x3=FREE t)", pivotCoords: [[0, 0], [1, 1]], freeCols: [2] }
          )}
          <div class="dim-note-pill">x = (3, 1, 0) + t(-2, 1, 1) ⇒ t=0 gives (3,1,0); t=1 gives (1,2,1)</div>
        </div>`;
    }
    if (qn === "25") {
      return matHtml(
        [
          ["Stage (Many RHS b)", "Complexity", "Method"],
          ["1. Factor PA = LU once", "O(n^3)", "Depends ONLY on A ✓"],
          ["2. Forward sub L y = P b", "O(n^2)", "Per RHS vector b ✓"],
          ["3. Back sub U x = y", "O(n^2)", "No re-elimination ✓"],
          ["vs Computing A^-1 b", "~3x cost + error", "Avoid in numerical code!"],
        ],
        { title: "Why np.linalg.solve(A, b) Beats Explicit A^-1", cols: 3, pivotCoords: [[1, 2], [2, 2], [3, 2]], badCoords: [[4, 2]] }
      );
    }

    // 4. SUBSPACES, BASIS, RANK & FOUR SUBSPACES (Q26 - Q33)
    if (qn === "26") {
      return matHtml(
        [
          ["Target vector b", "Try au+bv = (a, a+b, b)", "Middle Check (x2 == x1+x3?)", "In span{u,v}?"],
          ["(1, 0, 1)", "a=1, b=1 -> 1+1=2", "2 != 0", "NO"],
          ["(1, 1, 1)", "a=1, b=1 -> 1+1=2", "2 != 1", "NO"],
          ["(1, 2, 1)", "a=1, b=1 -> 1+1=2", "2 == 2 ✓", "YES (1u+1v)"],
          ["(2, 3, 2)", "a=2, b=2 -> 2+2=4", "4 != 3", "NO"],
        ],
        { title: "span{(1,1,0), (0,1,1)} = Plane x1 - x2 + x3 = 0 in R^3", cols: 4, pivotCoords: [[3, 3]], badCoords: [[1, 2], [2, 2], [4, 2]] }
      );
    }
    if (qn === "27") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[1, 2], [2, 4], [3, 6]], { title: "A (3 x 2, col2 = 2*col1)", pivotCoords: [[0, 0]] })}
          <div class="mat-sym">⇒</div>
          ${matHtml([[1], [2], [3]], { title: "C(A): 1D line in R^3", pivotCoords: [[0, 0]] })}
          <div class="mat-sym">&amp;</div>
          ${matHtml([[2], [-1]], { title: "N(A): 1D line in R^2", freeCols: [0] })}
        </div>`;
    }
    if (qn === "28" || qn === "29") {
      if (qn === "28") {
        return matHtml(
          [
            ["Principle in R^3 (dim = 3)", "Verdict", "Why"],
            ["Set containing 0 vector", "Dependent ✓", "1*(0) + 0*others = 0"],
            ["Any 4 vectors in R^3", "Dependent ✓", "Count 4 > dim(R^3) = 3"],
            ["2 vectors span R^3", "False", "Max spanned dim is 2"],
            ["{(1,0,1),(0,1,1),(1,1,2)}", "Dependent!", "v3 = v1 + v2 (rank 2)"],
            ["Every basis of R^3", "Size = 3 ✓", "Minimal spanning = dim = 3"],
          ],
          { title: "Linear Independence & Basis Theorems in R^3", cols: 3, pivotCoords: [[1, 1], [2, 1], [5, 1]], badCoords: [[3, 1], [4, 1]] }
        );
      }
      return matHtml(
        [
          ["Test W = {(x,y,z): x+y+z=0}", "x+y+z", "Status"],
          ["Subspace W = N([1,1,1])", "dim = 3 - 1", "2D Plane through 0 ✓"],
          ["(1,-1,0), (2,-2,0)", "Both sum 0, dependent", "Span 1D line only"],
          ["Any 3 vectors in W", "3 > dim(W)=2", "Always dependent ✓"],
          ["(1, 1, 1)", "1+1+1 = 3 != 0", "Not in W"],
          ["(1,-1,0), (0,1,-1)", "Both in W, indep.", "Valid Basis ✓"],
        ],
        { title: "Null Space Plane x + y + z = 0 (dim = 2)", cols: 3, pivotCoords: [[1, 2], [3, 2], [5, 2]], badCoords: [[2, 2], [4, 2]] }
      );
    }
    if (qn === "30" || qn === "31") {
      const m = qn === "30" ? 4 : 3;
      const n = qn === "30" ? 6 : 4;
      const rTxt = qn === "30" ? "r <= 4" : "r = 2";
      const nullTxt = qn === "30" ? "n-r >= 2" : "4 - 2 = 2";
      const lnullTxt = qn === "30" ? "m-r >= 0" : "3 - 2 = 1";
      return matHtml(
        [
          ["Four Subspaces", "Lives In", "Dimension"],
          ["Column Space C(A)", `R^${m}`, rTxt],
          ["Row Space C(A^T)", `R^${n}`, `${rTxt} (row rank = col rank)`],
          ["Null Space N(A)", `R^${n}`, nullTxt],
          ["Left Null Space N(A^T)", `R^${m}`, lnullTxt],
        ],
        { title: `A is ${m} x ${n} (${qn === "30" ? "Wide: r<=4" : "Rank r=2"})`, cols: 3, pivotCoords: [[1, 2], [2, 2], [3, 2]] }
      );
    }
    if (qn === "32") {
      return `
        <div class="exp-eq-row">
          ${matHtml([[1, 1], [1, -1]], { title: "B = [b1 b2]", pivotCoords: [[0, 0], [1, 1]] })}
          <div class="mat-sym">×</div>
          ${matHtml([[2], [-1]], { title: "c (B-coords)" })}
          <div class="mat-sym">=</div>
          ${matHtml([[1], [3]], { title: "v (Standard coords)", pivotCoords: [[0, 0], [1, 0]] })}
        </div>`;
    }
    // Q33 Redundant features
    return `
      <div class="exp-eq-row">
        ${dimBox("X", "50 × 3", "cols: M, P, T=M+P", "mat-coral")}
        <div class="mat-sym">⇒</div>
        ${dimBox("rank(X)", "<= 2", "c3 = c1 + c2")}
        <div class="mat-sym">⇒</div>
        ${dimBox("X^T X", "3 × 3", "det = 0 (Singular!)", "mat-undef")}
      </div>`;
  }

  function renderInteractiveSandbox(activeQ) {
    const grp = activeQ.group || "vectors";
    const s = uiState;
    if (grp === "vectors") {
      // Interactive Vector & Combination / Projection Sandbox
      const presets = {
        q7: { name: "Q7: Proj x=(2,6) on y=(3,1)", ax: 2, ay: 6, bx: 3, by: 1 },
        q2: { name: "Q2: Affine/Convex a=(1,1), b=(5,9)", ax: 1, ay: 1, bx: 5, by: 9 },
        q4: { name: "Q4: Combo v=(3,4), w=(1,-2)", ax: 3, ay: 4, bx: 1, by: -2 },
        q9: { name: "Q9: Orthogonal a=(1,2), c=(2,-1)", ax: 1, ay: 2, bx: 2, by: -1 },
      };
      const pr = presets[s.vecPreset] || presets.q7;
      const dot = pr.ax * pr.bx + pr.ay * pr.by;
      const normA = Math.hypot(pr.ax, pr.ay);
      const normB = Math.hypot(pr.bx, pr.by);
      const cos = dot / (normA * normB);
      const kStar = dot / (pr.bx * pr.bx + pr.by * pr.by);
      const px = +(s.vecScale * pr.bx).toFixed(2);
      const py = +(s.vecScale * pr.by).toFixed(2);
      const rx = +(pr.ax - px).toFixed(2);
      const ry = +(pr.ay - py).toFixed(2);
      const resDot = +(rx * pr.bx + ry * pr.by).toFixed(2);
      const combX = +(s.affineT * pr.ax + (1 - s.affineT) * pr.bx).toFixed(2);
      const combY = +(s.affineT * pr.ay + (1 - s.affineT) * pr.by).toFixed(2);
      const isConvex = s.affineT >= 0 && s.affineT <= 1;

      const svg = svg2dPlot({
        xMin: -2,
        xMax: 7,
        yMin: -3,
        yMax: 10,
        height: 200,
        segments: [
          { x1: pr.ax, y1: pr.ay, x2: pr.bx, y2: pr.by, color: "#94a3b8", dash: "4 3" },
          { x1: pr.ax, y1: pr.ay, x2: px, y2: py, color: "#d97706", dash: "3 3" },
        ],
        vectors: [
          { x: pr.ax, y: pr.ay, color: "#2563eb", label: `u=(${pr.ax},${pr.ay})` },
          { x: pr.bx, y: pr.by, color: "#0ea5e9", label: `v=(${pr.bx},${pr.by})`, dy: 14 },
          { x: px, y: py, color: "#059669", sw: 3, label: `k·v=(${px},${py})` },
        ],
        points: [{ x: combX, y: combY, color: "#dc2626", label: `mix=(${combX},${combY})` }],
      });

      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><div class="eyebrow">Interactive Vectors Lab (S1–S2)</div><h4>Explore Projection k*v, Residual Orthogonality &amp; Affine/Convex Mixing</h4></div>
            <div class="sandbox-controls">
              <select class="sandbox-select" id="pVecPreset">
                ${Object.entries(presets).map(([k, o]) => `<option value="${k}" ${s.vecPreset === k ? "selected" : ""}>${deps.esc(o.name)}</option>`).join("")}
              </select>
              <button type="button" class="btn btn-sm btn-secondary" id="pVecSnapProj">Snap Exact k* = ${kStar.toFixed(2)}</button>
            </div>
          </div>
          <div class="sandbox-body">
            <div class="null-gen-grid">
              <div>
                <div class="mat-mini-title" style="margin-bottom:4px">SVG &amp; Algebraic Check</div>
                <div id="pVecStage">${svg}</div>
              </div>
              <div class="null-slider-card">
                <div class="null-slider-row"><span>Projection scalar k:</span><span id="pVecScaleVal">${s.vecScale.toFixed(2)} (exact ${kStar.toFixed(2)})</span></div>
                <input type="range" id="pVecScaleRange" min="-0.5" max="2.5" step="0.05" value="${s.vecScale}" />
                <div class="null-slider-row"><span>Affine mix weight t·u + (1-t)·v:</span><span id="pVecTVal">t = ${s.affineT.toFixed(2)}</span></div>
                <input type="range" id="pVecTRange" min="-0.5" max="1.5" step="0.05" value="${s.affineT}" />
                <div id="pVecRes" class="sandbox-result ${Math.abs(resDot) < 0.08 ? "ok" : "bad"}">
                  <span>r·v = ${resDot} ${Math.abs(resDot) < 0.08 ? "(Orthogonal ✓)" : "(Not ⟂ yet)"} · cos θ = ${cos.toFixed(2)}</span>
                  <span>Mix ∈ ${isConvex ? "Convex Segment [0,1]" : "Affine Extension"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (grp === "matrices") {
      const mPresets = {
        q16_sf: { name: "Q16: SF = [[1,-1],[0,-1]]", a: 1, b: -1, c: 0, d: -1 },
        q16_fs: { name: "Q16: FS = [[1,1],[0,-1]]", a: 1, b: 1, c: 0, d: -1 },
        q10: { name: "Q10: Area 2x [[0,-1],[2,0]]", a: 0, b: -1, c: 2, d: 0 },
        q13_sing: { name: "Q13: Singular [[1,2],[2,4]]", a: 1, b: 2, c: 2, d: 4 },
        q13_inv: { name: "Q13: Unimodular [[2,1],[1,1]]", a: 2, b: 1, c: 1, d: 1 },
      };
      const det = +(s.matA * s.matD - s.matB * s.matC).toFixed(2);
      const pts = [
        [0, 0],
        [s.matA, s.matC],
        [s.matA + s.matB, s.matC + s.matD],
        [s.matB, s.matD],
      ];
      const svg = svg2dPlot({
        xMin: -3,
        xMax: 4,
        yMin: -3,
        yMax: 4,
        height: 195,
        polygons: [
          { pts: [[0, 0], [1, 0], [1, 1], [0, 1]], fill: "rgba(100,116,139,0.14)", stroke: "#64748b", dash: "4 3" },
          { pts, fill: det === 0 ? "rgba(220,38,38,0.16)" : "rgba(37,99,235,0.20)", stroke: det === 0 ? "#dc2626" : "#2563eb" },
        ],
        vectors: [
          { x: s.matA, y: s.matC, color: "#2563eb", label: `M e1=(${s.matA},${s.matC})` },
          { x: s.matB, y: s.matD, color: "#059669", label: `M e2=(${s.matB},${s.matD})` },
        ],
      });
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><div class="eyebrow">Interactive 2x2 Transform &amp; Determinant Lab (S3–S5)</div><h4>Adjust Entries [a, b; c, d] -> Watch Unit Square Area |det M| &amp; Columns</h4></div>
            <div class="sandbox-controls">
              <select class="sandbox-select" id="pMatPreset">
                ${Object.entries(mPresets).map(([k, o]) => `<option value="${k}" ${s.matPreset === k ? "selected" : ""}>${deps.esc(o.name)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="sandbox-body">
            <div class="null-gen-grid">
              <div>${svg}</div>
              <div class="null-slider-card">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center">
                  <label>a: <input type="number" class="sandbox-num" data-pmat="matA" value="${s.matA}" step="0.5" /></label>
                  <label>b: <input type="number" class="sandbox-num" data-pmat="matB" value="${s.matB}" step="0.5" /></label>
                  <label>c: <input type="number" class="sandbox-num" data-pmat="matC" value="${s.matC}" step="0.5" /></label>
                  <label>d: <input type="number" class="sandbox-num" data-pmat="matD" value="${s.matD}" step="0.5" /></label>
                </div>
                <div class="sandbox-result ${det !== 0 ? "ok" : "bad"}">
                  <span>det(M) = ${det} · Area Scale = ${Math.abs(det)}x</span>
                  <span>${det === 0 ? "Collapsed (Singular!)" : det > 0 ? "Invertible · Same Orientation" : "Invertible · Flipped Orientation"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (grp === "systems") {
      const t = s.sysT;
      const x1 = +(3 - 2 * t).toFixed(2);
      const x2 = +(1 + t).toFixed(2);
      const x3 = +t.toFixed(2);
      const eq1 = +(x1 + 2 * x3).toFixed(4);
      const eq2 = +(x2 - x3).toFixed(4);
      return `
        <div class="sandbox-card">
          <div class="sandbox-head">
            <div><div class="eyebrow">Interactive RREF &amp; Free-Variable Explorer (S6 · Q24)</div><h4>Slide Free Variable x₃ = t -> Every Point Satisfies RREF [1 0 2 | 3; 0 1 -1 | 1]</h4></div>
            <div class="sandbox-controls">
              <button type="button" class="btn btn-sm btn-secondary" data-pt="0">t = 0 (Particular)</button>
              <button type="button" class="btn btn-sm btn-secondary" data-pt="1">t = 1 (Q24 Check)</button>
              <button type="button" class="btn btn-sm btn-secondary" data-pt="-1">t = -1</button>
            </div>
          </div>
        <div class="sandbox-body">
          <div class="null-gen-grid">
            <div id="pSysMat">${matHtml([[1, 0, 2, 3], [0, 1, -1, 1]], { title: "RREF [ A | b ]", pivotCoords: [[0, 0], [1, 1]], freeCols: [2] })}</div>
            <div class="null-slider-card">
              <div class="null-slider-row"><span>Free Parameter t (= x₃):</span><span id="pSysTVal">${t.toFixed(1)}</span></div>
              <input type="range" id="pSysTRange" min="-3" max="3" step="0.5" value="${t}" />
              <div id="pSysRes" class="sandbox-result ok">
                <span>x = (${x1}, ${x2}, ${x3})</span>
                <span>Check: x₁+2x₃=${eq1}, x₂-x₃=${eq2} ✓</span>
              </div>
            </div>
          </div>
        </div>
        </div>`;
    }

    // subspaces sandbox
    const m = Math.max(1, Math.min(6, s.subM));
    const n = Math.max(1, Math.min(6, s.subN));
    const r = Math.max(0, Math.min(m, n, s.subR));
    const nullity = n - r;
    const lnull = m - r;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><div class="eyebrow">Four Fundamental Subspaces Calculator (S7)</div><h4>Pick Matrix Shape (m × n) &amp; Rank r -> Live Dimensions &amp; Solvability</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="btn btn-sm btn-secondary" data-psub="3,2,1">Q27 (3×2, r=1)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-psub="4,6,4">Q30 (4×6, r≤4)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-psub="3,4,2">Q31 (3×4, r=2)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-psub="5,3,2">Q33 Collinear (r=2)</button>
          </div>
        </div>
        <div class="sandbox-body">
          <div class="null-gen-grid">
            <div id="pSubTable">
              ${matHtml(
                [
                  ["Subspace", "Ambient", "Dim"],
                  ["C(A) Col Space", `R^${m}`, r],
                  ["C(A^T) Row Space", `R^${n}`, r],
                  ["N(A) Null Space", `R^${n}`, nullity],
                  ["N(A^T) Left Null", `R^${m}`, lnull],
                ],
                { title: `A (${m} × ${n}), rank r = ${r}`, cols: 3, pivotCoords: [[1, 2], [2, 2]] }
              )}
            </div>
            <div class="null-slider-card">
              <div class="null-slider-row"><span id="pSubMVal">Rows m = ${m}</span><span id="pSubNVal">Cols n = ${n}</span><span id="pSubRVal">Rank r = ${r}</span></div>
              <label style="font-size:0.78rem">Rows m: <input type="range" id="pSubM" min="1" max="6" value="${m}" /></label>
              <label style="font-size:0.78rem">Cols n: <input type="range" id="pSubN" min="1" max="6" value="${n}" /></label>
              <label style="font-size:0.78rem">Rank r: <input type="range" id="pSubR" min="0" max="${Math.min(m, n)}" value="${r}" /></label>
              <div id="pSubRes" class="sandbox-result ${r === m && r === n ? "ok" : r === n ? "ok" : "bad"}">
                <span>Ax=b all b? ${r === m ? "YES (r=m)" : `NO (r<m)`}</span>
                <span>Unique? ${nullity === 0 ? "YES (N(A)={0})" : `NO (free=${nullity})`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderWorkspace(activeQ) {
    const { esc } = deps;
    const sol = activeQ.solution;
    const qProg = ensureQProg(activeQ.number);
    const activeExp = uiState.activeExpByQ[activeQ.number] || 1;
    const expIdx = activeExp - 1;
    const analysis = sol.optionAnalysis[expIdx] || sol.optionAnalysis[0];
    const codeDrawerOpen = Boolean(uiState.showCodeDrawer[activeQ.number]);

    const optionsHtml = activeQ.options
      .map((opt, idx) => {
        const expNum = idx + 1;
        const isChecked = (qProg.selected || []).includes(opt.id);
        const isInspecting = activeExp === expNum;
        const a = sol.optionAnalysis[idx];
        const isTruth = sol.correctOptions.includes(opt.id);

        let cls = isInspecting ? "inspecting" : "";
        let badge = "";
        if (qProg.checked) {
          if (isChecked && isTruth) {
            cls = "opt-correct";
            badge = `<span class="badge badge-available">✓ Correct</span>`;
          } else if (isChecked && !isTruth) {
            cls = "opt-wrong";
            badge = `<span class="badge badge-danger">✕ False</span>`;
          } else if (!isChecked && isTruth) {
            cls = "opt-missed";
            badge = `<span class="badge badge-upcoming">Missed</span>`;
          } else {
            badge = `<span class="badge badge-info">Excluded ✓</span>`;
          }
        }

        const shortExplain = a ? `${a.shapeTrace} — ${a.explanation}` : "";
        return `
          <div class="mcq-opt-card ${cls}">
            <div class="mcq-opt-row">
              <label class="mcq-opt-label">
                <input type="checkbox" value="${esc(opt.id)}" ${isChecked ? "checked" : ""} data-p-opt="${esc(opt.id)}" />
                <span class="mcq-opt-text"><strong>(${esc(opt.id)})</strong> ${fmtInline(opt.text)}</span>
              </label>
              <div class="mcq-opt-right">
                ${badge}
                <button type="button" class="exp-inspect-btn ${isInspecting ? "active" : ""}" data-p-exp="${expNum}">EXP ${expNum}</button>
              </div>
            </div>
            ${qProg.checked && shortExplain ? `<div class="mcq-opt-explain">${fmtInline(shortExplain)}</div>` : ""}
          </div>`;
      })
      .join("");

    const selectedSorted = [...(qProg.selected || [])].sort().join(", ") || "none";
    const truthSorted = [...sol.correctOptions].sort().join(", ");
    const verifyBanner = qProg.checked
      ? `<div class="verify-box ${qProg.isCorrect ? "ok" : "warn"}">
           <strong>${qProg.isCorrect ? `✓ Exact Match (${truthSorted})!` : `Picked [${esc(selectedSorted)}] · Official Key: [${esc(truthSorted)}]`}</strong>
           <div style="margin-top:4px">${fmtInline(sol.keyTakeaway)}</div>
         </div>`
      : "";

    const codeDrawerHtml =
      codeDrawerOpen && sol.pythonCheck
        ? `<div class="q-drawer">
             <div class="q-drawer-head">
               <span>Verified NumPy Check (Executed Output Match)</span>
               <div style="display:flex;gap:8px">
                 <button type="button" class="btn btn-sm btn-secondary" id="copyPracticePyBtn">📋 Copy</button>
                 <button type="button" class="btn btn-sm btn-outline" id="closePracticeCodeBtn">Close ✕</button>
               </div>
             </div>
             <pre class="assign-code-pre"><code class="language-python">${esc(sol.pythonCheck.code)}</code></pre>
             <pre class="assign-code-pre" style="margin-top:8px">${esc(sol.pythonCheck.expectedOutput)}</pre>
           </div>`
        : "";

    const stageCls = uiState.animStep === 0 ? "stage-focused" : uiState.animStep === 1 ? "stage-dimmed" : "";
    const sumCls = uiState.animStep === 1 ? "stage-focused" : uiState.animStep === 0 ? "stage-dimmed" : "";

    return `
      <div class="q-banner-card">
        <div class="q-banner-main">
          <div>
            <div class="q-title-row">
              <span class="q-num-pill">Q${esc(activeQ.number)}</span>
              <h3>${esc(activeQ.title.replace(/^Q\d+:\s*/, ""))}</h3>
              <span class="badge badge-info">${esc(activeQ.session || "Sessions 1–7")}</span>
              ${(sol.conceptTags || []).map((t) => `<span class="badge badge-available">${esc(t)}</span>`).join("")}
            </div>
            <p class="q-statement-line">${fmtInline(activeQ.problemStatement)}</p>
            <p class="q-sub-note">${esc(activeQ.answerType || "Select ALL that apply.")} · Click <strong>EXP 1–5</strong> to inspect each option's visual derivation.</p>
          </div>
          <div class="q-banner-actions">
            <button type="button" class="btn btn-sm ${codeDrawerOpen ? "btn-primary" : "btn-secondary"}" id="togglePracticeCodeBtn">🐍 NumPy Check</button>
            <button type="button" class="btn btn-sm btn-outline" id="fillPracticeKeyBtn">Show Official Answer</button>
          </div>
        </div>
        ${codeDrawerHtml}
      </div>

      <div class="exp-split-grid">
        <section class="assign-panel mcq-panel">
          <div class="mcq-panel-top">
            <div>
              <div class="eyebrow">Multi-Select Check</div>
              <h4>Select all true statements</h4>
            </div>
            <span class="badge badge-info">${(qProg.selected || []).length} selected</span>
          </div>
          <div class="mcq-list">${optionsHtml}</div>
          <div class="mcq-footer">
            <div class="mcq-btn-row">
              <button type="button" class="btn btn-primary" id="verifyPracticeBtn">Verify Selected Answers</button>
              <button type="button" class="btn btn-outline" id="clearPracticeBtn">Clear</button>
            </div>
            ${verifyBanner}
          </div>
        </section>

        <section class="assign-panel exp-stage-panel">
          <div class="exp-tabbar">
            <div class="exp-tabs-group">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) =>
                    `<button type="button" class="exp-tab-btn ${activeExp === n ? "active" : ""}" data-p-exp="${n}">EXP ${n} (${activeQ.options[n - 1]?.id || ""})</button>`
                )
                .join("")}
            </div>
            <button type="button" class="btn btn-sm btn-animate ${uiState.animPlaying ? "playing" : ""}" id="pAnimBtn">
              ${uiState.animPlaying ? "⏸ Playing Steps…" : "▶ Animate Step-by-Step"}
            </button>
          </div>
          <div class="exp-canvas">
            <div class="exp-slide-head">
              <span class="badge ${analysis.isCorrect ? "badge-available" : "badge-danger"}">Option (${esc(analysis.id)}) · ${esc(analysis.verdict)}</span>
              <h4>${fmtInline(analysis.statement)}</h4>
            </div>
            <div class="exp-stage-box ${stageCls}">
              ${renderQuestionVisual(activeQ, expIdx)}
            </div>
            <div class="exp-summary-card ${analysis.isCorrect ? "cream" : "rose"} ${sumCls}">
              <strong>Step Trace (${esc(analysis.id)}): ${fmtInline(analysis.shapeTrace)}</strong>
              <div>${fmtInline(analysis.explanation)}</div>
            </div>
          </div>
        </section>
      </div>

      ${renderInteractiveSandbox(activeQ)}
    `;
  }

  function filteredQuestions() {
    return questions.filter((q) => {
      if (uiState.groupFilter !== "all" && q.group !== uiState.groupFilter) return false;
      const p = progress.questions[q.number];
      if (uiState.statusFilter === "exact") return Boolean(p && p.isCorrect);
      if (uiState.statusFilter === "remaining") return !(p && p.isCorrect);
      return true;
    });
  }

  function render() {
    if (!meta || !questions.length) return;
    const { esc } = deps;

    const total = questions.length;
    const checkedCount = questions.filter((q) => progress.questions[q.number]?.checked).length;
    const exactCount = questions.filter((q) => progress.questions[q.number]?.isCorrect).length;

    const navBadge = document.getElementById("practiceNavBadge");
    if (navBadge) navBadge.textContent = exactCount > 0 ? `${exactCount}/${total}` : `${total}`;

    const bannerEl = document.getElementById("practiceBanner");
    const activeQ = qByNum[uiState.activeQ] || questions[0];
    const activeIdx = questions.findIndex((q) => q.number === activeQ.number);
    const prevQ = questions[(activeIdx - 1 + total) % total];
    const nextQ = questions[(activeIdx + 1) % total];

    if (bannerEl) {
      bannerEl.innerHTML = `
        <div class="assign-topbar-left">
          <div class="assign-progress-pill">
            <span class="assign-dot-live"></span>
            <span>Practice (S1–S7) · <strong>${exactCount}/${total}</strong> Exact · ${checkedCount}/${total} Checked</span>
          </div>
          <span class="badge badge-info">${esc(GROUP_LABELS[activeQ.group] || "Sessions 1–7")}</span>
        </div>
        <div class="assign-topbar-right">
          ${meta.pdfPath ? `<button type="button" class="btn btn-sm btn-outline" id="pOpenPdfBtn">📄 Practice PDF</button>` : ""}
          <button type="button" class="btn btn-sm btn-secondary" id="pPrevBtn">← Q${esc(prevQ.number)}</button>
          <button type="button" class="btn btn-sm btn-secondary" id="pNextBtn">Q${esc(nextQ.number)} →</button>
          <button type="button" class="btn btn-sm ${uiState.presentationMode ? "btn-primary" : "btn-outline"}" id="pPresBtn">
            ${uiState.presentationMode ? "✕ Exit Presentation" : "⛶ Presentation Mode"}
          </button>
        </div>`;
    }

    const layoutEl = document.getElementById("practiceLayout");
    if (layoutEl) layoutEl.classList.toggle("presentation-mode", uiState.presentationMode);

    const groupEl = document.getElementById("practiceGroupPills");
    if (groupEl) {
      groupEl.innerHTML = (meta.groups || [])
        .map(
          (g) =>
            `<button type="button" class="pill ${uiState.groupFilter === g.id ? "active" : ""}" data-p-group="${esc(g.id)}">${esc(g.label)}</button>`
        )
        .join("");
    }

    const filterEl = document.getElementById("practiceFilterPills");
    if (filterEl) {
      filterEl.innerHTML = [
        { id: "all", label: "All" },
        { id: "exact", label: `Exact (${exactCount})` },
        { id: "remaining", label: `Todo (${total - exactCount})` },
      ]
        .map(
          (f) =>
            `<button type="button" class="pill ${uiState.statusFilter === f.id ? "active" : ""}" data-p-status="${f.id}">${esc(f.label)}</button>`
        )
        .join("");
    }

    const listEl = document.getElementById("practiceQuestionList");
    const visList = filteredQuestions();
    if (listEl) {
      listEl.innerHTML = visList.length
        ? visList
            .map((q) => {
              const p = progress.questions[q.number];
              const isAct = q.number === activeQ.number;
              const statusHtml = p?.isCorrect
                ? `<span class="q-status-done">✓ Exact (${q.solution.correctOptions.join(",")})</span>`
                : p?.checked
                ? `<span style="color:var(--amber)">● Review</span>`
                : `${esc(q.session || "")} · 5 options`;
              return `
                <button type="button" class="nav-item ${isAct ? "active" : ""}" data-p-q="${esc(q.number)}">
                  <div class="q-nav-top">
                    <span class="q-badge-sm">Q${esc(q.number)}</span>
                    <strong>${esc(q.title.replace(/^Q\d+:\s*/, ""))}</strong>
                  </div>
                  <div class="q-nav-meta">${statusHtml}</div>
                </button>`;
            })
            .join("")
        : `<p class="muted" style="padding:8px 6px">No questions match this filter.</p>`;
    }

    const wsEl = document.getElementById("practiceWorkspace");
    if (wsEl) {
      wsEl.innerHTML = renderWorkspace(activeQ);
      if (window.hljs) {
        wsEl.querySelectorAll("pre code").forEach((b) => window.hljs.highlightElement(b));
      }
    }

    bindEvents(activeQ, prevQ, nextQ);
  }

  function bindEvents(activeQ, prevQ, nextQ) {
    const qn = activeQ.number;
    const pOpenPdfBtn = document.getElementById("pOpenPdfBtn");
    if (pOpenPdfBtn && deps.openPdfModal) {
      pOpenPdfBtn.onclick = () => deps.openPdfModal(meta.pdfPath, meta.pdfName || "LA Practice Questions (S1–7)");
    }
    const pPrevBtn = document.getElementById("pPrevBtn");
    if (pPrevBtn) {
      pPrevBtn.onclick = () => {
        stopAnimTimer();
        uiState.activeQ = prevQ.number;
        render();
      };
    }
    const pNextBtn = document.getElementById("pNextBtn");
    if (pNextBtn) {
      pNextBtn.onclick = () => {
        stopAnimTimer();
        uiState.activeQ = nextQ.number;
        render();
      };
    }
    const pPresBtn = document.getElementById("pPresBtn");
    if (pPresBtn) {
      pPresBtn.onclick = () => {
        uiState.presentationMode = !uiState.presentationMode;
        render();
      };
    }

    document.querySelectorAll("[data-p-group]").forEach((btn) => {
      btn.onclick = () => {
        stopAnimTimer();
        uiState.groupFilter = btn.dataset.pGroup;
        const vis = filteredQuestions();
        if (vis.length && !vis.some((x) => x.number === uiState.activeQ)) {
          uiState.activeQ = vis[0].number;
        }
        render();
      };
    });

    document.querySelectorAll("[data-p-status]").forEach((btn) => {
      btn.onclick = () => {
        stopAnimTimer();
        uiState.statusFilter = btn.dataset.pStatus;
        render();
      };
    });

    document.querySelectorAll("[data-p-q]").forEach((btn) => {
      btn.onclick = () => {
        stopAnimTimer();
        uiState.activeQ = btn.dataset.pQ;
        render();
      };
    });

    document.querySelectorAll("[data-p-opt]").forEach((cb) => {
      cb.onchange = () => {
        const qp = ensureQProg(qn);
        const set = new Set(qp.selected || []);
        if (cb.checked) set.add(cb.value);
        else set.delete(cb.value);
        qp.selected = [...set].sort();
        saveProgress();
        render();
      };
    });

    document.querySelectorAll("[data-p-exp]").forEach((btn) => {
      btn.onclick = () => {
        stopAnimTimer();
        uiState.activeExpByQ[qn] = Number(btn.dataset.pExp);
        render();
      };
    });

    const verifyBtn = document.getElementById("verifyPracticeBtn");
    if (verifyBtn) {
      verifyBtn.onclick = () => {
        const qp = ensureQProg(qn);
        const sel = [...(qp.selected || [])].sort().join(",");
        const truth = [...activeQ.solution.correctOptions].sort().join(",");
        qp.checked = true;
        qp.isCorrect = sel === truth;
        saveProgress();
        render();
      };
    }

    const clearBtn = document.getElementById("clearPracticeBtn");
    if (clearBtn) {
      clearBtn.onclick = () => {
        progress.questions[qn] = { selected: [], checked: false, isCorrect: false };
        saveProgress();
        render();
      };
    }

    const fillKeyBtn = document.getElementById("fillPracticeKeyBtn");
    if (fillKeyBtn) {
      fillKeyBtn.onclick = () => {
        progress.questions[qn] = {
          selected: [...activeQ.solution.correctOptions].sort(),
          checked: true,
          isCorrect: true,
        };
        saveProgress();
        render();
      };
    }

    const toggleCodeBtn = document.getElementById("togglePracticeCodeBtn");
    if (toggleCodeBtn) {
      toggleCodeBtn.onclick = () => {
        uiState.showCodeDrawer[qn] = !uiState.showCodeDrawer[qn];
        render();
      };
    }
    const closeCodeBtn = document.getElementById("closePracticeCodeBtn");
    if (closeCodeBtn) {
      closeCodeBtn.onclick = () => {
        uiState.showCodeDrawer[qn] = false;
        render();
      };
    }
    const copyPyBtn = document.getElementById("copyPracticePyBtn");
    if (copyPyBtn && activeQ.solution.pythonCheck) {
      copyPyBtn.onclick = () => deps.copyToClipboard(activeQ.solution.pythonCheck.code, copyPyBtn);
    }

    const animBtn = document.getElementById("pAnimBtn");
    if (animBtn) {
      animBtn.onclick = () => {
        if (uiState.animPlaying) {
          stopAnimTimer();
          render();
          return;
        }
        uiState.animPlaying = true;
        uiState.animStep = 0;
        render();
        uiState.animTimer = setInterval(() => {
          uiState.animStep += 1;
          if (uiState.animStep > 1) {
            stopAnimTimer();
          }
          render();
        }, 1250);
      };
    }

    // Topic Sandbox Bindings
    const pVecPreset = document.getElementById("pVecPreset");
    if (pVecPreset) {
      pVecPreset.onchange = () => {
        uiState.vecPreset = pVecPreset.value;
        render();
      };
    }
    const pVecSnapProj = document.getElementById("pVecSnapProj");
    if (pVecSnapProj) {
      pVecSnapProj.onclick = () => {
        const m = pVecSnapProj.textContent.match(/([-0-9.]+)$/);
        if (m) uiState.vecScale = Number(m[1]);
        render();
      };
    }
    const pVecScaleRange = document.getElementById("pVecScaleRange");
    const pVecTRange = document.getElementById("pVecTRange");
    const syncVecSandboxDom = () => {
      const tmp = document.createElement("div");
      tmp.innerHTML = renderInteractiveSandbox(activeQ);
      const st = document.getElementById("pVecStage");
      const newSt = tmp.querySelector("#pVecStage");
      if (st && newSt) st.innerHTML = newSt.innerHTML;
      const res = document.getElementById("pVecRes");
      const newRes = tmp.querySelector("#pVecRes");
      if (res && newRes) {
        res.className = newRes.className;
        res.innerHTML = newRes.innerHTML;
      }
      const sv = document.getElementById("pVecScaleVal");
      const nsv = tmp.querySelector("#pVecScaleVal");
      if (sv && nsv) sv.textContent = nsv.textContent;
      const tv = document.getElementById("pVecTVal");
      const ntv = tmp.querySelector("#pVecTVal");
      if (tv && ntv) tv.textContent = ntv.textContent;
    };
    if (pVecScaleRange) {
      pVecScaleRange.oninput = () => {
        uiState.vecScale = Number(pVecScaleRange.value);
        syncVecSandboxDom();
      };
    }
    if (pVecTRange) {
      pVecTRange.oninput = () => {
        uiState.affineT = Number(pVecTRange.value);
        syncVecSandboxDom();
      };
    }

    const pMatPreset = document.getElementById("pMatPreset");
    if (pMatPreset) {
      pMatPreset.onchange = () => {
        const map = {
          q16_sf: [1, -1, 0, -1],
          q16_fs: [1, 1, 0, -1],
          q10: [0, -1, 2, 0],
          q13_sing: [1, 2, 2, 4],
          q13_inv: [2, 1, 1, 1],
        };
        uiState.matPreset = pMatPreset.value;
        const vals = map[pMatPreset.value];
        if (vals) [uiState.matA, uiState.matB, uiState.matC, uiState.matD] = vals;
        render();
      };
    }
    document.querySelectorAll("[data-pmat]").forEach((inp) => {
      inp.onchange = () => {
        uiState[inp.dataset.pmat] = Number(inp.value) || 0;
        render();
      };
    });

    const pSysTRange = document.getElementById("pSysTRange");
    if (pSysTRange) {
      pSysTRange.oninput = () => {
        uiState.sysT = Number(pSysTRange.value);
        const t = uiState.sysT;
        const valEl = document.getElementById("pSysTVal");
        if (valEl) valEl.textContent = t.toFixed(1);
        const resEl = document.getElementById("pSysRes");
        if (resEl) {
          const x1 = +(3 - 2 * t).toFixed(2);
          const x2 = +(1 + t).toFixed(2);
          const x3 = +t.toFixed(2);
          resEl.innerHTML = `<span>x = (${x1}, ${x2}, ${x3})</span><span>Check: x₁+2x₃=${+(x1 + 2 * x3).toFixed(4)}, x₂-x₃=${+(x2 - x3).toFixed(4)} ✓</span>`;
        }
      };
    }
    document.querySelectorAll("[data-pt]").forEach((btn) => {
      btn.onclick = () => {
        uiState.sysT = Number(btn.dataset.pt);
        render();
      };
    });

    document.querySelectorAll("[data-psub]").forEach((btn) => {
      btn.onclick = () => {
        const [m, n, r] = btn.dataset.psub.split(",").map(Number);
        uiState.subM = m;
        uiState.subN = n;
        uiState.subR = r;
        render();
      };
    });
    const pSubM = document.getElementById("pSubM");
    const pSubN = document.getElementById("pSubN");
    const pSubR = document.getElementById("pSubR");
    const syncSubSandboxDom = () => {
      const m = uiState.subM;
      const n = uiState.subN;
      const maxR = Math.min(m, n);
      uiState.subR = Math.min(uiState.subR, maxR);
      if (pSubR) {
        pSubR.max = String(maxR);
        pSubR.value = String(uiState.subR);
      }
      const tmp = document.createElement("div");
      tmp.innerHTML = renderInteractiveSandbox(activeQ);
      const tbl = document.getElementById("pSubTable");
      const newTbl = tmp.querySelector("#pSubTable");
      if (tbl && newTbl) tbl.innerHTML = newTbl.innerHTML;
      const res = document.getElementById("pSubRes");
      const newRes = tmp.querySelector("#pSubRes");
      if (res && newRes) {
        res.className = newRes.className;
        res.innerHTML = newRes.innerHTML;
      }
      ["pSubMVal", "pSubNVal", "pSubRVal"].forEach((id) => {
        const el = document.getElementById(id);
        const nel = tmp.querySelector("#" + id);
        if (el && nel) el.textContent = nel.textContent;
      });
    };
    if (pSubM) pSubM.oninput = () => { uiState.subM = Number(pSubM.value); syncSubSandboxDom(); };
    if (pSubN) pSubN.oninput = () => { uiState.subN = Number(pSubN.value); syncSubSandboxDom(); };
    if (pSubR) pSubR.oninput = () => { uiState.subR = Number(pSubR.value); syncSubSandboxDom(); };
  }

  window.PracticeLab = {
    init(injectedDeps) {
      deps = injectedDeps;
      meta = (deps.DATA && deps.DATA.practiceSet) || null;
      questions = (meta && meta.questions) || [];
      qByNum = {};
      questions.forEach((q) => {
        qByNum[q.number] = q;
      });
      if (questions.length && !qByNum[uiState.activeQ]) {
        uiState.activeQ = questions[0].number;
      }
      if (!globalPdfBound) {
        globalPdfBound = true;
        document.addEventListener("click", (e) => {
          const trigger = e.target.closest("[data-open-practice-pdf]");
          if (trigger && meta && meta.pdfPath && deps && deps.openPdfModal) {
            deps.openPdfModal(meta.pdfPath, meta.pdfName || "LA Practice Questions (S1–7)");
          }
        });
      }
      render();
    },
    selectQuestion(qNum) {
      const target = String(qNum).padStart(2, "0");
      if (qByNum[target]) {
        stopAnimTimer();
        uiState.activeQ = target;
        uiState.groupFilter = "all";
        uiState.statusFilter = "all";
        render();
      }
    },
    selectGroup(groupId) {
      stopAnimTimer();
      uiState.groupFilter = groupId || "all";
      const vis = filteredQuestions();
      if (vis.length) uiState.activeQ = vis[0].number;
      render();
    },
  };
})();
