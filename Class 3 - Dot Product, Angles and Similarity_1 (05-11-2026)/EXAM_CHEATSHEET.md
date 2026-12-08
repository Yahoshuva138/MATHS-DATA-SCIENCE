# Exam Cheat Sheet: Dot Product, Angles and Similarity
**Module**: Vectors and Matrices (Module 1, Session 2)  

---

## ⚡ High-Yield Formula Sheet
| Concept | Mathematical Formula | Physical / ML Meaning |
| :--- | :--- | :--- |
| **Algebraic Dot Product** | $x \cdot y = \sum_{i=1}^n x_i y_i$ | Component-wise product sum |
| **Geometric Dot Product** | $x \cdot y = \|x\| \|y\| \cos \theta$ | Projection $\times$ reference length |
| **Angle Between Vectors** | $\cos \theta = \frac{x \cdot y}{\|x\| \|y\|}$ | Angular deviation ($0^\circ \le \theta \le 180^\circ$) |
| **Cauchy-Schwarz** | $\|x \cdot y\| \le \|x\| \|y\|$ | Equality iff $x$ and $y$ are collinear |
| **Cosine Similarity** | $\text{sim}_{\cos}(x, y) = \frac{x \cdot y}{\|x\| \|y\|} = \hat{x} \cdot \hat{y}$ | Length-invariant semantic alignment |
| **Orthogonal Projection** | $p = \left(\frac{x \cdot y}{y \cdot y}\right) y$ | Shadow of $x$ along $y$ |
| **Residual Vector** | $r = x - p$ | Error component ($r \cdot y = 0$) |
| **Pythagorean Decomposition** | $\|x\|^2 = \|p\|^2 + \|r\|^2$ | Orthogonal energy preservation |
| **Hyperplane** | $\{x : w \cdot x = b\}$ | Linear decision boundary in $\mathbb{R}^n$ |
| **Neuron Activation** | $y = \sigma(w \cdot x + b)$ | Weighted sum plus bias |

---

## ⚠️ Exam Traps & Conceptual Distinctions
1. **Dot Product Output**:
   - The dot product of two vectors is always a **SCALAR**, never a vector!
2. **Euclidean vs Cosine for Information Retrieval**:
   - Euclidean distance measures physical length difference $\implies$ sensitive to document word count.
   - Cosine similarity measures angle $\implies$ invariant to document length. Always choose Cosine Similarity for sparse text embeddings!
3. **Denominator in Projection**:
   - Projecting $x$ onto $y$: denominator is **$y \cdot y = \|y\|^2$** (the vector being projected ONTO), NOT $x \cdot x$!
   - $p = \left(\frac{x \cdot y}{y \cdot y}\right) y$.
4. **Orthogonality Condition**:
   - Two non-zero vectors are orthogonal if and only if **$x \cdot y = 0$**.
