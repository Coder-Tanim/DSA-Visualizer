const linkedListModule = {
  title: 'Linked List',
  description: 'A linear data structure where elements (nodes) are connected via pointers. Each node contains data and a reference to the next node.',
  nodes: [],
  speed: 100,
  running: false,
  visEl: null,
  stepInfoEl: null,
  animationId: null,

  render() {
    return `
      <div class="vis-container">
        <h2>Linked List</h2>
        <p class="description">${this.description}</p>
        <div class="controls">
          <input type="number" id="ll-value" placeholder="Value" value="5" min="0" max="99">
          <input type="number" id="ll-index" placeholder="Index" value="0" min="0">
          <button class="success" id="ll-append">Append</button>
          <button class="success" id="ll-prepend">Prepend</button>
          <button class="primary" id="ll-insert-at">Insert At</button>
          <button class="danger" id="ll-remove">Remove Last</button>
          <button class="danger" id="ll-remove-at">Remove At</button>
          <label>Speed: <input type="range" id="ll-speed" min="1" max="200" value="${this.speed}"></label>
        </div>
        <div class="visualization" id="ll-vis"></div>
        <div class="step-info" id="ll-step">Linked list is empty. Add some nodes!</div>
        <div class="code-block">
          <h3>Node Structure</h3>
          <pre><code><span class="keyword">class</span> <span class="function">Node</span> {
  <span class="function">constructor</span>(data) {
    <span class="keyword">this</span>.data = data;
    <span class="keyword">this</span>.next = <span class="keyword">null</span>;
  }
}</code></pre>
        </div>
      </div>
    `;
  },

  mount() {
    this.visEl = document.getElementById('ll-vis');
    this.stepInfoEl = document.getElementById('ll-step');
    this.speed = parseInt(document.getElementById('ll-speed').value);

    document.getElementById('ll-append').addEventListener('click', () => this.append());
    document.getElementById('ll-prepend').addEventListener('click', () => this.prepend());
    document.getElementById('ll-insert-at').addEventListener('click', () => this.insertAt());
    document.getElementById('ll-remove').addEventListener('click', () => this.remove());
    document.getElementById('ll-remove-at').addEventListener('click', () => this.removeAt());
    document.getElementById('ll-speed').addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });

    this.renderList();
  },

  destroy() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
  },

  getValue() {
    return parseInt(document.getElementById('ll-value').value) || 0;
  },

  getIndex() {
    return parseInt(document.getElementById('ll-index').value) || 0;
  },

  async append() {
    const val = this.getValue();
    this.nodes.push(val);
    await this.animateOp(`Appended ${val}`, this.nodes.length - 1, 'added');
  },

  async prepend() {
    const val = this.getValue();
    this.nodes.unshift(val);
    await this.animateOp(`Prepended ${val}`, 0, 'added');
  },

  async insertAt() {
    const val = this.getValue();
    let idx = this.getIndex();
    if (idx < 0) idx = 0;
    if (idx > this.nodes.length) idx = this.nodes.length;
    this.nodes.splice(idx, 0, val);
    await this.animateOp(`Inserted ${val} at index ${idx}`, idx, 'added');
  },

  async remove() {
    if (this.nodes.length === 0) {
      this.updateStep('List is empty!');
      return;
    }
    const val = this.nodes.pop();
    await this.animateOp(`Removed ${val}`, this.nodes.length, 'removed');
  },

  async removeAt() {
    if (this.nodes.length === 0) {
      this.updateStep('List is empty!');
      return;
    }
    let idx = this.getIndex();
    if (idx < 0 || idx >= this.nodes.length) {
      this.updateStep(`Index ${idx} out of range!`);
      return;
    }
    const val = this.nodes.splice(idx, 1)[0];
    await this.animateOp(`Removed ${val} from index ${idx}`, idx, 'removed');
  },

  async animateOp(msg, highlightIdx, className) {
    this.running = true;
    this.updateStep(msg);
    this.renderList(highlightIdx, className);
    await this.sleep(300);
    this.running = false;
    this.renderList();
  },

  renderList(highlightIdx = -1, className = '') {
    if (!this.visEl) return;
    this.visEl.innerHTML = '';

    if (this.nodes.length === 0) {
      this.visEl.innerHTML = '<div style="color:#4a4a6a;font-style:italic;">Empty List</div>';
      return;
    }

    const container = document.createElement('div');
    container.className = 'node-container';

    this.nodes.forEach((val, i) => {
      const nodeDiv = document.createElement('div');
      nodeDiv.className = 'node';

      const box = document.createElement('div');
      box.className = 'node-box';
      if (i === highlightIdx && className) {
        box.classList.add(className);
      }
      box.textContent = val;

      const arrow = document.createElement('span');
      arrow.className = 'node-arrow';
      if (i < this.nodes.length - 1) {
        arrow.textContent = '→';
      } else {
        arrow.textContent = '→ null';
      }

      nodeDiv.appendChild(box);
      nodeDiv.appendChild(arrow);
      container.appendChild(nodeDiv);
    });

    this.visEl.appendChild(container);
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

App.register('linked-list', linkedListModule);
