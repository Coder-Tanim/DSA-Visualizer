# DSA Visualizer

> **Learn data structures & algorithms through interactive visualizations.**

[![Built with](https://img.shields.io/badge/Built%20with-Vanilla%20JS-f7df1e?logo=javascript&logoColor=black)]()
[![No deps](https://img.shields.io/badge/Dependencies-None-success)]()
[![License](https://img.shields.io/badge/License-MIT-blue)]()

---

##  Algorithms & Data Structures

| Category | Topics |
|---|---|
| **Sorting** | Bubble, Selection, Insertion, Merge, Quick Sort |
| **Searching** | Linear Search, Binary Search |
| **Data Structures** | Linked List, Stack, Queue, Binary Search Tree |
| **Graph** | BFS Traversal, DFS Traversal |

---

##  Visual Highlights

- **Animated bar charts** with color-coded states (comparing, swapping, sorted, pivot)
- **Step info panel** shows exactly what the algorithm is doing at each step
- **Speed control** — slow down for study, speed up for review
- **L/R/M markers** on binary search showing left, right, and mid pointers
- **Tree traversal** highlighting animates through inorder/preorder/postorder
- **BFS/DFS** shows the queue/stack changing in real time as nodes are visited

---

##  Quick Start

No build step. No server. No install.

```
git clone <repo>
cd dsa-visualizer
start index.html
```

Or open `index.html` in any modern browser.

---

##  Persistence

The page uses **URL hash routing** — reload or bookmark any page directly:

```
index.html            →  Welcome
index.html#quick-sort      →  Quick Sort
index.html#binary-search   →  Binary Search
index.html#binary-tree     →  Binary Tree
index.html#graph           →  Graph BFS/DFS
```

Browser back/forward buttons also work.

---

##  File Structure

```
dsa-visualizer/
├── index.html          Entry point
├── css/
│   └── style.css       Dark theme, responsive layout
├── js/
│   ├── main.js         App shell, navigation, hash router
│   ├── sorting.js      5 sort visualizations
│   ├── searching.js    Linear & Binary search
│   ├── linkedlist.js   Linked list operations
│   ├── stack.js        Stack push/pop
│   ├── queue.js        Queue enqueue/dequeue
│   ├── binarytree.js   BST with traversals
│   └── graph.js        BFS & DFS traversal
└── README.md
```

---

##  Tech Stack

**Zero dependencies.** Just HTML, CSS, and plain JavaScript — works in any modern browser.
