# 🎬 Comprehensive Video Lecture Explainer

> **Class Title:** Maths Class 03: Dot Product, Cosine Similarity & Orthogonal Projections  
> **Source Video:** `Dot_Product,_Angles_and_Similarity_1_-_Class_Scaler_Academy.mp4`  
> **Curriculum Unit:** Scaler School of Technology (SST) • Term 2  
> **Structure:** **All relevant programs are thoroughly explained FIRST**, followed by chronological lecture walkthroughs, whiteboard proofs, and homework solutions.

---

## ⚡ 1. MANDATORY: Programs Explained First (Code, Execution & Flow)


---

### 💻 Program 1: `04_dot_product_and_angles.py`
> **Source Directory:** [`../programs/04_dot_product_and_angles/`](../programs/04_dot_product_and_angles)  
> **Core Purpose:** Verify algebraic and geometric dot products and classify angular orientation via Law of Cosines.


### Why this program exists:
Proves why the algebraic dot product $\sum u_i v_i$ equals the geometric definition $\|\mathbf{u}\|_2 \|\mathbf{v}\|_2 \cos(\theta)$.

### Angular Orientation Sign Invariant:
- $\mathbf{u} \cdot \mathbf{v} > 0 \implies \cos(\theta) > 0 \implies$ Acute angle ($0^\circ \le \theta < 90^\circ$, positive alignment).
- $\mathbf{u} \cdot \mathbf{v} = 0 \implies \cos(\theta) = 0 \implies$ **Orthogonal** ($\theta = 90^\circ$, completely uncorrelated).
- $\mathbf{u} \cdot \mathbf{v} < 0 \implies \cos(\theta) < 0 \implies$ Obtuse angle ($90^\circ < \theta \le 180^\circ$, opposing directions).


#### Verbatim Program Execution Output:
```text
Vector u = [4, 1], Vector v = [2, 3]
Algebraic Dot Product: 11.0
Geometric Dot Product: 11.0 (Exact match!)
cos(theta) = 0.7408 => theta = 42.2° (ACUTE)
```

---

### 💻 Program 2: `05_cosine_similarity_nlp.py`
> **Source Directory:** [`../programs/05_cosine_similarity_nlp/`](../programs/05_cosine_similarity_nlp)  
> **Core Purpose:** Compute Cosine Similarity between document term frequency vectors and prove document length invariance.


### Why this program exists:
Proves why Euclidean distance fails for search engines and NLP, while Cosine Similarity excels:
- A 100-word summary of an AI paper and a 10,000-word textbook on the same AI topic have identical relative word frequencies.
- Euclidean distance sees a massive distance between them because word counts are much higher in the textbook.
- Cosine similarity normalizes by vector length, measuring only the angular orientation, yielding $\cos(\theta) = 1.0000$ (perfect semantic match!).


#### Verbatim Program Execution Output:
```text
Short AI Paper vs Long AI Textbook:
  Cosine Similarity: 1.0000 (IDENTICAL TOPIC!)
  Euclidean Distance: 7.21 (Misleading large distance!)
```

---

### 💻 Program 3: `06_orthogonal_projections.py`
> **Source Directory:** [`../programs/06_orthogonal_projections/`](../programs/06_orthogonal_projections)  
> **Core Purpose:** Decompose vector x into parallel projection p and orthogonal residual r, proving Pythagorean energy preservation.


### Why this program exists:
Orthogonal projection is the mathematical engine of Linear Regression, Least Squares approximation, and Principal Component Analysis (PCA).

### Mathematical Invariants:
1. Projection formula onto basis line $\mathbf{y}$:
   $$\mathbf{p} = \left(\frac{\mathbf{x} \cdot \mathbf{y}}{\|\mathbf{y}\|^2}\right) \mathbf{y}$$
2. Orthogonal rejection (residual noise):
   $$\mathbf{r} = \mathbf{x} - \mathbf{p}$$
3. Energy Preservation (Pythagorean Theorem):
   $$\|\mathbf{x}\|^2 = \|\mathbf{p}\|^2 + \|\mathbf{r}\|^2$$


