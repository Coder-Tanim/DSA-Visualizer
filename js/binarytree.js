const binaryTreeModule = {
  title: 'Binary Tree',
  description: 'A hierarchical data structure where each node has at most two children, referred to as the left and right child.',
  roots: null,
  speed: 100,
  running: false,
  visEl: null,
  stepInfoEl: null,
  animationId: null,
  traversalResult: [],

  render() {
    return `
      <div class="vis-container">
        <h2>Binary Search Tree</h2>
        <p class="description">${this.description}</p>
        <div class="controls">
          <input type="number" id="bt-value" placeholder="Value" value="5" min="0" max="99">
          <button class="success" id="bt-insert">Insert</button>
          <button class="danger" id="bt-clear">Clear</button>
          <button class="primary" id="bt-inorder">Inorder</button>
          <button class="primary" id="bt-preorder">Preorder</button>
          <button class="primary" id="bt-postorder">Postorder</button>
          <label>Speed: <input type="range" id="bt-speed" min="1" max="200" value="${this.speed}"></label>
        </div>
        <div class="visualization tree-viz" id="bt-vis"><div style="color:#4a4a6a;font-style:italic;text-align:center;width:100%;padding-top:60px;">Tree is empty. Insert some values!</div></div>
        <div class="step-info" id="bt-step">Click "Insert" to add values to the tree.</div>
        <div class="code-block">
          <h3>BST Insertion</h3>
          <pre><code><span class="keyword">function</span> <span class="function">insert</span>(root, val) {
  <span class="keyword">if</span> (root === <span class="keyword">null</span>) {
    <span class="keyword">return</span> <span class="keyword">new</span> <span class="function">Node</span>(val);
  }
  <span class="keyword">if</span> (val < root.val) {
    root.left = <span class="function">insert</span>(root.left, val);
  } <span class="keyword">else</span> {
    root.right = <span class="function">insert</span>(root.right, val);
  }
  <span class="keyword">return</span> root;
}</code></pre>
        </div>
      </div>
    `;
  },

  mount() {
    this.visEl = document.getElementById('bt-vis');
    this.stepInfoEl = document.getElementById('bt-step');
    this.speed = parseInt(document.getElementById('bt-speed').value);
    this.roots = null;

    document.getElementById('bt-insert').addEventListener('click', () => this.insert());
    document.getElementById('bt-clear').addEventListener('click', () => this.clear());
    document.getElementById('bt-inorder').addEventListener('click', () => this.traverse('inorder'));
    document.getElementById('bt-preorder').addEventListener('click', () => this.traverse('preorder'));
    document.getElementById('bt-postorder').addEventListener('click', () => this.traverse('postorder'));
    document.getElementById('bt-speed').addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });
  },

  destroy() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
  },

  getValue() {
    return parseInt(document.getElementById('bt-value').value) || 0;
  },

  insertNode(root, val) {
    if (!root) return { val, left: null, right: null };
    if (val < root.val) root.left = this.insertNode(root.left, val);
    else root.right = this.insertNode(root.right, val);
    return root;
  },

  async insert() {
    const val = this.getValue();
    this.roots = this.insertNode(this.roots, val);
    this.running = true;
    this.updateStep('Inserted ' + val + ' into the tree');
    this.renderTree();
    await this.sleep(300);
    this.running = false;
  },

  async clear() {
    this.roots = null;
    this.running = true;
    this.updateStep('Tree cleared');
    this.renderTree();
    await this.sleep(200);
    this.running = false;
  },

  buildLayout(node, depth, x, layout, spread) {
    if (!node) return;
    if (!layout[depth]) layout[depth] = [];
    layout[depth].push({ node: node, x: x });
    const next = Math.max(spread / 2, 10);
    this.buildLayout(node.left, depth + 1, x - next, layout, next);
    this.buildLayout(node.right, depth + 1, x + next, layout, next);
  },

  renderTree(highlightVal, highlightClass) {
    if (!this.visEl) return;
    if (!this.roots) {
      this.visEl.innerHTML = '<div style="color:#4a4a6a;font-style:italic;text-align:center;width:100%;padding-top:60px;">Tree is empty.</div>';
      return;
    }

    const layout = {};
    const visW = this.visEl.clientWidth || 700;
    this.buildLayout(this.roots, 0, 0, layout, 120);

    const allItems = [];
    Object.keys(layout).forEach(k => {
      layout[k].forEach(item => allItems.push(item));
    });
    const minX = Math.min(...allItems.map(i => i.x));
    const maxX = Math.max(...allItems.map(i => i.x));
    const depthCount = Object.keys(layout).length;

    const pad = 60;
    const contentW = Math.max(maxX - minX + pad * 2, 200);
    const contentH = depthCount * 80 + 60;

    let svgLines = '';
    let nodesHtml = '';

    Object.keys(layout).forEach(depth => {
      const d = parseInt(depth);
      const y = d * 80 + 30;
      layout[d].forEach(item => {
        const cx = item.x - minX + pad;
        const cy = y + 36;

        if (item.node.left) {
          const child = layout[d + 1]?.find(c => c.node === item.node.left);
          if (child) {
            const childCx = child.x - minX + pad;
            const childCy = (d + 1) * 80 + 30;
            svgLines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + childCx + '" y2="' + childCy + '" stroke="#2a2a4a" stroke-width="2"/>';
          }
        }
        if (item.node.right) {
          const child = layout[d + 1]?.find(c => c.node === item.node.right);
          if (child) {
            const childCx = child.x - minX + pad;
            const childCy = (d + 1) * 80 + 30;
            svgLines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + childCx + '" y2="' + childCy + '" stroke="#2a2a4a" stroke-width="2"/>';
          }
        }
      });
    });

    Object.keys(layout).forEach(depth => {
      const d = parseInt(depth);
      const y = d * 80 + 30;
      layout[d].forEach(item => {
        const x = item.x - minX + pad;
        const isHL = highlightVal !== undefined && item.node.val === highlightVal;
        const bg = isHL ? '#ff6b35' : 'rgba(124,77,255,0.15)';
        const bc = isHL ? '#ff6b35' : '#7c4dff';
        const extra = isHL ? 'transform:scale(1.15);box-shadow:0 0 20px rgba(255,107,53,0.4);' : '';
        nodesHtml += '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:42px;height:42px;border-radius:50%;border:2px solid ' + bc + ';display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.9rem;background:' + bg + ';' + extra + 'z-index:2;">' + item.node.val + '</div>';
      });
    });

    this.visEl.innerHTML =
      '<div style="position:relative;width:' + contentW + 'px;height:' + contentH + 'px;margin:10px auto;">' +
        '<svg style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:visible;">' + svgLines + '</svg>' +
        nodesHtml +
      '</div>';
    this.visEl.style.overflow = 'auto';
  },

  async traverse(type) {
    if (this.running || !this.roots) return;
    this.running = true;
    this.traversalResult = [];
    const order = [];

    const traverseFn = (node) => {
      if (!node) return;
      if (type === 'preorder') order.push(node.val);
      traverseFn(node.left);
      if (type === 'inorder') order.push(node.val);
      traverseFn(node.right);
      if (type === 'postorder') order.push(node.val);
    };

    traverseFn(this.roots);

    for (let i = 0; i < order.length; i++) {
      if (!this.running) break;
      this.traversalResult.push(order[i]);
      this.updateStep(type + ' traversal: [' + this.traversalResult.join(', ') + ']');
      this.renderTree(order[i], 'highlighted');
      await this.sleep(400);
    }

    if (this.running) {
      this.renderTree();
      this.updateStep(type + ' traversal complete: [' + order.join(', ') + ']');
    }
    this.running = false;
  },

  updateStep(msg) {
    if (this.stepInfoEl) this.stepInfoEl.textContent = msg;
  },

  sleep(ms) {
    return new Promise(resolve => {
      this.animationId = setTimeout(resolve, ms);
    });
  }
};

App.register('binary-tree', binaryTreeModule);
