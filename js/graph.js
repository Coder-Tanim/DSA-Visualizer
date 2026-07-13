const graphModule = {
  title: 'Graph Traversal',
  description: 'A graph consists of vertices (nodes) and edges connecting them. BFS explores level by level, DFS goes deep before backtracking.',
  adjacencyList: {},
  positions: {},
  nodeRadius: 22,
  speed: 100,
  running: false,
  visEl: null,
  stepInfoEl: null,
  animationId: null,
  visitedNodes: [],
  traversalOrder: [],

  render() {
    return `
      <div class="vis-container">
        <h2>Graph: BFS & DFS Traversal</h2>
        <p class="description">${this.description}</p>
        <div class="controls">
          <button class="primary" id="graph-generate">Generate Graph</button>
          <button class="success" id="graph-bfs">BFS Traversal</button>
          <button class="success" id="graph-dfs">DFS Traversal</button>
          <button class="danger" id="graph-reset">Reset</button>
          <label>Speed: <input type="range" id="graph-speed" min="1" max="200" value="${this.speed}"></label>
        </div>
        <div class="visualization graph-viz" id="graph-vis"></div>
        <div class="step-info" id="graph-step">Click "Generate Graph" or "BFS/DFS" to start.</div>
        <div class="code-block">
          <h3>BFS & DFS Pseudocode</h3>
          <pre><code><span class="comment">// BFS uses a Queue</span>
<span class="function">bfs</span>(start) {
  queue = [start], visited = {start}
  <span class="keyword">while</span> (queue.length) {
    node = queue.shift()
    <span class="keyword">for</span> (neighbor <span class="keyword">of</span> graph[node]) {
      <span class="keyword">if</span> (!visited[neighbor]) {
        visited[neighbor] = <span class="keyword">true</span>
        queue.push(neighbor)
      }
    }
  }
}

<span class="comment">// DFS uses a Stack</span>
<span class="function">dfs</span>(start) {
  stack = [start], visited = {start}
  <span class="keyword">while</span> (stack.length) {
    node = stack.pop()
    <span class="keyword">for</span> (neighbor <span class="keyword">of</span> graph[node]) {
      <span class="keyword">if</span> (!visited[neighbor]) {
        visited[neighbor] = <span class="keyword">true</span>
        stack.push(neighbor)
      }
    }
  }
}</code></pre>
        </div>
      </div>
    `;
  },

  mount() {
    this.visEl = document.getElementById('graph-vis');
    this.stepInfoEl = document.getElementById('graph-step');
    this.speed = parseInt(document.getElementById('graph-speed').value);

    document.getElementById('graph-generate').addEventListener('click', () => this.generate());
    document.getElementById('graph-bfs').addEventListener('click', () => this.startBFS());
    document.getElementById('graph-dfs').addEventListener('click', () => this.startDFS());
    document.getElementById('graph-reset').addEventListener('click', () => this.reset());

    document.getElementById('graph-speed').addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });

    this.generate();
  },

  destroy() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
  },

  generate() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
    this.visitedNodes = [];
    this.traversalOrder = [];

    const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const count = 7;
    const graphNodes = labels.slice(0, count);

    this.adjacencyList = {};
    graphNodes.forEach(n => this.adjacencyList[n] = []);

    const pairs = [
      ['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'],
      ['C', 'F'], ['C', 'G'], ['D', 'H'], ['E', 'H'],
      ['F', 'I'], ['G', 'I'], ['H', 'J'], ['I', 'J'],
      ['E', 'F']
    ];

    pairs.forEach(([u, v]) => {
      if (this.adjacencyList[u] && this.adjacencyList[v]) {
        this.adjacencyList[u].push(v);
        this.adjacencyList[v].push(u);
      }
    });

    const w = this.visEl.offsetWidth || 800;
    const h = 360;
    const cx = w / 2, cy = h / 2;
    const radius = Math.min(w, h) / 2.8;

    this.positions = {};
    graphNodes.forEach((node, i) => {
      const angle = (i / graphNodes.length) * Math.PI * 2 - Math.PI / 2;
      this.positions[node] = {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      };
    });

    this.renderGraph();
    this.updateStep(`Generated graph with ${count} nodes and 7 edges. Click BFS or DFS.`);
  },

  renderGraph(highlightState = {}) {
    if (!this.visEl) return;
    this.visEl.innerHTML = '';

    const w = this.visEl.offsetWidth || 800;
    const h = this.visEl.offsetHeight || 400;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:visible;';

    const nodes = Object.keys(this.adjacencyList);
    const drawn = new Set();

    nodes.forEach(u => {
      this.adjacencyList[u].forEach(v => {
        const key = [u, v].sort().join('-');
        if (drawn.has(key)) return;
        drawn.add(key);
        const p1 = this.positions[u];
        const p2 = this.positions[v];
        if (!p1 || !p2) return;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', p1.x);
        line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x);
        line.setAttribute('y2', p2.y);
        line.setAttribute('stroke', '#2a2a4a');
        line.setAttribute('stroke-width', '2');

        svg.appendChild(line);
      });
    });

    this.visEl.appendChild(svg);

    nodes.forEach(node => {
      const pos = this.positions[node];
      if (!pos) return;
      const el = document.createElement('div');
      el.className = 'graph-node';
      el.id = `graph-node-${node}`;
      el.textContent = node;
      el.style.cssText = `position:absolute;left:${pos.x - this.nodeRadius}px;top:${pos.y - this.nodeRadius}px;width:${this.nodeRadius * 2}px;height:${this.nodeRadius * 2}px;`;

      if (highlightState.visited && highlightState.visited.includes(node)) {
        el.classList.add('visited');
      }
      if (highlightState.current === node) {
        el.classList.add('current');
      }
      if (highlightState.queued && highlightState.queued.includes(node)) {
        el.classList.add('queued');
      }

      this.visEl.appendChild(el);
    });
  },

  async startBFS() {
    if (this.running || Object.keys(this.adjacencyList).length === 0) return;
    this.running = true;
    this.visitedNodes = [];
    this.traversalOrder = [];

    const startNode = 'A';
    const visited = new Set();
    const queue = [startNode];
    visited.add(startNode);
    this.traversalOrder.push(startNode);

    this.renderGraph({ queued: [startNode] });
    this.updateStep(`BFS starting from node ${startNode}`);
    await this.sleep();

    while (queue.length > 0 && this.running) {
      const node = queue.shift();
      this.visitedNodes.push(node);
      this.renderGraph({ current: node, visited: this.visitedNodes, queued: [...queue] });
      this.updateStep(`BFS visiting ${node} | Visited: [${this.visitedNodes.join(', ')}] | Queue: [${queue.join(', ')}]`);
      await this.sleep();

      const neighbors = this.adjacencyList[node] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && this.running) {
          visited.add(neighbor);
          queue.push(neighbor);
          this.traversalOrder.push(neighbor);
          this.renderGraph({ current: node, visited: this.visitedNodes, queued: [...queue] });
          this.updateStep(`BFS: added ${neighbor} to queue`);
          await this.sleep(200);
        }
      }
    }

    if (this.running) {
      this.renderGraph({ visited: this.visitedNodes });
      this.updateStep(`BFS traversal complete: [${this.visitedNodes.join(' → ')}]`);
    }
    this.running = false;
  },

  async startDFS() {
    if (this.running || Object.keys(this.adjacencyList).length === 0) return;
    this.running = true;
    this.visitedNodes = [];
    this.traversalOrder = [];

    const startNode = 'A';
    const visited = new Set();
    const stack = [startNode];
    visited.add(startNode);

    this.renderGraph({ queued: [startNode] });
    this.updateStep(`DFS starting from node ${startNode}`);
    await this.sleep();

    while (stack.length > 0 && this.running) {
      const node = stack.pop();
      this.visitedNodes.push(node);
      this.renderGraph({ current: node, visited: this.visitedNodes, queued: [...stack] });
      this.updateStep(`DFS visiting ${node} | Visited: [${this.visitedNodes.join(', ')}] | Stack: [${stack.join(', ')}]`);
      await this.sleep();

      const neighbors = (this.adjacencyList[node] || []).slice().reverse();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && this.running) {
          visited.add(neighbor);
          stack.push(neighbor);
          this.renderGraph({ current: node, visited: this.visitedNodes, queued: [...stack] });
          this.updateStep(`DFS: pushing ${neighbor} onto stack`);
          await this.sleep(200);
        }
      }
    }

    if (this.running) {
      this.renderGraph({ visited: this.visitedNodes });
      this.updateStep(`DFS traversal complete: [${this.visitedNodes.join(' → ')}]`);
    }
    this.running = false;
  },

  reset() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
    this.visitedNodes = [];
    this.traversalOrder = [];
    this.renderGraph();
    this.updateStep('Graph reset. Click BFS or DFS to traverse.');
  },

  updateStep(msg) {
    if (this.stepInfoEl) this.stepInfoEl.textContent = msg;
  },

  sleep(ms) {
    const dur = ms || (210 - this.speed * 2);
    return new Promise(resolve => {
      this.animationId = setTimeout(resolve, Math.max(dur, 10));
    });
  }
};

App.register('graph', graphModule);
