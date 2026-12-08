# Mathematics for Data Science (Linear Algebra) - Python Code & Diagnostics

Welcome to the executable Python suite for **Mathematics for Data Science (Term 2)**.
This suite translates core theoretical linear algebra concepts into verified, high-performance Python implementations using `numpy`.

---

## 📂 Suite Contents & Mapping

| Script | Mathematical Topic | Key Concepts Demonstrated | Output Verification |
| :--- | :--- | :--- | :--- |
| [`01_vectors_and_combinations.py`](./01_vectors_and_combinations.py) | Vector Combinations & Norms | Linear vs Affine vs Convex ($\text{Convex} \subset \text{Affine} \subset \text{Linear}$), $L_1, L_2, L_\infty$ norms, Unit vector normalization | Verified |
| [`02_vectorization_benchmark.py`](./02_vectorization_benchmark.py) | Vectorization vs Loops | Pure Python pointer list vs NumPy contiguous C-buffer SIMD ($N = 10^6$, ~50x speedup) | Verified |
| [`03_linear_algebra_diagnostics.py`](./03_linear_algebra_diagnostics.py) | Matrices, Inverses & Systems | Column combination perspective $Ax$, analytical $2 \times 2$ inverse $A^{-1}$, $A A^{-1} = I$, solving $Ax = b$ | Verified |
| [`04_dot_product_and_angles.py`](./04_dot_product_and_angles.py) | Dot Product & Geometry | Algebraic $\sum x_i y_i$ vs Geometric $\|x\| \|y\| \cos\theta$, Law of Cosines identity proof, acute/right/obtuse | Verified |
| [`05_cosine_similarity_nlp.py`](./05_cosine_similarity_nlp.py) | Cosine Similarity in NLP | Why Euclidean distance fails on varying document lengths; Cosine similarity directional invariant | Verified |
| [`06_orthogonal_projections.py`](./06_orthogonal_projections.py) | Projections & Decomposition | $x = p + r$ where $r \perp y$, $\|x\|^2 = \|p\|^2 + \|r\|^2$, Sample mean extraction via $\vec{1}_n$ projection for PCA | Verified |
| [`07_hyperplane_linear_classifier.py`](./07_hyperplane_linear_classifier.py) | Hyperplanes & Decision Boundaries | Hyperplane $w \cdot x = b$, normal vector $w$, perpendicular distance $d = \frac{\|w \cdot x_0 - b\|}{\|w\|}$, SVM / Perceptron | Verified |

---

## 🚀 Execution Instructions

Run any script directly using your local Python environment (Python 3.10+ with `numpy` installed):

```bash
# Run individual modules
python python/01_vectors_and_combinations.py
python python/02_vectorization_benchmark.py
python python/03_linear_algebra_diagnostics.py
python python/04_dot_product_and_angles.py
python python/05_cosine_similarity_nlp.py
python python/06_orthogonal_projections.py
python python/07_hyperplane_linear_classifier.py
```

---

## 📊 Comprehensive Terminal Outputs

