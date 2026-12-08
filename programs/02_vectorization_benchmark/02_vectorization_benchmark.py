"""
=============================================================================
Module: Mathematics for Data Science - Linear Algebra
Topic: Vectorization vs Iterative Loops Benchmark (Python Lists vs NumPy SIMD)
File: 02_vectorization_benchmark.py
=============================================================================
Key Concepts:
1. Pure Python lists store pointers to heap-allocated PyObject instances.
   Each arithmetic operation involves dynamic type dispatch and cache misses.
2. NumPy arrays (ndarray) store raw, contiguous C-buffers in flat memory.
3. Modern CPUs execute vectorized instructions (AVX2 / AVX-512 / NEON) operating
   on multiple 32-bit/64-bit floats per clock cycle (Single Instruction, Multiple Data).
4. Demonstrates why data science & machine learning libraries use NumPy/C++ backends.
=============================================================================
"""

import time
import numpy as np


def print_section(title: str) -> None:
    print(f"\n{'=' * 75}\n  {title}\n{'=' * 75}")


def benchmark_vector_addition(size: int = 1_000_000) -> tuple[float, float, float]:
    """Benchmarks pure Python loop vs NumPy vector addition."""
    # Data preparation
    py_list_a = [float(i) for i in range(size)]
    py_list_b = [float(2 * i) for i in range(size)]

    np_arr_a = np.array(py_list_a, dtype=np.float64)
    np_arr_b = np.array(py_list_b, dtype=np.float64)

    # 1. Pure Python Loop
    t0 = time.perf_counter()
    py_res = [py_list_a[i] + py_list_b[i] for i in range(size)]
    t1 = time.perf_counter()
    py_time = t1 - t0

    # 2. NumPy SIMD Vector Addition
    t0 = time.perf_counter()
    np_res = np_arr_a + np_arr_b
    t1 = time.perf_counter()
    np_time = t1 - t0

    speedup = py_time / np_time if np_time > 0 else float("inf")
    return py_time, np_time, speedup


def benchmark_dot_product(size: int = 1_000_000) -> tuple[float, float, float]:
    """Benchmarks pure Python loop vs NumPy vector dot product."""
    py_list_a = [float(i % 100) for i in range(size)]
    py_list_b = [float((i + 1) % 100) for i in range(size)]

    np_arr_a = np.array(py_list_a, dtype=np.float64)
    np_arr_b = np.array(py_list_b, dtype=np.float64)

    # 1. Pure Python Dot Product
    t0 = time.perf_counter()
    py_dot = 0.0
    for i in range(size):
        py_dot += py_list_a[i] * py_list_b[i]
    t1 = time.perf_counter()
    py_time = t1 - t0

    # 2. NumPy Vectorized Dot Product
    t0 = time.perf_counter()
    np_dot = np.dot(np_arr_a, np_arr_b)
    t1 = time.perf_counter()
    np_time = t1 - t0

    # Verification of correctness
    assert np.isclose(py_dot, np_dot, rtol=1e-5), "Mismatch in dot product results!"

    speedup = py_time / np_time if np_time > 0 else float("inf")
    return py_time, np_time, speedup


def main():
    VECTOR_SIZE = 1_000_000
    print_section(f"BENCHMARK: PYTHON LISTS VS NUMPY C-ARRAYS (N = {VECTOR_SIZE:,})")

    print(f"Running benchmarks on {VECTOR_SIZE:,} elements...")

    # 1. Addition Benchmark
    py_add_time, np_add_time, add_speedup = benchmark_vector_addition(VECTOR_SIZE)
    print("\n--- [Experiment 1: Vector Addition c = a + b] ---")
    print(f"  Pure Python List Comprehension: {py_add_time * 1000:8.2f} ms")
    print(f"  NumPy Contiguous SIMD Vector:   {np_add_time * 1000:8.2f} ms")
    print(f"  => NumPy Speedup Factor:        {add_speedup:8.1f}x FASTER")

    # 2. Dot Product Benchmark
    py_dot_time, np_dot_time, dot_speedup = benchmark_dot_product(VECTOR_SIZE)
    print("\n--- [Experiment 2: Vector Dot Product s = dot(a, b)] ---")
    print(f"  Pure Python Iterative Loop:     {py_dot_time * 1000:8.2f} ms")
    print(f"  NumPy BLAS / SIMD Dot Product:  {np_dot_time * 1000:8.2f} ms")
    print(f"  => NumPy Speedup Factor:        {dot_speedup:8.1f}x FASTER")

    print_section("WHY NUMPY DOMINATES: ARCHITECTURAL EXPLANATION")
    print("""
1. Pointer Overhead & Indirection:
   - Python List: An array of pointers (8 bytes each) pointing to arbitrary heap
     locations where individual PyObject float structs (24 bytes each) reside.
     Total memory: ~32 bytes per element. CPU cache misses on almost every fetch.
   - NumPy ndarray: A single contiguous block of 8-byte IEEE 754 double-precision
     floats in memory. Total memory: 8 bytes per element (4x memory reduction).

2. Hardware Cache Utilization:
   - Modern L1/L2 caches fetch 64-byte cache lines. A single fetch brings 8 contiguous
     floats directly into CPU cache registers.

3. SIMD (Single Instruction, Multiple Data):
   - Vector registers (e.g. Intel AVX2 256-bit or AVX-512) load 4 to 8 doubles and
     multiply-add them in a single clock cycle.
   - Eliminates Python's dynamic type checking, frame allocation, and GIL polling loops.
""")


if __name__ == "__main__":
    main()
