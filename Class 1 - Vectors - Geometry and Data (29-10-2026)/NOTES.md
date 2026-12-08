# Comprehensive Lecture Notes: Vectors: Geometry and Data
**Module**: Vectors and Matrices (Module 1, Session 1)  
**Track**: Mathematics for Data Science / Linear Algebra  
**Instructor**: Dr. Priyanshi Sinha (Scaler School of Technology)  
**Reference Video**: `Vectors_Geometry_and_Data_-_Class_Scaler_Academy.mp4`  

---

## 1. Why Linear Algebra Runs AI
Every modern Artificial Intelligence system operates on vectors and matrices:
1. **Computer Vision**: An image is a 2D grid of pixel intensities (grayscale: $H \times W$; RGB: $H \times W \times 3$).
2. **Tabular Machine Learning**: A spreadsheet of customer records is an $M \times N$ matrix where each row is a sample vector and each column is a feature dimension.
3. **Large Language Models (LLMs)**: Words, tokens, and sentences are represented as dense vector embeddings in $\mathbb{R}^d$ ($d = 768, 1536, 4096$).
4. **Deep Neural Network Layers**: Forward propagation is an affine transformation:
   $$y = \sigma(Wx + b)$$
   where $W$ is the weight matrix, $x$ is the input vector, $b$ is the bias vector, and $\sigma$ is an activation function.

---

## 2. From Scalars to Vectors
- **Scalar**: A single real quantity $c \in \mathbb{R}$ describing magnitude (e.g. temperature $= 32^\circ\text{C}$, exam score $= 80$).
- **Vector**: An ordered list of $n$ numbers representing a point or displacement in an $n$-dimensional space:
  $$x = \begin{bmatrix} x_1 \\ x_2 \\ \vdots \\ x_n \end{bmatrix} \in \mathbb{R}^n$$
  - Order is essential: $\begin{bmatrix} 3 \\ 4 \end{bmatrix} \ne \begin{bmatrix} 4 \\ 3 \end{bmatrix}$.

### Vectors as Free Displacements:
A vector does **not** have a fixed origin. An arrow starting at point $A(x_1, y_1)$ and ending at point $B(x_2, y_2)$ represents the displacement vector:
$$\vec{v} = \begin{bmatrix} x_2 - x_1 \\ y_2 - y_1 \end{bmatrix}$$
Example: An arrow from $(1, 2)$ to $(4, 6)$ represents:
$$\vec{v} = \begin{bmatrix} 4 - 1 \\ 6 - 2 \end{bmatrix} = \begin{bmatrix} 3 \\ 4 \end{bmatrix}$$
This is identical to the position vector from origin $(0, 0)$ to $(3, 4)$.

---

## 3. Standard Basis Vectors
In $n$-dimensional Euclidean space $\mathbb{R}^n$, the standard basis vectors are denoted $\{e_1, e_2, \dots, e_n\}$:
$$e_1 = \begin{bmatrix} 1 \\ 0 \\ \vdots \\ 0 \end{bmatrix}, \quad e_2 = \begin{bmatrix} 0 \\ 1 \\ \vdots \\ 0 \end{bmatrix}, \quad \dots, \quad e_n = \begin{bmatrix} 0 \\ 0 \\ \vdots \\ 1 \end{bmatrix}$$

Every vector in $\mathbb{R}^n$ can be uniquely decomposed into a linear combination of these basis elements:
$$\begin{bmatrix} 3 \\ 4 \end{bmatrix} = 3 \begin{bmatrix} 1 \\ 0 \end{bmatrix} + 4 \begin{bmatrix} 0 \\ 1 \end{bmatrix} = 3e_1 + 4e_2$$
The components of the vector simply represent the coefficients required to construct the vector from the fundamental basis!

---

## 4. Vector Operations
### 4.1 Vector Addition
- **Algebraic**: Add matching components. Given $u = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$ and $v = \begin{bmatrix} 1 \\ 3 \end{bmatrix}$:
  $$u + v = \begin{bmatrix} 2 + 1 \\ 1 + 3 \end{bmatrix} = \begin{bmatrix} 3 \\ 4 \end{bmatrix}$$
- **Geometric**:
  - **Tip-to-Tail Rule**: Place the tail of $v$ at the tip of $u$; the resultant arrow extends from the tail of $u$ to the tip of $v$.
  - **Parallelogram Rule**: $u$ and $v$ form adjacent sides of a parallelogram; the diagonal starting at their common origin represents $u + v$.

### 4.2 Scalar Multiplication
Multiplying a vector $v$ by scalar $c \in \mathbb{R}$:
$$c v = c \begin{bmatrix} v_1 \\ v_2 \end{bmatrix} = \begin{bmatrix} c v_1 \\ c v_2 \end{bmatrix}$$
- If $c > 0$: Scales magnitude by $c$, preserves direction.
- If $c < 0$: Scales magnitude by $|c|$, reverses direction ($180^\circ$ flip).
- If $c = 0$: Yields the zero vector $\vec{0}$.

---

## 5. Three Kinds of Vector Combinations
Let $v_1, v_2, \dots, v_k \in \mathbb{R}^n$ and $c_1, c_2, \dots, c_k \in \mathbb{R}$.