### 1. `01_vectors_and_combinations.py`
```text
===========================================================================
  1. VECTOR REPRESENTATION IN R^3
===========================================================================
Vector v1: [3. 1. 2.]  (shape: (3,), dimension: 3)
Vector v2: [1. 4. 0.]  (shape: (3,), dimension: 3)
Vector v3: [0. 2. 5.]  (shape: (3,), dimension: 3)

===========================================================================
  2. VECTOR COMBINATION TAXONOMY: Convex subset of Affine subset of Linear
===========================================================================
Linear Combination with coefficients [2.0, -1.5, 0.5]:
  Result: [ 4.5 -3.   6.5]
  Geometric interpretation: Entire 3D subspace span({v1, v2, v3})

Affine Combination with weights [1.5, -0.8, 0.3] (Sum = 1.0000):
  Result: [ 3.7 -1.1  4.5]
  Geometric interpretation: 2D affine hyperplane passing through v1, v2, v3 without origin constraint.

Convex Combination with weights [0.5, 0.3, 0.2] (Sum = 1.0000, all >= 0):
  Result: [1.8 2.1 2. ]
  Geometric interpretation: Interior/boundary of triangle formed by vertices v1, v2, v3 (Convex Hull).

===========================================================================
  3. VECTOR NORMS COMPARISON (METRICS IN R^N)
===========================================================================
Input Vector: [ 3. -4. 12.]
  L1 (Manhattan)     = 19.0000
  L2 (Euclidean)     = 13.0000
  L_inf (Chebyshev)  = 12.0000

Norm Properties Verification:
  ||v||_2^2 = 169.0
  Sum of squares = 169 (3^2 + 4^2 + 12^2 = 9 + 16 + 144 = 169)

===========================================================================
  4. UNIT VECTOR NORMALIZATION
===========================================================================
Original vector v:    [ 3. -4. 12.]
Magnitude ||v||_2:    13.0000
Unit vector v_hat:    [ 0.23076923 -0.30769231  0.92307692]
Verification ||v_hat||: 1.000000 (Strictly 1.0)
```

---

### 2. `02_vectorization_benchmark.py`
```text
===========================================================================
  BENCHMARK: PYTHON LISTS VS NUMPY C-ARRAYS (N = 1,000,000)
===========================================================================
Running benchmarks on 1,000,000 elements...

--- [Experiment 1: Vector Addition c = a + b] ---
  Pure Python List Comprehension:    73.07 ms
  NumPy Contiguous SIMD Vector:       3.15 ms
  => NumPy Speedup Factor:            23.2x FASTER

--- [Experiment 2: Vector Dot Product s = dot(a, b)] ---
  Pure Python Iterative Loop:        49.78 ms
  NumPy BLAS / SIMD Dot Product:      0.88 ms
  => NumPy Speedup Factor:            56.6x FASTER

===========================================================================
  WHY NUMPY DOMINATES: ARCHITECTURAL EXPLANATION
===========================================================================
1. Pointer Overhead & Indirection:
   - Python List: An array of pointers (8 bytes each) pointing to arbitrary heap
     locations where individual PyObject float structs (24 bytes each) reside.
     Total memory: ~32 bytes per element. CPU cache misses on almost every fetch.
   - NumPy ndarray: A single contiguous block of 8-byte IEEE 754 double-precision
     floats in memory. Total memory: 8 bytes per element (4x memory reduction).

2. Hardware Cache Utilization:
   - Modern L1/L2 caches fetch 64-byte cache lines. A single fetch brings 8 contiguous
     floats directly into CPU cache registers.

3. SIMD (Single Instruction, Multiple Data):
   - Vector registers (e.g. Intel AVX2 256-bit or AVX-512) load 4 to 8 doubles and
     multiply-add them in a single clock cycle.
   - Eliminates Python's dynamic type checking, frame allocation, and GIL polling loops.
```

---

### 3. `03_linear_algebra_diagnostics.py`
```text
===========================================================================
  1. MATRIX-VECTOR MULTIPLICATION AS COLUMN COMBINATIONS
===========================================================================
Matrix A (2x2):
[[3. 1.]
 [2. 4.]]

Vector x: [2. 5.]

Standard Matrix-Vector Product A * x:
  [11. 24.]
Column Combination: (2.0 * [3. 2.]) + (5.0 * [1. 4.]) =
  [11. 24.]

===========================================================================
  2. DETERMINANT & INVERSION OF INVERTIBLE MATRIX
===========================================================================
det(A) = (3*4) - (1*2) = 12 - 2 = 10.0000
NumPy det(A) check: 10.0000

Analytical Inverse A^(-1):
[[ 0.4 -0.1]
 [-0.2  0.3]]

Verification A * A^(-1) (Should be Identity Matrix I_2):
[[1. 0.]
 [0. 1.]]

===========================================================================
  3. SOLVING LINEAR SYSTEM A * x = b
===========================================================================
Target vector b: [11. 24.]
System equations:
  3*x1 + 1*x2 = 11.0
  2*x1 + 4*x2 = 24.0

Calculated Solution x = A^(-1) * b: [2. 5.]
NumPy linalg.solve(A, b):          [2. 5.]
Residual check ||A*x - b||: 3.55e-15 (Zero within machine precision)

===========================================================================
  4. SINGULAR MATRIX DIAGNOSTIC (DET = 0)
===========================================================================
Singular Matrix M:
[[2. 4.]
 [1. 2.]]
det(M) = (2*2) - (4*1) = 0.0000
Caught expected error: Matrix is singular (det == 0) and cannot be inverted.
Geometric Meaning: The transformation collapses 2D space onto a 1D line; area scale factor is 0.
```

