# Homework & Assignment Problem Set: Dot Product, Angles and Similarity
**Module**: Vectors and Matrices (Module 1, Session 2)  
**Track**: Mathematics for Data Science / Linear Algebra  

---

## Assignment Problem 1: Orthogonal Projection & Residual Verification
### Problem Statement
Given vectors:
$$x = \begin{bmatrix} 3 \\ 4 \end{bmatrix}, \quad y = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$$
1. Find the scalar projection factor $c = \frac{x \cdot y}{y \cdot y}$.
2. Compute the projection vector $p = c y$.
3. Compute the residual vector $r = x - p$.
4. Prove analytically that $r$ is orthogonal to $y$ by evaluating $r \cdot y$.
5. Verify the Pythagorean identity $\|x\|^2 = \|p\|^2 + \|r\|^2$.

### Complete Analytical Solution:
#### 1. Scalar Factor $c$:
$$x \cdot y = (3)(2) + (4)(1) = 6 + 4 = 10$$
$$y \cdot y = 2^2 + 1^2 = 4 + 1 = 5$$
$$c = \frac{10}{5} = \mathbf{2}$$

#### 2. Projection Vector $p$:
$$p = 2 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \mathbf{\begin{bmatrix} 4 \\ 2 \end{bmatrix}}$$

#### 3. Residual Vector $r$:
$$r = x - p = \begin{bmatrix} 3 \\ 4 \end{bmatrix} - \begin{bmatrix} 4 \\ 2 \end{bmatrix} = \mathbf{\begin{bmatrix} -1 \\ 2 \end{bmatrix}}$$

#### 4. Orthogonality Verification:
$$r \cdot y = (-1)(2) + (2)(1) = -2 + 2 = \mathbf{0} \quad \checkmark$$
Since $r \cdot y = 0$, $r$ is strictly orthogonal to $y$.

#### 5. Pythagorean Verification:
- $\|x\|^2 = 3^2 + 4^2 = 9 + 16 = \mathbf{25}$.
- $\|p\|^2 = 4^2 + 2^2 = 16 + 4 = \mathbf{20}$.
- $\|r\|^2 = (-1)^2 + 2^2 = 1 + 4 = \mathbf{5}$.
- $\|p\|^2 + \|r\|^2 = 20 + 5 = \mathbf{25} = \|x\|^2 \quad \checkmark$.

---

## Assignment Problem 2: Hyperplane Classification
### Problem Statement
A linear classifier in 2D feature space is defined by normal vector $w = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$ and threshold $b = 4$.
1. Write the equation of the separating hyperplane.
2. Classify the following data points by computing their decision score $s(x) = w \cdot x - b$:
   - $P_1 = (3, 2)$
   - $P_2 = (2, 3)$
   - $P_3 = (0, 1)$
   - $P_4 = (1, 0)$
   - $P_5 = (1, 2)$

### Step-by-Step Solution:
#### 1. Hyperplane Equation:
$$w \cdot x = b \implies 2x_1 + x_2 = 4$$

#### 2. Decision Scores:
- **$P_1(3, 2)$**: $s(P_1) = 2(3) + 1(2) - 4 = 6 + 2 - 4 = \mathbf{+4 > 0} \implies$ **Class +1** (Positive halfspace).
- **$P_2(2, 3)$**: $s(P_2) = 2(2) + 1(3) - 4 = 4 + 3 - 4 = \mathbf{+3 > 0} \implies$ **Class +1** (Positive halfspace).
- **$P_3(0, 1)$**: $s(P_3) = 2(0) + 1(1) - 4 = 1 - 4 = \mathbf{-3 < 0} \implies$ **Class -1** (Negative halfspace).
- **$P_4(1, 0)$**: $s(P_4) = 2(1) + 1(0) - 4 = 2 - 4 = \mathbf{-2 < 0} \implies$ **Class -1** (Negative halfspace).
- **$P_5(1, 2)$**: $s(P_5) = 2(1) + 1(2) - 4 = 2 + 2 - 4 = \mathbf{0} \implies$ **Lies exactly on the decision boundary!**
