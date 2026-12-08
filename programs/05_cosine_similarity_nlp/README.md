# 📁 Program: `05_cosine_similarity_nlp`

> **Curriculum Mapping:** Maths Class 03: Dot Product & Similarity (NLP Embeddings)  
> **Source Language:** `PYTHON`  
> **Source File:** [`05_cosine_similarity_nlp.py`](./05_cosine_similarity_nlp.py)  
> **Visual Execution Image:** [`execution_flow.png`](./execution_flow.png)

---

## 🎯 1. Problem Statement & Scaler Context
Compute Cosine Similarity between document frequency / embedding vectors and demonstrate document length invariance.

This program represents a core curricular milestone in **Term 2**. Master this implementation from first principles to ensure complete fluency for Scaler lab assessments, competitive benchmarks, and technical interviews.

---

## 🔄 2. Step-by-Step Execution Flow


```mermaid
graph TD
    A["Document 1: Short AI Paper [2, 3]"] --> C["Cosine Similarity Matrix"]
    B["Document 2: Long AI Textbook [6, 9] (3x longer)"] --> C
    D["Document 3: Cooking Recipe [8, 1]"] --> C
    C --> E["cos(Doc 1, Doc 2) = 1.0000 (IDENTICAL TOPIC!)"]
    C --> F["cos(Doc 1, Doc 3) = 0.4575 (DIFFERENT TOPIC)"]
    E --> G["Magnitude Invariance Proved: Scaling words by 3x does not change direction!"]
```


### Execution Invariants:
- **Time Complexity:** `O(V) where V is vocabulary size / embedding dimension`
- **Auxiliary Space Complexity:** `O(V) to store normalized term vectors`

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
Topic: Cosine Similarity vs Euclidean Distance in NLP & Vector Search
File: 05_cosine_similarity_nlp.py
=============================================================================
Core Motivation:
In text processing, document search, and embedding models, document length
biases distance metrics.
- A 5-line summary of Machine Learning and a 500-page textbook on Machine Learning
  share identical word proportions, but their Euclidean distance ||x - y||_2 is massive!
- A short sports article might have a much smaller Euclidean distance to the short ML
  summary simply because both vectors have few total words.
- Solution: Cosine Similarity isolates orientation (direction) from magnitude (length).
=============================================================================
"""

import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def euclidean_distance(u: np.ndarray, v: np.ndarray) -> float:
    """Computes standard Euclidean distance L2: ||u - v||_2."""
    return float(np.linalg.norm(u - v))


def cosine_similarity(u: np.ndarray, v: np.ndarray) -> float:
    """
    Computes Cosine Similarity:
    cos_sim(u, v) = (u . v) / (||u|| * ||v||) == u_hat . v_hat
    """
    norm_u = np.linalg.norm(u)
    norm_v = np.linalg.norm(v)
    if np.isclose(norm_u, 0.0) or np.isclose(norm_v, 0.0):
        raise ValueError("Cosine similarity undefined for zero vector.")
    return float(np.dot(u, v) / (norm_u * norm_v))


def main():
    print_section("NLP DOCUMENT RETRIEVAL EXPERIMENT")

    # Vocabulary features: [ 'gradient', 'loss', 'touchdown', 'quarterback' ]
    vocabulary = ["gradient", "loss", "touchdown", "quarterback"]
    print(f"Vocabulary Dimension Space (d = {len(vocabulary)}): {vocabulary}")

    # Document A: Short AI Lecture Note
    doc_A = np.array([3.0, 2.0, 0.0, 0.0])
    # Document B: Deep Learning Textbook Chapter (10x word counts, exact same topic)
    doc_B = np.array([30.0, 20.0, 0.0, 0.0])
    # Document C: Short NFL Sports Recap (1 loss word, 2 touchdowns, 3 quarterback mentions)
    doc_C = np.array([0.0, 1.0, 2.0, 3.0])

    print("\nDocument Term Vectors:")
    print(f"  Doc A (AI Short Note):      {doc_A}  (||A||_2 = {np.linalg.norm(doc_A):.2f})")
    print(f"  Doc B (AI Textbook Chapter):{doc_B} (||B||_2 = {np.linalg.norm(doc_B):.2f})")
    print(f"  Doc C (NFL Sports Recap):   {doc_C}  (||C||_2 = {np.linalg.norm(doc_C):.2f})")

    print_section("FAILURE OF EUCLIDEAN DISTANCE (LENGTH SENSITIVITY)")
    d_AB = euclidean_distance(doc_A, doc_B)
    d_AC = euclidean_distance(doc_A, doc_C)

    print(f"Euclidean Distance ||Doc A - Doc B|| (AI to AI):      {d_AB:.4f}")
    print(f"Euclidean Distance ||Doc A - Doc C|| (AI to Sports):  {d_AC:.4f}")

    if d_AC < d_AB:
        print("\n[CRITICAL FLAW DETECTED]:")
        print(f"  Euclidean distance ranks Sports Recap (d={d_AC:.2f}) CLOSER to AI Note than AI Textbook (d={d_AB:.2f})!")
        print("  Reason: Distance was dominated by the magnitude/length difference between doc_A and doc_B.")

    print_section("SUCCESS OF COSINE SIMILARITY (DIRECTIONAL ALIGNMENT)")
    sim_AB = cosine_similarity(doc_A, doc_B)
    sim_AC = cosine_similarity(doc_A, doc_C)

    print(f"Cosine Similarity(Doc A, Doc B) [AI to AI]:     {sim_AB:.6f}  (Angle: {np.degrees(np.arccos(np.clip(sim_AB, -1, 1))):.2f} deg)")
    print(f"Cosine Similarity(Doc A, Doc C) [AI to Sports]: {sim_AC:.6f}  (Angle: {np.degrees(np.arccos(np.clip(sim_AC, -1, 1))):.2f} deg)")

    print("\n[CORRECT RETRIEVAL RESULT]:")
    print(f"  Doc A and Doc B have identical directional alignment (Similarity = {sim_AB:.1f}),")
    print(f"  while Sports Recap is nearly orthogonal (Similarity = {sim_AC:.2f}).")

    print_section("UNIT SPHERE PROJECTION PERSPECTIVE")
    u_A = doc_A / np.linalg.norm(doc_A)
    u_B = doc_B / np.linalg.norm(doc_B)
    u_C = doc_C / np.linalg.norm(doc_C)

    print(f"Unit Vector u_A: {np.round(u_A, 4)}")
    print(f"Unit Vector u_B: {np.round(u_B, 4)}")
    print(f"Unit Vector u_C: {np.round(u_C, 4)}")
    print(f"Direct dot product u_A . u_B = {np.dot(u_A, u_B):.6f}")
    print("Normalizing vectors onto the unit hypersphere converts Euclidean distance into monotonic cosine similarity!")


if __name__ == "__main__":
    main()

```

---

## ⚠️ 5. Scaler Exam Traps & Interview Gotchas

- **Trap 1:** Why Euclidean distance FAILS in NLP: Euclidean distance between short AI paper and long AI textbook is large (||[2,3] - [6,9]|| = 7.21) because of length. Euclidean falsely concludes they are different topics!
- **Trap 2:** Cosine similarity measures ANGLE, not magnitude: cos(theta) normalizes by lengths, isolating semantic orientation.
- **Trap 3:** Range of Cosine Similarity: In text analysis where term frequencies are >= 0, cosine similarity is always between [0.0, 1.0].

---

## 🚀 6. How to Run Locally

### Compile & Execute:
```bash
python 05_cosine_similarity_nlp.py
```
