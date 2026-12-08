# 📁 Program: `03_linear_algebra_diagnostics`

> **Curriculum Mapping:** Maths Class 02: Continued Vectors & Matrix Transformations  
> **Source Language:** `PYTHON`  
> **Source File:** [`03_linear_algebra_diagnostics.py`](./03_linear_algebra_diagnostics.py)  
> **Visual Execution Image:** [`execution_flow.png`](./execution_flow.png)

---

## 🎯 1. Problem Statement & Scaler Context
Diagnose vector subspaces, linear independence, matrix-vector multiplication as column combinations, determinant area scaling, and 2x2 matrix inversion.

This program represents a core curricular milestone in **Term 2**. Master this implementation from first principles to ensure complete fluency for Scaler lab assessments, competitive benchmarks, and technical interviews.

---

## 🔄 2. Step-by-Step Execution Flow


```mermaid
graph TD
    A["Input Matrix A [2x2] and Vector x"] --> B["Compute Ax = x1*Col1 + x2*Col2"]
    B --> C["Linear Combination of Columns View!"]
    A --> D["Compute Determinant: det(A) = ad - bc"]
    D --> E{"Is det(A) == 0?"}
    E -- Yes --> F["SINGULAR MATRIX! Dimension collapsed, Area scale = 0, NO INVERSE!"]
    E -- No --> G["INVERTIBLE! Compute Analytical Inverse: A^-1 = (1/det) * [[d, -b], [-c, a]]"]
    G --> H["Verify: A * A^-1 == Identity Matrix I"]
```


### Execution Invariants:
- **Time Complexity:** `O(D^3) for general DxD inversion, O(1) for fixed 2x2 matrices`
- **Auxiliary Space Complexity:** `O(D^2) to store matrix inverse`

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
Topic: Matrix Operations, Inverses, Determinants, and Linear System Solvers
File: 03_linear_algebra_diagnostics.py
=============================================================================
Mathematical Concepts Implemented:
1. Matrix-Vector Multiplication: A * x as linear combination of column vectors.
2. Determinant of 2x2 Matrix: det(A) = ad - bc (geometric area scaling factor).
3. Analytical 2x2 Matrix Inversion: A^(-1) = (1/det(A)) * [[d, -b], [-c, a]].
4. Identity Verification: A * A^(-1) == I_2.
5. Linear System Solver: A * x = b => x = A^(-1) * b.
6. Singular Matrix Diagnostic: det(A) == 0 implies linearly dependent rows/cols.
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def compute_2x2_determinant(A: np.ndarray) -> float:
    """Computes det(A) = ad - bc for a 2x2 matrix."""
    assert A.shape == (2, 2), "Matrix must be 2x2."
    a, b = A[0, 0], A[0, 1]
    c, d = A[1, 0], A[1, 1]
    return float(a * d - b * c)


def compute_2x2_inverse(A: np.ndarray) -> np.ndarray:
    """
    Computes analytical inverse of 2x2 matrix:
    A^(-1) = (1 / (ad - bc)) * [[d, -b], [-c, a]]
    """
    det = compute_2x2_determinant(A)
    if np.isclose(det, 0.0):
        raise np.linalg.LinAlgError("Matrix is singular (det == 0) and cannot be inverted.")
    
    a, b = A[0, 0], A[0, 1]
    c, d = A[1, 0], A[1, 1]

    adjugate = np.array([[d, -b], [-c, a]], dtype=float)
    return (1.0 / det) * adjugate


def solve_2x2_system(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Solves A * x = b using analytical inverse x = A^(-1) * b."""
    A_inv = compute_2x2_inverse(A)
    return np.dot(A_inv, b)


def main():
    print_section("1. MATRIX-VECTOR MULTIPLICATION AS COLUMN COMBINATIONS")
    A = np.array([[3.0, 1.0], 
                  [2.0, 4.0]])
    x = np.array([2.0, 5.0])

    print("Matrix A (2x2):")
    print(A)
    print(f"\nVector x: {x}")

    # Standard row dot column
    b_standard = np.dot(A, x)
    print(f"\nStandard Matrix-Vector Product A * x:\n  {b_standard}")

    # Column combination perspective: x1 * col1 + x2 * col2
    col1 = A[:, 0]
    col2 = A[:, 1]
    b_col_comb = x[0] * col1 + x[1] * col2
    print(f"Column Combination: ({x[0]} * {col1}) + ({x[1]} * {col2}) =\n  {b_col_comb}")
    assert np.allclose(b_standard, b_col_comb), "Column combination mismatch!"

    print_section("2. DETERMINANT & INVERSION OF INVERTIBLE MATRIX")
    det_A = compute_2x2_determinant(A)
    print(f"det(A) = (3*4) - (1*2) = 12 - 2 = {det_A:.4f}")
    print(f"NumPy det(A) check: {np.linalg.det(A):.4f}")

    A_inv = compute_2x2_inverse(A)
    print("\nAnalytical Inverse A^(-1):")
    print(A_inv)

    identity_check = np.dot(A, A_inv)
    print("\nVerification A * A^(-1) (Should be Identity Matrix I_2):")
    print(np.round(identity_check, 6))
    assert np.allclose(identity_check, np.eye(2)), "A * A^(-1) is not identity!"

    print_section("3. SOLVING LINEAR SYSTEM A * x = b")
    target_b = np.array([11.0, 24.0])
    print(f"Target vector b: {target_b}")
    print("System equations:")
    print(f"  3*x1 + 1*x2 = {target_b[0]}")
    print(f"  2*x1 + 4*x2 = {target_b[1]}")

    x_solution = solve_2x2_system(A, target_b)
    print(f"\nCalculated Solution x = A^(-1) * b: {x_solution}")

    np_solution = np.linalg.solve(A, target_b)
    print(f"NumPy linalg.solve(A, b):          {np_solution}")
    assert np.allclose(x_solution, np_solution), "Solutions do not match!"

    # Residual verification: A * x - b == 0
    residual = np.dot(A, x_solution) - target_b
    print(f"Residual check ||A*x - b||: {np.linalg.norm(residual):.2e} (Zero within machine precision)")

    print_section("4. SINGULAR MATRIX DIAGNOSTIC (DET = 0)")
    # Matrix with collinear rows/columns
    Singular_M = np.array([[2.0, 4.0], 
                           [1.0, 2.0]])
    det_sing = compute_2x2_determinant(Singular_M)
    print("Singular Matrix M:")
    print(Singular_M)
    print(f"det(M) = (2*2) - (4*1) = {det_sing:.4f}")
    
    try:
        compute_2x2_inverse(Singular_M)
    except np.linalg.LinAlgError as e:
        print(f"Caught expected error: {e}")
        print("Geometric Meaning: The transformation collapses 2D space onto a 1D line; area scale factor is 0.")


if __name__ == "__main__":
    main()

```

---

## ⚠️ 5. Scaler Exam Traps & Interview Gotchas

- **Trap 1:** Column combination view: Ax is NOT just dot products of rows! Ax is the linear combination of the column vectors of A weighted by elements of x.
- **Trap 2:** Determinant geometry: The absolute value |det(A)| represents the scaling factor of area (in 2D) or volume (in 3D) under transformation A.
- **Trap 3:** Singular condition: If columns are linearly dependent, det(A) = 0, meaning the 2D plane collapses into a 1D line or point. Inverse cannot exist.

---

## 🚀 6. How to Run Locally

### Compile & Execute:
```bash
python 03_linear_algebra_diagnostics.py
```
