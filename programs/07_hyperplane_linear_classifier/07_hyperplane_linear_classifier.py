"""
=============================================================================
Module: Mathematics for Data Science - Linear Algebra
Topic: Hyperplanes as Linear Decision Boundaries & Perpendicular Distance
File: 07_hyperplane_linear_classifier.py
=============================================================================
Mathematical Concepts Implemented:
1. Hyperplane Definition in R^n:
   H = { x in R^n : w . x = b }  where w is the normal vector, b is scalar bias.
2. Linear Decision Function / Score:
   score(x) = w . x - b
   - If score(x) > 0: point lies in the positive half-space (+1 class)
   - If score(x) < 0: point lies in the negative half-space (-1 class)
   - If score(x) == 0: point lies precisely ON the hyperplane boundary
3. Perpendicular Euclidean Distance to Hyperplane:
   dist(x_0, H) = |w . x_0 - b| / ||w||_2
4. Connection to Neural Network Single Neuron:
   output = Activation(w . x + b)  (e.g. ReLU, Sigmoid)
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


class LinearHyperplaneClassifier:
    """
    Implements a linear separating hyperplane in R^n:
    Decision Boundary: w . x = b
    """
    def __init__(self, weights: np.ndarray, bias: float):
        self.w = np.array(weights, dtype=float)
        self.b = float(bias)
        self.bias = self.b
        self.w_norm = np.linalg.norm(self.w)
        if np.isclose(self.w_norm, 0.0):
            raise ValueError("Weight vector w cannot be zero.")

    def compute_score(self, x: np.ndarray) -> float:
        """Computes algebraic score s(x) = w . x - b."""
        return float(np.dot(self.w, x) - self.b)

    def predict_class(self, x: np.ndarray) -> int:
        """Returns binary classification label +1 or -1."""
        score = self.compute_score(x)
        return 1 if score >= 0.0 else -1

    def perpendicular_distance(self, x: np.ndarray) -> float:
        """Computes perpendicular Euclidean distance from point x to hyperplane."""
        return abs(self.compute_score(x)) / self.w_norm

    def project_onto_hyperplane(self, x: np.ndarray) -> np.ndarray:
        """Computes the closest point on the hyperplane to point x."""
        dist_signed = self.compute_score(x) / (self.w_norm ** 2)
        return x - dist_signed * self.w


def main():
    print_section("1. HYPERPLANE SPECIFICATION IN R^2")
    # Example boundary: 2*x1 + 3*x2 = 6  (w = [2, 3], b = 6)
    weights = np.array([2.0, 3.0])
    bias = 6.0
    classifier = LinearHyperplaneClassifier(weights, bias)

    print(f"Normal vector w: {classifier.w}")
    print(f"Bias threshold b: {classifier.bias}")
    print(f"Hyperplane Equation: {weights[0]}*x1 + {weights[1]}*x2 = {bias}")
    print(f"Normal vector magnitude ||w||: {classifier.w_norm:.4f}")

    print_section("2. SAMPLE POINTS EVALUATION & MARGIN DISTANCE")
    test_points = [
        ("Point A (Positive Side)", np.array([3.0, 2.0])),
        ("Point B (Negative Side)", np.array([1.0, 0.5])),
        ("Point C (Directly On H)", np.array([0.0, 2.0])),  # 2(0) + 3(2) = 6
        ("Point D (Directly On H)", np.array([3.0, 0.0])),  # 2(3) + 3(0) = 6
    ]

    for label, pt in test_points:
        score = classifier.compute_score(pt)
        pred = classifier.predict_class(pt)
        dist = classifier.perpendicular_distance(pt)
        proj = classifier.project_onto_hyperplane(pt)

        print(f"\n[{label}] Point x = {pt}")
        print(f"  Algebraic Score w.x - b:    {score:8.4f}")
        print(f"  Predicted Label:            {pred:+d}")
        print(f"  Perpendicular Distance to H: {dist:8.4f}")
        print(f"  Closest Point on Boundary:  {proj}")
        # Verify closest point lies on H
        assert np.isclose(classifier.compute_score(proj), 0.0), "Projected point not on hyperplane!"

    print_section("3. MACHINE LEARNING & DEEP LEARNING CONNECTION")
    print("""
1. Support Vector Machines (SVM):
   - The goal of SVM is to find the hyperplane (w, b) that maximizes the minimum
     perpendicular distance: gamma = min_i (y_i * (w . x_i - b)) / ||w||.

2. Logistic Regression:
   - Evaluates probability P(y = 1 | x) = sigma(w . x - b) = 1 / (1 + exp(-(w . x - b))).
   - When score = 0, P(y = 1 | x) = 0.5 (maximum uncertainty along the decision boundary).

3. Artificial Neural Network (Dense Layer):
   - Each neuron computes z = w . x + b.
   - The hyperplane w . x = -b defines the activation threshold in feature space.
""")


if __name__ == "__main__":
    main()
