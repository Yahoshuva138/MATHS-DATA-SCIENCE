"""
=============================================================================
Module: Mathematics for Data Science - Linear Algebra
Topic: Vectors, Vector Spaces, and Linear / Affine / Convex Combinations
File: 01_vectors_and_combinations.py
=============================================================================
Mathematical Concepts Implemented:
1. Vectors in R^n as ordered tuples and column vectors.
2. Vector Operations: Addition, Scalar Multiplication.
3. Linear Combinations: sum(alpha_i * v_i) for alpha_i in R.
4. Affine Combinations: sum(alpha_i * v_i) with sum(alpha_i) == 1.
5. Convex Combinations: sum(alpha_i * v_i) with sum(alpha_i) == 1, alpha_i >= 0.
6. Vector Norms: L1 (Manhattan), L2 (Euclidean), L-infinity (Chebyshev).
7. Unit Vector Normalization: v_hat = v / ||v||_2.
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def linear_combination(vectors: list[np.ndarray], coefficients: list[float]) -> np.ndarray:
    """Computes sum(c_i * v_i) without restrictions on coefficients."""
    result = np.zeros_like(vectors[0], dtype=float)
    for c, v in zip(coefficients, vectors):
        result += c * v
    return result


def affine_combination(vectors: list[np.ndarray], weights: list[float]) -> np.ndarray:
    """
    Computes affine combination: sum(w_i * v_i)
    Constraint: sum(w_i) == 1 (weights can be negative).
    """
    weight_sum = sum(weights)
    if not np.isclose(weight_sum, 1.0):
        raise ValueError(f"Affine weights must sum to 1.0, got: {weight_sum:.6f}")
    return linear_combination(vectors, weights)


def convex_combination(vectors: list[np.ndarray], weights: list[float]) -> np.ndarray:
    """
    Computes convex combination: sum(w_i * v_i)
    Constraints: sum(w_i) == 1 and w_i >= 0 for all i.
    """
    for w in weights:
        if w < -1e-9:
            raise ValueError(f"Convex weights must be non-negative, got: {w}")
    return affine_combination(vectors, weights)


def compute_vector_norms(v: np.ndarray) -> dict[str, float]:
    """Computes L1, L2, and L-infinity norms of a vector."""
    l1 = float(np.sum(np.abs(v)))
    l2 = float(np.sqrt(np.sum(v**2)))  # or np.linalg.norm(v, ord=2)
    linf = float(np.max(np.abs(v)))    # or np.linalg.norm(v, ord=np.inf)
    return {"L1 (Manhattan)": l1, "L2 (Euclidean)": l2, "L_inf (Chebyshev)": linf}


def normalize_vector(v: np.ndarray) -> tuple[np.ndarray, float]:
    """Returns the unit vector v_hat and its L2 magnitude."""
    magnitude = np.linalg.norm(v)
    if np.isclose(magnitude, 0.0):
        raise ValueError("Cannot normalize the zero vector.")
    v_hat = v / magnitude
    return v_hat, float(magnitude)


def main():
    print_section("1. VECTOR REPRESENTATION IN R^3")
    v1 = np.array([3.0, 1.0, 2.0])
    v2 = np.array([1.0, 4.0, 0.0])
    v3 = np.array([0.0, 2.0, 5.0])

    print(f"Vector v1: {v1}  (shape: {v1.shape}, dimension: {len(v1)})")
    print(f"Vector v2: {v2}  (shape: {v2.shape}, dimension: {len(v2)})")
    print(f"Vector v3: {v3}  (shape: {v3.shape}, dimension: {len(v3)})")

    print_section("2. VECTOR COMBINATION TAXONOMY: Convex subset of Affine subset of Linear")
    
    # Linear Combination (arbitrary scalars)
    c_lin = [2.0, -1.5, 0.5]
    res_lin = linear_combination([v1, v2, v3], c_lin)
    print(f"Linear Combination with coefficients {c_lin}:")
    print(f"  Result: {res_lin}")
    print(f"  Geometric interpretation: Entire 3D subspace span({'{v1, v2, v3}'})")

    # Affine Combination (sum of weights = 1, can be negative)
    w_aff = [1.5, -0.8, 0.3]
    print(f"\nAffine Combination with weights {w_aff} (Sum = {sum(w_aff):.4f}):")
    res_aff = affine_combination([v1, v2, v3], w_aff)
    print(f"  Result: {res_aff}")
    print("  Geometric interpretation: 2D affine hyperplane passing through v1, v2, v3 without origin constraint.")

    # Convex Combination (sum of weights = 1, weights >= 0)
    w_conv = [0.5, 0.3, 0.2]
    print(f"\nConvex Combination with weights {w_conv} (Sum = {sum(w_conv):.4f}, all >= 0):")
    res_conv = convex_combination([v1, v2, v3], w_conv)
    print(f"  Result: {res_conv}")
    print("  Geometric interpretation: Interior/boundary of triangle formed by vertices v1, v2, v3 (Convex Hull).")

    print_section("3. VECTOR NORMS COMPARISON (METRICS IN R^N)")
    test_vec = np.array([3.0, -4.0, 12.0])
    print(f"Input Vector: {test_vec}")
    norms = compute_vector_norms(test_vec)
    for norm_name, val in norms.items():
        print(f"  {norm_name:18s} = {val:.4f}")

    print("\nNorm Properties Verification:")
    print(f"  ||v||_2^2 = {norms['L2 (Euclidean)']**2:.1f}")
    print(f"  Sum of squares = {3**2 + (-4)**2 + 12**2} (3^2 + 4^2 + 12^2 = 9 + 16 + 144 = 169)")

    print_section("4. UNIT VECTOR NORMALIZATION")
    v_hat, mag = normalize_vector(test_vec)
    print(f"Original vector v:    {test_vec}")
    print(f"Magnitude ||v||_2:    {mag:.4f}")
    print(f"Unit vector v_hat:    {v_hat}")
    print(f"Verification ||v_hat||: {np.linalg.norm(v_hat):.6f} (Strictly 1.0)")


if __name__ == "__main__":
    main()
