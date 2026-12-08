# Exam Cheat Sheet: Continued Vectors
**Module**: Linear Algebra Curriculum & Vector Mechanics  

---

## ⚡ High-Yield Diagnostic & Course Formulas
| Concept | Formula | Notes |
| :--- | :--- | :--- |
| **3D Vector Norm** | $\|\vec{a}\| = \sqrt{a_1^2 + a_2^2 + a_3^2}$ | Length from origin |
| **Orthogonality Check** | $\vec{a} \cdot \vec{b} = a_1 b_1 + a_2 b_2 + a_3 b_3 = 0$ | Implies $\theta = 90^\circ$ |
| **$2 \times 2$ Determinant** | $\det \begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$ | Area scaling factor |
| **$2 \times 2$ Matrix Inverse** | $A^{-1} = \frac{1}{ad - bc} \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$ | Valid iff $\det(A) \ne 0$ |
| **Matrix Product** | $(AB)_{ij} = \sum_k A_{ik} B_{kj}$ | Row $i$ of $A$ dot Column $j$ of $B$ |
| **Linear Independence** | $c_1 v_1 + c_2 v_2 = 0 \iff c_1 = c_2 = 0$ | Neither vector is a scalar multiple of the other |

---

## ⚠️ Common Traps in Linear Systems
1. **Matrix Multiplication Non-Commutativity**:
   - $AB \ne BA$ in general!
   - Dimensions must match: $(m \times k) \times (k \times n) = (m \times n)$.
2. **Singular Matrices (Non-Invertible)**:
   - If $\det(A) = 0$, the matrix has no inverse ($A^{-1}$ does not exist).
   - Geometrically, a singular matrix collapses the dimensionality of the space (e.g. collapses a 2D plane into a 1D line or point).
3. **Affine vs Convex Interpolation**:
   - Affine allows extrapolation beyond endpoints ($t < 0$ or $t > 1$).
   - Convex strictly interpolates between endpoints ($0 \le t \le 1$).
