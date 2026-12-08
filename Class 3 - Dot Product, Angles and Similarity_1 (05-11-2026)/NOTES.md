# Comprehensive Lecture Notes: Dot Product, Angles and Similarity
**Module**: Vectors and Matrices (Module 1, Session 2)  
**Track**: Mathematics for Data Science / Linear Algebra  
**Instructor**: Dr. Priyanshi Sinha (Scaler School of Technology)  
**Reference Video**: `Dot_Product,_Angles_and_Similarity_1_-_Class_Scaler_Academy.mp4`  

---

## 1. The Algebraic Definition of the Dot Product
Given two vectors $x, y \in \mathbb{R}^n$:
$$x = \begin{bmatrix} x_1 \\ x_2 \\ \vdots \\ x_n \end{bmatrix}, \quad y = \begin{bmatrix} y_1 \\ y_2 \\ \vdots \\ y_n \end{bmatrix}$$

The **Dot Product** (inner product) is defined as:
$$x \cdot y = x_1 y_1 + x_2 y_2 + \dots + x_n y_n = \sum_{i=1}^n x_i y_i$$

### Fundamental Algebraic Properties:
1. **Dimension Compatibility**: Both vectors must belong to the same dimensional space $\mathbb{R}^n$.
2. **Scalar Output**: The output is a single real number (scalar), never a vector.
3. **Commutativity**: $x \cdot y = y \cdot x$.
4. **Distributivity over Addition**: $x \cdot (y + z) = x \cdot y + x \cdot z$.
5. **Scalar Associativity**: $(c x) \cdot y = c (x \cdot y)$.
6. **Self Dot Product & Norm**:
   $$x \cdot x = \sum_{i=1}^n x_i^2 = \|x\|_2^2 \implies \|x\|_2 = \sqrt{x \cdot x}$$
   The $L_2$ norm of any vector is the square root of its dot product with itself!

---

## 2. The Geometric Definition & The Law of Cosines Proof
### Theorem:
For any non-zero vectors $x, y \in \mathbb{R}^n$:
$$x \cdot y = \|x\| \|y\| \cos \theta$$
where $\theta$ is the angle between $x$ and $y$ ($0^\circ \le \theta \le 180^\circ$).

### Rigorous Geometric Proof via the Law of Cosines:
Consider the triangle formed by origin $O$, vector $x$, and vector $y$. The third side of the triangle connecting the tip of $y$ to the tip of $x$ is the difference vector $x - y$.

```text
            x
           / \
          /   \
         /     \  x - y
        /       \
       / θ       \
      O-----------y
            y
```

1. By the **Law of Cosines** on side lengths $\|x\|, \|y\|,$ and $\|x - y\|$:
   $$\|x - y\|^2 = \|x\|^2 + \|y\|^2 - 2 \|x\| \|y\| \cos \theta \quad \text{--- (Equation 1)}$$
2. Express the squared norm $\|x - y\|^2$ using self-dot products:
   $$\|x - y\|^2 = (x - y) \cdot (x - y)$$
   Expanding via distributive and commutative laws:
   $$(x - y) \cdot (x - y) = x \cdot x - x \cdot y - y \cdot x + y \cdot y = \|x\|^2 - 2(x \cdot y) + \|y\|^2 \quad \text{--- (Equation 2)}$$
3. Equate Equation 1 and Equation 2:
   $$\|x\|^2 + \|y\|^2 - 2(x \cdot y) = \|x\|^2 + \|y\|^2 - 2 \|x\| \|y\| \cos \theta$$
4. Subtract $\|x\|^2 + \|y\|^2$ from both sides:
   $$-2(x \cdot y) = -2 \|x\| \|y\| \cos \theta$$
5. Divide by $-2$:
   $$\mathbf{x \cdot y = \|x\| \|y\| \cos \theta} \quad \blacksquare$$

---

## 3. Computing the Angle Between Two Vectors
From the geometric definition:
$$\cos \theta = \frac{x \cdot y}{\|x\| \|y\|} \implies \theta = \arccos\left(\frac{x \cdot y}{\|x\| \|y\|}\right)$$

