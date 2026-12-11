# Q25: Solve, Don't Invert

- **Source:** Linear Algebra · Practice Questions · Sessions 1–7 (`LA_Practice_Questions_S1-7_8TH DEC_ V 0.1.pdf`)
- **Session:** Session 6
- **Question Type:** Multiple Correct MCQ
- **Answer Type:** Select ALL that apply.

## Problem Statement

We must solve Ax = b for the same square matrix A with many different right-hand sides b.

## Options

- **(A)** np.linalg.solve(A, b) factorises A internally and never forms the inverse.
- **(B)** The LU factors can be reused even if A changes.
- **(C)** Because L and U are triangular, each of the two solves is just substitution, with no new elimination.
- **(D)** Factor A = LU once, then each new b needs only a forward and a back substitution.
- **(E)** Computing the inverse of A and multiplying is the recommended way to solve Ax = b.