---

### 4. `04_dot_product_and_angles.py`
```text
===========================================================================
  1. ALGEBRAIC VS GEOMETRIC DOT PRODUCT EQUIVALENCE
===========================================================================
Vector x: [3. 4.] (||x|| = 5.00)
Vector y: [4. 3.] (||y|| = 5.00)
Algebraic Dot Product (sum x_i * y_i): 24.0000
Subtended Angle theta:                16.2602 degrees (0.2838 rad)
Geometric Dot Product (||x||*||y||*cos): 24.0000
Classification:                        Acute Angle (cos > 0)

===========================================================================
  2. LAW OF COSINES PROOF VERIFICATION
===========================================================================
  ||x - y||^2 (LHS)                   = 2.000000
  ||x||^2 + ||y||^2 - 2(x.y) (RHS)    = 2.000000
  Absolute Discrepancy                = 0.000000

===========================================================================
  3. ANGULAR REGIMES IN HIGHER DIMENSIONS (R^4)
===========================================================================
[Acute Pair      ]
  u = [2.  1.  0.5 3. ]
  v = [1.5 2.  0.2 2.5]
  u . v =    12.60 | Angle =  19.51 deg | Acute Angle (cos > 0)
[Orthogonal Pair ]
  u = [2. 3. 0. 0.]
  v = [-3.  2.  5.  1.]
  u . v =     0.00 | Angle =  90.00 deg | Orthogonal / Perpendicular (cos=0)
[Obtuse Pair     ]
  u = [1. 2. 3. 4.]
  v = [-2. -1. -1.  0.]
  u . v =    -7.00 | Angle = 121.45 deg | Obtuse Angle (cos < 0)
[Antiparallel    ]
  u = [1. 2. 3. 4.]
  v = [-2. -4. -6. -8.]
  u . v =   -60.00 | Angle = 180.00 deg | Antiparallel (Opposite Direction, cos=-1)
```

---

### 5. `05_cosine_similarity_nlp.py`
```text
===========================================================================
  NLP DOCUMENT RETRIEVAL EXPERIMENT
===========================================================================
Vocabulary Dimension Space (d = 4): ['gradient', 'loss', 'touchdown', 'quarterback']

Document Term Vectors:
  Doc A (AI Short Note):      [3. 2. 0. 0.]  (||A||_2 = 3.61)
  Doc B (AI Textbook Chapter):[30. 20.  0.  0.] (||B||_2 = 36.06)
  Doc C (NFL Sports Recap):   [0. 1. 2. 3.]  (||C||_2 = 3.74)

===========================================================================
  FAILURE OF EUCLIDEAN DISTANCE (LENGTH SENSITIVITY)
===========================================================================
Euclidean Distance ||Doc A - Doc B|| (AI to AI):      32.4500
Euclidean Distance ||Doc A - Doc C|| (AI to Sports):  4.7958

[CRITICAL FLAW DETECTED]:
  Euclidean distance ranks Sports Recap (d=4.80) CLOSER to AI Note than AI Textbook (d=32.45)!
  Reason: Distance was dominated by the magnitude/length difference between doc_A and doc_B.

===========================================================================
  SUCCESS OF COSINE SIMILARITY (DIRECTIONAL ALIGNMENT)
===========================================================================
Cosine Similarity(Doc A, Doc B) [AI to AI]:     1.000000  (Angle: 0.00 deg)
Cosine Similarity(Doc A, Doc C) [AI to Sports]: 0.148250  (Angle: 81.47 deg)

[CORRECT RETRIEVAL RESULT]:
  Doc A and Doc B have identical directional alignment (Similarity = 1.0),
  while Sports Recap is nearly orthogonal (Similarity = 0.15).

===========================================================================
  UNIT SPHERE PROJECTION PERSPECTIVE
===========================================================================
Unit Vector u_A: [0.8321 0.5547 0.     0.    ]
Unit Vector u_B: [0.8321 0.5547 0.     0.    ]
Unit Vector u_C: [0.     0.2673 0.5345 0.8018]
Direct dot product u_A . u_B = 1.000000
Normalizing vectors onto the unit hypersphere converts Euclidean distance into monotonic cosine similarity!
```

