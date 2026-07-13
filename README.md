# DSA Visualizer

Interactive web-based visualizations for learning data structures and algorithms. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies.

## Features

### Sorting
- Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort
- Animated bar charts with color-coded states (comparing, swapping, sorted)
- Pivot highlighting for Quick Sort
- Adjustable array size and animation speed

### Searching
- Linear Search, Binary Search
- Step-by-step comparison highlighting
- L/R/M markers for Binary Search showing left, right, and mid pointers
- Search range indicators

### Data Structures
- **Linked List** — append, prepend, insert at, remove with node/arrow visualization
- **Stack** — push/pop with LIFO stack layout
- **Queue** — enqueue/dequeue with front/rear labels
- **Binary Search Tree** — insert, clear, inorder/preorder/postorder traversal with animated node highlighting

### Graph
- BFS and DFS traversal on a connected graph
- Real-time queue/stack display during traversal
- Node coloring: queued → current → visited

## Usage

Open `index.html` in any modern browser. No server required.

Navigate via the sidebar. Each visualization has controls for generating data, running the algorithm, and adjusting speed.

## File Structure

```
dsa-visualizer/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── main.js          # App shell, navigation, hash routing
    ├── sorting.js       # 5 sorting algorithms
    ├── searching.js     # Linear & Binary search
    ├── linkedlist.js    # Linked list operations
    ├── stack.js         # Stack push/pop
    ├── queue.js         # Queue enqueue/dequeue
    ├── binarytree.js    # BST with 3 traversal modes
    └── graph.js         # BFS & DFS traversal
```

## Persistence

The page uses URL hash routing — reloading or sharing a URL like `index.html#quick-sort` lands directly on that visualization.
