(function () {
  const STORAGE_KEY = "maths_ds_assignment_progress_v1";

  let deps = null;
  const uiState = {
    activePack: "class6", // class6 | graded1
    assignmentIndex: 0,
    filter: "all", // all | solved | pending
    selectedNumber: "01",
    presentationMode: false,
    showImagesDrawer: {},
    showCodeDrawer: {},
    activeExpByQ: { "01": 1, "12": 1 },
    animTimer: null,
    q01Sandbox: ["A", "B", "C"],
    q12Null: { x2: 1, x4: -1 },
  };

  const SANDBOX_MATRICES = {
    A: { name: "A", rows: 3, cols: 2 },
    B: { name: "B", rows: 2, cols: 4 },
    C: { name: "C", rows: 4, cols: 3 },
    AT: { name: "Aᵀ", rows: 2, cols: 3 },
    BT: { name: "Bᵀ", rows: 4, cols: 2 },
    CT: { name: "Cᵀ", rows: 3, cols: 4 },
  };

  const Q12_RREF = [
    [1, 2, 0, 3],
    [0, 0, 1, 1],
    [0, 0, 0, 0],
  ];

  const Q12_A = [
    [1, 2, 0, 3],
    [2, 4, 1, 7],
    [1, 2, 1, 4],
  ];

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (_) {
      return {};
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch (_) {}
  }

  function getActiveAssignment() {
    const list = (deps.DATA && deps.DATA.classAssignments) || [];
    return list[uiState.assignmentIndex] || list[0] || null;
  }

  function formatInlineMath(text) {
    const { esc } = deps;
    let out = esc(text);
    out = out.replace(/(\b\d+|m|n|k)\s+x\s+(\d+|m|n|k\b)/gi, "$1 × $2");
    out = out.replace(/(\[\[.+?\]\])/g, "<code>$1</code>");
    out = out.replace(/\^\((-?\d+)\)/g, "<sup>$1</sup>");
    out = out.replace(/\^(-?\d+|T)/g, "<sup>$1</sup>");
    out = out.replace(/\bl(\d{2})\b/g, "l<sub>$1</sub>");
    out = out.replace(/\bx(\d+)\b/g, "x<sub>$1</sub>");
    out = out.replace(/\be(\d+)\b/g, "e<sub>$1</sub>");
    out = out.replace(/\bS([12])\b/g, "S<sub>$1</sub>");
    return out;
  }

  function highlightProblemChips(text) {
    let html = formatInlineMath(text);
    html = html.replace(/(\b\d+\s*×\s*\d+\b)/g, '<span class="q-chip">$1</span>');
    return html.replace(/\n/g, "<br/>");
  }

  function stopExpAnimation() {
    if (uiState.animTimer) {
      clearTimeout(uiState.animTimer);
      uiState.animTimer = null;
    }
    const btn = document.getElementById("animateExpBtn");
    const lbl = document.getElementById("animateExpLabel");
    if (btn) btn.classList.remove("playing");
    if (lbl) lbl.textContent = "Animate Step-by-Step";
    document.querySelectorAll("#expSlideCanvas .stage-dimmed, #expSlideCanvas .stage-focused").forEach((el) => {
      el.classList.remove("stage-dimmed", "stage-focused");
    });
  }

  function runExpAnimation(phases) {
    if (uiState.animTimer) {
      stopExpAnimation();
      return;
    }
    if (!phases || !phases.length) return;
    const btn = document.getElementById("animateExpBtn");
    const lbl = document.getElementById("animateExpLabel");
    if (btn) btn.classList.add("playing");

    let idx = 0;
    function next() {
      if (idx >= phases.length) {
        stopExpAnimation();
        return;
      }
      const p = phases[idx];
      if (lbl) lbl.textContent = `${idx + 1}/${phases.length}: ${p.label}`;
      p.all.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove("stage-dimmed", "stage-focused");
        el.classList.add(p.focus.includes(id) ? "stage-focused" : "stage-dimmed");
      });
      idx += 1;
      uiState.animTimer = setTimeout(next, 1550);
    }
    next();
  }

  // ==========================================================
  // Q01: SHAPES AND ORDER
  // ==========================================================
  function renderQ01ExpCanvas(expNum) {
    if (expNum === 1) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span>
          <h4>Matrix Multiplication: Step-by-Step Dimensions of ABC</h4>
          <p class="muted">Given: <code>A (3 × 2)</code>, <code>B (2 × 4)</code>, <code>C (4 × 3)</code></p>
        </div>

        <div class="exp-stage-box exp-flow-2step">
          <div id="exp1-s1" class="exp-step-card">
            <div class="exp-step-title">Step 1: Compute AB = A × B</div>
            <div class="exp-eq-row">
              <div class="mat-box-col">
                <div class="mat-rect mat-3x2"><span class="mat-sub">Matrix</span><span class="mat-sym blue">A</span></div>
                <span class="dim-tag">3 × <span class="dim-hl-ok">2</span></span>
              </div>
              <span class="muted">×</span>
              <div class="mat-box-col">
                <div class="mat-rect mat-2x4"><span class="mat-sub">Matrix</span><span class="mat-sym teal">B</span></div>
                <span class="dim-tag"><span class="dim-hl-ok">2</span> × 4</span>
              </div>
              <span class="muted">=</span>
              <div class="mat-box-col">
                <div class="mat-rect mat-3x4"><span class="mat-sub">Matrix</span><span class="mat-sym blue">AB</span></div>
                <span class="dim-tag">3 × 4</span>
              </div>
            </div>
            <div class="dim-note-pill">Inner match (<code>2 = 2</code>) ✓ → Shape <code>3 × 4</code></div>
          </div>

          <div id="exp1-arr" class="exp-arrow-col">
            <span>Multiply AB by C</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </div>

          <div id="exp1-s2" class="exp-step-card">
            <div class="exp-step-title">Step 2: Compute ABC = (AB) × C</div>
            <div class="exp-eq-row">
              <div class="mat-box-col">
                <div class="mat-rect mat-3x4"><span class="mat-sub">Matrix</span><span class="mat-sym blue">AB</span></div>
                <span class="dim-tag">3 × <span class="dim-hl-ok">4</span></span>
              </div>
              <span class="muted">×</span>
              <div class="mat-box-col">
                <div class="mat-rect mat-4x3"><span class="mat-sub">Matrix</span><span class="mat-sym green">C</span></div>
                <span class="dim-tag"><span class="dim-hl-ok">4</span> × 3</span>
              </div>
              <span class="muted">=</span>
              <div class="mat-box-col">
                <div class="mat-rect mat-3x3 mat-coral"><span class="mat-sub">Matrix</span><span class="mat-sym coral">ABC</span></div>
                <span class="dim-tag" style="color:var(--coral)">3 × 3</span>
              </div>
            </div>
            <div class="dim-note-pill">Inner match (<code>4 = 4</code>) ✓</div>
            <div class="dim-outer-pill">Final Shape: <code>3 × 3</code></div>
          </div>
        </div>

        <div id="exp1-sum" class="exp-summary-card cream">
          <div><strong>Summary:</strong> <code>(3 × 2) × (2 × 4) × (4 × 3) → (3 × 4) × (4 × 3) → 3 × 3</code></div>
          <div>✓ Both inner dimensions match (<strong>2 = 2</strong> and <strong>4 = 4</strong>), so <strong>ABC is 3 × 3</strong>.</div>
        </div>
      `;
    }
    if (expNum === 2) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span>
          <h4>Why CB is Undefined</h4>
          <p class="muted">Testing: <code>C (4 × 3)</code> × <code>B (2 × 4)</code></p>
        </div>

        <div id="exp2-diag" class="exp-stage-box" style="display:flex;flex-direction:column;align-items:center;gap:14px">
          <div class="exp-eq-row" style="gap:16px">
            <div class="mat-box-col">
              <div class="mat-rect mat-4x3"><span class="mat-sub">Matrix</span><span class="mat-sym green">C</span></div>
              <span class="dim-tag">4 × <span class="dim-hl-bad">3</span></span>
            </div>
            <span style="font-size:1.4rem;font-weight:700">×</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-2x4"><span class="mat-sub">Matrix</span><span class="mat-sym teal">B</span></div>
              <span class="dim-tag"><span class="dim-hl-bad">2</span> × 4</span>
            </div>
            <span style="font-size:1.4rem;font-weight:700">=</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-4x3 mat-undef"><span class="mat-sym red">? / ✕</span><span class="mat-sub">Undefined</span></div>
              <span class="dim-tag" style="color:var(--red)">CB fails</span>
            </div>
          </div>
          <div class="dim-note-bad">Inner dimensions do not match: cols(C) = 3 ≠ 2 = rows(B)</div>
        </div>

        <div id="exp2-sum" class="exp-summary-card rose">
          <div><strong>Summary:</strong> <code>C (4 × 3) × B (2 × 4) → Undefined</code></div>
          <div>✕ Outer numbers look like <code>4 × 4</code>, which is a trap — inner dimensions <strong>3 ≠ 2</strong> clash.</div>
        </div>
      `;
    }
    if (expNum === 3) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span>
          <h4>Dimensions of AB</h4>
          <p class="muted">Testing: <code>A (3 × 2)</code> × <code>B (2 × 4)</code></p>
        </div>

        <div id="exp3-diag" class="exp-stage-box" style="display:flex;flex-direction:column;align-items:center;gap:14px">
          <div class="exp-eq-row" style="gap:16px">
            <div class="mat-box-col">
              <div class="mat-rect mat-3x2"><span class="mat-sub">Matrix</span><span class="mat-sym blue">A</span></div>
              <span class="dim-tag">3 × <span class="dim-hl-ok">2</span></span>
            </div>
            <span style="font-size:1.4rem;font-weight:700">×</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-2x4"><span class="mat-sub">Matrix</span><span class="mat-sym teal">B</span></div>
              <span class="dim-tag"><span class="dim-hl-ok">2</span> × 4</span>
            </div>
            <span style="font-size:1.4rem;font-weight:700">=</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-3x4 mat-coral"><span class="mat-sub">Matrix</span><span class="mat-sym coral">AB</span></div>
              <span class="dim-tag" style="color:var(--coral)">3 × 4</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
            <div class="dim-note-pill">Inner match (<code>2 = 2</code>) ✓ Defined</div>
            <div class="dim-outer-pill">Outer Dimensions: <code>3 × 4</code></div>
          </div>
        </div>

        <div id="exp3-sum" class="exp-summary-card cream">
          <div><strong>Summary:</strong> <code>A (3 × 2) × B (2 × 4) → AB (3 × 4)</code></div>
          <div>✓ Columns of <strong>A</strong> (2) = rows of <strong>B</strong> (2), leaving <strong>3 rows × 4 columns</strong>.</div>
        </div>
      `;
    }
    if (expNum === 4) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-danger">EXP 4 • OPTION D IS FALSE ✕</span>
          <h4>Order Matters: Testing BA = B × A</h4>
          <p class="muted">Testing: <code>B (2 × 4)</code> × <code>A (3 × 2)</code></p>
        </div>

        <div id="exp4-diag" class="exp-stage-box" style="display:flex;flex-direction:column;align-items:center;gap:14px">
          <div class="exp-eq-row" style="gap:16px">
            <div class="mat-box-col">
              <div class="mat-rect mat-2x4"><span class="mat-sub">Matrix</span><span class="mat-sym teal">B</span></div>
              <span class="dim-tag">2 × <span class="dim-hl-bad">4</span></span>
            </div>
            <span style="font-size:1.4rem;font-weight:700;color:var(--red)">×</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-3x2"><span class="mat-sub">Matrix</span><span class="mat-sym blue">A</span></div>
              <span class="dim-tag"><span class="dim-hl-bad">3</span> × 2</span>
            </div>
            <span style="font-size:1.4rem;font-weight:700">=</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-3x3 mat-undef"><span class="mat-sym red">✕</span><span class="mat-sub">Undefined</span></div>
              <span class="dim-tag" style="color:var(--red)">4 ≠ 3</span>
            </div>
          </div>
          <div class="dim-note-bad">4 columns of B ≠ 3 rows of A → BA does not exist</div>
        </div>

        <div id="exp4-sum" class="exp-summary-card rose">
          <div><strong>Key Takeaway (Non-Commutativity):</strong></div>
          <div>✕ <code>AB</code> exists (<code>3 × 4</code>), but reversing the order to <code>BA</code> fails because <strong>4 ≠ 3</strong>.</div>
        </div>
      `;
    }
    return `
      <div class="exp-slide-head">
        <span class="badge badge-available">EXP 5 • OPTION E IS TRUE ✓</span>
        <h4>Transpose Reversal Rule: (AB)ᵀ = Bᵀ Aᵀ</h4>
        <p class="muted">Transposing swaps rows &amp; columns and reverses product order.</p>
      </div>

      <div class="exp-views-2col">
        <div id="exp5-vA" class="exp-step-card">
          <div class="exp-step-title">View A: Direct Transpose of AB</div>
          <div class="exp-eq-row">
            <div class="mat-box-col">
              <div class="mat-rect mat-3x4"><span class="mat-sym blue">AB</span></div>
              <span class="dim-tag">3 × 4</span>
            </div>
            <span style="font-weight:700;padding:0 6px">→ᵀ</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-4x3 mat-coral"><span class="mat-sym coral">(AB)ᵀ</span></div>
              <span class="dim-tag" style="color:var(--coral)">4 × 3</span>
            </div>
          </div>
          <span class="muted" style="font-size:0.76rem">Flipping <code>3 × 4</code> gives <code>4 × 3</code>.</span>
        </div>

        <div id="exp5-vB" class="exp-step-card">
          <div class="exp-step-title">View B: Reversed Product Bᵀ × Aᵀ</div>
          <div class="exp-eq-row">
            <div class="mat-box-col">
              <div class="mat-rect mat-4x2"><span class="mat-sym teal">Bᵀ</span></div>
              <span class="dim-tag">4 × <span class="dim-hl-ok">2</span></span>
            </div>
            <span>×</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-2x3"><span class="mat-sym blue">Aᵀ</span></div>
              <span class="dim-tag"><span class="dim-hl-ok">2</span> × 3</span>
            </div>
            <span>=</span>
            <div class="mat-box-col">
              <div class="mat-rect mat-4x3" style="border-color:var(--green)"><span class="mat-sym green">BᵀAᵀ</span></div>
              <span class="dim-tag" style="color:var(--green)">4 × 3</span>
            </div>
          </div>
          <span class="muted" style="font-size:0.76rem">Inner <code>2 = 2</code> ✓ → Shape <code>4 × 3</code>.</span>
        </div>
      </div>

      <div id="exp5-sum" class="exp-summary-card cream">
        <div><strong>Summary:</strong> <code>(AB)ᵀ = Bᵀ Aᵀ → (4 × 2) × (2 × 3) → 4 × 3</code></div>
        <div>✓ Both views agree; note that <code>Aᵀ Bᵀ = (2 × 3)(4 × 2)</code> is undefined.</div>
      </div>
    `;
  }

  function evaluateQ01SandboxHtml() {
    const [k1, k2, k3] = uiState.q01Sandbox;
    const keys = k3 === "NONE" ? [k1, k2] : [k1, k2, k3];
    const mats = keys.map((k) => SANDBOX_MATRICES[k]);
    const [m1, m2] = mats;

    if (m1.cols !== m2.rows) {
      return `
        <div class="sandbox-result bad">
          <div>${m1.name} (${m1.rows}×${m1.cols}) × ${m2.name} (${m2.rows}×${m2.cols}) → <strong style="color:var(--red)">UNDEFINED</strong> (${m1.cols} ≠ ${m2.rows})</div>
          <span class="muted">Inner dimensions clash!</span>
        </div>
      `;
    }
    const midRows = m1.rows;
    const midCols = m2.cols;
    const midName = `${m1.name}${m2.name}`;

    if (mats.length === 2) {
      return `
        <div class="sandbox-result ok">
          <div>${m1.name} (${m1.rows}×${m1.cols}) × ${m2.name} (${m2.rows}×${m2.cols}) → <strong style="color:var(--green)">${midName} (${midRows} × ${midCols})</strong></div>
          <span style="color:var(--green)">✓ Defined (inner ${m1.cols} = ${m2.rows})</span>
        </div>
      `;
    }
    const m3 = mats[2];
    if (midCols !== m3.rows) {
      return `
        <div class="sandbox-result bad">
          <div>Step 1: ${midName} (${midRows}×${midCols}) ✓ | Step 2: (${midRows}×${midCols}) × ${m3.name} (${m3.rows}×${m3.cols}) → <strong style="color:var(--red)">UNDEFINED (${midCols} ≠ ${m3.rows})</strong></div>
          <span class="muted">Step 2 fails inner match!</span>
        </div>
      `;
    }
    return `
      <div class="sandbox-result ok">
        <div>(${m1.rows}×${m1.cols}) × (${m2.rows}×${m2.cols}) × (${m3.rows}×${m3.cols}) → (${midRows}×${midCols}) × (${m3.rows}×${m3.cols}) → <strong style="color:var(--coral)">${midName}${m3.name} (${midRows} × ${m3.cols})</strong></div>
        <span style="color:var(--green)">✓ Both inner checks pass!</span>
      </div>
    `;
  }

  function renderQ01BottomSandbox() {
    const matOpts = Object.entries(SANDBOX_MATRICES)
      .map(([k, m]) => `<option value="${k}">${m.name} (${m.rows} × ${m.cols})</option>`)
      .join("");
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div>
            <span class="panel-eyebrow">Interactive Matrix Sandbox</span>
            <h4>Test Any Matrix Chain Combination</h4>
          </div>
          <div class="sandbox-controls">
            <select id="sandboxM1" class="sandbox-select">${matOpts}</select>
            <span>×</span>
            <select id="sandboxM2" class="sandbox-select">${matOpts}</select>
            <span>×</span>
            <select id="sandboxM3" class="sandbox-select"><option value="NONE">— (None)</option>${matOpts}</select>
          </div>
        </div>
        <div id="sandboxBody" class="sandbox-body">${evaluateQ01SandboxHtml()}</div>
      </div>
    `;
  }

  // ==========================================================
  // Q12: READING THE RREF
  // ==========================================================
  function renderRrefTableHtml(opts = {}) {
    const mode = opts.mode || "free"; // free | col2 | rank | pivots | null
    const colHeaders = [
      { label: "x₁ (Col 1)", tag: "PIVOT", cls: mode === "col2" ? "" : "col-pivot" },
      { label: "x₂ (Col 2)", tag: "FREE", cls: mode === "col2" ? "col-pivot" : "col-free" },
      { label: "x₃ (Col 3)", tag: "PIVOT", cls: mode === "col2" ? "" : "col-pivot" },
      { label: "x₄ (Col 4)", tag: "FREE", cls: mode === "col2" ? "" : "col-free" },
    ];
    const rowStatuses = ["Non-Zero #1", "Non-Zero #2", "Zero Row"];

    return `
      <table class="rref-table">
        <thead>
          <tr>
            ${colHeaders.map((h) => `<th class="${h.cls}">${h.label}<br/><small>${h.tag}</small></th>`).join("")}
            <th>Row Status</th>
          </tr>
        </thead>
        <tbody>
          ${Q12_RREF.map((row, r) => {
            const isZeroRow = r === 2;
            const cells = row
              .map((val, c) => {
                let cls = isZeroRow ? "cell-zero-row" : "";
                if (mode === "free") {
                  if ((r === 0 && c === 0) || (r === 1 && c === 2)) cls = "cell-pivot";
                  else if (c === 1 || c === 3) cls = isZeroRow ? "cell-free cell-zero-row" : "cell-free";
                } else if (mode === "col2") {
                  if (c === 1) cls = r === 0 ? "cell-free" : "cell-bad";
                  else if ((r === 0 && c === 0) || (r === 1 && c === 2)) cls = "cell-pivot";
                } else if (mode === "pivots" || mode === "rank") {
                  if ((r === 0 && c === 0) || (r === 1 && c === 2)) cls = "cell-pivot";
                }
                return `<td class="${cls}">${val}</td>`;
              })
              .join("");
            const statusStyle =
              mode === "rank"
                ? isZeroRow
                  ? 'style="color:var(--red)"'
                  : 'style="color:var(--green);font-weight:700"'
                : "";
            return `<tr>${cells}<td class="rref-row-tag" ${statusStyle}>${rowStatuses[r]}</td></tr>`;
          }).join("")}
        </tbody>
      </table>
    `;
  }

  function renderQ12ExpCanvas(expNum) {
    if (expNum === 1) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-available">EXP 1 • OPTION A IS TRUE ✓</span>
          <h4>Identifying Free Variables from RREF: x₂ and x₄</h4>
          <p class="muted">Columns without pivots correspond to free variables that can take any real value.</p>
        </div>

        <div id="q12-exp1-tbl" class="exp-stage-box">
          ${renderRrefTableHtml({ mode: "free" })}
        </div>

        <div id="q12-exp1-sum" class="exp-summary-card cream">
          <div><strong>Summary:</strong> <code>Pivot Columns = {1, 3} → Free Variable Columns = {2, 4} (x₂ and x₄)</code></div>
          <div>✓ Once <strong>x₂</strong> and <strong>x₄</strong> are chosen freely, pivot variables are uniquely fixed: <code>x₁ = -2x₂ - 3x₄</code> and <code>x₃ = -x₄</code>.</div>
        </div>
      `;
    }
    if (expNum === 2) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-danger">EXP 2 • OPTION B IS FALSE ✕</span>
          <h4>Checking Column 2 for a Pivot</h4>
          <p class="muted">A pivot must be the <strong>first non-zero entry</strong> of its row.</p>
        </div>

        <div id="q12-exp2-tbl" class="exp-stage-box">
          ${renderRrefTableHtml({ mode: "col2" })}
        </div>

        <div id="q12-exp2-sum" class="exp-summary-card rose">
          <div><strong>Summary:</strong> <code>Col 2 = [2, 0, 0]ᵀ = 2 × Col 1</code></div>
          <div>✕ Row 1 already has its leading pivot in <strong>Col 1</strong>, and Rows 2–3 have <code>0</code> in Col 2 — so <strong>Col 2 has no pivot</strong>.</div>
        </div>
      `;
    }
    if (expNum === 3) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-available">EXP 3 • OPTION C IS TRUE ✓</span>
          <h4>Computing Rank from RREF: rank(A) = 2</h4>
          <p class="muted">Rank equals the number of non-zero rows (equivalently, number of pivots) in RREF.</p>
        </div>

        <div id="q12-exp3-tbl" class="exp-stage-box">
          ${renderRrefTableHtml({ mode: "rank" })}
        </div>

        <div id="q12-exp3-sum" class="exp-summary-card cream">
          <div><strong>Summary:</strong> <code>Non-zero rows = 2 (Row 1 and Row 2) · Zero rows = 1 (Row 3)</code></div>
          <div>✓ Two pivots in RREF means <strong>rank(A) = 2</strong>.</div>
        </div>
      `;
    }
    if (expNum === 4) {
      return `
        <div class="exp-slide-head">
          <span class="badge badge-available">EXP 4 • OPTION D IS TRUE ✓</span>
          <h4>Locating the Pivot Columns: Columns 1 and 3</h4>
          <p class="muted">Read left-to-right across each non-zero row to spot the leading 1s.</p>
        </div>

        <div id="q12-exp4-tbl" class="exp-stage-box">
          ${renderRrefTableHtml({ mode: "pivots" })}
        </div>

        <div id="q12-exp4-sum" class="exp-summary-card cream">
          <div><strong>Summary:</strong> <code>Row 1 leading 1 → Col 1 | Row 2 leading 1 → Col 3</code></div>
          <div>✓ The pivot positions are <strong>(1, 1)</strong> and <strong>(2, 3)</strong>, so pivot columns are <strong>1 and 3</strong>.</div>
        </div>
      `;
    }
    return `
      <div class="exp-slide-head">
        <span class="badge badge-danger">EXP 5 • OPTION E IS FALSE ✕</span>
        <h4>Solutions to Homogeneous System Ax = 0</h4>
        <p class="muted"><code>n = 4</code> unknowns and <code>r = 2</code> pivots leave <code>n - r = 2</code> free parameters.</p>
      </div>

      <div id="q12-exp5-diag" class="exp-stage-box" style="display:flex;flex-direction:column;gap:10px;font-family:var(--font-mono);font-size:0.84rem">
        <div class="sandbox-result ok" style="padding:10px 14px">
          <div>Rx = 0 → x₁ + 2x₂ + 3x₄ = 0 &nbsp;and&nbsp; x₃ + x₄ = 0</div>
        </div>
        <div style="text-align:center;font-weight:700">
          x = x₂ [-2, 1, 0, 0]ᵀ + x₄ [-3, 0, -1, 1]ᵀ
        </div>
      </div>

      <div id="q12-exp5-sum" class="exp-summary-card rose">
        <div><strong>Summary:</strong> <code>Nullity = 4 - 2 = 2 → Infinitely many non-zero solutions</code></div>
        <div>✕ Setting <code>x₂ = 1, x₄ = -1</code> gives <code>x = [1, 1, 1, -1]ᵀ ≠ 0</code> with <code>Ax = 0</code>. Try the generator below!</div>
      </div>
    `;
  }

  function evaluateQ12NullOutputHtml() {
    const x2 = uiState.q12Null.x2;
    const x4 = uiState.q12Null.x4;
    const x1 = -2 * x2 - 3 * x4;
    const x3 = -x4;
    const x = [x1, x2, x3, x4];
    const ax = Q12_A.map((row) => row.reduce((acc, v, i) => acc + v * x[i], 0));
    const isZeroVec = x.every((v) => v === 0);

    return `
      <div class="null-out-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <strong>GENERATED NULL-SPACE VECTOR X</strong>
          <span class="badge ${isZeroVec ? "badge-info" : "badge-available"}">
            ${isZeroVec ? "Trivial Zero Solution" : "✓ Non-Zero Solution in Null(A)!"}
          </span>
        </div>
        <div>Pivot formulas: <code>x₁ = -2(${x2}) - 3(${x4}) = ${x1}</code> | <code>x₃ = -(${x4}) = ${x3}</code></div>
        <div style="font-size:1rem;font-weight:800;color:var(--accent)">x = [${x.join(", ")}]ᵀ</div>
        <div style="color:var(--green);font-weight:700">Verification A · x = [${ax.join(", ")}]ᵀ ✓ Exact Zero Vector!</div>
      </div>
    `;
  }

  function renderQ12BottomSandbox() {
    const { x2, x4 } = uiState.q12Null;
    return `
      <div class="sandbox-card">
        <div class="sandbox-head">
          <div>
            <span class="panel-eyebrow">Interactive Null-Space Generator</span>
            <h4>Slide Free Variables x₂ and x₄ to Generate Solutions of Ax = 0</h4>
          </div>
          <div class="sandbox-controls">
            <button type="button" class="btn btn-sm btn-secondary" id="q12PresetExampleBtn">Try Example (x₂ = 1, x₄ = -2)</button>
            <button type="button" class="btn btn-sm btn-outline" id="q12ResetNullBtn">Reset (1, -1)</button>
          </div>
        </div>
        <div class="sandbox-body">
          <div class="null-gen-grid">
            <div class="null-slider-card">
              <div class="null-slider-row">
                <span>Free Variable x₂ (Col 2)</span>
                <span id="q12X2Val">${x2}</span>
              </div>
              <input type="range" min="-4" max="4" step="1" value="${x2}" id="q12SliderX2" />
              <div class="null-slider-row" style="margin-top:6px">
                <span>Free Variable x₄ (Col 4)</span>
                <span id="q12X4Val">${x4}</span>
              </div>
              <input type="range" min="-4" max="4" step="1" value="${x4}" id="q12SliderX4" />
            </div>
            <div id="q12NullOutMount">${evaluateQ12NullOutputHtml()}</div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================
  // QUESTION SPECS REGISTRY
  // ==========================================================
  const SOLVED_SPECS = {
    "01": {
      expTabs: ["EXP 1 • ABC (3×3)", "EXP 2 • CB", "EXP 3 • AB (3×4)", "EXP 4 • BA", "EXP 5 • (AB)ᵀ"],
      selectTrueLabel: "Select True (A, C, E)",
      renderExpCanvas: renderQ01ExpCanvas,
      renderBottomSandbox: renderQ01BottomSandbox,
      afterRender: () => {
        const s1El = document.getElementById("sandboxM1");
        const s2El = document.getElementById("sandboxM2");
        const s3El = document.getElementById("sandboxM3");
        if (s1El) s1El.value = uiState.q01Sandbox[0];
        if (s2El) s2El.value = uiState.q01Sandbox[1];
        if (s3El) s3El.value = uiState.q01Sandbox[2];
      },
      animSequences: {
        1: [
          { label: "Step 1: AB", all: ["exp1-s1", "exp1-arr", "exp1-s2", "exp1-sum"], focus: ["exp1-s1"] },
          { label: "Step 2: (AB)C", all: ["exp1-s1", "exp1-arr", "exp1-s2", "exp1-sum"], focus: ["exp1-arr", "exp1-s2"] },
          { label: "Summary", all: ["exp1-s1", "exp1-arr", "exp1-s2", "exp1-sum"], focus: ["exp1-sum"] },
        ],
        2: [
          { label: "Check C × B", all: ["exp2-diag", "exp2-sum"], focus: ["exp2-diag"] },
          { label: "Why Undefined", all: ["exp2-diag", "exp2-sum"], focus: ["exp2-sum"] },
        ],
        3: [
          { label: "Match 2 = 2", all: ["exp3-diag", "exp3-sum"], focus: ["exp3-diag"] },
          { label: "Outer 3 × 4", all: ["exp3-diag", "exp3-sum"], focus: ["exp3-sum"] },
        ],
        4: [
          { label: "Clash 4 ≠ 3", all: ["exp4-diag", "exp4-sum"], focus: ["exp4-diag"] },
          { label: "Order Rule", all: ["exp4-diag", "exp4-sum"], focus: ["exp4-sum"] },
        ],
        5: [
          { label: "Direct (AB)ᵀ", all: ["exp5-vA", "exp5-vB", "exp5-sum"], focus: ["exp5-vA"] },
          { label: "Product BᵀAᵀ", all: ["exp5-vA", "exp5-vB", "exp5-sum"], focus: ["exp5-vB"] },
          { label: "Reversal Proof", all: ["exp5-vA", "exp5-vB", "exp5-sum"], focus: ["exp5-sum"] },
        ],
      },
      verifySuccessMsg:
        "<strong>✓ Exact Match (3/3):</strong> <code>ABC (3×3)</code>, <code>AB (3×4)</code>, and <code>(AB)ᵀ = BᵀAᵀ (4×3)</code> are valid; <code>CB</code> and <code>BA</code> fail inner-dimension checks.",
      verifyWarnMsg:
        "<strong>Check EXP 1–5 on the right:</strong> Click <code>EXP 2</code> and <code>EXP 4</code> to inspect why <code>CB</code> (3 ≠ 2) and <code>BA</code> (4 ≠ 3) are undefined.",
    },
    "12": {
      expTabs: ["EXP 1 • Free Vars", "EXP 2 • Col 2", "EXP 3 • Rank = 2", "EXP 4 • Pivots 1,3", "EXP 5 • Ax = 0"],
      selectTrueLabel: "Select True (A, C, D)",
      renderExpCanvas: renderQ12ExpCanvas,
      renderBottomSandbox: renderQ12BottomSandbox,
      afterRender: () => {},
      animSequences: {
        1: [
          { label: "RREF Grid", all: ["q12-exp1-tbl", "q12-exp1-sum"], focus: ["q12-exp1-tbl"] },
          { label: "Free Vars", all: ["q12-exp1-tbl", "q12-exp1-sum"], focus: ["q12-exp1-sum"] },
        ],
        2: [
          { label: "Check Col 2", all: ["q12-exp2-tbl", "q12-exp2-sum"], focus: ["q12-exp2-tbl"] },
          { label: "No Pivot", all: ["q12-exp2-tbl", "q12-exp2-sum"], focus: ["q12-exp2-sum"] },
        ],
        3: [
          { label: "Count Rows", all: ["q12-exp3-tbl", "q12-exp3-sum"], focus: ["q12-exp3-tbl"] },
          { label: "Rank = 2", all: ["q12-exp3-tbl", "q12-exp3-sum"], focus: ["q12-exp3-sum"] },
        ],
        4: [
          { label: "Spot Leading 1s", all: ["q12-exp4-tbl", "q12-exp4-sum"], focus: ["q12-exp4-tbl"] },
          { label: "Cols 1 & 3", all: ["q12-exp4-tbl", "q12-exp4-sum"], focus: ["q12-exp4-sum"] },
        ],
        5: [
          { label: "Rx = 0", all: ["q12-exp5-diag", "q12-exp5-sum"], focus: ["q12-exp5-diag"] },
          { label: "Nullity = 2", all: ["q12-exp5-diag", "q12-exp5-sum"], focus: ["q12-exp5-sum"] },
        ],
      },
      verifySuccessMsg:
        "<strong>✓ Exact Match (3/3):</strong> Free variables are <code>x₂, x₄</code>, <code>rank(A) = 2</code>, and pivots sit in columns <code>1</code> and <code>3</code>; <code>Ax = 0</code> has infinitely many solutions.",
      verifyWarnMsg:
        "<strong>Check EXP 1–5 on the right:</strong> Notice columns <code>1</code> and <code>3</code> hold the pivots, leaving <code>x₂, x₄</code> free.",
    },
  };

  function renderSolvedWorkspace(activeQ, qProg, spec) {
    const { esc, toUrl } = deps;
    const sol = activeQ.solution;
    const activeExp = uiState.activeExpByQ[activeQ.number] || 1;
    const hasImages = activeQ.images && activeQ.images.length > 0;
    const imgDrawerOpen = Boolean(uiState.showImagesDrawer[activeQ.number]);
    const codeDrawerOpen = Boolean(uiState.showCodeDrawer[activeQ.number]);
    const expImg = (activeQ.images || []).find((im) => im.exp === activeExp);

    const optionsHtml = activeQ.options
      .map((opt, idx) => {
        const expNum = idx + 1;
        const isChecked = (qProg.selected || []).includes(opt.id);
        const isInspecting = activeExp === expNum;
        const analysis = sol.optionAnalysis[idx];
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

        const shortExplain = analysis ? `${analysis.shapeTrace} — ${analysis.isCorrect ? "Valid" : "False"}` : "";

        return `
          <div class="mcq-opt-card ${cls}">
            <div class="mcq-opt-row">
              <label class="mcq-opt-label">
                <input type="checkbox" value="${esc(opt.id)}" ${isChecked ? "checked" : ""} data-mcq-opt="${esc(opt.id)}" />
                <span class="mcq-opt-text">${esc(opt.id)}) ${formatInlineMath(opt.text)}</span>
              </label>
              <div class="mcq-opt-right">
                ${badge}
                <button type="button" class="exp-inspect-btn ${isInspecting ? "active" : ""}" data-select-exp="${expNum}">EXP ${expNum}</button>
              </div>
            </div>
            ${qProg.checked && shortExplain ? `<div class="mcq-opt-explain">${esc(shortExplain)}</div>` : ""}
          </div>
        `;
      })
      .join("");

    const verifyBanner = qProg.checked
      ? `<div class="verify-box ${qProg.isCorrect ? "ok" : "warn"}">${qProg.isCorrect ? spec.verifySuccessMsg : spec.verifyWarnMsg}</div>`
      : "";

    const imagesDrawerHtml = imgDrawerOpen
      ? `<div class="q-drawer">
           <div class="q-drawer-head">
             <span>Attached Question &amp; Concept Images (${activeQ.images.length})</span>
             <button type="button" class="btn btn-sm btn-outline" id="closeImgDrawerBtn">Close ✕</button>
           </div>
           ${
             hasImages
               ? `<div class="assign-images-grid">${activeQ.images
                   .map(
                     (img) => `
                     <figure class="assign-img-card" data-lightbox-src="${esc(img.path)}" data-lightbox-title="${esc(img.title)}" data-lightbox-caption="${esc(img.caption)}">
                       <img src="${toUrl(img.path)}" alt="${esc(img.title)}" loading="lazy" />
                       <figcaption><strong>${esc(img.title)}</strong>${img.caption ? `<div class="muted">${esc(img.caption)}</div>` : ""}</figcaption>
                     </figure>`
                   )
                   .join("")}</div>`
               : `<p class="muted">No images attached for Q${esc(activeQ.number)} yet. Drop screenshots or diagrams in chat anytime to attach them here.</p>`
           }
         </div>`
      : "";

    const codeDrawerHtml =
      codeDrawerOpen && sol.pythonCheck
        ? `<div class="q-drawer">
             <div class="q-drawer-head">
               <span>Verified NumPy Check</span>
               <div style="display:flex;gap:8px">
                 <button type="button" class="btn btn-sm btn-secondary" id="copyAssignPyBtn">📋 Copy</button>
                 <button type="button" class="btn btn-sm btn-outline" id="closeCodeDrawerBtn">Close ✕</button>
               </div>
             </div>
             <pre class="assign-code-pre"><code class="language-python">${esc(sol.pythonCheck.code)}</code></pre>
             <pre class="assign-code-pre" style="margin-top:8px">${esc(sol.pythonCheck.expectedOutput)}</pre>
           </div>`
        : "";

    return `
      <div class="q-banner-card">
        <div class="q-banner-main">
          <div>
            <div class="q-title-row">
              <span class="q-num-pill">Q${esc(activeQ.number)}</span>
              <h3>${esc(activeQ.title)}</h3>
              <span class="badge badge-available">✓ Solved</span>
            </div>
            <div class="q-statement-line">${highlightProblemChips(activeQ.problemStatement)}</div>
            <p class="q-sub-note">${esc(activeQ.answerType)} — Click <strong>EXP 1–5</strong> to inspect every option visually.</p>
          </div>
          <div class="q-banner-actions">
            <button type="button" class="btn btn-sm btn-secondary" id="toggleImgDrawerBtn">🖼 Images (${activeQ.images.length})</button>
            <button type="button" class="btn btn-sm btn-secondary" id="toggleCodeDrawerBtn">🐍 NumPy Check</button>
          </div>
        </div>
        ${imagesDrawerHtml}
        ${codeDrawerHtml}
      </div>

      <div class="exp-split-grid">
        <div class="assign-panel mcq-panel">
          <div>
            <div class="mcq-panel-top">
              <span class="panel-eyebrow">Step-by-Step Option Explorer</span>
              <button type="button" class="btn btn-sm btn-outline" id="selectTrueMcqBtn" style="padding:3px 9px;font-size:0.75rem;white-space:nowrap">${esc(spec.selectTrueLabel)}</button>
            </div>
            <h4>Choose All Correct Statements</h4>
            <div class="mcq-list">${optionsHtml}</div>
          </div>

          <div class="mcq-footer">
            ${verifyBanner}
            <div class="mcq-btn-row">
              <button type="button" class="btn btn-primary" id="checkMcqBtn">Verify Selected Answers</button>
              <button type="button" class="btn btn-secondary" id="resetMcqBtn">Clear</button>
            </div>
          </div>
        </div>

        <div class="assign-panel exp-stage-panel">
          <div class="exp-tabbar">
            <div class="exp-tabs-group">
              ${spec.expTabs
                .map(
                  (lbl, i) =>
                    `<button type="button" class="exp-tab-btn ${activeExp === i + 1 ? "active" : ""}" data-select-exp="${i + 1}">${lbl}</button>`
                )
                .join("")}
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              ${
                expImg
                  ? `<button type="button" class="btn btn-sm btn-outline" data-lightbox-src="${esc(expImg.path)}" data-lightbox-title="${esc(expImg.title)}" data-lightbox-caption="${esc(expImg.caption)}">🖼 Diagram</button>`
                  : ""
              }
              <button type="button" class="btn btn-animate" id="animateExpBtn">▶ <span id="animateExpLabel">Animate Step-by-Step</span></button>
            </div>
          </div>
          <div id="expSlideCanvas" class="exp-canvas">
            ${spec.renderExpCanvas(activeExp)}
          </div>
        </div>
      </div>

      ${spec.renderBottomSandbox()}
    `;
  }

  function renderQueuedWorkspace(activeQ) {
    const { esc, toUrl } = deps;
    const hasImages = activeQ.images && activeQ.images.length > 0;
    return `
      <div class="q-banner-card">
        <div class="q-banner-main">
          <div>
            <div class="q-title-row">
              <span class="q-num-pill">Q${esc(activeQ.number)}</span>
              <h3>${esc(activeQ.title)}</h3>
              <span class="badge badge-upcoming">Queued Next</span>
            </div>
            <div class="q-statement-line">${highlightProblemChips(activeQ.problemStatement)}</div>
            <p class="q-sub-note">${esc(activeQ.answerType)}</p>
          </div>
        </div>
        ${
          hasImages
            ? `<div class="q-drawer"><div class="assign-images-grid">${activeQ.images
                .map(
                  (img) => `<figure class="assign-img-card" data-lightbox-src="${esc(img.path)}" data-lightbox-title="${esc(img.title)}" data-lightbox-caption="${esc(img.caption)}"><img src="${toUrl(img.path)}" alt="${esc(img.title)}" /></figure>`
                )
                .join("")}</div></div>`
            : ""
        }
      </div>

      <div class="assign-panel" style="padding:20px">
        <h4 style="margin:0 0 10px">Options Preview</h4>
        <div class="mcq-list">
          ${activeQ.options
            .map(
              (o) => `<div class="mcq-opt-card"><span class="mcq-opt-text">${esc(o.id)}) ${formatInlineMath(o.text)}</span></div>`
            )
            .join("")}
        </div>
      </div>

      <div class="assign-queued-box">
        <div class="assign-queued-badge">Q${esc(activeQ.number)}</div>
        <h3 style="margin:0 0 6px">${esc(activeQ.title)} — Ready to Solve Next</h3>
        <p class="muted">
          Send an image or ask to solve <strong>Q${esc(activeQ.number)}</strong> in chat to unlock its interactive step-by-step visual explainer here.
        </p>
      </div>
    `;
  }

  function getSolvedSpec(qNum) {
    return SOLVED_SPECS[qNum] || (window.ASSIGNMENT_EXTRA_SPECS && window.ASSIGNMENT_EXTRA_SPECS[qNum]) || null;
  }

  function render() {
    if (!deps) return;
    stopExpAnimation();
    if (window.GradedAssign1) window.GradedAssign1.stopAnim();
    const assignment = getActiveAssignment();
    const { esc } = deps;
    const bannerEl = document.getElementById("assignmentsBanner");
    const listEl = document.getElementById("assignmentQuestionList");
    const workspaceEl = document.getElementById("assignmentWorkspace");
    const layoutEl = document.getElementById("assignmentsLayout");
    const navBadge = document.getElementById("assignmentsNavBadge");
    const sidebarTitleEl = document.getElementById("assignmentsSidebarTitle");
    const filterPillsEl = document.getElementById("assignFilterPills");
    if (!bannerEl || !listEl || !workspaceEl || !assignment) return;

    document.querySelectorAll("[data-assign-pack]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.assignPack === uiState.activePack);
    });
    if (filterPillsEl) {
      filterPillsEl.classList.toggle("hidden", uiState.activePack === "graded1");
    }

    if (layoutEl) {
      layoutEl.classList.toggle("presentation-mode", uiState.presentationMode);
    }

    const questions = assignment.questions || [];
    const solvedCount = questions.filter((q) => q.solved).length;
    if (navBadge) {
      navBadge.textContent = window.GradedAssign1 ? `${solvedCount}+14` : `${solvedCount}/${questions.length}`;
    }

    if (uiState.activePack === "graded1" && window.GradedAssign1) {
      if (sidebarTitleEl) sidebarTitleEl.textContent = "Graded Assignment 1 (14)";
      bannerEl.innerHTML = `
        <div class="assign-topbar-left">
          <span class="panel-eyebrow">TERM 2 • GRADED ASSIGNMENT 1 • SESSIONS 1–3</span>
          <h2>Linear Algebra Graded Assignment 1 (Part A Common + Parts B &amp; C By Roll No)</h2>
        </div>
        <div class="assign-topbar-right">
          <div class="assign-progress-pill">
            <span class="assign-dot-live"></span>
            <span>8 Common MCQs · 6 Roll-Dynamic Problems</span>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="togglePresentationBtn">
            ${uiState.presentationMode ? "Exit Presentation" : "🖥 Presentation Mode"}
          </button>
        </div>
      `;
      listEl.innerHTML = window.GradedAssign1.renderSidebar();
      workspaceEl.innerHTML = window.GradedAssign1.renderWorkspace();
      if (window.hljs) {
        workspaceEl.querySelectorAll("pre code.language-python").forEach((b) => window.hljs.highlightElement(b));
      }
      return;
    }

    if (sidebarTitleEl) sidebarTitleEl.textContent = `Assignment Questions (${questions.length})`;
    const progress = loadProgress();

    bannerEl.innerHTML = `
      <div class="assign-topbar-left">
        <span class="panel-eyebrow">TERM 2 • MATHS (DATA SCIENCE) • ${esc(assignment.date)}</span>
        <h2>Class ${assignment.classNumber}: ${esc(assignment.classTitle)}</h2>
      </div>
      <div class="assign-topbar-right">
        <div class="assign-progress-pill">
          <span class="assign-dot-live"></span>
          <span>${solvedCount} Solved • ${questions.length - solvedCount} Queued</span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="togglePresentationBtn">
          ${uiState.presentationMode ? "Exit Presentation" : "🖥 Presentation Mode"}
        </button>
      </div>
    `;

    const filtered = questions.filter((q) => {
      if (uiState.filter === "solved") return q.solved;
      if (uiState.filter === "pending") return !q.solved;
      return true;
    });

    listEl.innerHTML = filtered
      .map((q) => {
        const isActive = q.number === uiState.selectedNumber;
        return `
          <button type="button" class="nav-item ${isActive ? "active" : ""}" data-select-assign-q="${esc(q.number)}">
            <div class="q-nav-top">
              <span class="q-badge-sm">Q${Number(q.number)}</span>
              <strong>${esc(q.title)}</strong>
            </div>
            <div class="q-nav-meta">
              ${q.solved ? `<span class="q-status-done">✓ Solved</span>` : `<span>Queued</span>`}
              ${q.images.length ? ` · 🖼 ${q.images.length}` : ""}
            </div>
          </button>
        `;
      })
      .join("");

    const activeQ = questions.find((q) => q.number === uiState.selectedNumber) || questions[0];
    if (!activeQ) return;
    uiState.selectedNumber = activeQ.number;

    const qProg = progress[activeQ.number] || { selected: [], checked: false, isCorrect: false };
    const spec = activeQ.solved ? getSolvedSpec(activeQ.number) : null;

    if (spec) {
      workspaceEl.innerHTML = renderSolvedWorkspace(activeQ, qProg, spec);
      spec.afterRender();
    } else {
      workspaceEl.innerHTML = renderQueuedWorkspace(activeQ);
    }

    if (window.hljs) {
      workspaceEl.querySelectorAll("pre code.language-python").forEach((b) => window.hljs.highlightElement(b));
    }
    const copyBtn = document.getElementById("copyAssignPyBtn");
    if (copyBtn && activeQ.solution?.pythonCheck) {
      copyBtn.onclick = () => deps.copyToClipboard(activeQ.solution.pythonCheck.code, copyBtn);
    }
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const packBtn = e.target.closest("[data-assign-pack]");
      if (packBtn) {
        uiState.activePack = packBtn.dataset.assignPack === "graded1" ? "graded1" : "class6";
        render();
        return;
      }

      const filterBtn = e.target.closest("[data-assign-filter]");
      if (filterBtn) {
        uiState.filter = filterBtn.dataset.assignFilter;
        document.querySelectorAll("[data-assign-filter]").forEach((p) => p.classList.toggle("active", p === filterBtn));
        render();
        return;
      }

      const qBtn = e.target.closest("[data-select-assign-q]");
      if (qBtn) {
        uiState.selectedNumber = qBtn.dataset.selectAssignQ;
        render();
        return;
      }

      const openAssignBtn = e.target.closest("[data-open-assignment-q]");
      if (openAssignBtn) {
        uiState.activePack = "class6";
        uiState.selectedNumber = openAssignBtn.dataset.openAssignmentQ || "01";
        deps.switchTab("assignments");
        render();
        return;
      }

      const openGradedBtn = e.target.closest("[data-open-graded-assign]");
      if (openGradedBtn) {
        uiState.activePack = "graded1";
        if (window.GradedAssign1 && openGradedBtn.dataset.openGradedAssign) {
          window.GradedAssign1.selectQuestion(openGradedBtn.dataset.openGradedAssign);
        }
        deps.switchTab("assignments");
        render();
        return;
      }

      if (e.target.closest("#togglePresentationBtn")) {
        uiState.presentationMode = !uiState.presentationMode;
        render();
        return;
      }

      if (e.target.closest("#toggleImgDrawerBtn")) {
        uiState.showImagesDrawer[uiState.selectedNumber] = !uiState.showImagesDrawer[uiState.selectedNumber];
        render();
        return;
      }

      if (e.target.closest("#closeImgDrawerBtn")) {
        uiState.showImagesDrawer[uiState.selectedNumber] = false;
        render();
        return;
      }

      if (e.target.closest("#toggleCodeDrawerBtn")) {
        uiState.showCodeDrawer[uiState.selectedNumber] = !uiState.showCodeDrawer[uiState.selectedNumber];
        render();
        return;
      }

      if (e.target.closest("#closeCodeDrawerBtn")) {
        uiState.showCodeDrawer[uiState.selectedNumber] = false;
        render();
        return;
      }

      const expBtn = e.target.closest("[data-select-exp]");
      if (expBtn) {
        uiState.activeExpByQ[uiState.selectedNumber] = Number(expBtn.dataset.selectExp);
        render();
        return;
      }

      if (e.target.closest("#animateExpBtn")) {
        const spec = getSolvedSpec(uiState.selectedNumber);
        const exp = uiState.activeExpByQ[uiState.selectedNumber] || 1;
        if (spec && spec.animSequences[exp]) {
          runExpAnimation(spec.animSequences[exp]);
        }
        return;
      }

      if (e.target.closest("#selectTrueMcqBtn")) {
        const assignment = getActiveAssignment();
        const q = assignment?.questions.find((x) => x.number === uiState.selectedNumber);
        if (!q || !q.solved) return;
        const progress = loadProgress();
        progress[q.number] = {
          selected: q.solution.correctOptions.slice(),
          checked: true,
          isCorrect: true,
        };
        saveProgress(progress);
        render();
        return;
      }

      if (e.target.closest("#checkMcqBtn")) {
        const assignment = getActiveAssignment();
        const q = assignment?.questions.find((x) => x.number === uiState.selectedNumber);
        if (!q || !q.solved) return;
        const progress = loadProgress();
        const selected = (progress[q.number]?.selected || []).slice().sort();
        const expected = q.solution.correctOptions.slice().sort();
        const isCorrect = selected.length === expected.length && selected.every((v, i) => v === expected[i]);
        progress[q.number] = { selected, checked: true, isCorrect };
        saveProgress(progress);
        render();
        return;
      }

      if (e.target.closest("#resetMcqBtn")) {
        const progress = loadProgress();
        delete progress[uiState.selectedNumber];
        saveProgress(progress);
        render();
        return;
      }

      if (e.target.closest("#q12PresetExampleBtn")) {
        uiState.q12Null = { x2: 1, x4: -2 };
        render();
        return;
      }

      if (e.target.closest("#q12ResetNullBtn")) {
        uiState.q12Null = { x2: 1, x4: -1 };
        render();
      }
    });

    document.addEventListener("change", (e) => {
      const optInput = e.target.closest("[data-mcq-opt]");
      if (optInput) {
        const progress = loadProgress();
        const cur = progress[uiState.selectedNumber] || { selected: [], checked: false, isCorrect: false };
        const set = new Set(cur.selected || []);
        if (optInput.checked) set.add(optInput.value);
        else set.delete(optInput.value);
        progress[uiState.selectedNumber] = { selected: Array.from(set), checked: false, isCorrect: false };
        saveProgress(progress);
        render();
        return;
      }

      if (e.target.id === "sandboxM1" || e.target.id === "sandboxM2" || e.target.id === "sandboxM3") {
        const s1 = document.getElementById("sandboxM1")?.value || "A";
        const s2 = document.getElementById("sandboxM2")?.value || "B";
        const s3 = document.getElementById("sandboxM3")?.value || "C";
        uiState.q01Sandbox = [s1, s2, s3];
        const body = document.getElementById("sandboxBody");
        if (body) body.innerHTML = evaluateQ01SandboxHtml();
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "q12SliderX2" || e.target.id === "q12SliderX4") {
        const x2 = Number(document.getElementById("q12SliderX2")?.value ?? uiState.q12Null.x2);
        const x4 = Number(document.getElementById("q12SliderX4")?.value ?? uiState.q12Null.x4);
        uiState.q12Null = { x2, x4 };
        const x2El = document.getElementById("q12X2Val");
        const x4El = document.getElementById("q12X4Val");
        if (x2El) x2El.textContent = String(x2);
        if (x4El) x4El.textContent = String(x4);
        const out = document.getElementById("q12NullOutMount");
        if (out) out.innerHTML = evaluateQ12NullOutputHtml();
      }
    });
  }

  window.AssignmentLab = {
    init(injectedDeps) {
      deps = injectedDeps;
      if (window.GradedAssign1) {
        window.GradedAssign1.init(deps, render);
      }
      bindEvents();
      render();
    },
    render,
    selectQuestion(qNum) {
      uiState.activePack = "class6";
      uiState.selectedNumber = qNum;
      render();
    },
    selectGradedQuestion(id) {
      uiState.activePack = "graded1";
      if (window.GradedAssign1) window.GradedAssign1.selectQuestion(id);
      render();
    },
  };
})();
