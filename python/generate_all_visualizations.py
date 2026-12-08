"""
=============================================================================
Module: Visualization Generator for IPS and Mathematics for Data Science
File: generate_all_visualizations.py
=============================================================================
Generates 8 high-resolution publication-quality PNG diagrams:
  - 3 Diagrams for IPS (Factor pairs hyperbola, Moore's trace, JVM memory layout)
  - 5 Diagrams for Maths for Data Science (Vector combinations span, SIMD benchmark,
    Cosine similarity document space, Orthogonal projection, Hyperplane classifier)
=============================================================================
"""

import os
import numpy as np
import matplotlib
matplotlib.use("Agg")  # Non-interactive headless backend
import matplotlib.pyplot as plt
import matplotlib.patches as patches

# Output Directories
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MATH_IMG_DIR = os.path.join(BASE_DIR, "images")
IPS_IMG_DIR = None  # Optional: pass --ips <dir> to also generate IPS diagrams

os.makedirs(MATH_IMG_DIR, exist_ok=True)

# Styling Defaults
plt.rcParams["font.sans-serif"] = "DejaVu Sans"
plt.rcParams["font.size"] = 11
plt.rcParams["axes.titlesize"] = 14
plt.rcParams["axes.labelsize"] = 12


# =============================================================================
# 1. IPS: Factor Pairs on Hyperbola (N = 36)
# =============================================================================
def plot_factor_pairs():
    fig, ax = plt.subplots(figsize=(8, 6), dpi=300)
    N = 36
    sqrt_N = int(np.sqrt(N))

    a_vals = np.linspace(0.8, 38, 500)
    b_vals = N / a_vals

    ax.plot(a_vals, b_vals, color="#1f77b4", linewidth=2.5, label=r"Hyperbola: $a \times b = 36$")
    ax.axvline(x=sqrt_N, color="#d62728", linestyle="--", linewidth=1.8, label=r"$\sqrt{N} = 6$ Boundary")

    # Shaded search region
    ax.axvspan(0, sqrt_N, color="#2ca02c", alpha=0.15, label=r"Search Range $a \leq \sqrt{N}$ ($O(\sqrt{N})$ iterations)")
    ax.axvspan(sqrt_N, 40, color="#7f7f7f", alpha=0.08, label=r"Redundant Duplicate Region ($a > \sqrt{N}$)")

    # Discrete integer factor pairs
    factors = [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
    for a, b in factors:
        ax.plot(a, b, "o", color="#2ca02c", markersize=9, zorder=5)
        ax.annotate(f"({a}, {b})", (a, b), textcoords="offset points", xytext=(8, 6),
                    fontweight="bold", color="#1b5e20", fontsize=10)
        # Duplicate pairs
        if a != b:
            ax.plot(b, a, "s", color="#e65100", markersize=7, zorder=5)
            ax.annotate(f"({b}, {a})", (b, a), textcoords="offset points", xytext=(8, -12),
                        color="#b71c1c", fontsize=9, fontstyle="italic")

    ax.set_xlim(0, 38)
    ax.set_ylim(0, 38)
    ax.set_xlabel("First Factor $a$ (Loop Index)", fontweight="bold")
    ax.set_ylabel(r"Paired Factor $b = N / a$", fontweight="bold")
    ax.set_title(r"Factor Pairing Symmetry on $a \times b = 36$ ($O(\sqrt{N})$ Proof)", pad=12, fontweight="bold")
    ax.grid(True, linestyle=":", alpha=0.6)
    ax.legend(loc="upper right", framealpha=0.95)

    out_path = os.path.join(IPS_IMG_DIR, "01_factor_pairs_plot.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 2. IPS: Moore's Voting Algorithm Trace
# =============================================================================
def plot_moores_trace():
    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(11, 7), dpi=300, sharex=True, gridspec_kw={'height_ratios': [2, 1]})
    
    arr = [7, 7, 5, 7, 5, 1, 5, 7, 5, 5, 7, 7, 5, 7, 7]
    n = len(arr)
    
    candidates = []
    counts = []
    c_cand = None
    c_cnt = 0
    
    for x in arr:
        if c_cnt == 0:
            c_cand = x
            c_cnt = 1
        elif c_cand == x:
            c_cnt += 1
        else:
            c_cnt -= 1
        candidates.append(c_cand)
        counts.append(c_cnt)

    indices = list(range(n))
    
    # Ax1: Count Evolution
    ax1.plot(indices, counts, marker="o", color="#0288d1", linewidth=2.5, markersize=8, label="Moore's Counter ($c$)")
    ax1.axhline(0, color="gray", linestyle="--", alpha=0.7)
    
    for i in indices:
        ax1.annotate(f"cand={candidates[i]}", (i, counts[i]), textcoords="offset points", 
                     xytext=(0, 10), ha="center", fontsize=8.5, fontweight="bold",
                     bbox=dict(boxstyle="round,pad=0.2", facecolor="#e1f5fe", edgecolor="#0288d1", alpha=0.8))
        
    ax1.set_ylabel("Vote Counter ($c$)", fontweight="bold")
    ax1.set_title("Moore's Voting Algorithm: Trace & Cancellation Dynamics ($O(N)$ Time, $O(1)$ Space)", fontweight="bold")
    ax1.grid(True, linestyle=":", alpha=0.6)
    ax1.legend(loc="upper left")
    
    # Ax2: Input Array Elements
    bar_colors = ["#4caf50" if x == 7 else "#ff9800" if x == 5 else "#e91e63" for x in arr]
    ax2.bar(indices, [1]*n, color=bar_colors, edgecolor="black", alpha=0.85)
    for i, val in enumerate(arr):
        ax2.text(i, 0.5, str(val), ha="center", va="center", color="white", fontweight="bold", fontsize=12)
        
    ax2.set_yticks([])
    ax2.set_xticks(indices)
    ax2.set_xticklabels([f"A[{i}]" for i in indices])
    ax2.set_xlabel("Array Index $i$", fontweight="bold")
    ax2.set_title("Input Stream Elements (Green: 7 (Majority), Orange: 5, Pink: 1)", fontsize=11)
    
    out_path = os.path.join(IPS_IMG_DIR, "02_moores_voting_trace.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 3. IPS: JVM Stack Frames vs Heap Memory Layout
# =============================================================================
def plot_jvm_memory_layout():
    fig, ax = plt.subplots(figsize=(10, 6), dpi=300)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7)
    ax.axis("off")

    # Title
    ax.text(5, 6.6, "JVM Memory Architecture: Call Stack vs Shared Heap", 
            ha="center", va="center", fontsize=14, fontweight="bold", color="#1a237e")

    # Stack Region (Left)
    stack_box = patches.FancyBboxPatch((0.5, 0.8), 3.8, 5.2, boxstyle="round,pad=0.2",
                                       facecolor="#e8eaf6", edgecolor="#3949ab", linewidth=2)
    ax.add_patch(stack_box)
    ax.text(2.4, 5.7, "CALL STACK (Thread-Local)", ha="center", va="center", fontweight="bold", color="#283593")

    # Frame 1: main()
    frame_main = patches.Rectangle((0.8, 1.2), 3.2, 1.9, facecolor="#c5cae9", edgecolor="#3f51b5", linewidth=1.5)
    ax.add_patch(frame_main)
    ax.text(2.4, 2.8, "Stack Frame: main()", ha="center", va="center", fontweight="bold", fontsize=10.5)
    ax.text(1.0, 2.3, "arr:  [0x4A1F] (Reference)", fontsize=9.5, family="monospace")
    ax.text(1.0, 1.8, "sum:  14       (Primitive int)", fontsize=9.5, family="monospace")
    ax.text(1.0, 1.4, "n:    3        (Primitive int)", fontsize=9.5, family="monospace")

    # Frame 2: modifyArray()
    frame_modify = patches.Rectangle((0.8, 3.4), 3.2, 1.9, facecolor="#c5cae9", edgecolor="#3f51b5", linewidth=1.5)
    ax.add_patch(frame_modify)
    ax.text(2.4, 5.0, "Stack Frame: modifyArray()", ha="center", va="center", fontweight="bold", fontsize=10.5)
    ax.text(1.0, 4.4, "a:        [0x4A1F] (Copy of ref)", fontsize=9.5, family="monospace")
    ax.text(1.0, 3.9, "newValue: 999      (Primitive int)", fontsize=9.5, family="monospace")

    # Heap Region (Right)
    heap_box = patches.FancyBboxPatch((5.5, 0.8), 4.0, 5.2, boxstyle="round,pad=0.2",
                                      facecolor="#fff3e0", edgecolor="#e65100", linewidth=2)
    ax.add_patch(heap_box)
    ax.text(7.5, 5.7, "HEAP MEMORY (Shared Objects)", ha="center", va="center", fontweight="bold", color="#bf360c")

    # Heap Array Object
    obj_box = patches.Rectangle((5.8, 2.4), 3.4, 2.3, facecolor="#ffe0b2", edgecolor="#f57c00", linewidth=1.8)
    ax.add_patch(obj_box)
    ax.text(7.5, 4.3, "int[] Object at Address 0x4A1F", ha="center", va="center", fontweight="bold", fontsize=10.5)
    
    # Array Elements
    cell1 = patches.Rectangle((6.1, 2.7), 0.8, 1.0, facecolor="#ffffff", edgecolor="black")
    cell2 = patches.Rectangle((7.1, 2.7), 0.8, 1.0, facecolor="#ffffff", edgecolor="black")
    cell3 = patches.Rectangle((8.1, 2.7), 0.8, 1.0, facecolor="#ffcc80", edgecolor="#d84315", linewidth=2)
    ax.add_patch(cell1); ax.add_patch(cell2); ax.add_patch(cell3)
    ax.text(6.5, 3.2, "10", ha="center", va="center", fontweight="bold")
    ax.text(7.5, 3.2, "20", ha="center", va="center", fontweight="bold")
    ax.text(8.5, 3.2, "999", ha="center", va="center", fontweight="bold", color="#b71c1c")
    ax.text(6.5, 2.5, "idx 0", ha="center", va="center", fontsize=8)
    ax.text(7.5, 2.5, "idx 1", ha="center", va="center", fontsize=8)
    ax.text(8.5, 2.5, "idx 2 (mutated)", ha="center", va="center", fontsize=8, color="#b71c1c")

    # Arrows from stack frames to heap object
    ax.annotate("", xy=(5.8, 3.8), xytext=(4.0, 4.4),
                arrowprops=dict(arrowstyle="->", color="#d84315", lw=2, mutation_scale=15))
    ax.annotate("", xy=(5.8, 3.2), xytext=(4.0, 2.3),
                arrowprops=dict(arrowstyle="->", color="#3949ab", lw=2, mutation_scale=15))

    # Clarification Banner at Bottom
    banner = patches.Rectangle((0.5, 0.1), 9.0, 0.55, facecolor="#e0f2f1", edgecolor="#00796b")
    ax.add_patch(banner)
    ax.text(5.0, 0.37, "Key Rule: Java is Strictly Pass-By-Value! Reference bits are copied on invocation.\nBoth pointers reference the exact same heap memory location (0x4A1F).", 
            ha="center", va="center", fontsize=9.5, fontweight="bold", color="#004d40")

    out_path = os.path.join(IPS_IMG_DIR, "03_call_stack_and_heap_layout.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 4. MATH: Vector Combinations Geometric Span
# =============================================================================
def plot_vector_combinations():
    fig, ax = plt.subplots(figsize=(8, 7), dpi=300)
    
    v1 = np.array([1.0, 2.0])
    v2 = np.array([4.0, 5.0])
    
    # 1. Linear Combination: 2D Plane
    ax.fill([-2, 7, 7, -2], [-2, -2, 8, 8], color="#e8f5e9", alpha=0.6, label=r"Linear Span (Entire $\mathbb{R}^2$ Plane)")

    # 2. Affine Combination: Line passing through v1 and v2
    line_t = np.linspace(-1.5, 2.2, 100)
    affine_pts = np.array([t * v1 + (1 - t) * v2 for t in line_t])
    ax.plot(affine_pts[:, 0], affine_pts[:, 1], color="#1976d2", linestyle="--", linewidth=2.5,
            label=r"Affine Line ($\sum \alpha_i = 1$)")

    # 3. Convex Combination: Segment between v1 and v2
    convex_t = np.linspace(0.0, 1.0, 100)
    convex_pts = np.array([t * v1 + (1 - t) * v2 for t in convex_t])
    ax.plot(convex_pts[:, 0], convex_pts[:, 1], color="#d32f2f", linewidth=5.0,
            label=r"Convex Segment ($\sum \alpha_i = 1, \alpha_i \geq 0$)")

    # Points v1, v2
    ax.plot(v1[0], v1[1], "o", color="black", markersize=9)
    ax.annotate(r"$v_1 = (1, 2)$", v1, textcoords="offset points", xytext=(-25, 10), fontweight="bold")
    ax.plot(v2[0], v2[1], "o", color="black", markersize=9)
    ax.annotate(r"$v_2 = (4, 5)$", v2, textcoords="offset points", xytext=(10, -5), fontweight="bold")

    # Origin
    ax.plot(0, 0, "kx", markersize=10, mew=2)
    ax.annotate("Origin (0,0)", (0, 0), textcoords="offset points", xytext=(8, -12), fontstyle="italic")

    ax.set_xlim(-1, 6)
    ax.set_ylim(-1, 7)
    ax.axhline(0, color="gray", linewidth=0.8)
    ax.axvline(0, color="gray", linewidth=0.8)
    ax.set_xlabel("$x_1$", fontweight="bold")
    ax.set_ylabel("$x_2$", fontweight="bold")
    ax.set_title(r"Combination Hierarchy: $\text{Convex} \subset \text{Affine} \subset \text{Linear}$", pad=12, fontweight="bold")
    ax.grid(True, linestyle=":", alpha=0.6)
    ax.legend(loc="lower right", framealpha=0.95)

    out_path = os.path.join(MATH_IMG_DIR, "01_vector_combinations_geometric_span.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 5. MATH: NumPy vs Pure Python Benchmark
# =============================================================================
def plot_simd_benchmark():
    fig, ax = plt.subplots(figsize=(8, 5.5), dpi=300)
    
    categories = ["Vector Addition\n($c = a + b$)", r"Vector Dot Product" "\n" r"($s = a \cdot b$)"]
    python_times = [73.07, 49.78]
    numpy_times = [3.15, 0.88]
    
    x = np.arange(len(categories))
    width = 0.35
    
    rects1 = ax.bar(x - width/2, python_times, width, label="Pure Python Loops", color="#ef5350", edgecolor="black")
    rects2 = ax.bar(x + width/2, numpy_times, width, label="NumPy C-SIMD / BLAS", color="#66bb6a", edgecolor="black")
    
    # Speedup tags
    ax.annotate("23.2x FASTER", xy=(x[0] + width/2, numpy_times[0]), xytext=(0, 15),
                textcoords="offset points", ha="center", fontweight="bold", color="#2e7d32",
                bbox=dict(boxstyle="round,pad=0.2", facecolor="#e8f5e9", edgecolor="#4caf50"))
    
    ax.annotate("56.6x FASTER", xy=(x[1] + width/2, numpy_times[1]), xytext=(0, 15),
                textcoords="offset points", ha="center", fontweight="bold", color="#2e7d32",
                bbox=dict(boxstyle="round,pad=0.2", facecolor="#e8f5e9", edgecolor="#4caf50"))

    # Value labels on top of bars
    for rect in rects1:
        h = rect.get_height()
        ax.annotate(f"{h:.1f} ms", xy=(rect.get_x() + rect.get_width()/2, h), xytext=(0, 3),
                    textcoords="offset points", ha="center", fontsize=9.5, fontweight="bold")
    for rect in rects2:
        h = rect.get_height()
        ax.annotate(f"{h:.2f} ms", xy=(rect.get_x() + rect.get_width()/2, h), xytext=(0, 3),
                    textcoords="offset points", ha="center", fontsize=9.5, fontweight="bold")

    ax.set_ylabel("Execution Time (milliseconds) - Lower is Better", fontweight="bold")
    ax.set_title(r"Vectorization Benchmark: Python Lists vs NumPy SIMD ($N = 10^6$ elements)", pad=14, fontweight="bold")
    ax.set_xticks(x)
    ax.set_xticklabels(categories, fontweight="bold")
    ax.set_ylim(0, 90)
    ax.grid(axis="y", linestyle=":", alpha=0.6)
    ax.legend(loc="upper right", framealpha=0.95)

    out_path = os.path.join(MATH_IMG_DIR, "02_numpy_vs_python_benchmark.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 6. MATH: Cosine Similarity vs Euclidean Distance in Document Space
# =============================================================================
def plot_cosine_similarity_space():
    fig, ax = plt.subplots(figsize=(8, 7), dpi=300)
    
    # 2D projection of Doc A, Doc B, Doc C
    u_A = np.array([3.0, 2.0])
    u_B = np.array([6.0, 4.0])   # Scaled down from 30,20 for visual clarity, identical direction
    u_C = np.array([0.5, 4.0])
    
    # Vectors
    ax.quiver(0, 0, u_A[0], u_A[1], angles='xy', scale_units='xy', scale=1, color="#1976d2", width=0.012, label="Doc A: AI Short Note")
    ax.quiver(0, 0, u_B[0], u_B[1], angles='xy', scale_units='xy', scale=1, color="#0d47a1", width=0.012, label="Doc B: AI Textbook (Same Topic)")
    ax.quiver(0, 0, u_C[0], u_C[1], angles='xy', scale_units='xy', scale=1, color="#d32f2f", width=0.012, label="Doc C: Sports Recap (Different Topic)")
    
    # Dashed unit circle arc
    theta = np.linspace(0, np.pi/2, 100)
    ax.plot(2.5 * np.cos(theta), 2.5 * np.sin(theta), linestyle=":", color="gray", label="Unit Hypersphere Projection")

    # Annotations
    ax.annotate("Cosine Angle $\\theta = 0^\\circ$\nSim(A, B) = 1.0 (Identical Direction!)", xy=(3.8, 2.4),
                xytext=(4.2, 1.2), textcoords="data",
                arrowprops=dict(arrowstyle="->", color="#1565c0", lw=1.5),
                bbox=dict(boxstyle="round,pad=0.3", facecolor="#e3f2fd", edgecolor="#1565c0"))

    ax.annotate("Euclidean Trap:\n$||A - C|| \\ll ||A - B||$\n(Flawed by doc length!)", xy=(1.5, 3.2),
                xytext=(2.2, 4.5), textcoords="data",
                arrowprops=dict(arrowstyle="->", color="#c62828", lw=1.5),
                bbox=dict(boxstyle="round,pad=0.3", facecolor="#ffebee", edgecolor="#c62828"))

    ax.set_xlim(-0.5, 7.5)
    ax.set_ylim(-0.5, 5.5)
    ax.set_xlabel("Term 1: 'gradient / loss' frequency", fontweight="bold")
    ax.set_ylabel("Term 2: 'touchdown / score' frequency", fontweight="bold")
    ax.set_title("Cosine Similarity vs Euclidean Distance in Vector Embeddings", pad=12, fontweight="bold")
    ax.grid(True, linestyle=":", alpha=0.6)
    ax.legend(loc="upper left", framealpha=0.95)

    out_path = os.path.join(MATH_IMG_DIR, "03_cosine_similarity_document_space.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 7. MATH: Orthogonal Projection Geometry
# =============================================================================
def plot_orthogonal_projection():
    fig, ax = plt.subplots(figsize=(8, 7), dpi=300)
    
    x = np.array([3.0, 4.0])
    y = np.array([5.0, 1.0])
    
    # Projection calculation
    c = np.dot(x, y) / np.dot(y, y)
    p = c * y
    r = x - p
    
    # Line spanned by y
    line_t = np.linspace(-0.5, 1.3, 100)
    span_pts = np.array([t * y for t in line_t])
    ax.plot(span_pts[:, 0], span_pts[:, 1], color="#9e9e9e", linestyle="--", linewidth=1.5, label="Subspace $L = \\text{span}(y)$")
    
    # Vectors
    ax.quiver(0, 0, x[0], x[1], angles='xy', scale_units='xy', scale=1, color="#1976d2", width=0.012, label="Original Vector $x = (3, 4)$")
    ax.quiver(0, 0, y[0], y[1], angles='xy', scale_units='xy', scale=1, color="#616161", width=0.010, label="Basis Vector $y = (5, 1)$")
    ax.quiver(0, 0, p[0], p[1], angles='xy', scale_units='xy', scale=1, color="#388e3c", width=0.013, label=r"Projection $p = \frac{x \cdot y}{\|y\|^2} y$")
    ax.quiver(p[0], p[1], r[0], r[1], angles='xy', scale_units='xy', scale=1, color="#d32f2f", width=0.012, label=r"Residual $r = x - p$ ($r \perp y$)")
    
    # Right-angle indicator at point p
    s = 0.25
    u_y = y / np.linalg.norm(y)
    u_r = r / np.linalg.norm(r)
    corner = [p - s * u_y, p - s * u_y + s * u_r, p + s * u_r]
    corner = np.array(corner)
    ax.plot(corner[:, 0], corner[:, 1], color="black", linewidth=1.2)

    # Pythagorean annotation
    ax.annotate(r"$\|x\|^2 = \|p\|^2 + \|r\|^2$" "\n" r"$25.0 = 13.88 + 11.12$" "\n" r"$r \cdot y = 0$ (Perpendicular)",
                xy=(1.5, 2.5), xytext=(0.5, 3.5), textcoords="data",
                bbox=dict(boxstyle="round,pad=0.3", facecolor="#fff9c4", edgecolor="#fbc02d", alpha=0.9),
                fontweight="bold")

    ax.set_xlim(-1, 6)
    ax.set_ylim(-1, 5)
    ax.set_xlabel("$x_1$", fontweight="bold")
    ax.set_ylabel("$x_2$", fontweight="bold")
    ax.set_title("Orthogonal Vector Projection & Pythagorean Energy Decomposition", pad=12, fontweight="bold")
    ax.grid(True, linestyle=":", alpha=0.6)
    ax.legend(loc="lower right", framealpha=0.95)

    out_path = os.path.join(MATH_IMG_DIR, "04_orthogonal_projection_geometry.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


# =============================================================================
# 8. MATH: Hyperplane Decision Boundary
# =============================================================================
def plot_hyperplane_decision_boundary():
    fig, ax = plt.subplots(figsize=(8, 7), dpi=300)
    
    # Equation: 2*x1 + 3*x2 = 6  =>  x2 = (6 - 2*x1)/3
    x1_vals = np.linspace(-1, 5, 200)
    x2_boundary = (6.0 - 2.0 * x1_vals) / 3.0
    
    ax.plot(x1_vals, x2_boundary, color="#1a237e", linewidth=2.5, label="Hyperplane $H: 2x_1 + 3x_2 = 6$")
    
    # Fill half-spaces
    ax.fill_between(x1_vals, x2_boundary, 5, color="#bbdefb", alpha=0.35, label=r"Positive Half-Space ($w \cdot x > 6$, Class +1)")
    ax.fill_between(x1_vals, -2, x2_boundary, color="#ffcdd2", alpha=0.35, label=r"Negative Half-Space ($w \cdot x < 6$, Class -1)")
    
    # Normal Vector w = [2, 3] starting from boundary point (0, 2)
    ax.quiver(0, 2, 2, 3, angles='xy', scale_units='xy', scale=1, color="#b71c1c", width=0.012, label=r"Normal Vector $w = (2, 3) \perp H$")
    
    # Points
    pt_pos = np.array([3.0, 2.0])
    pt_neg = np.array([1.0, 0.5])
    
    ax.plot(pt_pos[0], pt_pos[1], "o", color="#0d47a1", markersize=9)
    ax.annotate(r"Point A (+1)" "\n" r"$w \cdot x - b = +6.0$" "\n" r"$d = 1.66$", pt_pos, textcoords="offset points", xytext=(10, 5), fontweight="bold")
    
    ax.plot(pt_neg[0], pt_neg[1], "s", color="#b71c1c", markersize=9)
    ax.annotate(r"Point B (-1)" "\n" r"$w \cdot x - b = -2.5$" "\n" r"$d = 0.69$", pt_neg, textcoords="offset points", xytext=(10, -25), fontweight="bold")

    # Perpendicular line from A to boundary
    proj_A = np.array([2.0769, 0.6154])
    ax.plot([pt_pos[0], proj_A[0]], [pt_pos[1], proj_A[1]], "k--", linewidth=1.5)
    ax.plot(proj_A[0], proj_A[1], "kx", markersize=8)

    ax.set_xlim(-1, 5)
    ax.set_ylim(-1, 4.5)
    ax.set_xlabel("$x_1$", fontweight="bold")
    ax.set_ylabel("$x_2$", fontweight="bold")
    ax.set_title("Hyperplane Linear Decision Boundary & Margin Geometry", pad=12, fontweight="bold")
    ax.grid(True, linestyle=":", alpha=0.6)
    ax.legend(loc="upper right", framealpha=0.95)

    out_path = os.path.join(MATH_IMG_DIR, "05_hyperplane_decision_boundary.png")
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Generated: {out_path}")


def main():
    import argparse

    parser = argparse.ArgumentParser(description="Generate analytical visualization PNGs.")
    parser.add_argument("--ips-dir", default=None, help="Optional output directory to also generate IPS diagrams.")
    args = parser.parse_args()

    print("=" * 70)
    print("GENERATING VISUALIZATION SUITE FOR MATHEMATICS FOR DATA SCIENCE")
    print("=" * 70)

    if args.ips_dir:
        global IPS_IMG_DIR
        IPS_IMG_DIR = os.path.abspath(args.ips_dir)
        os.makedirs(IPS_IMG_DIR, exist_ok=True)
        plot_factor_pairs()
        plot_moores_trace()
        plot_jvm_memory_layout()

    plot_vector_combinations()
    plot_simd_benchmark()
    plot_cosine_similarity_space()
    plot_orthogonal_projection()
    plot_hyperplane_decision_boundary()

    print("=" * 70)
    print("ALL MATHEMATICS FOR DATA SCIENCE VISUALIZATIONS GENERATED AT 300 DPI!")
    print("=" * 70)


if __name__ == "__main__":
    main()
