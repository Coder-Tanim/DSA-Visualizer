const stackModule = {
  title: 'Stack',
  description: 'A linear data structure that follows the LIFO (Last In, First Out) principle. Elements are added and removed from the top only.',
  items: [],
  speed: 100,
  running: false,
  visEl: null,
  stepInfoEl: null,
  animationId: null,

  render() {
    return `
      <div class="vis-container">
        <h2>Stack</h2>
        <p class="description">${this.description}</p>
        <div class="controls">
          <input type="number" id="stack-value" placeholder="Value" value="5" min="0" max="99">
          <button class="success" id="stack-push">Push</button>
          <button class="danger" id="stack-pop">Pop</button>
          <button class="danger" id="stack-clear">Clear</button>
          <label>Speed: <input type="range" id="stack-speed" min="1" max="200" value="${this.speed}"></label>
        </div>
        <div class="visualization" id="stack-vis" style="justify-content:flex-start;padding-top:20px;"></div>
        <div class="step-info" id="stack-step">Stack is empty. Push some items!</div>
        <div class="code-block">
          <h3>Stack Operations</h3>
          <pre><code><span class="keyword">class</span> <span class="function">Stack</span> {
  <span class="function">push</span>(item) {
    <span class="keyword">this</span>.items.push(item);  <span class="comment">// Add to top</span>
  }
  <span class="function">pop</span>() {
    <span class="keyword">return</span> <span class="keyword">this</span>.items.pop();   <span class="comment">// Remove from top</span>
  }
  <span class="function">peek</span>() {
    <span class="keyword">return</span> <span class="keyword">this</span>.items[<span class="keyword">this</span>.items.length - <span class="number">1</span>];
  }
}</code></pre>
        </div>
      </div>
    `;
  },

  mount() {
    this.visEl = document.getElementById('stack-vis');
    this.stepInfoEl = document.getElementById('stack-step');
    this.speed = parseInt(document.getElementById('stack-speed').value);

    document.getElementById('stack-push').addEventListener('click', () => this.push());
    document.getElementById('stack-pop').addEventListener('click', () => this.pop());
    document.getElementById('stack-clear').addEventListener('click', () => this.clear());
    document.getElementById('stack-speed').addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });

    this.render();
  },

  getValue() {
    return parseInt(document.getElementById('stack-value').value) || 0;
  },

  async push() {
    const val = this.getValue();
    this.items.push(val);
    this.running = true;
    this.updateStep(`Pushed ${val} onto the stack`);
    this.renderStack(-1, 'added');
    await this.sleep(300);
    this.running = false;
    this.renderStack();
  },

  async pop() {
    if (this.items.length === 0) {
      this.updateStep('Stack is empty! Cannot pop.');
      return;
    }
    const val = this.items.pop();
    this.running = true;
    this.updateStep(`Popped ${val} from the stack`);
    this.renderStack(this.items.length, 'removed');
    await this.sleep(300);
    this.running = false;
    this.renderStack();
  },

  async clear() {
    this.items = [];
    this.running = true;
    this.updateStep('Stack cleared');
    this.renderStack();
    await this.sleep(200);
    this.running = false;
  },

  renderStack(highlightIdx = -1, className = '') {
    if (!this.visEl) return;
    this.visEl.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'stack-container';

    if (this.items.length === 0) {
      const msg = document.createElement('div');
      msg.className = 'stack-empty-msg';
      msg.textContent = 'Empty Stack';
      container.appendChild(msg);
      this.visEl.appendChild(container);
      return;
    }

    this.items.forEach((val, i) => {
      const item = document.createElement('div');
      item.className = 'stack-item';
      if (i === highlightIdx && className) {
        item.classList.add(className);
      }
      item.textContent = val;
      container.appendChild(item);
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
  },

  destroy() {
    this.running = false;
    if (this.animationId) clearTimeout(this.animationId);
  }
};

App.register('stack', stackModule);
