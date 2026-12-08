# Homework & Assignment Problem Set: Vectors: Geometry and Data
**Module**: Vectors and Matrices (Module 1, Session 1)  
**Track**: Mathematics for Data Science / Linear Algebra  

---

## Assignment Problem 1: Combination Classification
### Problem Statement
Given the points $P_1 = (1, 2)$ and $P_2 = (5, 4)$, classify each of the following combinations as **Linear only**, **Affine**, or **Convex**. State whether the resulting point lies inside the segment between $P_1$ and $P_2$, on the line outside the segment, or anywhere in the plane.

1. $W_1 = 0.4 P_1 + 0.6 P_2$
2. $W_2 = 1.8 P_1 - 0.8 P_2$
3. $W_3 = 2.0 P_1 + 3.0 P_2$
4. $W_4 = 0.25 A + 0.35 B + 0.40 C$ (where $A, B, C$ are 3 non-collinear points)

### Detailed Solutions:
1. **$W_1$**:
   - Weights: $0.4 + 0.6 = 1.0$.
   - Both weights are non-negative ($0.4 \ge 0, 0.6 \ge 0$).
   - **Classification**: **Convex Combination** (and by inclusion, Affine and Linear).
   - **Geometry**: Lies strictly **inside** the line segment between $P_1$ and $P_2$.
2. **$W_2$**:
   - Weights: $1.8 + (-0.8) = 1.0$.
   - One weight is negative ($-0.8 < 0$).
   - **Classification**: **Affine Combination** (not convex).
   - **Geometry**: Lies on the **infinite straight line** passing through $P_1$ and $P_2$, but strictly **outside** the segment (extending beyond $P_1$).
3. **$W_3$**:
   - Weights: $2.0 + 3.0 = 5.0 \ne 1.0$.
   - **Classification**: **Linear Combination only** (neither affine nor convex).
   - **Geometry**: Lies on the 2D plane spanned by $P_1$ and $P_2$.
4. **$W_4$**:
   - Weights: $0.25 + 0.35 + 0.40 = 1.0$.
   - All weights $\ge 0$.
   - **Classification**: **Convex Combination**.
   - **Geometry**: Lies **inside the solid triangle** formed by vertices $A, B, C$.

---

## Assignment Problem 2: Distance & Nearest Neighbor in Multi-Feature Space
### Problem Statement
Three candidates have exam scores in (Maths, Physics, Chemistry):
- Candidate $A$: $(80, 70, 90)$
- Candidate $B$: $(68, 74, 87)$
- Candidate $C$: $(90, 60, 80)$

1. Compute the difference vectors $A - B$ and $A - C$.
2. Compute the $L_2$ (Euclidean) distance between $A$ and $B$, and between $A$ and $C$.
3. Compute the $L_1$ (Manhattan) distance between $A$ and $B$, and between $A$ and $C$.
4. Determine which candidate is more similar to $A$ under both distance metrics.

### Step-by-Step Solution:
#### 1. Difference Vectors:
- $A - B = (80 - 68, 70 - 74, 90 - 87) = (12, -4, 3)$
- $A - C = (80 - 90, 70 - 60, 90 - 80) = (-10, 10, 10)$

#### 2. $L_2$ Distances:
- $d_{L_2}(A, B) = \sqrt{12^2 + (-4)^2 + 3^2} = \sqrt{144 + 16 + 9} = \sqrt{169} = \mathbf{13}$
- $d_{L_2}(A, C) = \sqrt{(-10)^2 + 10^2 + 10^2} = \sqrt{100 + 100 + 100} = \sqrt{300} \approx \mathbf{17.32}$

#### 3. $L_1$ Distances:
- $d_{L_1}(A, B) = |12| + |-4| + |3| = 12 + 4 + 3 = \mathbf{19}$
- $d_{L_1}(A, C) = |-10| + |10| + |10| = 10 + 10 + 10 = \mathbf{30}$

#### 4. Conclusion:
Under both $L_2$ ($13 < 17.32$) and $L_1$ ($19 < 30$), **Candidate $B$ is strictly closer and more similar to Candidate $A$**.
