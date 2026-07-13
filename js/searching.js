function createSearchModule(name, title, description, code, searchFn) {
  return {
    title,
    description,
    code,
    array: [],
    size: 15,
    speed: 100,
    running: false,
    target: 0,
    animationId: null,
    visEl: null,
    stepInfoEl: null,

    render() {
      return `
        <div class="vis-container">
          <h2>${title}</h2>
          <p class="description">${description}</p>
          <div class="controls">
            <button class="primary" id="${name}-generate">Generate New</button>
            <label>Target: <input type="number" id="${name}-target" value="${this.target}"></label>
            <button class="success" id="${name}-search">Search</button>
            <button class="danger" id="${name}-stop">Stop</button>
            <label>Size: <input type="range" id="${name}-size" min="5" max="30" value="${this.size}"></label>
            <label>Speed: <input type="range" id="${name}-speed" min="1" max="200" value="${this.speed}"></label>
          </div>
          <div class="visualization" id="${name}-vis"></div>
          <div class="step-info" id="${name}-step">Click "Search" to begin</div>
          <div class="code-block">
            <h3>Algorithm</h3>
            <pre><code>${code}</code></pre>
          </div>
        </div>
      `;
    },

    mount() {
      this.visEl = document.getElementById(`${name}-vis`);
      this.stepInfoEl = document.getElementById(`${name}-step`);
      this.speed = parseInt(document.getElementById(`${name}-speed`).value);
      this.size = parseInt(document.getElementById(`${name}-size`).value);

      document.getElementById(`${name}-generate`).addEventListener('click', () => this.generate());
      document.getElementById(`${name}-search`).addEventListener('click', () => this.startSearch());
      document.getElementById(`${name}-stop`).addEventListener('click', () => this.stop());
      document.getElementById(`${name}-size`).addEventListener('input', (e) => {
        this.size = parseInt(e.target.value);
        this.generate();
      });
      document.getElementById(`${name}-speed`).addEventListener('input', (e) => {
        this.speed = parseInt(e.target.value);
      });
      document.getElementById(`${name}-target`).addEventListener('input', (e) => {
        this.target = parseInt(e.target.value) || 0;
      });

      this.generate();
    },

    destroy() {
      this.stop();
    },

    generate() {
      this.stop();
      this.array = [];
      const set = new Set();
      while (set.size < this.size) {
        set.add(Math.floor(Math.random() * 90) + 10);
      }
      this.array = Array.from(set).sort((a, b) => a - b);
      this.renderBars();
      this.target = this.array[Math.floor(Math.random() * this.size)];
      const targetInput = document.getElementById(`${name}-target`);
      if (targetInput) targetInput.value = this.target;
      this.stepInfoEl.textContent = `Generated sorted array of ${this.size} elements. Target value: ${this.target}. Click "Search".`;
    },

    renderBars(highlights = {}) {
      const maxVal = Math.max(...this.array, 1);
      const containerHeight = this.visEl.clientHeight - 36;
      this.visEl.innerHTML = '';
      this.array.forEach((val, i) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        if (highlights.comparing && highlights.comparing.includes(i)) bar.classList.add('comparing');
        if (highlights.found && highlights.found.includes(i)) bar.classList.add('found');
        if (highlights.range) {
          if (i >= highlights.range[0] && i <= highlights.range[1]) {
            bar.style.borderBottom = '2px solid #7c4dff';
          }
        }
        const h = (val / maxVal) * containerHeight;
        bar.style.height = `${Math.max(h, 4)}px`;
        bar.style.flex = '1';
        bar.title = `Index ${i}: ${val}`;

        bar.style.position = 'relative';

        const valLabel = document.createElement('div');
        valLabel.style.cssText = 'position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:0.65rem;color:#ccc;';
        valLabel.textContent = val;
        bar.appendChild(valLabel);

        const idxLabel = document.createElement('div');
        idxLabel.style.cssText = 'position:absolute;bottom:-16px;left:0;right:0;text-align:center;font-size:0.55rem;color:#666;';
        idxLabel.textContent = i;
        bar.appendChild(idxLabel);

        if (highlights.markers) {
          let marker = '';
          if (i === highlights.markers.left) marker = 'L';
          if (i === highlights.markers.right) marker = 'R';
          if (i === highlights.markers.mid) marker = 'M';
          if (marker) {
            const markerEl = document.createElement('div');
            markerEl.style.cssText = 'position:absolute;top:-38px;left:0;right:0;text-align:center;font-size:0.7rem;font-weight:700;color:#7c4dff;';
            markerEl.textContent = marker;
            bar.appendChild(markerEl);
          }
        }

        this.visEl.appendChild(bar);
      });
    },

    async startSearch() {
      if (this.running) return;
      this.running = true;
      document.getElementById(`${name}-search`).disabled = true;
      await searchFn.call(this);
      this.running = false;
      document.getElementById(`${name}-search`).disabled = false;
    },

    stop() {
      this.running = false;
      if (this.animationId) {
        clearTimeout(this.animationId);
        this.animationId = null;
      }
    },

    sleep() {
      return new Promise(resolve => {
        if (!this.running) resolve();
        else this.animationId = setTimeout(resolve, 210 - this.speed * 2);
      });
    },

    updateStep(msg) {
      this.stepInfoEl.textContent = msg;
    }
  };
}

async function linearSearchFn() {
  const arr = this.array;
  const target = this.target;

  for (let i = 0; i < arr.length; i++) {
    if (!this.running) { this.renderBars(); return; }
    this.renderBars({ comparing: [i] });
    this.updateStep(`Checking index ${i}: value = ${arr[i]} ${arr[i] === target ? '✓ Found!' : '✗ Not match'}`);
    if (arr[i] === target) {
      this.renderBars({ found: [i] });
      this.updateStep(`Found target ${target} at index ${i}!`);
      return;
    }
    await this.sleep();
  }
  this.stepInfoEl.textContent = `Target ${target} not found in the array.`;
}

async function binarySearchFn() {
  const arr = this.array;
  const target = this.target;
  let left = 0, right = arr.length - 1;

  while (left <= right) {
    if (!this.running) { this.renderBars(); return; }
    const mid = Math.floor((left + right) / 2);
    this.renderBars({ comparing: [mid], range: [left, right], markers: { left, right, mid } });
    this.updateStep(`Searching in [${left}..${right}], mid = ${mid}, value = ${arr[mid]}`);

    if (arr[mid] === target) {
      this.renderBars({ found: [mid] });
      this.updateStep(`Found target ${target} at index ${mid}!`);
      return;
    }

    if (arr[mid] < target) {
      left = mid + 1;
      this.updateStep(`${arr[mid]} < ${target}, search right half`);
    } else {
      right = mid - 1;
      this.updateStep(`${arr[mid]} > ${target}, search left half`);
    }
    await this.sleep();
  }
  this.stepInfoEl.textContent = `Target ${target} not found in the array.`;
}

const linearSearchCode = `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`;

const binarySearchCode = `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`;

App.register('linear-search', createSearchModule('linear-search', 'Linear Search', 'Sequentially checks each element in the array until the target is found or the end is reached.', linearSearchCode, linearSearchFn));
App.register('binary-search', createSearchModule('binary-search', 'Binary Search', 'Repeatedly divides the search interval in half. Requires a sorted array. O(log n) time complexity.', binarySearchCode, binarySearchFn));
