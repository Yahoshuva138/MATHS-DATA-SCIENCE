(function () {
  function matHtml(rows, opts = {}) {
    const hiRows = opts.hiRows || [];
    const hiCols = opts.hiCols || [];
    const hiDiag = Boolean(opts.hiDiag);
    const badDiag = Boolean(opts.badDiag);
    const title = opts.title || "";
    const cols = rows[0] ? rows[0].length : 2;
    return `
      <div class="mat-mini-wrap">
        ${title ? `<div class="mat-mini-title">${title}</div>` : ""}
        <div class="mat-mini-grid" style="grid-template-columns:repeat(${cols}, minmax(34px, auto))">
          ${rows
            .map((row, r) =>
              row
                .map((val, c) => {
                  const isHi = hiRows.includes(r) || hiCols.includes(c) || (hiDiag && r === c);
                  const isBad = badDiag && r === c;
                  const cls = isBad ? "cell-bad" : isHi ? "cell-pivot" : "";
                  return `<div class="mat-mini-cell ${cls}">${val}</div>`;
                })
                .join("")
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function svg2dTransform(M, pt, label) {
    const W = 250;
    const H = 210;
    const cx = 95;
    const cy = 125;
    const sc = 26;
    const mapX = (x) => cx + x * sc;
    const mapY = (y) => cy - y * sc;
    const mul = (v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];

    const sq = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const tSq = sq.map(mul);
    const origPts = sq.map(([x, y]) => `${mapX(x)},${mapY(y)}`).join(" ");
    const transPts = tSq.map(([x, y]) => `${mapX(x)},${mapY(y)}`).join(" ");
    const e1 = mul([1, 0]);
    const e2 = mul([0, 1]);
    const pOut = pt ? mul(pt) : null;
    const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];

    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage" aria-label="${label}">
        <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="var(--border)" stroke-width="1.2" />
        <line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" stroke="var(--border)" stroke-width="1.2" />
        <polygon points="${origPts}" fill="rgba(148,163,184,0.18)" stroke="var(--text-muted)" stroke-dasharray="3 3" stroke-width="1.2" />
        <polygon points="${transPts}" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${mapX(e1[0])}" y2="${mapY(e1[1])}" stroke="#2563eb" stroke-width="2.2" />
        <circle cx="${mapX(e1[0])}" cy="${mapY(e1[1])}" r="3.5" fill="#2563eb" />
        <line x1="${cx}" y1="${cy}" x2="${mapX(e2[0])}" y2="${mapY(e2[1])}" stroke="#0d9488" stroke-width="2.2" />
        <circle cx="${mapX(e2[0])}" cy="${mapY(e2[1])}" r="3.5" fill="#0d9488" />
        ${
          pOut
            ? `<circle cx="${mapX(pt[0])}" cy="${mapY(pt[1])}" r="3.5" fill="var(--text-muted)" />
               <line x1="${mapX(pt[0])}" y1="${mapY(pt[1])}" x2="${mapX(pOut[0])}" y2="${mapY(pOut[1])}" stroke="#ea580c" stroke-dasharray="3 2" stroke-width="1.5" />
               <circle cx="${mapX(pOut[0])}" cy="${mapY(pOut[1])}" r="4.5" fill="#ea580c" />`
            : ""
        }
        <text x="10" y="18" fill="var(--text-muted)" font-size="10" font-family="JetBrains Mono, monospace">det = ${det.toFixed(1)}</text>
      </svg>
    `;
  }

  function svgLinesPlot(mode) {
    const W = 280;
    const H = 210;
    const cx = 75;
    const cy = 145;
    const sc = 34;
    const mx = (x) => cx + x * sc;
    const my = (y) => cy - y * sc;
    // Line 1: x + 2y = 3 -> y = (3 - x)/2
    const l1 = `x1="${mx(-1)}" y1="${my(2)}" x2="${mx(4)}" y2="${my(-0.5)}"`;
    // Line 2 depends on mode
    let l2 = "";
    let note = "";
    if (mode === "S1") {
      l2 = `x1="${mx(-1)}" y1="${my(2)}" x2="${mx(4)}" y2="${my(-0.5)}"`;
      note = "Coincident lines (x₁+2x₂=3) → ∞ solutions";
    } else if (mode === "S2") {
      l2 = `x1="${mx(-1)}" y1="${my(2.25)}" x2="${mx(4)}" y2="${my(-0.25)}"`;
      note = "Parallel lines (3/2 ≠ 7/4) → 0 solutions";
    } else {
      l2 = `x1="${mx(-0.5)}" y1="${my(-1)}" x2="${mx(2.5)}" y2="${my(2)}"`;
      note = "Intersecting lines at (1, 1) → 1 unique solution";
    }
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage">
          <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="var(--border)" stroke-width="1.2" />
          <line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" stroke="var(--border)" stroke-width="1.2" />
          <line ${l1} stroke="#2563eb" stroke-width="3" />
          <line ${l2} stroke="${mode === "S1" ? "#10b981" : "#e11d48"}" stroke-width="2.2" stroke-dasharray="${mode === "S1" ? "6 4" : "none"}" />
          ${mode === "U1" ? `<circle cx="${mx(1)}" cy="${my(1)}" r="5" fill="#10b981" />` : ""}
        </svg>
        <span class="muted" style="font-size:0.78rem">${note}</span>
      </div>
    `;
  }

  const state = {
    q02Order: "AB",
    q03: { a: 2, b: 1, c: 5, d: 3, rhs1: 1, rhs2: 2 },
    q04Step: 3,
    q05Choice: "S",
    q06Choice: "A",
    q07Deg: 90,
    q08Mode: "full",
    q09Mode: "S1",
    q10Op: "orig",
    q11View: "col",
  };

  function renderQ02Exp(exp) {
    const A = [[1, 2], [0, 1]];
    const B = [[1, 0], [3, 1]];
    const AB = [[7, 2], [3, 1]];
    const BA = [[1, 2], [3, 7]];
    if (exp === 1) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>Determinant of Product: det(AB) = det(A)·det(B)</h4></div>
        <div id="q2-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(A, { title: "A (det=1)" })}<span>×</span>${matHtml(B, { title: "B (det=1)" })}<span>=</span>${matHtml(AB, { title: "AB (det=7·1-2·3=1)" })}</div>
        <div id="q2-sum" class="exp-summary-card cream"><div><strong>Summary:</strong> <code>det(A) = 1</code>, <code>det(B) = 1</code> → <code>det(AB) = 1 × 1 = 1</code>.</div></div>`;
    }
    if (exp === 2) {
      return `
        <div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>Transpose Order Trap: (AB)ᵀ = Bᵀ Aᵀ ≠ Aᵀ Bᵀ</h4></div>
        <div id="q2-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml([[7, 3], [2, 1]], { title: "(AB)ᵀ = Bᵀ Aᵀ" })}<span style="color:var(--red);font-weight:800">≠</span>${matHtml([[1, 3], [2, 7]], { title: "Aᵀ Bᵀ", badDiag: true })}</div>
        <div id="q2-sum" class="exp-summary-card rose"><div><strong>Summary:</strong> Transpose reverses order: <code>(AB)ᵀ = Bᵀ Aᵀ</code>, not <code>Aᵀ Bᵀ</code>.</div></div>`;
    }
    if (exp === 3) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span><h4>Computing Product AB = [[7, 2], [3, 1]]</h4></div>
        <div id="q2-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(A, { title: "A" })}<span>×</span>${matHtml(B, { title: "B" })}<span>=</span>${matHtml(AB, { title: "AB", hiRows: [0] })}</div>
        <div id="q2-sum" class="exp-summary-card cream"><div>✓ Row 1: <code>[1·1+2·3, 1·0+2·1] = [7, 2]</code> · Row 2: <code>[0·1+1·3, 0·0+1·1] = [3, 1]</code>.</div></div>`;
    }
    if (exp === 4) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>Computing Product BA = [[1, 2], [3, 7]]</h4></div>
        <div id="q2-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(B, { title: "B" })}<span>×</span>${matHtml(A, { title: "A" })}<span>=</span>${matHtml(BA, { title: "BA", hiRows: [1] })}</div>
        <div id="q2-sum" class="exp-summary-card cream"><div>✓ Row 1: <code>[1·1+0·0, 1·2+0·1] = [1, 2]</code> · Row 2: <code>[3·1+1·0, 3·2+1·1] = [3, 7]</code>.</div></div>`;
    }
    return `
      <div class="exp-slide-head"><span class="badge badge-danger">EXP 5 • OPTION E IS FALSE ✕</span><h4>Non-Commutativity: AB ≠ BA</h4></div>
      <div id="q2-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${matHtml(AB, { title: "AB", hiDiag: true })}<span style="color:var(--red);font-weight:800">≠</span>${matHtml(BA, { title: "BA", badDiag: true })}</div>
      <div id="q2-sum" class="exp-summary-card rose"><div>✕ <code>AB</code> has <code>7</code> at (1,1) while <code>BA</code> has <code>1</code> at (1,1) — order matters!</div></div>`;
  }

  function renderQ03Exp(exp) {
    const A = [[2, 1], [5, 3]];
    const Ainv = [[3, -1], [-5, 2]];
    if (exp === 1) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>Solve Ax = (1, 2) using x = A⁻¹ b</h4></div>
        <div id="q3-s1" class="exp-stage-box exp-eq-row" style="gap:12px">${matHtml(Ainv, { title: "A⁻¹" })}<span>×</span>${matHtml([[1], [2]], { title: "b" })}<span>=</span>${matHtml([[1], [-1]], { title: "x = (1, -1)", hiCols: [0] })}</div>
        <div id="q3-sum" class="exp-summary-card cream"><div>✓ Check: <code>2(1) + 1(-1) = 1</code> and <code>5(1) + 3(-1) = 2</code>.</div></div>`;
    }
    if (exp === 2) {
      return `
        <div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>Socks-and-Shoes Rule: (AB)⁻¹ = B⁻¹ A⁻¹</h4></div>
        <div id="q3-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>(AB)(B⁻¹A⁻¹) = A(BB⁻¹)A⁻¹ = AIA⁻¹ = I</code></div>
        <div id="q3-sum" class="exp-summary-card rose"><div>✕ Must reverse the order: <code>(AB)⁻¹ = B⁻¹ A⁻¹</code>, NOT <code>A⁻¹ B⁻¹</code>.</div></div>`;
    }
    if (exp === 3) {
      return `
        <div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>Sign Trap: Off-Diagonal Entries Must Be Negated</h4></div>
        <div id="q3-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(A, { title: "A" })}<span>×</span>${matHtml([[3, 1], [5, 2]], { title: "Wrong signs", badDiag: false })}<span>=</span>${matHtml([[11, 4], [30, 11]], { title: "Not I!", badDiag: true })}</div>
        <div id="q3-sum" class="exp-summary-card rose"><div>✕ Missing minus signs on <code>-b</code> and <code>-c</code> gives <code>[[11,4],[30,11]] ≠ I</code>.</div></div>`;
    }
    if (exp === 4) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>Determinant: det(A) = ad - bc = 1</h4></div>
        <div id="q3-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>det([[2, 1], [5, 3]]) = (2 × 3) - (1 × 5) = 6 - 5 = 1</code></div>
        <div id="q3-sum" class="exp-summary-card cream"><div>✓ Because <code>det(A) = 1 ≠ 0</code>, A is invertible and A⁻¹ keeps integer entries!</div></div>`;
    }
    return `
      <div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>2×2 Inverse Formula: Swap Diagonal, Negate Off-Diagonal</h4></div>
      <div id="q3-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(A, { title: "A" })}<span>→</span>${matHtml(Ainv, { title: "A⁻¹ = [[3,-1],[-5,2]]", hiDiag: true })}</div>
      <div id="q3-sum" class="exp-summary-card cream"><div>✓ <code>A · A⁻¹ = [[2·3+1·(-5), 2(-1)+1·2], [5·3+3(-5), 5(-1)+3·2]] = [[1,0],[0,1]]</code>.</div></div>`;
  }

  function renderQ04Exp(exp) {
    const L = [[1, 0, 0], [2, 1, 0], [4, 3, 1]];
    const U = [[2, 1, 1], [0, 1, 1], [0, 0, 2]];
    if (exp === 1) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>det(A) = Product of U’s Pivots = 4</h4></div>
        <div id="q4-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(L, { title: "L (det = 1)" })}<span>×</span>${matHtml(U, { title: "U (pivots 2,1,2)", hiDiag: true })}</div>
        <div id="q4-sum" class="exp-summary-card cream"><div>✓ <code>det(A) = det(L)·det(U) = 1 · (2 × 1 × 2) = 4</code>.</div></div>`;
    }
    if (exp === 2) {
      return `
        <div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>LU Complexity: O(n³), Not n²</h4></div>
        <div id="q4-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)">Factoring A = LU: <code>≈ (2/3)n³</code> ops &nbsp;|&nbsp; Solving Ly=b, Ux=y: <code>≈ 2n²</code> ops</div>
        <div id="q4-sum" class="exp-summary-card rose"><div>✕ Factoring costs cubic work <code>O(n³)</code>; only the triangular back-solves afterward cost <code>O(n²)</code>.</div></div>`;
    }
    if (exp === 3) {
      return `
        <div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>L Always Has 1s on Its Diagonal</h4></div>
        <div id="q4-s1" class="exp-stage-box exp-eq-row">${matHtml(L, { title: "Unit Lower Triangular L", hiDiag: true })}</div>
        <div id="q4-sum" class="exp-summary-card rose"><div>✕ Diagonal of <code>L</code> is <code>(1, 1, 1)</code>; pivot <code>2</code> stays in <code>U[1,1]</code>.</div></div>`;
    }
    if (exp === 4) {
      return `
        <div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>Upper Triangular U Has Pivots 2, 1, 2</h4></div>
        <div id="q4-s1" class="exp-stage-box exp-eq-row">${matHtml(U, { title: "Upper Triangular U", hiDiag: true })}</div>
        <div id="q4-sum" class="exp-summary-card cream"><div>✓ R2-2R1 gives pivot <code>1</code>; R3-4R1 then R3-3R2 gives pivot <code>2</code>.</div></div>`;
    }
    return `
      <div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>Multipliers: l₂₁ = 2, l₃₁ = 4, l₃₂ = 3</h4></div>
      <div id="q4-s1" class="exp-stage-box exp-eq-row">${matHtml(L, { title: "Multipliers in L", hiRows: [1, 2] })}</div>
      <div id="q4-sum" class="exp-summary-card cream"><div>✓ <code>l₂₁ = 4/2 = 2</code>, <code>l₃₁ = 8/2 = 4</code> (new R3 = [0,3,5]), then <code>l₃₂ = 3/1 = 3</code>.</div></div>`;
  }

  function renderQ05Exp(exp) {
    const S = [[2, 0], [0, 3]];
    const H = [[1, 1], [0, 1]];
    const P = [[1, 0], [0, 0]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>Shear H Sends (0, 1) to (1, 1)</h4></div>
        <div id="q5-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(H, [0, 1], "Shear H")}${matHtml([[1], [1]], { title: "H·(0,1)", hiCols: [0] })}</div>
        <div id="q5-sum" class="exp-summary-card cream"><div>✓ Column 2 of H is <code>(1, 1)</code> — the image of <code>e₂ = (0, 1)</code>.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>Shear H Preserves Areas (det H = 1)</h4></div>
        <div id="q5-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(H, null, "Shear Area")}${matHtml(H, { title: "det(H) = 1·1 - 1·0 = 1", hiDiag: true })}</div>
        <div id="q5-sum" class="exp-summary-card rose"><div>✕ Shearing slides horizontal layers sideways without changing base or height (area = 1).</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span><h4>Scaling S Scales Areas by det(S) = 6</h4></div>
        <div id="q5-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(S, null, "Scaling S")}${matHtml(S, { title: "2 × 3 = 6", hiDiag: true })}</div>
        <div id="q5-sum" class="exp-summary-card cream"><div>✓ Stretching x by 2 and y by 3 turns the 1×1 square into a 2×3 rectangle of area <strong>6</strong>.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 4 • OPTION D IS FALSE ✕</span><h4>Projection P Is Singular (Not Invertible)</h4></div>
        <div id="q5-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(P, [1, 2], "Projection P")}${matHtml(P, { title: "det(P) = 0", badDiag: true })}</div>
        <div id="q5-sum" class="exp-summary-card rose"><div>✕ P crushes every vertical line onto the x-axis, losing y forever (<code>det(P) = 0</code>).</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>S Sends (1, 1) to (2, 3)</h4></div>
      <div id="q5-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(S, [1, 1], "S(1,1)")}${matHtml([[2], [3]], { title: "S·(1,1) = (2, 3)", hiCols: [0] })}</div>
      <div id="q5-sum" class="exp-summary-card cream"><div>✓ <code>2·1 = 2</code> and <code>3·1 = 3</code>, landing at <strong>(2, 3)</strong>.</div></div>`;
  }

  function renderQ06Exp(exp) {
    const M1 = [[3, 1], [1, 2]];
    const M2 = [[1, 2], [2, 4]];
    const M3 = [[1, 0], [0, -3]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>det = +5 &gt; 0 Preserves Orientation</h4></div>
        <div id="q6-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(M1, null, "det +5")}${matHtml(M1, { title: "det = 6 - 1 = +5" })}</div>
        <div id="q6-sum" class="exp-summary-card cream"><div>✓ Positive determinant keeps counter-clockwise orientation intact.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>Invertible Iff det(M) ≠ 0</h4></div>
        <div id="q6-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>det ≠ 0</code> → invertible &nbsp;|&nbsp; <code>det = 0</code> → singular (collapsed!)</div>
        <div id="q6-sum" class="exp-summary-card rose"><div>✕ Zero determinant means collapsed area (many inputs map to the same output), so no inverse exists.</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span><h4>Unit Square Maps to Parallelogram of Area 5</h4></div>
        <div id="q6-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(M1, null, "Area 5")}<div><code>Area = |det| = |3·2 - 1·1| = 5</code></div></div>
        <div id="q6-sum" class="exp-summary-card cream"><div>✓ Columns <code>(3,1)</code> and <code>(1,2)</code> span a parallelogram of area <strong>5</strong>.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 4 • OPTION D IS FALSE ✕</span><h4>Negative Determinant = Flip + |det| Area Scale</h4></div>
        <div id="q6-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(M3, null, "det -3")}<div><code>Area scale = |-3| = +3</code> (mirrored)</div></div>
        <div id="q6-sum" class="exp-summary-card rose"><div>✕ Area is always non-negative (<code>3×</code>); the minus sign indicates orientation reversal.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>Rank-1 Collapse: [[1, 2], [2, 4]] Squashes Plane to Line</h4></div>
      <div id="q6-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(M2, [1, 1], "Line collapse")}${matHtml(M2, { title: "Col 2 = 2·Col 1", badDiag: true })}</div>
      <div id="q6-sum" class="exp-summary-card cream"><div>✓ Both columns lie along <code>(1, 2)</code>, so the entire plane collapses onto that line.</div></div>`;
  }

  function renderQ07Exp(exp) {
    const R = [[0, -1], [1, 0]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 1 • OPTION A IS FALSE ✕</span><h4>Rotation Preserves Vector Lengths</h4></div>
        <div id="q7-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(R, [2, 3], "Length preserved")}<div><code>‖R(x,y)‖ = √((-y)² + x²) = ‖(x,y)‖</code></div></div>
        <div id="q7-sum" class="exp-summary-card rose"><div>✕ Pure rotation never stretches or shrinks vectors.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 2 • OPTION B IS TRUE ✓</span><h4>R Sends e₁ = (1, 0) to (0, 1)</h4></div>
        <div id="q7-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(R, [1, 0], "R e1")}${matHtml([[0], [1]], { title: "Column 1 of R", hiCols: [0] })}</div>
        <div id="q7-sum" class="exp-summary-card cream"><div>✓ Column 1 of R tells us immediately where <code>e₁ = (1, 0)</code> lands: <strong>(0, 1)</strong>.</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span><h4>Applying R Twice Gives R² = -I (180° Rotation)</h4></div>
        <div id="q7-s1" class="exp-stage-box exp-eq-row" style="gap:12px">${matHtml(R, { title: "R" })}<span>×</span>${matHtml(R, { title: "R" })}<span>=</span>${matHtml([[-1, 0], [0, -1]], { title: "-I (180°)", hiDiag: true })}</div>
        <div id="q7-sum" class="exp-summary-card cream"><div>✓ Rotating 90° twice = rotating 180°, flipping every <code>(x, y)</code> to <code>(-x, -y)</code>.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>R Sends (2, 3) to (-3, 2)</h4></div>
        <div id="q7-s1" class="exp-stage-box exp-eq-row" style="gap:16px">${svg2dTransform(R, [2, 3], "R(2,3)")}${matHtml([[-3], [2]], { title: "(-y, x) = (-3, 2)", hiCols: [0] })}</div>
        <div id="q7-sum" class="exp-summary-card cream"><div>✓ <code>(0·2 - 1·3, 1·2 + 0·3) = (-3, 2)</code>.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 5 • OPTION E IS FALSE ✕</span><h4>det(R) = +1 (Not -1)</h4></div>
      <div id="q7-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>det([[0, -1], [1, 0]]) = (0)(0) - (-1)(1) = +1</code></div>
      <div id="q7-sum" class="exp-summary-card rose"><div>✕ Rotation preserves area and orientation, so <code>det(R) = +1</code>.</div></div>`;
  }

  function renderQ08Exp(exp) {
    const X = [[1, 2], [3, 4], [5, 6]];
    const G = [[35, 44], [44, 56]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>Xᵀ X Is Always Symmetric</h4></div>
        <div id="q8-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(G, { title: "XᵀX = [[35,44],[44,56]]", hiDiag: true })}<div><code>(XᵀX)ᵀ = Xᵀ(Xᵀ)ᵀ = XᵀX</code></div></div>
        <div id="q8-sum" class="exp-summary-card cream"><div>✓ Off-diagonal entries both equal <code>1·2 + 3·4 + 5·6 = 44</code>.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 2 • OPTION B IS TRUE ✓</span><h4>Xᵀ X Has Shape 2 × 2</h4></div>
        <div id="q8-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>Xᵀ (2 × 3) · X (3 × 2) → 2 × 2</code> (feature × feature)</div>
        <div id="q8-sum" class="exp-summary-card cream"><div>✓ 2 features yield a <strong>2 × 2</strong> feature Gram matrix.</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>X Xᵀ Has Shape 3 × 3 (Not 2 × 2)</h4></div>
        <div id="q8-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>X (3 × 2) · Xᵀ (2 × 3) → 3 × 3</code> (sample × sample)</div>
        <div id="q8-sum" class="exp-summary-card rose"><div>✕ Outer dimensions of <code>XXᵀ</code> are <code>3 × 3</code> (number of samples).</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>Entry (1, 1) of Xᵀ X Equals 35</h4></div>
        <div id="q8-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(X, { title: "X", hiCols: [0] })}<span>→</span>${matHtml(G, { title: "1² + 3² + 5² = 35", hiRows: [0], hiCols: [0] })}</div>
        <div id="q8-sum" class="exp-summary-card cream"><div>✓ <code>1² + 3² + 5² = 1 + 9 + 25 = 35</code>.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 5 • OPTION E IS FALSE ✕</span><h4>Xᵀ X Fails Invertibility If Columns Are Dependent</h4></div>
      <div id="q8-s1" class="exp-stage-box exp-eq-row" style="gap:12px">${matHtml([[1, 2], [2, 4], [3, 6]], { title: "Col 2 = 2·Col 1" })}<span>→</span>${matHtml([[14, 28], [28, 56]], { title: "det(XᵀX) = 0", badDiag: true })}</div>
      <div id="q8-sum" class="exp-summary-card rose"><div>✕ <code>XᵀX</code> is invertible <strong>only</strong> when X has linearly independent columns.</div></div>`;
  }

  function renderQ09Exp(exp) {
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>S₁ Has Infinitely Many Solutions</h4></div>
        <div id="q9-s1" class="exp-stage-box">${svgLinesPlot("S1")}</div>
        <div id="q9-sum" class="exp-summary-card cream"><div>✓ Row 2 is <code>2 × Row 1</code> including RHS (<code>6 = 2·3</code>), giving <code>0 = 0</code> and 1 free variable.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 2 • OPTION B IS TRUE ✓</span><h4>Ax = 0 Always Has x = 0</h4></div>
        <div id="q9-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>A · 0 = 0</code> holds for every matrix A!</div>
        <div id="q9-sum" class="exp-summary-card cream"><div>✓ Homogeneous systems are always consistent because <code>x = 0</code> always works.</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>A 2 × 3 System With 2 Pivots Has Infinitely Many Solutions</h4></div>
        <div id="q9-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>n = 3 unknowns</code>, <code>r = 2 pivots</code> → <code>3 - 2 = 1 free variable</code> → ∞ solutions</div>
        <div id="q9-sum" class="exp-summary-card rose"><div>✕ More columns than pivots guarantees a free variable, so solutions can never be unique.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>S₂ Has No Solution (Inconsistent)</h4></div>
        <div id="q9-s1" class="exp-stage-box">${svgLinesPlot("S2")}</div>
        <div id="q9-sum" class="exp-summary-card cream"><div>✓ <code>R2 - 2·R1</code> produces <code>0x₁ + 0x₂ = 7 - 6 = 1</code>, an impossible contradiction.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 5 • OPTION E IS FALSE ✕</span><h4>Row 0 = 5 Means No Solution</h4></div>
      <div id="q9-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>0·x₁ + 0·x₂ = 5</code> → <strong style="color:var(--red)">Impossible!</strong></div>
      <div id="q9-sum" class="exp-summary-card rose"><div>✕ <code>0 = 0</code> allows infinitely many solutions; <code>0 = 5</code> means zero solutions.</div></div>`;
  }

  function renderQ10Exp(exp) {
    const A = [[1, 2, 3], [0, 4, 5], [1, 0, 6]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>det(Aᵀ) = det(A) = 22</h4></div>
        <div id="q10-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml(A, { title: "A (det=22)" })}<span>→ᵀ</span>${matHtml([[1, 0, 1], [2, 4, 0], [3, 5, 6]], { title: "Aᵀ (det=22)" })}</div>
        <div id="q10-sum" class="exp-summary-card cream"><div>✓ Transposing never changes the determinant.</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>Row Swap Flips Determinant Sign to -22</h4></div>
        <div id="q10-s1" class="exp-stage-box exp-eq-row" style="gap:14px">${matHtml([[0, 4, 5], [1, 2, 3], [1, 0, 6]], { title: "R1 ↔ R2", hiRows: [0, 1] })}<div><code>det = -22</code></div></div>
        <div id="q10-sum" class="exp-summary-card rose"><div>✕ Swapping two rows always multiplies the determinant by <code>-1</code>.</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>det(A⁻¹) = 1 / det(A) = 1 / 22</h4></div>
        <div id="q10-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>det(A) · det(A⁻¹) = det(I) = 1</code> → <code>det(A⁻¹) = 1/22</code></div>
        <div id="q10-sum" class="exp-summary-card rose"><div>✕ Inverse determinant is the reciprocal <code>1/22 ≈ 0.0455</code>, not <code>-22</code>.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>det(2A) = 2³ · det(A) = 176</h4></div>
        <div id="q10-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)">3 rows × factor 2 → <code>2³ · 22 = 8 · 22 = 176</code></div>
        <div id="q10-sum" class="exp-summary-card cream"><div>✓ For an <code>n × n</code> matrix, <code>det(kA) = kⁿ det(A)</code>.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>Cofactor Expansion: det(A) = 22</h4></div>
      <div id="q10-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>1(4·6 - 5·0) - 2(0·6 - 5·1) + 3(0·0 - 4·1) = 24 + 10 - 12 = 22</code></div>
      <div id="q10-sum" class="exp-summary-card cream"><div>✓ Direct cofactor expansion along Row 1 yields <strong>22</strong>.</div></div>`;
  }

  function renderQ11Exp(exp) {
    const A = [[1, 2], [3, 4]];
    if (exp === 1) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span><h4>Column Picture: Ax = 1·(1, 3) - 1·(2, 4)</h4></div>
        <div id="q11-s1" class="exp-stage-box exp-eq-row" style="gap:10px">${matHtml(A, { title: "Columns of A", hiCols: [0, 1] })}<span>×</span>${matHtml([[1], [-1]], { title: "Weights" })}<span>=</span><div><code>1(1,3) - 1(2,4) = (-1,-1)</code></div></div>
        <div id="q11-sum" class="exp-summary-card cream"><div>✓ Ax is always a linear combination of the columns of A!</div></div>`;
    }
    if (exp === 2) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span><h4>(3, 7) Is A·(1, 1), Not A·(1, -1)</h4></div>
        <div id="q11-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>[1·1 + 2·(-1), 3·1 + 4·(-1)] = (-1, -1) ≠ (3, 7)</code></div>
        <div id="q11-sum" class="exp-summary-card rose"><div>✕ Adding columns gives (3,7), whereas subtracting column 2 gives (-1,-1).</div></div>`;
    }
    if (exp === 3) {
      return `<div class="exp-slide-head"><span class="badge badge-danger">EXP 3 • OPTION C IS FALSE ✕</span><h4>Row j of AB Equals (Row j of A) × B</h4></div>
        <div id="q11-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)">Correct: <code>(AB)[j, :] = A[j, :] @ B</code> &nbsp;|&nbsp; Wrong: <code>B[j, :] @ A</code></div>
        <div id="q11-sum" class="exp-summary-card rose"><div>✕ Row j of AB is a combination of the rows of B weighted by row j of A.</div></div>`;
    }
    if (exp === 4) {
      return `<div class="exp-slide-head"><span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span><h4>Column j of AB Equals A × (Column j of B)</h4></div>
        <div id="q11-s1" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono)"><code>(AB)[:, j] = A @ B[:, j]</code></div>
        <div id="q11-sum" class="exp-summary-card cream"><div>✓ A acts on each column of B independently to form each column of AB.</div></div>`;
    }
    return `<div class="exp-slide-head"><span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span><h4>Ax = (-1, -1)</h4></div>
      <div id="q11-s1" class="exp-stage-box exp-eq-row" style="gap:10px">${matHtml(A, { title: "A" })}<span>×</span>${matHtml([[1], [-1]], { title: "x" })}<span>=</span>${matHtml([[-1], [-1]], { title: "Ax", hiCols: [0] })}</div>
      <div id="q11-sum" class="exp-summary-card cream"><div>✓ Both the row picture and column picture yield <code>(-1, -1)</code>.</div></div>`;
  }

  // Bottom sandboxes for Q02-Q11
  function renderQ02Sandbox() {
    const A = [[1, 2], [0, 1]];
    const B = [[1, 0], [3, 1]];
    const res = state.q02Order === "AB" ? [[7, 2], [3, 1]] : [[1, 2], [3, 7]];
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Order Switcher</span><h4>Compare A·B vs B·A Side-by-Side</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="pill ${state.q02Order === "AB" ? "active" : ""}" data-q2-order="AB">Compute A · B</button>
            <button type="button" class="pill ${state.q02Order === "BA" ? "active" : ""}" data-q2-order="BA">Compute B · A</button>
          </div>
        </div>
        <div class="sandbox-body exp-eq-row" style="gap:14px">
          ${matHtml(state.q02Order === "AB" ? A : B, { title: state.q02Order === "AB" ? "A" : "B" })}
          <span>×</span>
          ${matHtml(state.q02Order === "AB" ? B : A, { title: state.q02Order === "AB" ? "B" : "A" })}
          <span>=</span>
          ${matHtml(res, { title: `${state.q02Order} (det = 1)`, hiDiag: true })}
        </div>
      </div>`;
  }

  function renderQ03ResultHtml() {
    const { a, b, c, d, rhs1, rhs2 } = state.q03;
    const det = a * d - b * c;
    const ok = det !== 0;
    const inv = ok ? [[(d / det).toFixed(2), (-b / det).toFixed(2)], [(-c / det).toFixed(2), (a / det).toFixed(2)]] : null;
    const x1 = ok ? ((d * rhs1 - b * rhs2) / det).toFixed(2) : "—";
    const x2 = ok ? ((-c * rhs1 + a * rhs2) / det).toFixed(2) : "—";
    return `
      <span class="badge ${ok ? "badge-available" : "badge-danger"}">det = ${det}</span>
      ${ok ? `${matHtml(inv, { title: "A⁻¹" })}<div class="sandbox-result ok">x = (${x1}, ${x2})</div>` : `<div class="sandbox-result bad">Singular (det = 0): No inverse!</div>`}
    `;
  }

  function renderQ03Sandbox() {
    const { a, b, c, d, rhs1, rhs2 } = state.q03;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive 2×2 Inverse &amp; Solver</span><h4>Tweak Matrix Entries and Watch A⁻¹ &amp; x = A⁻¹b</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="btn btn-sm btn-outline" id="q3ResetBtn">Reset Q03</button>
          </div>
        </div>
        <div class="sandbox-body" style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-family:var(--font-mono);font-size:0.82rem">
            <span>A =</span>
            <input type="number" value="${a}" data-q3-in="a" class="sandbox-num" />
            <input type="number" value="${b}" data-q3-in="b" class="sandbox-num" />
            <span>|</span>
            <input type="number" value="${c}" data-q3-in="c" class="sandbox-num" />
            <input type="number" value="${d}" data-q3-in="d" class="sandbox-num" />
            <span style="margin-left:8px">b =</span>
            <input type="number" value="${rhs1}" data-q3-in="rhs1" class="sandbox-num" />
            <input type="number" value="${rhs2}" data-q3-in="rhs2" class="sandbox-num" />
          </div>
          <div id="q3ResultMount" class="exp-eq-row" style="gap:12px">${renderQ03ResultHtml()}</div>
        </div>
      </div>`;
  }

  function renderQ04Sandbox() {
    const steps = [
      { label: "0: Original A", L: [[1,0,0],[0,1,0],[0,0,1]], U: [[2,1,1],[4,3,3],[8,7,9]], note: "Start: pivot u₁₁ = 2" },
      { label: "1: R2 - 2·R1", L: [[1,0,0],[2,1,0],[0,0,1]], U: [[2,1,1],[0,1,1],[8,7,9]], note: "Eliminated (2,1) with l₂₁ = 4/2 = 2" },
      { label: "2: R3 - 4·R1", L: [[1,0,0],[2,1,0],[4,1,1]], U: [[2,1,1],[0,1,1],[0,3,5]], note: "Eliminated (3,1) with l₃₁ = 8/2 = 4" },
      { label: "3: R3 - 3·R2 → U", L: [[1,0,0],[2,1,0],[4,3,1]], U: [[2,1,1],[0,1,1],[0,0,2]], note: "Eliminated (3,2) with l₃₂ = 3/1 = 3 → Done! det = 2·1·2 = 4" },
    ];
    const st = steps[state.q04Step] || steps[3];
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive LU Elimination Stepper</span><h4>Step Through Forward Elimination of A = L · U</h4></div>
          <div class="sandbox-controls">
            ${steps.map((s, idx) => `<button type="button" class="pill ${state.q04Step === idx ? "active" : ""}" data-q4-step="${idx}">${s.label}</button>`).join("")}
          </div>
        </div>
        <div class="sandbox-body" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
          <div class="exp-eq-row" style="gap:14px">${matHtml(st.L, { title: "L", hiRows: [1, 2] })}<span>×</span>${matHtml(st.U, { title: "Current U", hiDiag: true })}</div>
          <div class="sandbox-result ok" style="flex:1 1 220px">${st.note}</div>
        </div>
      </div>`;
  }

  function renderQ05Sandbox() {
    const map = { S: { M: [[2,0],[0,3]], name: "Scaling S" }, H: { M: [[1,1],[0,1]], name: "Shear H" }, P: { M: [[1,0],[0,0]], name: "Projection P" } };
    const cur = map[state.q05Choice] || map.S;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive 2D Matrix Geometry</span><h4>Compare Scaling, Shear, and Projection on Unit Square</h4></div>
          <div class="sandbox-controls">
            ${Object.entries(map).map(([k, v]) => `<button type="button" class="pill ${state.q05Choice === k ? "active" : ""}" data-q5-pick="${k}">${v.name}</button>`).join("")}
          </div>
        </div>
        <div class="sandbox-body exp-eq-row" style="gap:20px">${svg2dTransform(cur.M, [1, 1], cur.name)}${matHtml(cur.M, { title: cur.name, hiDiag: true })}</div>
      </div>`;
  }

  function renderQ06Sandbox() {
    const map = {
      A: { M: [[3,1],[1,2]], label: "[[3,1],[1,2]] (det=+5)" },
      B: { M: [[1,2],[2,4]], label: "[[1,2],[2,4]] (det=0)" },
      C: { M: [[1,0],[0,-3]], label: "[[1,0],[0,-3]] (det=-3)" },
    };
    const cur = map[state.q06Choice] || map.A;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Area &amp; Orientation Explorer</span><h4>Inspect Positive, Zero, and Negative Determinants</h4></div>
          <div class="sandbox-controls">
            ${Object.entries(map).map(([k, v]) => `<button type="button" class="pill ${state.q06Choice === k ? "active" : ""}" data-q6-pick="${k}">${v.label}</button>`).join("")}
          </div>
        </div>
        <div class="sandbox-body exp-eq-row" style="gap:20px">${svg2dTransform(cur.M, null, cur.label)}${matHtml(cur.M, { title: cur.label })}</div>
      </div>`;
  }

  function renderQ07BodyHtml() {
    const rad = (state.q07Deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const R = [[c, -s], [s, c]];
    const px = (c * 2 - s * 3).toFixed(2);
    const py = (s * 2 + c * 3).toFixed(2);
    return `
      ${svg2dTransform(R, [2, 3], "Rotation")}
      ${matHtml([[c.toFixed(2), (-s).toFixed(2)], [s.toFixed(2), c.toFixed(2)]], { title: `R(${state.q07Deg}°)` })}
      <div class="sandbox-result ok">R·(2, 3) = (${px}, ${py}) · det = +1.00</div>
    `;
  }

  function renderQ07Sandbox() {
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Rotation Angle Explorer</span><h4>Rotate (2, 3) &amp; the Unit Square by θ = <span id="q7DegTitle">${state.q07Deg}</span>°</h4></div>
          <div class="sandbox-controls">
            <input type="range" min="0" max="360" step="15" value="${state.q07Deg}" id="q7AngleSlider" />
            ${[0, 90, 180, 270].map((d) => `<button type="button" class="pill ${state.q07Deg === d ? "active" : ""}" data-q7-deg="${d}">${d}°</button>`).join("")}
          </div>
        </div>
        <div id="q7BodyMount" class="sandbox-body exp-eq-row" style="gap:18px">${renderQ07BodyHtml()}</div>
      </div>`;
  }

  function renderQ08Sandbox() {
    const isFull = state.q08Mode === "full";
    const X = isFull ? [[1,2],[3,4],[5,6]] : [[1,2],[2,4],[3,6]];
    const G = isFull ? [[35,44],[44,56]] : [[14,28],[28,56]];
    const det = isFull ? 24 : 0;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Gram Matrix Tester</span><h4>Independent vs Dependent Feature Columns</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="pill ${isFull ? "active" : ""}" data-q8-mode="full">Q08 Data (Independent)</button>
            <button type="button" class="pill ${!isFull ? "active" : ""}" data-q8-mode="dep">Col 2 = 2·Col 1 (Singular)</button>
          </div>
        </div>
        <div class="sandbox-body exp-eq-row" style="gap:16px">
          ${matHtml(X, { title: "X (3×2)" })}
          <span>→</span>
          ${matHtml(G, { title: "XᵀX (2×2)", badDiag: !isFull, hiDiag: isFull })}
          <div class="sandbox-result ${isFull ? "ok" : "bad"}">det(XᵀX) = ${det} (${isFull ? "Invertible ✓" : "Singular ✗"})</div>
        </div>
      </div>`;
  }

  function renderQ09Sandbox() {
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive 2D Solution Cases</span><h4>Compare Coincident, Parallel, and Intersecting Systems</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="pill ${state.q09Mode === "S1" ? "active" : ""}" data-q9-mode="S1">S₁: Coincident (∞)</button>
            <button type="button" class="pill ${state.q09Mode === "S2" ? "active" : ""}" data-q9-mode="S2">S₂: Parallel (0)</button>
            <button type="button" class="pill ${state.q09Mode === "U1" ? "active" : ""}" data-q9-mode="U1">Invertible (1)</button>
          </div>
        </div>
        <div class="sandbox-body" style="display:flex;justify-content:center">${svgLinesPlot(state.q09Mode)}</div>
      </div>`;
  }

  function renderQ10Sandbox() {
    const ops = {
      orig: { M: [[1,2,3],[0,4,5],[1,0,6]], det: "22", note: "Original matrix A" },
      tr: { M: [[1,0,1],[2,4,0],[3,5,6]], det: "22", note: "Transpose Aᵀ: det unchanged" },
      swap: { M: [[0,4,5],[1,2,3],[1,0,6]], det: "-22", note: "Swap R1 ↔ R2: sign flips" },
      scale2: { M: [[2,4,6],[0,8,10],[2,0,12]], det: "176", note: "2A: 2³ × 22 = 176" },
      inv: { M: [[1,2,3],[0,4,5],[1,0,6]], det: "1/22", note: "Inverse A⁻¹: 1 / det(A)" },
    };
    const cur = ops[state.q10Op] || ops.orig;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive Determinant Rule Tester</span><h4>Apply Row Ops, Transpose, or Scaling to 3×3 A</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="pill ${state.q10Op === "orig" ? "active" : ""}" data-q10-op="orig">A</button>
            <button type="button" class="pill ${state.q10Op === "tr" ? "active" : ""}" data-q10-op="tr">Aᵀ</button>
            <button type="button" class="pill ${state.q10Op === "swap" ? "active" : ""}" data-q10-op="swap">Swap R1↔R2</button>
            <button type="button" class="pill ${state.q10Op === "scale2" ? "active" : ""}" data-q10-op="scale2">2·A</button>
            <button type="button" class="pill ${state.q10Op === "inv" ? "active" : ""}" data-q10-op="inv">A⁻¹</button>
          </div>
        </div>
        <div class="sandbox-body exp-eq-row" style="gap:16px">
          ${matHtml(cur.M, { title: cur.note })}
          <div class="sandbox-result ok">det = <strong>${cur.det}</strong></div>
        </div>
      </div>`;
  }

  function renderQ11Sandbox() {
    const views = {
      row: "Row Dot Products: [1·1 + 2·(-1), 3·1 + 4·(-1)] = (-1, -1)",
      col: "Column Combination: 1·[1, 3]ᵀ + (-1)·[2, 4]ᵀ = (-1, -1)",
      matcol: "Column j of AB = A @ B[:, j] (transforming each column of B)",
      matrow: "Row j of AB = A[j, :] @ B (combining rows of B)",
    };
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div><span class="panel-eyebrow">Interactive 4-Views Switcher</span><h4>Switch Perspective on Matrix Multiplication</h4></div>
          <div class="sandbox-controls">
            <button type="button" class="pill ${state.q11View === "col" ? "active" : ""}" data-q11-view="col">1. Column Combo</button>
            <button type="button" class="pill ${state.q11View === "row" ? "active" : ""}" data-q11-view="row">2. Row Dots</button>
            <button type="button" class="pill ${state.q11View === "matcol" ? "active" : ""}" data-q11-view="matcol">3. Cols of AB</button>
            <button type="button" class="pill ${state.q11View === "matrow" ? "active" : ""}" data-q11-view="matrow">4. Rows of AB</button>
          </div>
        </div>
        <div class="sandbox-body"><div class="sandbox-result ok">${views[state.q11View]}</div></div>
      </div>`;
  }

  function mkSeq(prefix) {
    const s = { label: "Diagram", all: [`${prefix}-s1`, `${prefix}-sum`], focus: [`${prefix}-s1`] };
    const sum = { label: "Summary", all: [`${prefix}-s1`, `${prefix}-sum`], focus: [`${prefix}-sum`] };
    return { 1: [s, sum], 2: [s, sum], 3: [s, sum], 4: [s, sum], 5: [s, sum] };
  }

  window.ASSIGNMENT_EXTRA_SPECS = {
    "02": { expTabs: ["EXP 1 • det(AB)", "EXP 2 • (AB)ᵀ", "EXP 3 • AB", "EXP 4 • BA", "EXP 5 • AB≠BA"], selectTrueLabel: "Select True (A, C, D)", renderExpCanvas: renderQ02Exp, renderBottomSandbox: renderQ02Sandbox, afterRender: () => {}, animSequences: mkSeq("q2"), verifySuccessMsg: "✓ Exact Match (3/3): det(AB)=1, AB=[[7,2],[3,1]], BA=[[1,2],[3,7]].", verifyWarnMsg: "Check EXP 2 & EXP 5 on the right." },
    "03": { expTabs: ["EXP 1 • Ax=b", "EXP 2 • (AB)⁻¹", "EXP 3 • Signs", "EXP 4 • det=1", "EXP 5 • A⁻¹"], selectTrueLabel: "Select True (A, D, E)", renderExpCanvas: renderQ03Exp, renderBottomSandbox: renderQ03Sandbox, afterRender: () => {}, animSequences: mkSeq("q3"), verifySuccessMsg: "✓ Exact Match (3/3): x=(1,-1), det(A)=1, A⁻¹=[[3,-1],[-5,2]].", verifyWarnMsg: "Check EXP 2 & EXP 3 on the right." },
    "04": { expTabs: ["EXP 1 • det=4", "EXP 2 • O(n³)", "EXP 3 • L diag", "EXP 4 • U diag", "EXP 5 • l_ij"], selectTrueLabel: "Select True (A, D, E)", renderExpCanvas: renderQ04Exp, renderBottomSandbox: renderQ04Sandbox, afterRender: () => {}, animSequences: mkSeq("q4"), verifySuccessMsg: "✓ Exact Match (3/3): det=4, U diag (2,1,2), multipliers (2,4,3).", verifyWarnMsg: "Check EXP 2 & EXP 3 on the right." },
    "05": { expTabs: ["EXP 1 • H(0,1)", "EXP 2 • det(H)", "EXP 3 • det(S)", "EXP 4 • P⁻¹", "EXP 5 • S(1,1)"], selectTrueLabel: "Select True (A, C, E)", renderExpCanvas: renderQ05Exp, renderBottomSandbox: renderQ05Sandbox, afterRender: () => {}, animSequences: mkSeq("q5"), verifySuccessMsg: "✓ Exact Match (3/3): H(0,1)=(1,1), det(S)=6, S(1,1)=(2,3).", verifyWarnMsg: "Check EXP 2 & EXP 4 on the right." },
    "06": { expTabs: ["EXP 1 • det>0", "EXP 2 • det=0?", "EXP 3 • Area=5", "EXP 4 • det=-3", "EXP 5 • Line"], selectTrueLabel: "Select True (A, C, E)", renderExpCanvas: renderQ06Exp, renderBottomSandbox: renderQ06Sandbox, afterRender: () => {}, animSequences: mkSeq("q6"), verifySuccessMsg: "✓ Exact Match (3/3): det=+5 preserves orientation, area=5, [[1,2],[2,4]] collapses to a line.", verifyWarnMsg: "Check EXP 2 & EXP 4 on the right." },
    "07": { expTabs: ["EXP 1 • Length", "EXP 2 • R·e₁", "EXP 3 • R²=-I", "EXP 4 • R(2,3)", "EXP 5 • det=1"], selectTrueLabel: "Select True (B, C, D)", renderExpCanvas: renderQ07Exp, renderBottomSandbox: renderQ07Sandbox, afterRender: () => {}, animSequences: mkSeq("q7"), verifySuccessMsg: "✓ Exact Match (3/3): R(1,0)=(0,1), R²=-I, R(2,3)=(-3,2).", verifyWarnMsg: "Check EXP 1 & EXP 5 on the right." },
    "08": { expTabs: ["EXP 1 • Sym", "EXP 2 • XᵀX", "EXP 3 • XXᵀ", "EXP 4 • Entry 35", "EXP 5 • Inv?"], selectTrueLabel: "Select True (A, B, D)", renderExpCanvas: renderQ08Exp, renderBottomSandbox: renderQ08Sandbox, afterRender: () => {}, animSequences: mkSeq("q8"), verifySuccessMsg: "✓ Exact Match (3/3): XᵀX is symmetric, 2×2, and (1,1)=35.", verifyWarnMsg: "Check EXP 3 & EXP 5 on the right." },
    "09": { expTabs: ["EXP 1 • S1 (∞)", "EXP 2 • Ax=0", "EXP 3 • 2×3", "EXP 4 • S2 (0)", "EXP 5 • 0=5"], selectTrueLabel: "Select True (A, B, D)", renderExpCanvas: renderQ09Exp, renderBottomSandbox: renderQ09Sandbox, afterRender: () => {}, animSequences: mkSeq("q9"), verifySuccessMsg: "✓ Exact Match (3/3): S1 has ∞ solutions, Ax=0 has x=0, S2 has no solution.", verifyWarnMsg: "Check EXP 3 & EXP 5 on the right." },
    "10": { expTabs: ["EXP 1 • det(Aᵀ)", "EXP 2 • Swap", "EXP 3 • det(A⁻¹)", "EXP 4 • det(2A)", "EXP 5 • det(A)"], selectTrueLabel: "Select True (A, D, E)", renderExpCanvas: renderQ10Exp, renderBottomSandbox: renderQ10Sandbox, afterRender: () => {}, animSequences: mkSeq("q10"), verifySuccessMsg: "✓ Exact Match (3/3): det(Aᵀ)=22, det(2A)=176, det(A)=22.", verifyWarnMsg: "Check EXP 2 & EXP 3 on the right." },
    "11": { expTabs: ["EXP 1 • Cols", "EXP 2 • (3,7)?", "EXP 3 • Row j", "EXP 4 • Col j", "EXP 5 • Ax"], selectTrueLabel: "Select True (A, D, E)", renderExpCanvas: renderQ11Exp, renderBottomSandbox: renderQ11Sandbox, afterRender: () => {}, animSequences: mkSeq("q11"), verifySuccessMsg: "✓ Exact Match (3/3): Ax = 1(1,3)-1(2,4) = (-1,-1), Col j of AB = A·col_j(B).", verifyWarnMsg: "Check EXP 2 & EXP 3 on the right." },
  };

  // Interactive Sandbox Events for Q02-Q11
  document.addEventListener("click", (e) => {
    const rerender = () => window.AssignmentLab && window.AssignmentLab.render();
    const b2 = e.target.closest("[data-q2-order]");
    if (b2) { state.q02Order = b2.dataset.q2Order; rerender(); return; }
    if (e.target.closest("#q3ResetBtn")) { state.q03 = { a: 2, b: 1, c: 5, d: 3, rhs1: 1, rhs2: 2 }; rerender(); return; }
    const b4 = e.target.closest("[data-q4-step]");
    if (b4) { state.q04Step = Number(b4.dataset.q4Step); rerender(); return; }
    const b5 = e.target.closest("[data-q5-pick]");
    if (b5) { state.q05Choice = b5.dataset.q5Pick; rerender(); return; }
    const b6 = e.target.closest("[data-q6-pick]");
    if (b6) { state.q06Choice = b6.dataset.q6Pick; rerender(); return; }
    const b7 = e.target.closest("[data-q7-deg]");
    if (b7) { state.q07Deg = Number(b7.dataset.q7Deg); rerender(); return; }
    const b8 = e.target.closest("[data-q8-mode]");
    if (b8) { state.q08Mode = b8.dataset.q8Mode; rerender(); return; }
    const b9 = e.target.closest("[data-q9-mode]");
    if (b9) { state.q09Mode = b9.dataset.q9Mode; rerender(); return; }
    const b10 = e.target.closest("[data-q10-op]");
    if (b10) { state.q10Op = b10.dataset.q10Op; rerender(); return; }
    const b11 = e.target.closest("[data-q11-view]");
    if (b11) { state.q11View = b11.dataset.q11View; rerender(); }
  });

  document.addEventListener("input", (e) => {
    const q3 = e.target.closest("[data-q3-in]");
    if (q3) {
      state.q03[q3.dataset.q3In] = Number(q3.value) || 0;
      const mount = document.getElementById("q3ResultMount");
      if (mount) mount.innerHTML = renderQ03ResultHtml();
      return;
    }
    if (e.target.id === "q7AngleSlider") {
      state.q07Deg = Number(e.target.value) || 0;
      const titleEl = document.getElementById("q7DegTitle");
      if (titleEl) titleEl.textContent = String(state.q07Deg);
      const mount = document.getElementById("q7BodyMount");
      if (mount) mount.innerHTML = renderQ07BodyHtml();
    }
  });
})();
