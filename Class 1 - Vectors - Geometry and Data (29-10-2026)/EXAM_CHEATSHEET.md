# Exam Cheat Sheet: Vectors: Geometry and Data
**Module**: Vectors and Matrices (Module 1, Session 1)  

---

## ⚡ High-Yield Formula Sheet
| Concept | Mathematical Formula | Key Property |
| :--- | :--- | :--- |
| **Displacement Vector** | $\vec{v} = B - A = (x_2 - x_1, y_2 - y_1)$ | Free vector, independent of origin |
| **Standard Basis Decomposition** | $v = \sum_{i=1}^n v_i e_i$ | $e_i$ has 1 at index $i$, 0 elsewhere |
| **Linear Combination** | $w = \sum c_i v_i$ | $c_i \in \mathbb{R}$ (no constraints) |
| **Affine Combination** | $w = (1 - t)A + tB$ | $\sum c_i = 1$ (infinite line) |
| **Convex Combination** | $w = (1 - t)A + tB, \; t \in [0, 1]$ | $\sum c_i = 1, \; c_i \ge 0$ (bounded line segment) |
| **$L_2$ Norm (Euclidean)** | $\|x\|_2 = \sqrt{\sum x_i^2}$ | Straight-line length |
| **$L_1$ Norm (Taxicab)** | $\|x\|_1 = \sum \|x_i\|$ | Grid-based Manhattan length |
| **Unit Vector Normalization** | $\hat{x} = \frac{x}{\|x\|_2}$ | Magnitude $= 1$, direction preserved |

---

## ⚠️ Exam Traps & Conceptual Distinctions
1. **The Combination Venn Diagram**:
   - Every convex combination is also affine.
   - Every affine combination is also linear.
   - But NOT every affine combination is convex (negative weights violate convexity!).
2. **Order of Points in Displacement**:
   - Vector from $A$ to $B$ is **$\mathbf{B - A}$** (Terminal minus Initial), NOT $A - B$!
3. **Python List vs. NumPy Array Addition**:
   - `[1, 2] + [3, 4]` in Python produces `[1, 2, 3, 4]` (List concatenation).
   - `np.array([1, 2]) + np.array([3, 4])` produces `array([4, 6])` (Element-wise vector addition).
