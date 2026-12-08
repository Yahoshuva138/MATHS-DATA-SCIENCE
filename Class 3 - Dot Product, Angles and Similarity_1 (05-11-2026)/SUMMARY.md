# Class 03 Summary: Dot Product, Angles and Similarity
**Module**: Vectors and Matrices (Module 1, Session 2)  
**Track**: Mathematics for Data Science / Linear Algebra  
**Instructor**: Dr. Priyanshi Sinha (Scaler School of Technology)  
**Reference Video**: `Dot_Product,_Angles_and_Similarity_1_-_Class_Scaler_Academy.mp4`  

---

## 1. Executive Summary & The Core Narrative
The **Dot Product** is the single most ubiquitous mathematical operation in Artificial Intelligence. Every artificial neuron ($y = \sigma(w \cdot x + b)$), every multi-head attention mechanism in Transformers ($QK^T / \sqrt{d_k}$), and every vector retrieval database (Pinecone, Milvus, Chroma) relies fundamentally on dot products.

The lecture synthesizes the dot product into **Three Interconnected Perspectives**:
1. **Algebraic View**: Element-wise multiplication of matching coordinates followed by summation ($x \cdot y = \sum x_i y_i$).
2. **Geometric View**: Product of vector lengths scaled by their angular alignment ($x \cdot y = \|x\| \|y\| \cos \theta$).
3. **Projection View**: The signed length of $x$'s shadow cast onto the line of $y$, scaled by the length of $y$.

---

## 2. The Orthogonal Projection Architecture
Any vector $x$ can be decomposed into two mutually orthogonal components relative to a reference vector $y$:
$$x = p + r$$
where $p$ is parallel to $y$ ($p \parallel y$), and $r$ is orthogonal to $y$ ($r \perp y$).

```mermaid
graph TD
    subgraph DECOMPOSITION ["Vector Decomposition: x = p + r"]
        X["Input Vector x"] --> P["Projection Vector p = c * y<br/>c = (x . y) / (y . y)<br/>(Component along y)"]
        X --> R["Residual Vector r = x - p<br/>(Component perpendicular to y)"]
        
        P --> OrthoCheck["Orthogonality Guarantee:<br/>r . y = 0"]
        R --> OrthoCheck
        
        OrthoCheck --> Pyth["Pythagorean Theorem Holds:<br/>||x||^2 = ||p||^2 + ||r||^2"]
    end
```

---

## 3. Cosine Similarity vs. Euclidean Distance in Data Science
- **Euclidean Distance** measures spatial distance between vector endpoints. It is heavily biased by vector magnitude. For document comparison, a short summary and a long exhaustive book on the same topic will have a huge Euclidean distance simply because word counts in the book are larger!
- **Cosine Similarity** normalizes vectors to unit length ($\hat{x} \cdot \hat{y}$), discarding magnitude and measuring purely directional alignment:
  $$\text{sim}_{\cos}(x, y) = \frac{x \cdot y}{\|x\| \|y\|} = \cos \theta \in [-1, 1]$$
  It accurately recognizes that the short summary and the book are semantically identical ($\cos \theta \approx 1$).

---

## 4. Hyperplanes & The Foundation of Neural Classifiers
- An $n$-dimensional hyperplane is defined by $\{x \in \mathbb{R}^n : w \cdot x = b\}$.
- Vector $w$ is the normal vector orthogonal to the decision boundary.
- An artificial neuron computes $y = f(w \cdot x + b)$, acting as a linear classifier separating space into $w \cdot x > b$ and $w \cdot x < b$.
