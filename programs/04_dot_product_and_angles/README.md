# 📁 Program: `04_dot_product_and_angles`

> **Curriculum Mapping:** Maths Class 03: Dot Product, Angles and Similarity  
> **Source Language:** `PYTHON`  
> **Source File:** [`04_dot_product_and_angles.py`](./04_dot_product_and_angles.py)  
> **Visual Execution Image:** [`execution_flow.png`](./execution_flow.png)

---

## 🎯 1. Problem Statement & Scaler Context
Implement algebraic and geometric dot products, verify the Law of Cosines equivalence proof, and classify angular orientation (acute, orthogonal, obtuse).

This program represents a core curricular milestone in **Term 2**. Master this implementation from first principles to ensure complete fluency for Scaler lab assessments, competitive benchmarks, and technical interviews.

---

## 🔄 2. Step-by-Step Execution Flow


```mermaid
graph TD
    A["Vectors u and v in R^D"] --> B["Algebraic Dot: sum(u_i * v_i)"]
    A --> C["Geometric Dot: ||u|| * ||v|| * cos(theta)"]
    B --> D["Equivalence Check: Algebraic == Geometric"]
    D --> E["Calculate cos(theta) = (u . v) / (||u|| * ||v||)"]
    E --> F{"Sign of u . v"}
    F -- "u . v > 0" --> G["Acute Angle (0 <= theta < 90 deg) => Positive Correlation"]
    F -- "u . v == 0" --> H["Orthogonal (theta == 90 deg) => Zero Correlation, Independent"]
    F -- "u . v < 0" --> I["Obtuse Angle (90 < theta <= 180 deg) => Negative Correlation"]
```


### Execution Invariants:
- **Time Complexity:** `O(D) for vectors in R^D`
- **Auxiliary Space Complexity:** `O(1) scalar outputs`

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
Topic: Dot Product, Geometric Angles, Law of Cosines, and Orthogonality
File: 04_dot_product_and_angles.py
=============================================================================
Mathematical Concepts Implemented:
1. Algebraic Dot Product: x . y = sum(x_i * y_i).
2. Geometric Dot Product: x . y = ||x|| * ||y|| * cos(theta).
3. Equivalence Verification via Law of Cosines: ||x - y||^2 = ||x||^2 + ||y||^2 - 2(x . y).
4. Subtended Angle Computation: theta = arccos( (x . y) / (||x|| * ||y||) ).
5. Angular Classification:
   - Acute: theta in [0, 90 deg), x . y > 0
   - Orthogonal / Perpendicular: theta = 90 deg, x . y = 0
   - Obtuse: theta in (90 deg, 180 deg], x . y < 0
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def dot_product_algebraic(x: np.ndarray, y: np.ndarray) -> float:
    """Computes x . y = sum(x_i * y_i)."""
    assert x.shape == y.shape, "Vectors must have identical dimensions."
    return float(np.sum(x * y))


def compute_angle_between(x: np.ndarray, y: np.ndarray) -> tuple[float, float, str]:
    """
    Computes angle theta between x and y.
    Returns: (angle_in_radians, angle_in_degrees, classification)
    """
    norm_x = np.linalg.norm(x)
    norm_y = np.linalg.norm(y)

    if np.isclose(norm_x, 0.0) or np.isclose(norm_y, 0.0):
        raise ValueError("Angle is undefined for zero vector.")

    dot_val = dot_product_algebraic(x, y)
    
    # Clip cos_theta to [-1.0, 1.0] to prevent numerical precision out-of-domain errors
    cos_theta = np.clip(dot_val / (norm_x * norm_y), -1.0, 1.0)
    theta_rad = float(np.arccos(cos_theta))
    theta_deg = float(np.degrees(theta_rad))

    if np.isclose(theta_deg, 0.0):
        classification = "Collinear (Same Direction, cos=1)"
    elif np.isclose(theta_deg, 90.0):
        classification = "Orthogonal / Perpendicular (cos=0)"
    elif np.isclose(theta_deg, 180.0):
        classification = "Antiparallel (Opposite Direction, cos=-1)"
    elif theta_deg < 90.0:
        classification = "Acute Angle (cos > 0)"
    else:
        classification = "Obtuse Angle (cos < 0)"

    return theta_rad, theta_deg, classification


