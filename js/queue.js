const queueModule = {
  title: 'Queue',
  description: 'A linear data structure that follows the FIFO (First In, First Out) principle. Elements are added at the rear and removed from the front.',
  items: [],
  speed: 100,
  running: false,
  visEl: null,
  stepInfoEl: null,
  animationId: null,

  render() {
    return `
      <div class="vis-container">
        <h2>Queue</h2>
        <p class="description">${this.description}</p>
        <div class="controls">
          <input type="number" id="queue-value" placeholder="Value" value="5" min="0" max="99">
          <button class="success" id="queue-enqueue">Enqueue</button>
          <button class="danger" id="queue-dequeue">Dequeue</button>
          <button class="danger" id="queue-clear">Clear</button>
          <label>Speed: <input type="range" id="queue-speed" min="1" max="200" value="${this.speed}"></label>
        </div>
        <div class="visualization" id="queue-vis" style="align-items:center;justify-content:center;flex-direction:column;"></div>
        <div class="step-info" id="queue-step">Queue is empty. Enqueue some items!</div>
        <div class="code-block">
          <h3>Queue Operations</h3>
          <pre><code><span class="keyword">class</span> <span class="function">Queue</span> {
  <span class="function">enqueue</span>(item) {
    <span class="keyword">this</span>.items.push(item);    <span class="comment">// Add to rear</span>
  }
  <span class="function">dequeue</span>() {
    <span class="keyword">return</span> <span class="keyword">this</span>.items.shift();  <span class="comment">// Remove from front</span>
  }
  <span class="function">front</span>() {
    <span class="keyword">return</span> <span class="keyword">this</span>.items[<span class="number">0</span>];
  }
}</code></pre>
        </div>
      </div>
    `;
  },

  mount() {
    this.visEl = document.getElementById('queue-vis');
    this.stepInfoEl = document.getElementById('queue-step');
    this.speed = parseInt(document.getElementById('queue-speed').value);

    document.getElementById('queue-enqueue').addEventListener('click', () => this.enqueue());
    document.getElementById('queue-dequeue').addEventListener('click', () => this.dequeue());
    document.getElementById('queue-clear').addEventListener('click', () => this.clear());
    document.getElementById('queue-speed').addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });

    this.renderQueue();
  },

  getValue() {
    return parseInt(document.getElementById('queue-value').value) || 0;
  },

  async enqueue() {
    const val = this.getValue();
    this.items.push(val);
    this.running = true;
    this.updateStep(`Enqueued ${val} at the rear`);
    this.renderQueue(this.items.length - 1, 'added');
    await this.sleep(300);
    this.running = false;
    this.renderQueue();
  },

  async dequeue() {
    if (this.items.length === 0) {
      this.updateStep('Queue is empty! Cannot dequeue.');
      return;
    }
    const val = this.items.shift();
    this.running = true;
    this.updateStep(`Dequeued ${val} from the front`);
    if (this.items.length === 0) {
      this.renderQueue();
    } else {
      this.renderQueue(0, 'removed');
    }
    await this.sleep(300);
    this.running = false;
    this.renderQueue();
  },

  async clear() {
    this.items = [];
    this.running = true;
    this.updateStep('Queue cleared');
    this.renderQueue();
    await this.sleep(200);
    this.running = false;
  },

  renderQueue(highlightIdx = -1, className = '') {
    if (!this.visEl) return;
    this.visEl.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;';

    const container = document.createElement('div');
    container.className = 'queue-container';

    if (this.items.length === 0) {
      container.innerHTML = '<div style="color:#4a4a6a;font-style:italic;text-align:center;width:100%;">Empty Queue</div>';
      wrapper.appendChild(container);
      this.visEl.appendChild(wrapper);
      return;
    }

    this.items.forEach((val, i) => {
      const item = document.createElement('div');
      item.className = 'queue-item';
      if (i === highlightIdx && className) {
        item.classList.add(className);
      }
      item.textContent = val;
      container.appendChild(item);
    });

    wrapper.appendChild(container);

    const labels = document.createElement('div');
    labels.style.cssText = 'display:flex;justify-content:space-between;width:100%;max-width:400px;font-size:0.75rem;color:#888;';

    const front = document.createElement('span');
    front.className = 'queue-front';
    front.textContent = 'FRONT';
    const rear = document.createElement('span');
    rear.className = 'queue-rear';
    rear.textContent = 'REAR';

    labels.appendChild(front);
    labels.appendChild(rear);
    wrapper.appendChild(labels);

    this.visEl.appendChild(wrapper);
  },

  updateStep(msg) {
    if (this.stepInfoEl) this.stepInfoEl.textContent = msg;
  },

  sleep(ms) {
    return new Promise(resolve => {
      this.animationId = setTimeout(resolve, ms);
    });
  },

  destroy() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
  }
};

App.register('queue', queueModule);