### 5.1 Linear Combination
$$w = \sum_{i=1}^k c_i v_i = c_1 v_1 + c_2 v_2 + \dots + c_k v_k$$
- **Rule on weights**: Any real numbers $c_i \in \mathbb{R}$ (no constraints).
- **Geometric Span**: Spans the entire linear subspace (line through origin, plane through origin, hyperplanes).
- **Application**: Basis expansions, neural network feature combinations.

### 5.2 Affine Combination
$$w = \sum_{i=1}^k c_i v_i \quad \text{subject to} \quad \sum_{i=1}^k c_i = 1$$
- **Rule on weights**: Weights must sum to exactly $1$. Negative weights **are permitted**.
- **Parametric Form for 2 Points**:
  $$P(t) = (1 - t)A + tB \quad (t \in \mathbb{R})$$
- **Geometric Span**: Spans the **infinite straight line** passing through $A$ and $B$.
  - When $t = 0 \implies P = A$.
  - When $t = 1 \implies P = B$.
  - When $t = 0.5 \implies P = \frac{A + B}{2}$ (Midpoint).
  - When $t = 2.0 \implies P = -A + 2B$ (Point extended beyond $B$).
  - When $t = -1.0 \implies P = 2A - B$ (Point extended behind $A$).

### 5.3 Convex Combination
$$w = \sum_{i=1}^k c_i v_i \quad \text{subject to} \quad \sum_{i=1}^k c_i = 1 \quad \text{and} \quad c_i \ge 0 \; \forall i$$
- **Rule on weights**: Weights must sum to $1$ AND all weights must be non-negative.
- **Parametric Form for 2 Points**:
  $$P(t) = (1 - t)A + tB \quad \text{with} \quad 0 \le t \le 1$$
- **Geometric Span**: Spans **only the closed line segment** between $A$ and $B$!
- **Multi-point Geometry**: For 3 non-collinear points, convex combinations fill the **entire solid triangle** (the convex hull).
- **Applications**:
  - Weighted grading: $\text{Final Grade} = 0.3 \times \text{Assignments} + 0.7 \times \text{Exams}$.
  - Probability distributions: $\sum p_i = 1, p_i \ge 0$.
  - Color mixing in RGB space:
    $$\text{Mixed Color} = (1 - t) \times \text{Color}_1 + t \times \text{Color}_2$$

---

## 6. Vector Norms and Distance Metrics
A **norm** is a mathematical function that maps a vector to a non-negative real number, measuring its "length" or "magnitude".

### 6.1 The $L_2$ Norm (Euclidean Length)
$$\|x\|_2 = \sqrt{x_1^2 + x_2^2 + \dots + x_n^2} = \sqrt{\sum_{i=1}^n x_i^2}$$
- Geometric straight-line distance ("as the crow flies").
- Triangle inequality: $\|u + v\|_2 \le \|u\|_2 + \|v\|_2$.

### 6.2 The $L_1$ Norm (Manhattan / Taxicab Length)
$$\|x\|_1 = |x_1| + |x_2| + \dots + |x_n| = \sum_{i=1}^n |x_i|$$
- Distance traveled along an orthogonal street grid ("taxicab driving").
- Example: For $v = (3, 4)$:
  $$\|v\|_2 = \sqrt{3^2 + 4^2} = 5$$
  $$\|v\|_1 = |3| + |4| = 7$$

### 6.3 Distance Between Two Vectors
The distance between vectors $u$ and $v$ is the norm of their difference vector:
$$d_{L_2}(u, v) = \|u - v\|_2 = \sqrt{\sum_{i=1}^n (u_i - v_i)^2}$$
$$d_{L_1}(u, v) = \|u - v\|_1 = \sum_{i=1}^n |u_i - v_i|$$

### 6.4 Unit Vectors (Normalization)
To preserve the direction of a vector while scaling its magnitude to $1$:
$$\hat{x} = \frac{x}{\|x\|_2}$$
- Verification:
  $$\|\hat{x}\|_2 = \left\|\frac{x}{\|x\|_2}\right\| = \frac{\|x\|_2}{\|x\|_2} = 1$$
- For $x = \begin{bmatrix} 3 \\ 4 \end{bmatrix}$, $\|x\|_2 = 5 \implies \hat{x} = \begin{bmatrix} 3/5 \\ 4/5 \end{bmatrix} = \begin{bmatrix} 0.6 \\ 0.8 \end{bmatrix}$.

---

## 7. Python & NumPy Implementation Patterns
```python
import numpy as np

# Creating vectors
u = np.array([2, 1])
v = np.array([1, 3])

# Vector addition & scalar multiplication
print("u + v =", u + v)         # [3 4]
print("2 * u =", 2 * u)         # [4 2]

# Convex combination (Midpoint)
t = 0.5
midpoint = (1 - t) * u + t * v  # [1.5 2.5]
print("Midpoint:", midpoint)

# Norms and Distance
diff = u - v
l2_norm = np.linalg.norm(diff)     # Euclidean
l1_norm = np.linalg.norm(diff, ord=1) # Manhattan
print(f"L2 Distance: {l2_norm:.2f}, L1 Distance: {l1_norm:.2f}")

# Unit vector
u_hat = u / np.linalg.norm(u)
print("Unit vector:", u_hat, "Length:", np.linalg.norm(u_hat))
```