### Concrete Numerical Walkthrough:
Let $u = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$ and $v = \begin{bmatrix} 1 \\ 3 \end{bmatrix}$.
1. Dot product:
   $$u \cdot v = (2)(1) + (1)(3) = 2 + 3 = 5$$
2. Magnitudes:
   $$\|u\| = \sqrt{2^2 + 1^2} = \sqrt{5}$$
   $$\|v\| = \sqrt{1^2 + 3^2} = \sqrt{10}$$
3. Cosine of angle:
   $$\cos \theta = \frac{5}{\sqrt{5} \sqrt{10}} = \frac{5}{\sqrt{50}} = \frac{5}{5 \sqrt{2}} = \frac{1}{\sqrt{2}}$$
4. Angle:
   $$\theta = \arccos\left(\frac{1}{\sqrt{2}}\right) = \mathbf{45^\circ} \quad (\pi / 4\text{ rad})$$

---

## 4. The Cauchy-Schwarz Inequality
### Statement:
For all vectors $x, y \in \mathbb{R}^n$:
$$|x \cdot y| \le \|x\| \|y\|$$
with equality if and only if $x$ and $y$ are linearly dependent (collinear, i.e., $x = c y$ where $\theta = 0^\circ$ or $180^\circ$).

### Proof:
Since $|\cos \theta| \le 1$ for all real angles $\theta$:
$$|x \cdot y| = |\|x\| \|y\| \cos \theta| = \|x\| \|y\| |\cos \theta| \le \|x\| \|y\| \cdot 1 = \|x\| \|y\|$$
Equality holds when $|\cos \theta| = 1 \implies \theta \in \{0^\circ, 180^\circ\}$, meaning the vectors lie on the exact same line.

---

## 5. Cosine Similarity in Natural Language Processing & Search
In high-dimensional feature spaces, **Cosine Similarity** evaluates the directional alignment of two vectors:
$$\text{sim}_{\cos}(x, y) = \frac{x \cdot y}{\|x\| \|y\|} = \hat{x} \cdot \hat{y}$$

### Case Study: Document Retrieval
Vocabulary: `[data, model, learning, goal, match]`
- **Doc A** (Short note on ML): $x_A = \begin{bmatrix} 2 & 1 & 2 & 0 & 0 \end{bmatrix}^T$
- **Doc B** (Long comprehensive article on ML): $x_B = \begin{bmatrix} 10 & 6 & 9 & 0 & 1 \end{bmatrix}^T$
- **Doc C** (Short sports match recap): $x_C = \begin{bmatrix} 0 & 1 & 0 & 3 & 2 \end{bmatrix}^T$

#### Euclidean Distance Evaluation:
$$d_{L_2}(A, B) = \sqrt{(2-10)^2 + (1-6)^2 + (2-9)^2 + (0-0)^2 + (0-1)^2} = \sqrt{64 + 25 + 49 + 0 + 1} = \sqrt{139} \approx \mathbf{11.79}$$
$$d_{L_2}(A, C) = \sqrt{(2-0)^2 + (1-1)^2 + (2-0)^2 + (0-3)^2 + (0-2)^2} = \sqrt{4 + 0 + 4 + 9 + 4} = \sqrt{21} \approx \mathbf{4.58}$$
- **The Euclidean Failure**: Because $4.58 < 11.79$, Euclidean distance incorrectly concludes that the ML note (A) is closer to the sports recap (C) than to the ML article (B)! This failure occurs because Euclidean distance is severely distorted by document length.

#### Cosine Similarity Evaluation:
1. $x_A \cdot x_B = (2)(10) + (1)(6) + (2)(9) + (0)(0) + (0)(1) = 20 + 6 + 18 = 44$.
   $\|x_A\| = \sqrt{4 + 1 + 4} = 3$.
   $\|x_B\| = \sqrt{100 + 36 + 81 + 0 + 1} = \sqrt{218} \approx 14.76$.
   $$\text{sim}_{\cos}(A, B) = \frac{44}{3 \times 14.76} = \frac{44}{44.29} \approx \mathbf{0.993} \quad (\text{Near-perfect alignment!})$$
