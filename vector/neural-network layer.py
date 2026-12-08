import numpy as np

w = np.array([1, -1, 2], [0, 3, 1]); x = np.array([2, 1, 3]); b = np.array([1, -10])
z = w @ x + b

print(z, np.maximum(0, z))
print(w.size + b.size)
print(784*10 + 10)