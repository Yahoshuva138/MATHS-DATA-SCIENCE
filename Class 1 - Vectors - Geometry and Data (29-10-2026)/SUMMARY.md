# Class 01 Summary: Vectors: Geometry and Data
**Module**: Vectors and Matrices (Module 1, Session 1)  
**Track**: Mathematics for Data Science / Linear Algebra  
**Instructor**: Dr. Priyanshi Sinha (Scaler School of Technology)  
**Reference Video**: `Vectors_Geometry_and_Data_-_Class_Scaler_Academy.mp4`  

---

## 1. Executive Summary & The Core Narrative
Why does Linear Algebra run modern AI?
- **Images**: 2D/3D matrices of pixel brightnesses ($H \times W \times C$).
- **Tabular Data**: Rows are observation vectors, columns are feature vectors.
- **Natural Language**: High-dimensional semantic embedding vectors (e.g., 1536-dimensional vectors for GPT models).
- **Neural Networks**: Affine transformations parameterized by weights and biases: $y = Wx + b$.

This class establishes the dual nature of vectors:
1. **Geometric View**: Directed arrows in Euclidean space endowed with magnitude and direction (translation-invariant displacement).
2. **Data Science View**: Ordered lists of real numbers ($x \in \mathbb{R}^n$) representing features of an entity.

---

## 2. The Hierarchy of Vector Combinations
A central theme of the course is distinguishing how vectors combine. Given points/vectors and scalar weights:

```mermaid
graph TD
    subgraph COMBINATIONS ["Hierarchy of Vector Combinations"]
        LC["Linear Combination<br/>w = c1*v1 + c2*v2 + ... + ck*vk<br/>Weights: Any real numbers (no constraints)<br/>Geometry: Spans entire subspace / plane"]
        
        AC["Affine Combination<br/>w = c1*v1 + c2*v2 + ... + ck*vk<br/>Constraint: Sum of weights = 1<br/>Geometry: Spans infinite line through endpoints"]
        
        CC["Convex Combination<br/>w = c1*v1 + c2*v2 + ... + ck*vk<br/>Constraints: Sum of weights = 1 AND all weights >= 0<br/>Geometry: Bounded line segment / convex polygon"]
        
        CC -->|Is a subset of| AC
        AC -->|Is a subset of| LC
    end
```

$$\mathbf{\text{Convex Combination}} \subset \mathbf{\text{Affine Combination}} \subset \mathbf{\text{Linear Combination}}$$

---

## 3. Measuring Vectors: Norms and Distances
- **$L_2$ Norm (Euclidean / Straight-Line Length)**:
  $$\|x\|_2 = \sqrt{\sum_{i=1}^n x_i^2}$$
- **$L_1$ Norm (Manhattan / Taxicab Length)**:
  $$\|x\|_1 = \sum_{i=1}^n |x_i|$$
- **Distance**: The norm of the difference vector: $d(u, v) = \|u - v\|$.
- **Unit Vector**: Normalization preserves direction while fixing length to 1:
  $$\hat{x} = \frac{x}{\|x\|_2}$$

---

## 4. NumPy Vectorization
- Python lists store pointers to heap-allocated objects; loops incur interpreter overhead.
- NumPy arrays store contiguous C-style blocks; vectorized operations leverage CPU **SIMD (Single Instruction, Multiple Data)** instructions.
- Benchmarking shows vector addition on $10^6$ elements runs $\approx 50\times$--$100\times$ faster in NumPy than Python loops!