2. $x_A \cdot x_C = (2)(0) + (1)(1) + (2)(0) + (0)(3) + (0)(2) = 1$.
   $\|x_C\| = \sqrt{0 + 1 + 0 + 9 + 4} = \sqrt{14} \approx 3.74$.
   $$\text{sim}_{\cos}(A, C) = \frac{1}{3 \times 3.74} = \frac{1}{11.22} \approx \mathbf{0.089} \quad (\text{Nearly orthogonal!})$$
- **The Cosine Triumph**: Cosine similarity correctly identifies that Document A and Document B discuss identical concepts ($0.993$), while Document C is completely distinct ($0.089$).

---

## 6. Orthogonal Projections and Vector Decomposition
Given vector $x$ and reference vector $y$, find the point $p$ on the line spanned by $y$ that is closest to $x$.

### Mathematical Derivation:
1. Since $p$ lies on the line along $y$, $p = c y$ for some scalar $c$.
2. The residual error vector is $r = x - p = x - c y$.
3. For $p$ to be the closest point, the residual vector $r$ must be **strictly orthogonal** to $y$:
   $$r \cdot y = 0 \implies (x - c y) \cdot y = 0$$
4. Expand:
   $$x \cdot y - c(y \cdot y) = 0 \implies c (y \cdot y) = x \cdot y$$
   $$\mathbf{c = \frac{x \cdot y}{y \cdot y} = \frac{x \cdot y}{\|y\|^2}}$$
5. Therefore, the orthogonal projection vector is:
   $$\mathbf{p = \left(\frac{x \cdot y}{y \cdot y}\right) y}$$
   $$\mathbf{r = x - p}$$

### Pythagorean Decomposition:
$$x = p + r \quad \text{where } p \parallel y \text{ and } r \perp y$$
$$\|x\|^2 = \|p\|^2 + \|r\|^2$$

#### Real-World Example: Mean Extraction via Projection
Let student grades across 3 exams be $A = \begin{bmatrix} 80 & 70 & 90 \end{bmatrix}^T$.  
Project $A$ onto the all-ones reference vector $\mathbf{1} = \begin{bmatrix} 1 & 1 & 1 \end{bmatrix}^T$:
$$c = \frac{A \cdot \mathbf{1}}{\mathbf{1} \cdot \mathbf{1}} = \frac{80(1) + 70(1) + 90(1)}{1^2 + 1^2 + 1^2} = \frac{240}{3} = 80$$
- Projection: $p = 80 \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 80 \\ 80 \\ 80 \end{bmatrix}$ (Represents the **student's average mean level**!).
- Residual: $r = A - p = \begin{bmatrix} 80 - 80 \\ 70 - 80 \\ 90 - 80 \end{bmatrix} = \begin{bmatrix} 0 \\ -10 \\ 10 \end{bmatrix}$ (Represents the **student's deviation profile** across subjects!).
- This decomposition forms the exact mathematical foundation of **Principal Component Analysis (PCA)**!

---

## 7. Hyperplanes & Linear Classifiers
An affine hyperplane in $\mathbb{R}^n$ is the solution set:
$$\mathcal{H} = \{x \in \mathbb{R}^n : w \cdot x = b\}$$
- **Weight Vector $w$**: Normal vector strictly orthogonal to the hyperplane surface.
- **Bias $b$**: Shifts the hyperplane away from the origin.

### Linear Classification Decision Boundary:
Given an input sample $x$, compute score:
$$s(x) = w \cdot x - b$$
- If $s(x) > 0 \implies$ Class $+1$.
- If $s(x) < 0 \implies$ Class $-1$.
- If $s(x) = 0 \implies$ Point lies directly on the decision boundary.

### Artificial Neuron Connection:
A biological or artificial neuron computes:
$$y = \sigma(w \cdot x + b) = \sigma\left(\sum_{i=1}^n w_i x_i + b\right)$$
where $\sigma$ is an activation function (ReLU, Sigmoid). Stacking multiple weight vectors $w$ as rows of a matrix yields the deep learning transformation $y = Wx + b$!
