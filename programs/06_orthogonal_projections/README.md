# 📁 Program: `06_orthogonal_projections`

> **Curriculum Mapping:** Maths Class 03: Dot Product & Projections  
> **Source Language:** `PYTHON`  
> **Source File:** [`06_orthogonal_projections.py`](./06_orthogonal_projections.py)  
> **Visual Execution Image:** [`execution_flow.png`](./execution_flow.png)

---

## 🎯 1. Problem Statement & Scaler Context
Project vector x orthogonally onto basis line y, compute orthogonal residual rejection r, and prove Pythagorean energy conservation.

This program represents a core curricular milestone in **Term 2**. Master this implementation from first principles to ensure complete fluency for Scaler lab assessments, competitive benchmarks, and technical interviews.

---

## 🔄 2. Step-by-Step Execution Flow


```mermaid
graph TD
    A["Vector x and Basis Vector y"] --> B["1. Scalar Projection: (x . y) / ||y||"]
    B --> C["2. Vector Projection: p = ((x . y) / ||y||^2) * y"]
    A --> D["3. Orthogonal Rejection: r = x - p"]
    C --> E["Check Orthogonality: r . y == 0"]
    D --> E
    E --> F["Check Energy Conservation: ||p||^2 + ||r||^2 == ||x||^2 (Pythagoras!)"]
```


### Execution Invariants:
- **Time Complexity:** `O(D) for D-dimensional vectors`
- **Auxiliary Space Complexity:** `O(D) to store projection and residual vectors`

---

## 📊 3. High-Resolution Visual Execution Diagram

Below is the verified 300 DPI execution trace and performance analysis for this program:

![Execution Flow & Output Visualization](execution_flow.png)

---

## 💻 4. Complete Annotated Source Code

```python
"""
=============================================================================
Module: Mathematics for Data Science - Linear Algebra
Topic: Orthogonal Vector Projections and Residual Decomposition
File: 06_orthogonal_projections.py
=============================================================================
Mathematical Concepts Implemented:
1. Orthogonal Projection of vector x onto line spanned by vector y:
   p = proj_y(x) = ( (x . y) / (y . y) ) * y = ( (x . y) / ||y||^2 ) * y
2. Residual / Error Vector:
   r = x - p
3. Orthogonality Condition:
   r . y == 0  (Residual is strictly perpendicular to target subspace)
4. Pythagorean Energy Theorem:
   ||x||^2 == ||p||^2 + ||r||^2
5. Data Science Application: Mean Extraction & Feature Centering in PCA:
   Projecting a feature vector x onto 1_n extracts the sample mean,
   while residual r represents zero-centered variation.
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def project_vector(x: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, np.ndarray, float]:
    """
    Computes orthogonal projection of x onto y:
    Returns (projection_vector p, residual_vector r, scalar_projection c)
    """
    y_dot_y = float(np.dot(y, y))
    if np.isclose(y_dot_y, 0.0):
        raise ValueError("Cannot project onto the zero vector.")
    
    x_dot_y = float(np.dot(x, y))
    scalar_c = x_dot_y / y_dot_y  # coefficient
    p = scalar_c * y
    r = x - p
    return p, r, scalar_c


def main():
    print_section("1. 2D GEOMETRIC PROJECTION & RESIDUAL VERIFICATION")
    x = np.array([3.0, 4.0])
    y = np.array([5.0, 1.0])

    p, r, c = project_vector(x, y)

    print(f"Target vector x:           {x}")
    print(f"Basis vector y:            {y}")
    print(f"Scalar coefficient c:      {c:.6f}")
    print(f"Orthogonal projection p:   {p}")
    print(f"Residual error vector r:   {r}")
    print(f"Reconstruction check p + r: {p + r} (Matches x: {np.allclose(p + r, x)})")

    # Verify Orthogonality: r . y == 0
    dot_ry = np.dot(r, y)
    print(f"\nOrthogonality Check r . y:  {dot_ry:.2e} (Zero within float precision!)")
    assert np.isclose(dot_ry, 0.0), "Residual is not orthogonal to basis vector!"

    # Verify Pythagorean Theorem: ||x||^2 == ||p||^2 + ||r||^2
    norm_x_sq = np.linalg.norm(x) ** 2
    norm_p_sq = np.linalg.norm(p) ** 2
    norm_r_sq = np.linalg.norm(r) ** 2

    print("\nPythagorean Energy Conservation:")
    print(f"  ||x||^2 = {norm_x_sq:.6f}")
    print(f"  ||p||^2 + ||r||^2 = {norm_p_sq:.6f} + {norm_r_sq:.6f} = {norm_p_sq + norm_r_sq:.6f}")
    assert np.isclose(norm_x_sq, norm_p_sq + norm_r_sq), "Pythagorean theorem failed!"

    print_section("2. DATA SCIENCE APPLICATION: MEAN EXTRACTION VIA ONES VECTOR")
    # Exam scores of a student in 4 courses: [Math, Physics, CS, Stats]
    scores = np.array([75.0, 85.0, 92.0, 68.0])
    ones_vector = np.ones_like(scores)  # [1, 1, 1, 1]

    mean_proj, deviation_residual, c_mean = project_vector(scores, ones_vector)

    print(f"Student Course Scores x: {scores}")
    print(f"All-ones vector 1_n:     {ones_vector}")
    print(f"\nProjection coefficient (x . 1) / (1 . 1): {c_mean:.2f}")
    print(f"Calculated arithmetic mean np.mean(x):    {np.mean(scores):.2f}")
    print(f"Mean Baseline Vector p = mean * 1_n:     {mean_proj}")
    print(f"Centered Deviation Residual r = x - mean: {deviation_residual}")
    print(f"Sum of deviations (must be 0):           {np.sum(deviation_residual):.2e}")

    print("\nTakeaway for Data Science:")
    print("Projecting any dataset vector onto [1, 1, ..., 1] extracts the sample mean.")
    print("The residual vector represents zero-mean centered deviations, forming the foundational")
    print("step for computing Covariance Matrices and Principal Component Analysis (PCA)!")


if __name__ == "__main__":
    main()

```

---

## ⚠️ 5. Scaler Exam Traps & Interview Gotchas

- **Trap 1:** Denominator is ||y||^2, NOT ||y||: In vector projection, p = (x.y / y.y) * y. Omitting the square results in incorrect scale.
- **Trap 2:** Minimum distance property: The projection p is the UNIQUE point on the line spanned by y that is closest to x.
- **Trap 3:** Energy conservation: Signal energy decomposes into parallel component ||p||^2 and perpendicular noise component ||r||^2.

---

## 🚀 6. How to Run Locally

### Compile & Execute:
```bash
python 06_orthogonal_projections.py
```