---

### 6. `06_orthogonal_projections.py`
```text
===========================================================================
  1. 2D GEOMETRIC PROJECTION & RESIDUAL VERIFICATION
===========================================================================
Target vector x:           [3. 4.]
Basis vector y:            [5. 1.]
Scalar coefficient c:      0.730769
Orthogonal projection p:   [3.65384615 0.73076923]
Residual error vector r:   [-0.65384615  3.26923077]
Reconstruction check p + r: [3. 4.] (Matches x: True)

Orthogonality Check r . y:  4.44e-16 (Zero within float precision!)

Pythagorean Energy Conservation:
  ||x||^2 = 25.000000
  ||p||^2 + ||r||^2 = 13.884615 + 11.115385 = 25.000000

===========================================================================
  2. DATA SCIENCE APPLICATION: MEAN EXTRACTION VIA ONES VECTOR
===========================================================================
Student Course Scores x: [75. 85. 92. 68.]
All-ones vector 1_n:     [1. 1. 1. 1.]

Projection coefficient (x . 1) / (1 . 1): 80.00
Calculated arithmetic mean np.mean(x):    80.00
Mean Baseline Vector p = mean * 1_n:     [80. 80. 80. 80.]
Centered Deviation Residual r = x - mean: [ -5.   5.  12. -12.]
Sum of deviations (must be 0):           0.00e+00

Takeaway for Data Science:
Projecting any dataset vector onto [1, 1, ..., 1] extracts the sample mean.
The residual vector represents zero-mean centered deviations, forming the foundational
step for computing Covariance Matrices and Principal Component Analysis (PCA)!
```

---

### 7. `07_hyperplane_linear_classifier.py`
```text
===========================================================================
  1. HYPERPLANE SPECIFICATION IN R^2
===========================================================================
Normal vector w: [2. 3.]
Bias threshold b: 6.0
Hyperplane Equation: 2.0*x1 + 3.0*x2 = 6.0
Normal vector magnitude ||w||: 3.6056

===========================================================================
  2. SAMPLE POINTS EVALUATION & MARGIN DISTANCE
===========================================================================

[Point A (Positive Side)] Point x = [3. 2.]
  Algebraic Score w.x - b:      6.0000
  Predicted Label:            +1
  Perpendicular Distance to H:   1.6641
  Closest Point on Boundary:  [2.07692308 0.61538462]

[Point B (Negative Side)] Point x = [1.  0.5]
  Algebraic Score w.x - b:     -2.5000
  Predicted Label:            -1
  Perpendicular Distance to H:   0.6934
  Closest Point on Boundary:  [1.38461538 1.07692308]

[Point C (Directly On H)] Point x = [0. 2.]
  Algebraic Score w.x - b:      0.0000
  Predicted Label:            +1
  Perpendicular Distance to H:   0.0000
  Closest Point on Boundary:  [0. 2.]

[Point D (Directly On H)] Point x = [3. 0.]
  Algebraic Score w.x - b:      0.0000
  Predicted Label:            +1
  Perpendicular Distance to H:   0.0000
  Closest Point on Boundary:  [3. 0.]
```