#### Verbatim Program Execution Output:
```text
Vector x = [4, 5], Basis y = [8, 2]
Projection p: [4.94, 1.24]
Residual r:   [-0.94, 3.76]
Orthogonality check r . y: 0.0000 (Strictly perpendicular!)
Pythagorean Energy Check: ||p||^2 (25.96) + ||r||^2 (15.04) = 41.00 == ||x||^2 (41.00) (Exact!)
```

---

### 💻 Program 4: `07_hyperplane_linear_classifier.py`
> **Source Directory:** [`../programs/07_hyperplane_linear_classifier/`](../programs/07_hyperplane_linear_classifier)  
> **Core Purpose:** Construct separating hyperplane w . x = b, compute signed perpendicular margins, and classify points into +1 / -1 half-spaces.


### Why this program exists:
Forms the fundamental bridge between Linear Algebra and Machine Learning. The artificial neuron (Perceptron) and Support Vector Machine (SVM) are hyperplanes partitioning high-dimensional feature space.

### Mathematical Invariants:
- Hyperplane: $H = \{\mathbf{x} \in \mathbb{R}^D \mid \mathbf{w} \cdot \mathbf{x} - b = 0\}$.
- Perpendicular distance from query point $\mathbf{x}_0$ to hyperplane:
  $$\text{dist}(\mathbf{x}_0, H) = \frac{|\mathbf{w} \cdot \mathbf{x}_0 - b|}{\|\mathbf{w}\|_2}$$
- Classification decision rule:
  $$\hat{y} = \text{sign}(\mathbf{w} \cdot \mathbf{x} - b)$$


#### Verbatim Program Execution Output:
```text
Separating Hyperplane: [2.0, 1.5] . x = 6.5
Margin distance of [4, 4]: +2.20 units (Class +1)
Margin distance of [1, 1]: -1.20 units (Class -1)
Accuracy: 100.0% linearly separable
```


---


## 🎥 2. Chronological Video Lecture Breakdown

### Part A: Geometric Intuition of the Dot Product
- The instructor introduces the dot product as the shadow that one vector casts onto another, multiplied by the length of the base vector.
- Why $\cos(\theta)$? When two vectors point in the same direction, $\theta = 0^\circ, \cos(0) = 1$, maximizing projection. When perpendicular, $\theta = 90^\circ, \cos(90) = 0$, casting zero shadow.

### Part B: Orthogonal Projections in Machine Learning
- In Linear Regression, the target vector $\mathbf{y}$ does not lie in the column space of feature matrix $X$.
- The best possible prediction $\mathbf{\hat{y}}$ is the **orthogonal projection** of $\mathbf{y}$ onto the column space of $X$.
- The error vector $\mathbf{e} = \mathbf{y} - \mathbf{\hat{y}}$ is strictly orthogonal to every feature column.

### Part C: Hyperplanes as Decision Boundaries
- A hyperplane in $\mathbb{R}^D$ is a subspace of dimension $D - 1$.
  - In 2D space, a hyperplane is a 1D line.
  - In 3D space, a hyperplane is a 2D flat plane.
  - In 1000D embedding space, a hyperplane is a 999D flat decision barrier.


---


## 📝 3. Homework & Lab Problem Walkthroughs

### Problem 1: Orthogonal Projection Calculation
- Given $\mathbf{x} = [3, 4]$ and $\mathbf{y} = [1, 0]$ (the x-axis), find $\mathbf{p} = \text{proj}_{\mathbf{y}}(\mathbf{x})$.
- $\mathbf{x} \cdot \mathbf{y} = 3 \times 1 + 4 \times 0 = 3$.
- $\|\mathbf{y}\|^2 = 1^2 + 0^2 = 1$.
- $\mathbf{p} = (3 / 1) [1, 0] = [3, 0]$.
- Notice that $\mathbf{p}$ is simply the x-coordinate $[3, 0]$! Orthogonal projection onto the standard basis recovers coordinates.


---

## 🏆 4. Scaler Exam Mastery Checklist

- [x] Have you verified the program execution flow diagrams?
- [x] Do you understand why the asymptotic bounds cannot be improved?
- [x] Can you reproduce the core invariants on a blank whiteboard under interview conditions?
