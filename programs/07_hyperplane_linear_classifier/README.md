# 📁 Program: `07_hyperplane_linear_classifier`

> **Curriculum Mapping:** Maths Class 03: Decision Hyperplanes & SVM Foundations  
> **Source Language:** `PYTHON`  
> **Source File:** [`07_hyperplane_linear_classifier.py`](./07_hyperplane_linear_classifier.py)  
> **Visual Execution Image:** [`execution_flow.png`](./execution_flow.png)

---

## 🎯 1. Problem Statement & Scaler Context
Construct a separating hyperplane decision boundary w . x = b, compute signed perpendicular margins, and classify points into +1 / -1 half-spaces.

This program represents a core curricular milestone in **Term 2**. Master this implementation from first principles to ensure complete fluency for Scaler lab assessments, competitive benchmarks, and technical interviews.

---

## 🔄 2. Step-by-Step Execution Flow


```mermaid
graph TD
    A["Weight vector w and Bias b"] --> B["Hyperplane Boundary: w . x - b = 0"]
    C["Query point x_0"] --> D["Compute Signed Distance: (w . x_0 - b) / ||w||"]
    D --> E{"Is w . x_0 - b > 0?"}
    E -- Yes --> F["Predict +1 (Positive Half-space / Admitted / Spam)"]
    E -- No --> G["Predict -1 (Negative Half-space / Rejected / Ham)"]
```


### Execution Invariants:
- **Time Complexity:** `O(D) per classification prediction`
- **Auxiliary Space Complexity:** `O(D) to store weight vector w`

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

```

---

## ⚠️ 5. Scaler Exam Traps & Interview Gotchas

- **Trap 1:** Perpendicularity of normal vector: Normal vector w is ALWAYS orthogonal to any vector lying inside the hyperplane plane.
- **Trap 2:** Geometric margin vs Algebraic margin: The algebraic margin is w.x - b. The true geometric distance in Euclidean space requires dividing by ||w||_2.
- **Trap 3:** Foundation of Perceptron & SVM: The artificial neuron equation y = sign(w.x + b) is simply a hyperplane separating high-dimensional feature space.

---

## 🚀 6. How to Run Locally

### Compile & Execute:
```bash
python 07_hyperplane_linear_classifier.py
```