def verify_law_of_cosines(x: np.ndarray, y: np.ndarray) -> dict[str, float]:
    """
    Verifies ||x - y||^2 == ||x||^2 + ||y||^2 - 2(x . y)
    """
    diff_norm_sq = float(np.linalg.norm(x - y) ** 2)
    norm_x_sq = float(np.linalg.norm(x) ** 2)
    norm_y_sq = float(np.linalg.norm(y) ** 2)
    dot_val = dot_product_algebraic(x, y)

    law_of_cosines_rhs = norm_x_sq + norm_y_sq - 2.0 * dot_val

    return {
        "||x - y||^2 (LHS)": diff_norm_sq,
        "||x||^2 + ||y||^2 - 2(x.y) (RHS)": law_of_cosines_rhs,
        "Absolute Discrepancy": abs(diff_norm_sq - law_of_cosines_rhs)
    }


def main():
    print_section("1. ALGEBRAIC VS GEOMETRIC DOT PRODUCT EQUIVALENCE")
    x = np.array([3.0, 4.0])
    y = np.array([4.0, 3.0])

    dot_alg = dot_product_algebraic(x, y)
    rad, deg, classification = compute_angle_between(x, y)
    dot_geom = np.linalg.norm(x) * np.linalg.norm(y) * np.cos(rad)

    print(f"Vector x: {x} (||x|| = {np.linalg.norm(x):.2f})")
    print(f"Vector y: {y} (||y|| = {np.linalg.norm(y):.2f})")
    print(f"Algebraic Dot Product (sum x_i * y_i): {dot_alg:.4f}")
    print(f"Subtended Angle theta:                {deg:.4f} degrees ({rad:.4f} rad)")
    print(f"Geometric Dot Product (||x||*||y||*cos): {dot_geom:.4f}")
    print(f"Classification:                        {classification}")
    assert np.isclose(dot_alg, dot_geom), "Algebraic and Geometric dot products diverge!"

    print_section("2. LAW OF COSINES PROOF VERIFICATION")
    loc_results = verify_law_of_cosines(x, y)
    for k, v in loc_results.items():
        print(f"  {k:35s} = {v:.6f}")
    assert np.isclose(loc_results["Absolute Discrepancy"], 0.0), "Law of cosines violation!"

    print_section("3. ANGULAR REGIMES IN HIGHER DIMENSIONS (R^4)")
    test_cases = [
        ("Acute Pair",       np.array([2.0, 1.0, 0.5, 3.0]), np.array([1.5, 2.0, 0.2, 2.5])),
        ("Orthogonal Pair",  np.array([2.0, 3.0, 0.0, 0.0]), np.array([-3.0, 2.0, 5.0, 1.0])),
        ("Obtuse Pair",      np.array([1.0, 2.0, 3.0, 4.0]), np.array([-2.0, -1.0, -1.0, 0.0])),
        ("Antiparallel",     np.array([1.0, 2.0, 3.0, 4.0]), np.array([-2.0, -4.0, -6.0, -8.0])),
    ]

    for label, u, v in test_cases:
        dot_val = dot_product_algebraic(u, v)
        r, d, cls_str = compute_angle_between(u, v)
        print(f"[{label:16s}]")
        print(f"  u = {u}")
        print(f"  v = {v}")
        print(f"  u . v = {dot_val:8.2f} | Angle = {d:6.2f} deg | {cls_str}")


if __name__ == "__main__":
    main()

```

---

## ⚠️ 5. Scaler Exam Traps & Interview Gotchas

- **Trap 1:** Law of Cosines proof: ||u - v||^2 = ||u||^2 + ||v||^2 - 2(u.v). Equating with (u-v).(u-v) proves the algebraic-geometric identity rigorously.
- **Trap 2:** Floating point rounding in arccos: Floating precision errors can yield cos(theta) = 1.0000000000000002, which throws ValueError in `np.arccos`! Always clamp with `np.clip(cos_theta, -1.0, 1.0)`.
- **Trap 3:** Zero vector trap: If either vector is the zero vector [0, 0], magnitude is 0, angle is undefined, but dot product is strictly 0.

---

## 🚀 6. How to Run Locally

### Compile & Execute:
```bash
python 04_dot_product_and_angles.py
```
