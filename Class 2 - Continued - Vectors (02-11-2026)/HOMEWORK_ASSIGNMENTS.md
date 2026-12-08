# Homework & Assignment Problem Set: Continued Vectors
**Module**: Linear Algebra Curriculum & Vector Mechanics  
**Track**: Mathematics for Data Science / Linear Algebra  

---

## Assignment Problem 1: Reaching 3D Targets via Linear Combination
### Problem Statement
Given three 3D vectors:
$$v_1 = \begin{bmatrix} 1 \\ 0 \\ 1 \end{bmatrix}, \quad v_2 = \begin{bmatrix} 0 \\ 1 \\ 1 \end{bmatrix}, \quad v_3 = \begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix}$$
Determine whether the target vector $w = \begin{bmatrix} 3 \\ 5 \\ 4 \end{bmatrix}$ lies in their linear span. If so, compute the unique scalars $c_1, c_2, c_3$ such that:
$$c_1 v_1 + c_2 v_2 + c_3 v_3 = w$$

### Step-by-Step Analytical Solution:
Set up the matrix equation $V c = w$:
$$\begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & 1 & 0 \end{bmatrix} \begin{bmatrix} c_1 \\ c_2 \\ c_3 \end{bmatrix} = \begin{bmatrix} 3 \\ 5 \\ 4 \end{bmatrix}$$

This yields the system:
1. $c_1 + c_3 = 3 \implies c_3 = 3 - c_1$
2. $c_2 + c_3 = 5$
3. $c_1 + c_2 = 4 \implies c_2 = 4 - c_1$

Substitute $c_2$ and $c_3$ into equation (2):
$$(4 - c_1) + (3 - c_1) = 5 \implies 7 - 2c_1 = 5 \implies 2c_1 = 2 \implies \mathbf{c_1 = 1}$$
Now compute $c_2$ and $c_3$:
- $c_2 = 4 - 1 = \mathbf{3}$
- $c_3 = 3 - 1 = \mathbf{2}$

**Verification**:
$$1 \begin{bmatrix} 1 \\ 0 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 0 \\ 1 \\ 1 \end{bmatrix} + 2 \begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix} = \begin{bmatrix} 1 + 0 + 2 \\ 0 + 3 + 2 \\ 1 + 3 + 0 \end{bmatrix} = \begin{bmatrix} 3 \\ 5 \\ 4 \end{bmatrix} = w \quad \checkmark$$
**Conclusion**: The target lies within the span with unique weights $c = (1, 3, 2)^T$.

---

## Assignment Problem 2: Affine vs Convex Weight Constraints
A machine learning ensemble model combines predictions from three sub-models: $M_1, M_2, M_3$.  
The combined prediction is:
$$\hat{y} = w_1 M_1 + w_2 M_2 + w_3 M_3$$
1. If the ensemble must guarantee that if all three sub-models predict values between $0$ and $1$, the combined prediction $\hat{y}$ is guaranteed to remain bounded in $[0, 1]$, what mathematical conditions must $w_1, w_2, w_3$ satisfy?
2. If $w_1 = 1.2, w_2 = -0.5, w_3 = 0.3$, does this satisfy the condition? Give an example where $\hat{y}$ produces an invalid output outside $[0, 1]$.

### Solutions:
1. The weights must form a **Convex Combination**:
   $$\sum_{i=1}^3 w_i = 1 \quad \text{and} \quad w_i \ge 0 \; \forall i$$
   Proof: By the properties of convex hulls, any convex combination of points in $[0, 1]$ remains bounded within $[0, 1]$.
2. Analysis of $w = (1.2, -0.5, 0.3)$:
   - Sum $= 1.2 + (-0.5) + 0.3 = 1.0$ (Affine combination).
   - But $w_2 = -0.5 < 0$ (Violates convexity!).
   - Counterexample: Suppose $M_1 = 1.0, M_2 = 0.0, M_3 = 1.0$:
     $$\hat{y} = 1.2(1.0) - 0.5(0.0) + 0.3(1.0) = 1.2 + 0.3 = 1.5 > 1.0!$$
     The prediction exceeds the valid $[0, 1]$ interval.
