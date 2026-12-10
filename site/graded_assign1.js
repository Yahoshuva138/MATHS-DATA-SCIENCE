(function () {
  const ROLL_STORAGE_KEY = "maths_ds_graded1_roll_v1";
  const PROG_STORAGE_KEY = "maths_ds_graded1_prog_v1";

  const QUADS = [[1,2,2],[2,1,2],[2,3,6],[4,4,7],[1,4,8],[2,6,9],[6,6,7],[3,4,12],[2,5,14]];
  const PAIRS = [[3,4],[4,3],[5,12],[12,5],[6,8],[8,6],[8,15],[15,8]];
  const ANGLES = [30,45,60,120,135,150];

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function normRoll(roll) {
    return String(roll || "").replace(/\s+/g, "").toUpperCase();
  }

  function crc32Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  class NumPyRandomState {
    constructor(seed) {
      this.mt = new Uint32Array(624);
      this.pos = 624;
      this.seed(seed >>> 0);
    }
    seed(s) {
      this.mt[0] = s >>> 0;
      for (let i = 1; i < 624; i++) {
        const prev = this.mt[i - 1] ^ (this.mt[i - 1] >>> 30);
        this.mt[i] = (Math.imul(1812433253, prev) + i) >>> 0;
      }
      this.pos = 624;
    }
    nextUint32() {
      if (this.pos >= 624) {
        for (let i = 0; i < 624; i++) {
          const y = (this.mt[i] & 0x80000000) | (this.mt[(i + 1) % 624] & 0x7fffffff);
          this.mt[i] = (this.mt[(i + 397) % 624] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0)) >>> 0;
        }
        this.pos = 0;
      }
      let y = this.mt[this.pos++];
      y ^= (y >>> 11);
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= (y >>> 18);
      return y >>> 0;
    }
    rkInterval(max) {
      if (max === 0) return 0;
      let mask = max >>> 0;
      mask |= mask >>> 1;
      mask |= mask >>> 2;
      mask |= mask >>> 4;
      mask |= mask >>> 8;
      mask |= mask >>> 16;
      let value;
      do {
        value = this.nextUint32() & mask;
      } while (value > max);
      return value >>> 0;
    }
    randint(low, high, size) {
      if (high === undefined) { high = low; low = 0; }
      const rng = (high - low - 1) >>> 0;
      const draw = () => low + this.rkInterval(rng);
      if (size === undefined) return draw();
      if (typeof size === "number") return Array.from({ length: size }, draw);
      if (Array.isArray(size) && size.length === 2) {
        return Array.from({ length: size[0] }, () => Array.from({ length: size[1] }, draw));
      }
      throw new Error("Unsupported size");
    }
    permutation(n) {
      const arr = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i >= 1; i--) {
        const j = this.rkInterval(i);
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }
    choice(choices, size) {
      if (size === undefined) return choices[this.randint(0, choices.length)];
      return this.randint(0, choices.length, size).map((idx) => choices[idx]);
    }
  }

  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  const norm = (u) => Math.hypot(...u);

  function makeData(roll) {
    const clean = normRoll(roll || "25BTECH001");
    const seed = crc32Utf8(clean);
    const rs = new NumPyRandomState(seed);
    const vec3 = () => {
      const q = QUADS[rs.randint(QUADS.length)];
      const perm = rs.permutation(3);
      const sgn = rs.choice([-1, 1], 3);
      return [q[perm[0]] * sgn[0], q[perm[1]] * sgn[1], q[perm[2]] * sgn[2]];
    };
    let a, b;
    while (true) {
      a = vec3(); b = vec3();
      const d = dot(a, b);
      if (d !== 0 && Math.abs(d) < norm(a) * norm(b) - 1e-9) break;
    }
    let w, c, P, Q;
    while (true) {
      const p = PAIRS[rs.randint(PAIRS.length)];
      const sg = rs.choice([-1, 1], 2);
      w = [p[0] * sg[0], p[1] * sg[1]];
      c = rs.randint(-10, 11);
      P = rs.randint(-6, 7, 2);
      Q = rs.randint(-5, 6, [4, 2]);
      const s = Q.map((q) => dot(q, w) - c);
      const posCount = s.filter((v) => v > 0).length;
      if (dot(w, P) !== c && s.every((v) => v !== 0) && posCount >= 1 && posCount <= 3) break;
    }
    let A, v;
    while (true) {
      A = rs.randint(-3, 4, [2, 2]);
      v = rs.randint(-3, 4, 2);
      const det = Math.round(A[0][0] * A[1][1] - A[0][1] * A[1][0]);
      const Av = [dot(A[0], v), dot(A[1], v)];
      if (det !== 0 && Av.some((x) => x !== 0) && v.some((x) => x !== 0)) break;
    }
    let R;
    while (true) {
      R = rs.randint(0, 6, [5, 6]);
      const minNonZero = Math.min(...R.map((row) => row.filter((x) => x !== 0).length));
      if (minNonZero >= 3) {
        const n0 = norm(R[0]);
        const cs = R.slice(1).map((row) => dot(row, R[0]) / (norm(row) * n0)).sort((x, y) => x - y);
        if (cs[cs.length - 1] - cs[cs.length - 2] > 0.01) break;
      }
    }
    let T, th, M;
    while (true) {
      T = rs.randint(-3, 4, [2, 3]);
      th = ANGLES[rs.randint(ANGLES.length)];
      M = rs.randint(-3, 4, [2, 2]);
      const area = 0.5 * Math.abs((T[0][1] - T[0][0]) * (T[1][2] - T[1][0]) - (T[0][2] - T[0][0]) * (T[1][1] - T[1][0]));
      const detM = Math.round(M[0][0] * M[1][1] - M[0][1] * M[1][0]);
      if (area > 0 && Math.abs(detM) >= 1) break;
    }
    let x, W1, b1, W2, b2;
    while (true) {
      x = rs.randint(-3, 4, 4);
      W1 = rs.randint(-2, 3, [3, 4]);
      b1 = rs.randint(-2, 3, 3);
      W2 = rs.randint(-2, 3, [2, 3]);
      b2 = rs.randint(-3, 4, 2);
      const z = W1.map((row, i) => dot(row, x) + b1[i]);
      const relu = z.map((val) => Math.max(0, val));
      const posZ = z.filter((val) => val > 0).length;
      const w2r = W2.map((row) => dot(row, relu));
      if (posZ >= 1 && posZ <= 2 && w2r.some((val) => val !== 0)) break;
    }
    return { clean, seed, a, b, w, c, P, Q, A, v, R, T, theta: th, M, x, W1, b1, W2, b2 };
  }

  // ==============================================================
  // PART A: COMMON MCQs (FROM LA PART 1.pdf — 8 MARKS)
  // ==============================================================
  const PART_A = [
    {
      id: "A1", group: "Part A · Common MCQs", title: "Euclidean Norm ‖(3, -4, 12)‖",
      prompt: "‖(3, -4, 12)‖ equals",
      options: [
        { id: "A", label: "5", ok: false, note: "5 is ‖(3, -4)‖ in 2D, forgetting the 3rd component 12." },
        { id: "B", label: "11", ok: false, note: "|3| + |-4| + |12| = 19, and 3 - 4 + 12 = 11 — neither is L2 norm." },
        { id: "C", label: "13", ok: true, note: "√(3² + (-4)² + 12²) = √(9 + 16 + 144) = √169 = 13." },
        { id: "D", label: "19", ok: false, note: "19 is the L1 (Manhattan) norm 3 + 4 + 12, not the L2 Euclidean norm." },
      ],
      formula: "‖(3, -4, 12)‖ = √(9 + 16 + 144) = √169 = 13",
    },
    {
      id: "A2", group: "Part A · Common MCQs", title: "Unit Vector Test",
      prompt: "Which of these is a unit vector?",
      options: [
        { id: "A", label: "(1, 1)", ok: false, note: "‖(1, 1)‖ = √(1 + 1) = √2 ≈ 1.414 ≠ 1." },
        { id: "B", label: "(0.5, 0.5)", ok: false, note: "‖(0.5, 0.5)‖ = √(0.25 + 0.25) = √0.5 ≈ 0.707 ≠ 1." },
        { id: "C", label: "(1, 0.5)", ok: false, note: "‖(1, 0.5)‖ = √(1 + 0.25) = √1.25 ≈ 1.118 ≠ 1." },
        { id: "D", label: "(0.6, 0.8)", ok: true, note: "‖(0.6, 0.8)‖ = √(0.36 + 0.64) = √1.00 = 1 (3-4-5 scaled by 0.2)." },
      ],
      formula: "‖(0.6, 0.8)‖ = √(0.6² + 0.8²) = √(0.36 + 0.64) = 1",
    },
    {
      id: "A3", group: "Part A · Common MCQs", title: "Orthogonality Condition (u · v = 0)",
      prompt: "u = (1, 2, -1) and v = (2, k, 4) are orthogonal. Then k equals",
      options: [
        { id: "A", label: "-1", ok: false, note: "With k = -1: u · v = 2 - 2 - 4 = -4 ≠ 0." },
        { id: "B", label: "0", ok: false, note: "With k = 0: u · v = 2 + 0 - 4 = -2 ≠ 0." },
        { id: "C", label: "1", ok: true, note: "u · v = 1(2) + 2(k) + (-1)(4) = 2k - 2 = 0 ⇒ k = 1." },
        { id: "D", label: "2", ok: false, note: "With k = 2: u · v = 2 + 4 - 4 = 2 ≠ 0." },
      ],
      formula: "1·2 + 2·k + (-1)·4 = 0  ⇒  2k = 2  ⇒  k = 1",
    },
    {
      id: "A4", group: "Part A · Common MCQs", title: "Cosine Similarity of (1, 0) & (1, 1)",
      prompt: "The cosine similarity of (1, 0) and (1, 1) is",
      options: [
        { id: "A", label: "1/√2 ≈ 0.707", ok: true, note: "cos 45° = (1·1 + 0·1) / (‖(1,0)‖ · ‖(1,1)‖) = 1 / (1 · √2) ≈ 0.707." },
        { id: "B", label: "0", ok: false, note: "0 would mean orthogonal (90°); here angle is 45°." },
        { id: "C", label: "0.5", ok: false, note: "0.5 is cos 60°, not cos 45°." },
        { id: "D", label: "1", ok: false, note: "1 is the unnormalised dot product (1,0)·(1,1); must divide by √2." },
      ],
      formula: "cos θ = (1·1 + 0·1) / (1 · √2) = 1/√2 ≈ 0.707",
    },
    {
      id: "A5", group: "Part A · Common MCQs", title: "Cauchy–Schwarz Inequality",
      prompt: "Which statement holds for ALL vectors u, v?",
      options: [
        { id: "A", label: "‖u + v‖ = ‖u‖ + ‖v‖", ok: false, note: "Triangle inequality is ≤, equality holds only when u and v point the same way." },
        { id: "B", label: "|u · v| ≤ ‖u‖ ‖v‖", ok: true, note: "Cauchy–Schwarz inequality: since |cos θ| ≤ 1, |u · v| = ‖u‖‖v‖|cos θ| ≤ ‖u‖‖v‖ always!" },
        { id: "C", label: "u · v ≥ 0", ok: false, note: "Obtuse angles (> 90°) give negative dot products." },
        { id: "D", label: "‖u - v‖ = ‖u‖ - ‖v‖", ok: false, note: "For example, ‖(1,0) - (-1,0)‖ = 2 ≠ 1 - 1 = 0." },
      ],
      formula: "|u · v| = ‖u‖ ‖v‖ |cos θ| ≤ ‖u‖ ‖v‖  (Cauchy–Schwarz)",
    },
    {
      id: "A6", group: "Part A · Common MCQs", title: "Domain & Codomain of Matrix Map",
      prompt: "A is a 3 × 4 matrix. The map x ↦ Ax",
      options: [
        { id: "A", label: "takes x in ℝ³ and returns a vector in ℝ⁴", ok: false, note: "Swapped! (3×4) cannot multiply a 3-vector." },
        { id: "B", label: "takes x in ℝ⁴ and returns a vector in ℝ³", ok: true, note: "A (3 × 4) · x (4 × 1) requires 4 inputs in ℝ⁴ and outputs 3 numbers in ℝ³." },
        { id: "C", label: "takes x in ℝ³ and returns a vector in ℝ³", ok: false, note: "Input must match the 4 columns of A." },
        { id: "D", label: "takes x in ℝ⁴ and returns a vector in ℝ⁴", ok: false, note: "Output length equals the 3 rows of A." },
      ],
      formula: "A (3 × 4) · x (4 × 1) → y (3 × 1)   ⇒   ℝ⁴ → ℝ³",
    },
    {
      id: "A7", group: "Part A · Common MCQs", title: "Rank-1 Plane Collapse",
      prompt: "As a transformation of the plane, A = [[2, 4], [1, 2]]",
      options: [
        { id: "A", label: "is a rotation", ok: false, note: "Rotations preserve lengths and have det = +1; here det = 0." },
        { id: "B", label: "is a reflection in a line", ok: false, note: "Reflections have det = -1 and are invertible; here det = 0." },
        { id: "C", label: "scales all areas by 4", ok: false, note: "det(A) = 2·2 - 4·1 = 0 (not 4), so areas shrink to 0!" },
        { id: "D", label: "collapses the plane onto a line", ok: true, note: "Col 2 = (4, 2) = 2 × Col 1 = 2(2, 1), so every Ax lies on the line spanned by (2, 1)." },
      ],
      formula: "det([[2,4],[1,2]]) = 4 - 4 = 0;  Ax = (x₁ + 2x₂)·(2, 1)  (1D line!)",
    },
    {
      id: "A8", group: "Part A · Common MCQs", title: "ReLU Activation Function",
      prompt: "ReLU applied to the vector (2, -3, 0, -1, 5) gives",
      options: [
        { id: "A", label: "(2, 3, 0, 1, 5)", ok: false, note: "That is absolute value |x|, not ReLU max(0, x)." },
        { id: "B", label: "(2, 0, 0, 0, 5)", ok: true, note: "ReLU(x) = max(0, x) elementwise: keeps 2, 0, 5 and clamps -3 and -1 to 0." },
        { id: "C", label: "(0, 0, 0, 0, 5)", ok: false, note: "Positive entry 2 remains 2 under ReLU." },
        { id: "D", label: "(2, -3, 0, -1, 5)", ok: false, note: "Identity map leaves negatives unchanged instead of clamping to 0." },
      ],
      formula: "ReLU([2, -3, 0, -1, 5]) = [max(0,2), max(0,-3), max(0,0), max(0,-1), max(0,5)] = (2, 0, 0, 0, 5)",
    },
  ];

  // ==============================================================
  // PARTS B & C SOLVERS (DYNAMIC PER ROLL NUMBER)
  // ==============================================================
  function computeRollSolutions(D) {
    // B1
    const ab = dot(D.a, D.b);
    const na = norm(D.a);
    const nb = norm(D.b);
    const cosTh = ab / (na * nb);
    const projLen = Math.abs(ab) / nb;

    // B2
    const wDotPMinusC = dot(D.w, D.P) - D.c;
    const nw = norm(D.w);
    const distP = Math.abs(wDotPMinusC) / nw;
    const qVals = D.Q.map((q) => dot(D.w, q) - D.c);
    const qGreater = qVals.filter((s) => s > 0).length;

    // B3
    const detA = Math.round(D.A[0][0] * D.A[1][1] - D.A[0][1] * D.A[1][0]);
    const Av = [dot(D.A[0], D.v), dot(D.A[1], D.v)];
    const normAv = norm(Av);

    // C1
    const nU1 = norm(D.R[0]);
    const c1Sims = D.R.slice(1).map((u) => dot(D.R[0], u) / (nU1 * norm(u)));
    let bestIdx = 0;
    for (let i = 1; i < c1Sims.length; i++) if (c1Sims[i] > c1Sims[bestIdx]) bestIdx = i;
    const bestUserNum = bestIdx + 2;
    const bestCos = c1Sims[bestIdx];

    // C2
    const rad = (D.theta * Math.PI) / 180;
    const ct = Math.cos(rad), st = Math.sin(rad);
    const Rot = [[ct, -st], [st, ct]];
    const mul2x3 = (M2, T3) => [
      [0, 1, 2].map((j) => M2[0][0] * T3[0][j] + M2[0][1] * T3[1][j]),
      [0, 1, 2].map((j) => M2[1][0] * T3[0][j] + M2[1][1] * T3[1][j]),
    ];
    const RotT = mul2x3(Rot, D.T);
    const MT = mul2x3(D.M, D.T);
    const triArea = (P3) => 0.5 * Math.abs((P3[0][1] - P3[0][0]) * (P3[1][2] - P3[1][0]) - (P3[0][2] - P3[0][0]) * (P3[1][1] - P3[1][0]));
    const areaT = triArea(D.T);
    const areaMT = triArea(MT);
    const detM = Math.round(D.M[0][0] * D.M[1][1] - D.M[0][1] * D.M[1][0]);
    const rot3rdX = RotT[0][2];

    // C3
    const z = D.W1.map((row, i) => dot(row, D.x) + D.b1[i]);
    const h = z.map((val) => Math.max(0, val));
    const y = D.W2.map((row, i) => dot(row, h) + D.b2[i]);
    const offCount = h.filter((val) => val === 0).length;
    const totalParams = D.W1.length * D.W1[0].length + D.b1.length + D.W2.length * D.W2[0].length + D.b2.length;

    return {
      B1: {
        id: "B1", group: "Part B · Analytical (Dynamic)", title: "Angle and Projection in ℝ³",
        ans1Label: "(i) cos θ (3 decimal places)", ans1: cosTh.toFixed(3), ans1Raw: cosTh, tol1: 0.0015,
        ans2Label: "(ii) ‖proj_b a‖ (3 decimal places)", ans2: projLen.toFixed(3), ans2Raw: projLen, tol2: 0.0015,
        ab, na, nb,
      },
      B2: {
        id: "B2", group: "Part B · Analytical (Dynamic)", title: "Hyperplane Distance & Half-Space",
        ans1Label: "(i) Distance from P to line (3 d.p.)", ans1: distP.toFixed(3), ans1Raw: distP, tol1: 0.0015,
        ans2Label: "(ii) Count of Q1..Q4 with w·x > c (whole number)", ans2: String(qGreater), ans2Raw: qGreater, tol2: 0.001,
        wDotPMinusC, nw, qVals, qGreater,
      },
      B3: {
        id: "B3", group: "Part B · Analytical (Dynamic)", title: "Matrix as a Linear Transformation",
        ans1Label: "(i) det A (whole number)", ans1: String(detA), ans1Raw: detA, tol1: 0.001,
        ans2Label: "(ii) ‖A v‖ (3 decimal places)", ans2: normAv.toFixed(3), ans2Raw: normAv, tol2: 0.0015,
        detA, Av, normAv,
      },
      C1: {
        id: "C1", group: "Part C · Coding (Dynamic)", title: "Cosine Similarity Recommender",
        ans1Label: "(i) Most similar user among U2–U5 (2, 3, 4 or 5)", ans1: String(bestUserNum), ans1Raw: bestUserNum, tol1: 0.001,
        ans2Label: "(ii) Their cosine similarity with U1 (3 d.p.)", ans2: bestCos.toFixed(3), ans2Raw: bestCos, tol2: 0.0015,
        c1Sims, bestUserNum, bestCos,
      },
      C2: {
        id: "C2", group: "Part C · Coding (Dynamic)", title: "Transforming a Triangle",
        ans1Label: "(i) x-coord of 3rd vertex after Rot (3 d.p.)", ans1: rot3rdX.toFixed(3), ans1Raw: rot3rdX, tol1: 0.0015,
        ans2Label: "(ii) Area of M·T (3 decimal places)", ans2: areaMT.toFixed(3), ans2Raw: areaMT, tol2: 0.0015,
        Rot, RotT, MT, areaT, areaMT, detM,
      },
      C3: {
        id: "C3", group: "Part C · Coding (Dynamic)", title: "Two-Layer ReLU Network",
        ans1Label: "(i) y₁ (whole number)", ans1: String(y[0]), ans1Raw: y[0], tol1: 0.001,
        ans2Label: "(ii) y₂ (whole number)", ans2: String(y[1]), ans2Raw: y[1], tol2: 0.001,
        z, h, y, offCount, totalParams,
      },
    };
  }

  let deps = null;
  const uiState = {
    roll: (() => {
      try { return localStorage.getItem(ROLL_STORAGE_KEY) || "25BTECH001"; } catch (_) { return "25BTECH001"; }
    })(),
    selectedId: "A1",
    showRulesDrawer: false,
    showCodeDrawer: false,
    activeExp: 1,
    animTimer: null,
  };

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROG_STORAGE_KEY) || "{}"); } catch (_) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(PROG_STORAGE_KEY, JSON.stringify(p)); } catch (_) {}
  }

  function svgB2Hyperplane(D, sol) {
    const W = 280, H = 220, cx = 140, cy = 110, sc = 15;
    const mx = (x) => cx + x * sc;
    const my = (y) => cy - y * sc;
    const [w1, w2] = D.w;
    // Line w1*x + w2*y = c -> clip x in [-8, 8] or y in [-7, 7]
    let xA, yA, xB, yB;
    if (Math.abs(w2) >= Math.abs(w1)) {
      xA = -8; yA = (D.c - w1 * xA) / w2;
      xB = 8; yB = (D.c - w1 * xB) / w2;
    } else {
      yA = -7; xA = (D.c - w2 * yA) / w1;
      yB = 7; xB = (D.c - w2 * yB) / w1;
    }
    const factor = (dot(D.w, D.P) - D.c) / (w1 * w1 + w2 * w2);
    const foot = [D.P[0] - factor * w1, D.P[1] - factor * w2];

    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage">
        <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="var(--border)" stroke-width="1" />
        <line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" stroke="var(--border)" stroke-width="1" />
        <line x1="${mx(xA)}" y1="${my(yA)}" x2="${mx(xB)}" y2="${my(yB)}" stroke="#2563eb" stroke-width="2.4" />
        <line x1="${mx(D.P[0])}" y1="${my(D.P[1])}" x2="${mx(foot[0])}" y2="${my(foot[1])}" stroke="#ea580c" stroke-dasharray="4 3" stroke-width="1.8" />
        <circle cx="${mx(D.P[0])}" cy="${my(D.P[1])}" r="4.5" fill="#ea580c" />
        <text x="${mx(D.P[0]) + 6}" y="${my(D.P[1]) - 4}" fill="#ea580c" font-size="10" font-weight="700">P</text>
        ${D.Q.map((q, i) => {
          const ok = sol.qVals[i] > 0;
          const col = ok ? "#10b981" : "#e11d48";
          return `<circle cx="${mx(q[0])}" cy="${my(q[1])}" r="4" fill="${col}" />
                  <text x="${mx(q[0]) + 5}" y="${my(q[1]) + 3}" fill="${col}" font-size="9.5" font-weight="700">Q${i + 1}${ok ? "+" : "-"}</text>`;
        }).join("")}
      </svg>`;
  }

  function svgC2Triangles(D, sol) {
    const W = 280, H = 220, cx = 140, cy = 115, sc = 16;
    const mx = (x) => cx + x * sc;
    const my = (y) => cy - y * sc;
    const poly = (T3) => [0, 1, 2].map((j) => `${mx(T3[0][j])},${my(T3[1][j])}`).join(" ");
    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage">
        <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="var(--border)" stroke-width="1" />
        <line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" stroke="var(--border)" stroke-width="1" />
        <polygon points="${poly(D.T)}" fill="rgba(148,163,184,0.22)" stroke="var(--text-muted)" stroke-dasharray="3 3" stroke-width="1.5" />
        <polygon points="${poly(sol.RotT)}" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2" />
        <polygon points="${poly(sol.MT)}" fill="rgba(234,88,12,0.18)" stroke="#ea580c" stroke-width="2" />
        <circle cx="${mx(sol.RotT[0][2])}" cy="${my(sol.RotT[1][2])}" r="4.5" fill="#2563eb" />
        <text x="8" y="16" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono">Grey:T | Blue:Rot(${D.theta}°)T | Orange:M·T</text>
      </svg>`;
  }

  function svgC3Network(D, sol) {
    const W = 310, H = 195;
    const inY = [32, 74, 116, 158];
    const hidY = [40, 98, 156];
    const outY = [65, 130];
    let edges = "";
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
      edges += `<line x1="42" y1="${inY[j]}" x2="155" y2="${hidY[i]}" stroke="var(--border)" stroke-width="1.2" />`;
    }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
      const on = sol.h[i] > 0;
      edges += `<line x1="155" y1="${hidY[i]}" x2="265" y2="${outY[k]}" stroke="${on ? "#10b981" : "var(--border)"}" stroke-width="${on ? 2 : 1}" stroke-dasharray="${on ? "none" : "3 3"}" />`;
    }
    const inNodes = inY.map((y, j) => `<circle cx="42" cy="${y}" r="14" fill="var(--surface)" stroke="#2563eb" stroke-width="2" /><text x="42" y="${y + 4}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="var(--text)">${D.x[j]}</text>`).join("");
    const hidNodes = hidY.map((y, i) => {
      const on = sol.h[i] > 0;
      return `<circle cx="155" cy="${y}" r="18" fill="${on ? "var(--green-soft)" : "var(--red-soft)"}" stroke="${on ? "#10b981" : "#e11d48"}" stroke-width="2" />
              <text x="155" y="${y + 3}" text-anchor="middle" font-size="10" font-weight="700" font-family="JetBrains Mono" fill="${on ? "#059669" : "#e11d48"}">${sol.h[i]}</text>`;
    }).join("");
    const outNodes = outY.map((y, k) => `<circle cx="265" cy="${y}" r="17" fill="var(--coral-soft)" stroke="#ea580c" stroke-width="2" /><text x="265" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" font-family="JetBrains Mono" fill="#ea580c">${sol.y[k]}</text>`).join("");
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="svg-2d-stage">${edges}${inNodes}${hidNodes}${outNodes}</svg>`;
  }

  function buildDynamicWorking(id, D, sols) {
    const s = sols[id];
    const fmt = (arr) => JSON.stringify(arr);
    if (id === "B1") {
      return {
        dataStr: `a = ${fmt(D.a)},   b = ${fmt(D.b)}`,
        formHint: "Type 3 decimal places in Google Form. Length of projection is non-negative (|a·b| / ‖b‖).",
        colabRule: "Show a·b, ‖a‖, ‖b‖, formula, and every substitution in Markdown/LaTeX, then confirm with NumPy.",
        code: `a = D['a']; b = D['b']\ncos_theta = (a @ b) / (np.linalg.norm(a) * np.linalg.norm(b))\nproj_len = abs(a @ b) / np.linalg.norm(b)\nprint("a.b =", a @ b, "||a|| =", round(np.linalg.norm(a),4), "||b|| =", round(np.linalg.norm(b),4))\nprint("(i) cos theta =", round(cos_theta, 3), "  (ii) ||proj_b a|| =", round(proj_len, 3))`,
        md: `**B1 Working (Roll ${D.clean}):**\n- $a = ${fmt(D.a)}$, $b = ${fmt(D.b)}$\n- $a \\cdot b = ${s.ab}$\n- $\\|a\\| = ${s.na.toFixed(4)}$, $\\|b\\| = ${s.nb.toFixed(4)}$\n- **(i)** $\\cos\\theta = \\frac{${s.ab}}{${s.na.toFixed(4)} \\cdot ${s.nb.toFixed(4)}} = \\mathbf{${s.ans1}}$\n- **(ii)** $\\|\\text{proj}_b a\\| = \\frac{|${s.ab}|}{${s.nb.toFixed(4)}} = \\mathbf{${s.ans2}}$`,
        expStages: [
          { title: "Step 1: Your Vectors & Dot Product", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">a = ${fmt(D.a)}<br/>b = ${fmt(D.b)}<br/><strong>a · b = ${s.ab}</strong></div>`, sum: `Dot product: ${D.a.map((v, i) => `(${v})(${D.b[i]})`).join(" + ")} = ${s.ab}.` },
          { title: "Step 2: Lengths & cos θ", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">‖a‖ = ${s.na.toFixed(4)} &nbsp;|&nbsp; ‖b‖ = ${s.nb.toFixed(4)}<br/><strong>cos θ = ${s.ab} / (${s.na.toFixed(4)} × ${s.nb.toFixed(4)}) = ${s.ans1}</strong></div>`, sum: `Google Form (i): <strong>${s.ans1}</strong>` },
          { title: "Step 3: Projection Length ‖proj_b a‖", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">‖proj_b a‖ = |a · b| / ‖b‖ = |${s.ab}| / ${s.nb.toFixed(4)} = <strong>${s.ans2}</strong></div>`, sum: `Google Form (ii): <strong>${s.ans2}</strong> (always ≥ 0!)` },
        ],
      };
    }
    if (id === "B2") {
      return {
        dataStr: `w = ${fmt(D.w)},  c = ${D.c},  P = ${fmt(D.P)},  Q1..Q4 = ${fmt(D.Q)}`,
        formHint: "Distance to 3 decimal places; count of Q points satisfying w·x > c as a whole number.",
        colabRule: "Show w·P − c, ‖w‖, distance formula, and sign of w·Q − c for each test point Q1..Q4.",
        code: `w, c, P, Q = D['w'], D['c'], D['P'], D['Q']\ndist = abs(w @ P - c) / np.linalg.norm(w)\ncount = int((Q @ w > c).sum())\nprint("w.P - c =", w @ P - c, "||w|| =", round(np.linalg.norm(w),4))\nprint("Q @ w - c =", Q @ w - c)\nprint("(i) dist =", round(dist, 3), "  (ii) count =", count)`,
        md: `**B2 Working (Roll ${D.clean}):**\n- $w = ${fmt(D.w)}$, $c = ${D.c}$, $P = ${fmt(D.P)}$\n- $w \\cdot P - c = ${s.wDotPMinusC}$, $\\|w\\| = ${s.nw.toFixed(4)}$\n- **(i)** $\\text{dist} = \\frac{|${s.wDotPMinusC}|}{${s.nw.toFixed(4)}} = \\mathbf{${s.ans1}}$\n- **(ii)** $w \\cdot Q_i - c = ${fmt(s.qVals)}$ ⇒ **${s.ans2}** points have $w \\cdot Q_i > c$.`,
        expStages: [
          { title: "Step 1: Hyperplane & Point Plot", body: svgB2Hyperplane(D, s), sum: `Blue line: ${D.w[0]}x₁ + ${D.w[1]}x₂ = ${D.c}; orange dashed = distance from P.` },
          { title: "Step 2: Perpendicular Distance from P", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">w·P - c = ${s.wDotPMinusC} &nbsp;|&nbsp; ‖w‖ = ${s.nw.toFixed(4)}<br/><strong>dist = |${s.wDotPMinusC}| / ${s.nw.toFixed(4)} = ${s.ans1}</strong></div>`, sum: `Google Form (i): <strong>${s.ans1}</strong>` },
          { title: "Step 3: Half-Space Test Q1..Q4", body: `<div style="font-family:var(--font-mono);font-size:0.82rem">${D.Q.map((q, i) => `Q${i + 1}=${fmt(q)} → w·Q - c = <strong>${s.qVals[i]}</strong> (${s.qVals[i] > 0 ? "> 0 ✓" : "< 0 ✗"})`).join("<br/>")}</div>`, sum: `Google Form (ii): <strong>${s.ans2}</strong> points satisfy w·x > c.` },
        ],
      };
    }
    if (id === "B3") {
      const orientNote = s.detA > 0 ? "preserves orientation" : "flips orientation (mirror reflection)";
      return {
        dataStr: `T(e1) = ${fmt([D.A[0][0], D.A[1][0]])},  T(e2) = ${fmt([D.A[0][1], D.A[1][1]])},  v = ${fmt(D.v)}`,
        formHint: "det A as whole number; ‖A v‖ to 3 decimal places. Columns of A are T(e1) and T(e2)!",
        colabRule: "Write A from column images, compute det A, Av via column view, ‖Av‖, and 1 sentence on area & orientation.",
        code: `A, v = D['A'], D['v']\ndetA = round(np.linalg.det(A))\nAv = v[0]*A[:,0] + v[1]*A[:,1]\nprint("A =\\n", A, "\\n(i) det A =", detA, "  (ii) ||Av|| =", round(np.linalg.norm(Av), 3))`,
        md: `**B3 Working (Roll ${D.clean}):**\n- $A = \\begin{bmatrix}${D.A[0][0]} & ${D.A[0][1]}\\\\${D.A[1][0]} & ${D.A[1][1]}\\end{bmatrix}$, $v = ${fmt(D.v)}$\n- **(i)** $\\det A = (${D.A[0][0]})(${D.A[1][1]}) - (${D.A[0][1]})(${D.A[1][0]}) = \\mathbf{${s.detA}}$\n- Column view: $Av = (${D.v[0]})${fmt([D.A[0][0], D.A[1][0]])} + (${D.v[1]})${fmt([D.A[0][1], D.A[1][1]])} = ${fmt(s.Av)}$\n- **(ii)** $\\|Av\\| = \\sqrt{(${s.Av[0]})^2 + (${s.Av[1]})^2} = \\mathbf{${s.ans2}}$\n- Geometry: $A$ scales areas by $|\\det A| = ${Math.abs(s.detA)}$ and ${orientNote}.`,
        expStages: [
          { title: "Step 1: Build A From Columns T(e₁), T(e₂)", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">A = [[${D.A[0][0]}, ${D.A[0][1]}], [${D.A[1][0]}, ${D.A[1][1]}]]<br/><strong>det(A) = (${D.A[0][0]})(${D.A[1][1]}) - (${D.A[0][1]})(${D.A[1][0]}) = ${s.detA}</strong></div>`, sum: `Google Form (i): <strong>${s.detA}</strong> — scales areas by ${Math.abs(s.detA)}× and ${orientNote}.` },
          { title: "Step 2: Column View of A·v", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">Av = (${D.v[0]})·T(e₁) + (${D.v[1]})·T(e₂) = <strong>${fmt(s.Av)}</strong></div>`, sum: `Linear combination of the columns of A.` },
          { title: "Step 3: Norm ‖A v‖", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">‖Av‖ = √((${s.Av[0]})² + (${s.Av[1]})²) = <strong>${s.ans2}</strong></div>`, sum: `Google Form (ii): <strong>${s.ans2}</strong>` },
        ],
      };
    }
    if (id === "C1") {
      return {
        dataStr: `R (5×6) = ${fmt(D.R)}`,
        formHint: "User number (2, 3, 4, or 5) and cosine similarity rounded to 3 decimal places.",
        colabRule: "Use NumPy only (no loops over entries), print all 4 similarities U2–U5 vs U1, use np.argmax, add 1-line comment on cosine vs distance.",
        code: `R = D['R'].astype(float)\ndef cosine(u, v): return (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v))\n# Vectorised across U2..U5 (or row-by-row over 4 users):\nsims = (R[1:] @ R[0]) / (np.linalg.norm(R[1:], axis=1) * np.linalg.norm(R[0]))\nbest = int(np.argmax(sims)) + 2\nprint("U2..U5 sims:", np.round(sims, 4))\nprint("(i) best user =", best, "  (ii) cos =", round(sims.max(), 3))`,
        md: `**C1 Notes (Roll ${D.clean}):**\n- Similarities with U1 for U2..U5: ${s.c1Sims.map((v, i) => `U${i + 2}=${v.toFixed(4)}`).join(", ")}\n- **(i)** Most similar user: **${s.ans1}**\n- **(ii)** Cosine similarity: **${s.ans2}**\n- Cosine compares rating direction/taste pattern regardless of generous vs harsh rating scale.`,
        expStages: [
          { title: "Step 1: Ratings Matrix R (U1..U5 × 6 Movies)", body: `<table class="rref-table">${D.R.map((row, ri) => `<tr><td class="rref-row-tag" style="${ri === 0 ? "color:var(--accent);font-weight:800" : ri + 1 === s.bestUserNum ? "color:var(--green);font-weight:800" : ""}">U${ri + 1}</td>${row.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</table>`, sum: `Compare U1 (row 0) against U2..U5.` },
          { title: "Step 2: Cosine Similarities U2..U5 vs U1", body: `<div style="font-family:var(--font-mono);font-size:0.84rem">${s.c1Sims.map((v, i) => `U${i + 2} vs U1: <strong>${v.toFixed(4)}</strong> ${i + 2 === s.bestUserNum ? " ← MAX ✓" : ""}`).join("<br/>")}</div>`, sum: `Highest similarity belongs to <strong>U${s.bestUserNum}</strong>.` },
          { title: "Step 3: Final Answers", body: `<div style="font-family:var(--font-mono);font-size:0.88rem">User = <strong>${s.ans1}</strong> &nbsp;|&nbsp; Similarity = <strong>${s.ans2}</strong></div>`, sum: `Google Form: (i) <strong>${s.ans1}</strong>, (ii) <strong>${s.ans2}</strong>.` },
        ],
      };
    }
    if (id === "C2") {
      return {
        dataStr: `T = ${fmt(D.T)},  theta = ${D.theta}°,  M = ${fmt(D.M)}`,
        formHint: "Both answers to 3 decimal places. Third vertex of T is column index 2 (T[:, 2]).",
        colabRule: "Build Rot with deg2rad/cos/sin, transform T via one @, compute areas via determinant/cross-product, verify area(MT) = |det M|·area(T).",
        code: `T, M, theta = D['T'].astype(float), D['M'].astype(float), D['theta']\nt = np.deg2rad(theta)\nRot = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])\nRotT = Rot @ T\nMT = M @ T\narea = lambda P: 0.5 * abs((P[0,1]-P[0,0])*(P[1,2]-P[1,0]) - (P[0,2]-P[0,0])*(P[1,1]-P[1,0]))\nprint("(i) 3rd vertex x after Rot =", round(RotT[0, 2], 3))\nprint("(ii) area(M@T) =", round(area(MT), 3), "check |det M|*area(T) =", round(abs(np.linalg.det(M))*area(T), 3))`,
        md: `**C2 Notes (Roll ${D.clean}):**\n- $\\theta = ${D.theta}^\\circ$, 3rd vertex of $T$: $(${D.T[0][2]}, ${D.T[1][2]})$\n- **(i)** Rotated 3rd vertex $x$: **${s.ans1}**\n- $\\text{area}(T) = ${s.areaT.toFixed(3)}$, $|\\det M| = |${s.detM}|$\n- **(ii)** $\\text{area}(M \\cdot T) = |${s.detM}| \\times ${s.areaT.toFixed(3)} = \\mathbf{${s.ans2}}$`,
        expStages: [
          { title: "Step 1: Original, Rotated & Matrix-Transformed Triangles", body: svgC2Triangles(D, s), sum: `Blue dot marks rotated 3rd vertex of T.` },
          { title: "Step 2: 3rd Vertex After Rotation", body: `<div style="font-family:var(--font-mono);font-size:0.84rem">3rd vertex of T = (${D.T[0][2]}, ${D.T[1][2]}) rotated ${D.theta}° CCW<br/>→ (${s.RotT[0][2].toFixed(4)}, ${s.RotT[1][2].toFixed(4)})<br/><strong>x-coordinate = ${s.ans1}</strong></div>`, sum: `Google Form (i): <strong>${s.ans1}</strong>` },
          { title: "Step 3: Triangle Area Scaling", body: `<div style="font-family:var(--font-mono);font-size:0.84rem">area(T) = ${s.areaT.toFixed(3)} &nbsp;|&nbsp; |det M| = ${Math.abs(s.detM)}<br/><strong>area(M·T) = |det M| · area(T) = ${s.ans2}</strong></div>`, sum: `Google Form (ii): <strong>${s.ans2}</strong>` },
        ],
      };
    }
    return {
      dataStr: `x = ${fmt(D.x)}, W1 = ${fmt(D.W1)}, b1 = ${fmt(D.b1)}, W2 = ${fmt(D.W2)}, b2 = ${fmt(D.b2)}`,
      formHint: "Both y₁ and y₂ are exact whole numbers.",
      colabRule: "Use @ and np.maximum, print z, h, y, number of 'off' neurons after ReLU, and total parameters (23).",
      code: `x, W1, b1, W2, b2 = D['x'], D['W1'], D['b1'], D['W2'], D['b2']\nz = W1 @ x + b1\nh = np.maximum(0, z)\ny = W2 @ h + b2\nprint("pre-activation z:", z, "hidden h:", h)\nprint("off neurons:", int((h == 0).sum()), "total params:", W1.size + b1.size + W2.size + b2.size)\nprint("(i) y1 =", int(y[0]), "  (ii) y2 =", int(y[1]))`,
      md: `**C3 Notes (Roll ${D.clean}):**\n- $z = W_1 x + b_1 = ${fmt(s.z)}$\n- $h = \\text{ReLU}(z) = ${fmt(s.h)}$ (**${s.offCount}** neuron(s) off)\n- $y = W_2 h + b_2 = ${fmt(s.y)}$ → **(i)** $y_1 = \\mathbf{${s.ans1}}$, **(ii)** $y_2 = \\mathbf{${s.ans2}}$\n- Total parameters: $12 + 3 + 6 + 2 = \\mathbf{${s.totalParams}}$.`,
      expStages: [
        { title: "Step 1: Live 2-Layer Neural Network Graph", body: svgC3Network(D, s), sum: `Green hidden neurons are ON (h > 0); red neurons are OFF (h = 0).` },
        { title: "Step 2: Layer 1 Pre-Activation & ReLU", body: `<div style="font-family:var(--font-mono);font-size:0.84rem">z = W1 @ x + b1 = ${fmt(s.z)}<br/>h = max(0, z) = <strong>${fmt(s.h)}</strong><br/>Off neurons: <strong>${s.offCount}</strong> | Total parameters: <strong>${s.totalParams}</strong></div>`, sum: `Notice ${s.offCount} neuron(s) gated off by ReLU.` },
        { title: "Step 3: Output Layer y = W2 @ h + b2", body: `<div style="font-family:var(--font-mono);font-size:0.86rem">y = W2 @ ${fmt(s.h)} + ${fmt(D.b2)} = <strong>${fmt(s.y)}</strong></div>`, sum: `Google Form: (i) y₁ = <strong>${s.ans1}</strong>, (ii) y₂ = <strong>${s.ans2}</strong>.` },
      ],
    };
  }

  function stopAnim() {
    if (uiState.animTimer) { clearTimeout(uiState.animTimer); uiState.animTimer = null; }
    const btn = document.getElementById("gaAnimateBtn");
    const lbl = document.getElementById("gaAnimateLabel");
    if (btn) btn.classList.remove("playing");
    if (lbl) lbl.textContent = "Animate Step-by-Step";
    document.querySelectorAll("#gaSlideCanvas .stage-dimmed, #gaSlideCanvas .stage-focused").forEach((el) => {
      el.classList.remove("stage-dimmed", "stage-focused");
    });
  }

  function runAnim() {
    if (uiState.animTimer) { stopAnim(); return; }
    const btn = document.getElementById("gaAnimateBtn");
    const lbl = document.getElementById("gaAnimateLabel");
    if (btn) btn.classList.add("playing");
    const phases = [
      { label: "Visual Stage", focus: ["ga-stage"] },
      { label: "Key Result", focus: ["ga-sum"] },
    ];
    let i = 0;
    function next() {
      if (i >= phases.length) { stopAnim(); return; }
      if (lbl) lbl.textContent = `${i + 1}/2: ${phases[i].label}`;
      ["ga-stage", "ga-sum"].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove("stage-dimmed", "stage-focused");
        el.classList.add(phases[i].focus.includes(id) ? "stage-focused" : "stage-dimmed");
      });
      i += 1;
      uiState.animTimer = setTimeout(next, 1450);
    }
    next();
  }

  function renderSidebar() {
    const prog = loadProgress();
    const groups = [
      { title: "Part A · Common MCQs (Form)", items: PART_A.map((q) => ({ id: q.id, title: q.title, sub: "1 mark · Common" })) },
      { title: "Part B · Analytical (By Roll)", items: ["B1", "B2", "B3"].map((id) => ({ id, title: id === "B1" ? "Angle & Projection" : id === "B2" ? "Hyperplane & Points" : "Matrix Transform", sub: "Dynamic · LaTeX + Code" })) },
      { title: "Part C · Coding (By Roll)", items: ["C1", "C2", "C3"].map((id) => ({ id, title: id === "C1" ? "Cosine Recommender" : id === "C2" ? "Triangle Rotation" : "2-Layer ReLU Net", sub: "Dynamic · NumPy Only" })) },
    ];
    return groups
      .map((g) => `
        <div style="margin-top:8px">
          <div class="sidebar-label" style="margin-bottom:4px">${deps.esc(g.title)}</div>
          ${g.items.map((it) => {
            const p = prog[it.id];
            const active = it.id === uiState.selectedId;
            return `
              <button type="button" class="nav-item ${active ? "active" : ""}" data-ga-select="${it.id}">
                <div class="q-nav-top"><span class="q-badge-sm">${it.id}</span><strong>${deps.esc(it.title)}</strong></div>
                <div class="q-nav-meta">${p?.ok ? `<span class="q-status-done">✓ Verified</span>` : deps.esc(it.sub)}</div>
              </button>`;
          }).join("")}
        </div>`)
      .join("");
  }

  function renderWorkspace() {
    const { esc } = deps;
    const D = makeData(uiState.roll);
    const sols = computeRollSolutions(D);
    const prog = loadProgress();
    const sel = uiState.selectedId;

    const rollBarHtml = `
      <div class="q-banner-card" style="padding:14px 18px">
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">
          <div>
            <span class="panel-eyebrow">Graded Assignment 1 (Sessions 1–3) · Roll-Number Data Engine</span>
            <div style="font-size:0.84rem;color:var(--text-muted)">Part A (A1–A8) is identical for everyone; Parts B &amp; C update dynamically using <code>CRC32("${esc(D.clean)}") = ${D.seed}</code> (exact Python parity!).</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <label style="font-family:var(--font-mono);font-size:0.8rem;font-weight:700">ROLL:
              <input id="gaRollInput" type="text" value="${esc(uiState.roll)}" class="sandbox-select" style="width:170px;margin-left:4px" placeholder="Enter Roll No" />
            </label>
            <button type="button" class="btn btn-sm btn-primary" id="gaApplyRollBtn">Apply</button>
            <button type="button" class="btn btn-sm btn-outline" id="gaToggleRulesBtn">${uiState.showRulesDrawer ? "Hide Rules" : "📋 Submission Rules"}</button>
            <button type="button" class="btn btn-sm btn-secondary" data-open-pdf="ASSIGNMENTS/graded/LA PART 1.pdf" data-pdf-title="LA PART 1.pdf">📄 Part 1 PDF</button>
            <button type="button" class="btn btn-sm btn-outline" data-open-notebook-path="ASSIGNMENTS/graded/LA_ASSIGN1_student_template (1).ipynb">📓 Notebook</button>
          </div>
        </div>
        ${uiState.showRulesDrawer ? `
          <div class="q-drawer" style="margin-top:12px;border-radius:10px;border:1px solid var(--border)">
            <strong>Exact Submission Rules (From Notebook Template):</strong>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:0.84rem">
              <li><strong>Part A (8 marks):</strong> Answered <em>only in the Google Form</em> (A1–A8, 1 mark each).</li>
              <li><strong>Roll Number:</strong> Type your roll number <strong>exactly as in the Google Form</strong> into Cell 1 (<code>ROLL = "${esc(D.clean)}"</code>).</li>
              <li><strong>Parts B &amp; C:</strong> Show analytical substitutions in Markdown/LaTeX cells (with <em>your</em> numbers) + NumPy code in code cells (no loops over entries in C1–C3).</li>
              <li><strong>Final Check &amp; Upload:</strong> Run <code>Runtime → Restart session and run all</code> (zero errors, all outputs visible), paste final answers into the Google Form, and save as <code>RollNo_Name_LA_Assignment1.ipynb</code>.</li>
            </ul>
          </div>` : ""}
      </div>
    `;

    const partAQ = PART_A.find((q) => q.id === sel);
    if (partAQ) {
      const p = prog[partAQ.id] || {};
      const activeExp = Math.min(uiState.activeExp, partAQ.options.length);
      const curOpt = partAQ.options[activeExp - 1];
      return `
        ${rollBarHtml}
        <div class="q-banner-card">
          <div class="q-banner-main">
            <div>
              <div class="q-title-row">
                <span class="q-num-pill">${partAQ.id}</span>
                <h3>${esc(partAQ.title)}</h3>
                <span class="badge badge-info">Part A · Common for All</span>
              </div>
              <div class="q-statement-line">${esc(partAQ.prompt)}</div>
              <p class="q-sub-note">1 mark · Single-choice MCQ (submit in Google Form).</p>
            </div>
          </div>
        </div>

        <div class="exp-split-grid">
          <div class="assign-panel mcq-panel">
            <div>
              <div class="mcq-panel-top">
                <span class="panel-eyebrow">Part A · Google Form MCQ</span>
                <button type="button" class="btn btn-sm btn-outline" id="gaShowPartAAns" style="padding:3px 9px;font-size:0.75rem">Show Answer</button>
              </div>
              <h4>Select the Correct Option</h4>
              <div class="mcq-list">
                ${partAQ.options.map((o, i) => {
                  const picked = p.picked === o.id;
                  const insp = activeExp === i + 1;
                  let cls = insp ? "inspecting" : "";
                  let badge = "";
                  if (p.checked) {
                    if (picked && o.ok) { cls = "opt-correct"; badge = `<span class="badge badge-available">✓ Correct</span>`; }
                    else if (picked && !o.ok) { cls = "opt-wrong"; badge = `<span class="badge badge-danger">✕ Wrong</span>`; }
                    else if (!picked && o.ok) { cls = "opt-missed"; badge = `<span class="badge badge-upcoming">Answer</span>`; }
                  }
                  return `
                    <div class="mcq-opt-card ${cls}">
                      <div class="mcq-opt-row">
                        <label class="mcq-opt-label">
                          <input type="radio" name="gaPartAOpt" value="${o.id}" ${picked ? "checked" : ""} data-ga-opt="${o.id}" />
                          <span class="mcq-opt-text">${o.id}) ${esc(o.label)}</span>
                        </label>
                        <div class="mcq-opt-right">
                          ${badge}
                          <button type="button" class="exp-inspect-btn ${insp ? "active" : ""}" data-ga-exp="${i + 1}">EXP ${i + 1}</button>
                        </div>
                      </div>
                      ${p.checked ? `<div class="mcq-opt-explain">${esc(o.note)}</div>` : ""}
                    </div>`;
                }).join("")}
              </div>
            </div>
            <div class="mcq-footer">
              ${p.checked ? `<div class="verify-box ${p.ok ? "ok" : "warn"}">${p.ok ? `✓ Correct! ${esc(partAQ.formula)}` : `Check EXP 1–4 on the right for the step-by-step proof.`}</div>` : ""}
              <div class="mcq-btn-row">
                <button type="button" class="btn btn-primary" id="gaVerifyPartABtn">Verify Answer</button>
                <button type="button" class="btn btn-secondary" id="gaClearBtn">Clear</button>
              </div>
            </div>
          </div>

          <div class="assign-panel exp-stage-panel">
            <div class="exp-tabbar">
              <div class="exp-tabs-group">
                ${partAQ.options.map((o, i) => `<button type="button" class="exp-tab-btn ${activeExp === i + 1 ? "active" : ""}" data-ga-exp="${i + 1}">EXP ${i + 1} (${o.id})</button>`).join("")}
              </div>
              <button type="button" class="btn btn-animate" id="gaAnimateBtn">▶ <span id="gaAnimateLabel">Animate Step-by-Step</span></button>
            </div>
            <div id="gaSlideCanvas" class="exp-canvas">
              <div class="exp-slide-head">
                <span class="badge ${curOpt.ok ? "badge-available" : "badge-danger"}">EXP ${activeExp} • OPTION ${curOpt.id} IS ${curOpt.ok ? "TRUE ✓" : "FALSE ✕"}</span>
                <h4>${esc(partAQ.title)}</h4>
              </div>
              <div id="ga-stage" class="exp-stage-box" style="text-align:center;font-family:var(--font-mono);font-size:0.92rem">
                <code>${esc(partAQ.formula)}</code>
              </div>
              <div id="ga-sum" class="exp-summary-card ${curOpt.ok ? "cream" : "rose"}">
                <div><strong>${curOpt.ok ? "✓ Proof:" : "✕ Trap:"}</strong> ${esc(curOpt.note)}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Dynamic Part B / Part C Question
    const sol = sols[sel];
    const dyn = buildDynamicWorking(sel, D, sols);
    const activeExp = Math.min(uiState.activeExp, dyn.expStages.length);
    const curStage = dyn.expStages[activeExp - 1];
    const p = prog[sel] || {};

    let checkMsg = "";
    if (p.checked) {
      checkMsg = p.ok
        ? `<div class="verify-box ok"><strong>✓ Both Numbers Match Your Roll (${esc(D.clean)})!</strong> Ready to enter in Google Form.</div>`
        : `<div class="verify-box warn"><strong>Check Rounding / Formula:</strong> Expected <code>(i) = ${esc(sol.ans1)}</code> and <code>(ii) = ${esc(sol.ans2)}</code> for roll <code>${esc(D.clean)}</code>.</div>`;
    }

    return `
      ${rollBarHtml}
      <div class="q-banner-card">
        <div class="q-banner-main">
          <div>
            <div class="q-title-row">
              <span class="q-num-pill">${sel}</span>
              <h3>${esc(sol.title)}</h3>
              <span class="badge badge-available">Roll: ${esc(D.clean)}</span>
            </div>
            <div class="q-statement-line" style="font-family:var(--font-mono);font-size:0.9rem">${esc(dyn.dataStr)}</div>
            <p class="q-sub-note"><strong>Form Format:</strong> ${esc(dyn.formHint)} &nbsp;|&nbsp; <strong>Colab Rule:</strong> ${esc(dyn.colabRule)}</p>
          </div>
          <div class="q-banner-actions">
            <button type="button" class="btn btn-sm btn-secondary" id="gaToggleCodeBtn">${uiState.showCodeDrawer ? "Hide Working & Code" : "💻 Working & NumPy Code"}</button>
          </div>
        </div>
        ${uiState.showCodeDrawer ? `
          <div class="q-drawer">
            <div class="q-drawer-head">
              <span>Your Personal Working (Markdown/LaTeX) &amp; NumPy Code — Roll ${esc(D.clean)}</span>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-sm btn-outline" id="gaCopyMdBtn">📋 Copy LaTeX</button>
                <button type="button" class="btn btn-sm btn-secondary" id="gaCopyPyBtn">📋 Copy Python</button>
              </div>
            </div>
            <pre class="assign-code-pre">${esc(dyn.md)}</pre>
            <pre class="assign-code-pre" style="margin-top:8px"><code class="language-python">${esc(dyn.code)}</code></pre>
          </div>` : ""}
      </div>

      <div class="exp-split-grid">
        <div class="assign-panel mcq-panel">
          <div>
            <div class="mcq-panel-top">
              <span class="panel-eyebrow">Personalized Google Form Check</span>
              <button type="button" class="btn btn-sm btn-outline" id="gaShowDynAnsBtn" style="padding:3px 9px;font-size:0.75rem">Fill Exact Answers</button>
            </div>
            <h4>Enter Your Calculated Results</h4>
            <div style="display:flex;flex-direction:column;gap:12px;margin-top:12px">
              <label style="font-size:0.84rem;font-weight:700">${esc(sol.ans1Label)}
                <input id="gaInput1" type="text" value="${esc(p.v1 ?? "")}" class="sandbox-select" style="width:100%;margin-top:4px" placeholder="Type answer (i)..." />
              </label>
              <label style="font-size:0.84rem;font-weight:700">${esc(sol.ans2Label)}
                <input id="gaInput2" type="text" value="${esc(p.v2 ?? "")}" class="sandbox-select" style="width:100%;margin-top:4px" placeholder="Type answer (ii)..." />
              </label>
            </div>
          </div>

          <div class="mcq-footer">
            ${checkMsg}
            <div class="mcq-btn-row">
              <button type="button" class="btn btn-primary" id="gaVerifyDynBtn">Verify My Numbers</button>
              <button type="button" class="btn btn-secondary" id="gaClearBtn">Clear</button>
            </div>
          </div>
        </div>

        <div class="assign-panel exp-stage-panel">
          <div class="exp-tabbar">
            <div class="exp-tabs-group">
              ${dyn.expStages.map((st, i) => `<button type="button" class="exp-tab-btn ${activeExp === i + 1 ? "active" : ""}" data-ga-exp="${i + 1}">Step ${i + 1}</button>`).join("")}
            </div>
            <button type="button" class="btn btn-animate" id="gaAnimateBtn">▶ <span id="gaAnimateLabel">Animate Step-by-Step</span></button>
          </div>
          <div id="gaSlideCanvas" class="exp-canvas">
            <div class="exp-slide-head">
              <span class="badge badge-info">ROLL ${esc(D.clean)} • STEP ${activeExp}/3</span>
              <h4>${esc(curStage.title)}</h4>
            </div>
            <div id="ga-stage" class="exp-stage-box">${curStage.body}</div>
            <div id="ga-sum" class="exp-summary-card cream">
              <div>${curStage.sum}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindEvents(onRerender) {
    document.addEventListener("click", (e) => {
      const selBtn = e.target.closest("[data-ga-select]");
      if (selBtn) { uiState.selectedId = selBtn.dataset.gaSelect; uiState.activeExp = 1; onRerender(); return; }

      const expBtn = e.target.closest("[data-ga-exp]");
      if (expBtn) { uiState.activeExp = Number(expBtn.dataset.gaExp); onRerender(); return; }

      if (e.target.closest("#gaToggleRulesBtn")) { uiState.showRulesDrawer = !uiState.showRulesDrawer; onRerender(); return; }
      if (e.target.closest("#gaToggleCodeBtn")) { uiState.showCodeDrawer = !uiState.showCodeDrawer; onRerender(); return; }
      if (e.target.closest("#gaAnimateBtn")) { runAnim(); return; }

      if (e.target.closest("#gaCopyMdBtn")) {
        const D = makeData(uiState.roll);
        const dyn = buildDynamicWorking(uiState.selectedId, D, computeRollSolutions(D));
        deps.copyToClipboard(dyn.md, e.target.closest("#gaCopyMdBtn"));
        return;
      }
      if (e.target.closest("#gaCopyPyBtn")) {
        const D = makeData(uiState.roll);
        const dyn = buildDynamicWorking(uiState.selectedId, D, computeRollSolutions(D));
        deps.copyToClipboard(dyn.code, e.target.closest("#gaCopyPyBtn"));
        return;
      }

      if (e.target.closest("#gaShowPartAAns")) {
        const q = PART_A.find((x) => x.id === uiState.selectedId);
        if (!q) return;
        const okOpt = q.options.find((o) => o.ok);
        const prog = loadProgress();
        prog[q.id] = { picked: okOpt.id, checked: true, ok: true };
        saveProgress(prog);
        onRerender();
        return;
      }
      if (e.target.closest("#gaVerifyPartABtn")) {
        const q = PART_A.find((x) => x.id === uiState.selectedId);
        if (!q) return;
        const prog = loadProgress();
        const picked = prog[q.id]?.picked || null;
        const okOpt = q.options.find((o) => o.ok);
        prog[q.id] = { picked, checked: true, ok: picked === okOpt.id };
        saveProgress(prog);
        onRerender();
        return;
      }

      if (e.target.closest("#gaShowDynAnsBtn")) {
        const D = makeData(uiState.roll);
        const sol = computeRollSolutions(D)[uiState.selectedId];
        if (!sol) return;
        const prog = loadProgress();
        prog[uiState.selectedId] = { v1: sol.ans1, v2: sol.ans2, checked: true, ok: true };
        saveProgress(prog);
        onRerender();
        return;
      }
      if (e.target.closest("#gaVerifyDynBtn")) {
        const D = makeData(uiState.roll);
        const sol = computeRollSolutions(D)[uiState.selectedId];
        if (!sol) return;
        const v1 = (document.getElementById("gaInput1")?.value || "").trim();
        const v2 = (document.getElementById("gaInput2")?.value || "").trim();
        const n1 = Number(v1), n2 = Number(v2);
        const ok = v1 !== "" && v2 !== "" && !Number.isNaN(n1) && !Number.isNaN(n2)
          && Math.abs(n1 - sol.ans1Raw) <= sol.tol1
          && Math.abs(n2 - sol.ans2Raw) <= sol.tol2;
        const prog = loadProgress();
        prog[uiState.selectedId] = { v1, v2, checked: true, ok };
        saveProgress(prog);
        onRerender();
        return;
      }
      if (e.target.closest("#gaClearBtn")) {
        const prog = loadProgress();
        delete prog[uiState.selectedId];
        saveProgress(prog);
        onRerender();
        return;
      }

      if (e.target.closest("#gaApplyRollBtn")) {
        const val = (document.getElementById("gaRollInput")?.value || "").trim();
        uiState.roll = val || "25BTECH001";
        try { localStorage.setItem(ROLL_STORAGE_KEY, uiState.roll); } catch (_) {}
        onRerender();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target && e.target.id === "gaRollInput") {
        e.preventDefault();
        uiState.roll = (e.target.value || "").trim() || "25BTECH001";
        try { localStorage.setItem(ROLL_STORAGE_KEY, uiState.roll); } catch (_) {}
        onRerender();
      }
    });

    document.addEventListener("change", (e) => {
      const opt = e.target.closest("[data-ga-opt]");
      if (opt) {
        const prog = loadProgress();
        prog[uiState.selectedId] = { picked: opt.value, checked: false, ok: false };
        saveProgress(prog);
        onRerender();
        return;
      }
      if (e.target.id === "gaRollInput") {
        uiState.roll = e.target.value || "25BTECH001";
        try { localStorage.setItem(ROLL_STORAGE_KEY, uiState.roll); } catch (_) {}
        onRerender();
      }
    });
  }

  window.GradedAssign1 = {
    init(injectedDeps, onRerender) {
      deps = injectedDeps;
      bindEvents(onRerender);
    },
    renderSidebar,
    renderWorkspace,
    stopAnim,
    selectQuestion(id) {
      uiState.selectedId = id;
      uiState.activeExp = 1;
    },
    makeData,
    computeRollSolutions,
    PART_A,
  };
})();
