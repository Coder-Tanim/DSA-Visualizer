function createSortingModule(name, title, description, code, sortFn) {
  return {
    title,
    description,
    code,
    array: [],
    size: 20,
    speed: 100,
    running: false,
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
            <button class="success" id="${name}-sort">Sort</button>
            <button class="danger" id="${name}-stop">Stop</button>
            <label>Size: <input type="range" id="${name}-size" min="5" max="50" value="${this.size}"></label>
            <label>Speed: <input type="range" id="${name}-speed" min="1" max="200" value="${this.speed}"></label>
          </div>
          <div class="visualization" id="${name}-vis"></div>
          <div class="step-info" id="${name}-step">Click "Sort" to visualize</div>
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
      document.getElementById(`${name}-sort`).addEventListener('click', () => this.startSort());
      document.getElementById(`${name}-stop`).addEventListener('click', () => this.stop());
      document.getElementById(`${name}-size`).addEventListener('input', (e) => {
        this.size = parseInt(e.target.value);
        this.generate();
      });
      document.getElementById(`${name}-speed`).addEventListener('input', (e) => {
        this.speed = parseInt(e.target.value);
      });

      this.generate();
    },

    destroy() {
      this.stop();
    },

    generate() {
      this.stop();
      this.array = [];
      for (let i = 0; i < this.size; i++) {
        this.array.push(Math.floor(Math.random() * 200) + 20);
      }
      this.renderBars();
      this.stepInfoEl.textContent = `Generated ${this.size} elements. Click "Sort" to visualize.`;
    },

    renderBars(highlights = {}) {
      const maxVal = Math.max(...this.array, 1);
      const containerHeight = this.visEl.clientHeight - 48;
      this.visEl.innerHTML = '';
      this.array.forEach((val, i) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        if (highlights.comparing && highlights.comparing.includes(i)) bar.classList.add('comparing');
        if (highlights.swapping && highlights.swapping.includes(i)) bar.classList.add('swapping');
        if (highlights.sorted && highlights.sorted.includes(i)) bar.classList.add('sorted');
        if (highlights.pivot !== undefined && i === highlights.pivot) bar.classList.add('pivot');
        if (highlights.found && highlights.found.includes(i)) bar.classList.add('found');
        const h = (val / maxVal) * containerHeight;
        bar.style.height = `${Math.max(h, 4)}px`;
        bar.style.flex = '1';
        bar.style.position = 'relative';
        const label = document.createElement('div');
        label.style.cssText = 'position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:0.65rem;color:#aaa;';
        label.textContent = val;
        bar.appendChild(label);
        if (highlights.range && i >= highlights.range[0] && i <= highlights.range[1]) {
          bar.style.boxShadow = 'inset 0 0 0 1px rgba(124,77,255,0.3)';
        }
        this.visEl.appendChild(bar);
      });
    },

    async startSort() {
      if (this.running) return;
      this.running = true;
      document.getElementById(`${name}-sort`).disabled = true;
      await sortFn.call(this);
      this.running = false;
      document.getElementById(`${name}-sort`).disabled = false;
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

async function bubbleSortFn() {
  const arr = [...this.array];
  const n = arr.length;
  const sorted = new Set();

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      if (!this.running) { this.array = arr; this.renderBars(); return; }
      this.array = arr;
      this.renderBars({ comparing: [j, j + 1] });
      this.updateStep(`Comparing elements at index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})`);
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        this.array = arr;
        this.renderBars({ swapping: [j, j + 1], sorted: [...sorted] });
        this.updateStep(`Swapped ${arr[j + 1]} and ${arr[j]}`);
      }
      await this.sleep();
    }
    sorted.add(n - 1 - i);
  }
  sorted.add(0);
  this.array = arr;
  this.renderBars({ sorted: [...sorted] });
  this.updateStep('Sorting complete!');
}

async function selectionSortFn() {
  const arr = [...this.array];
  const n = arr.length;
  const sorted = new Set();

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (!this.running) { this.array = arr; this.renderBars(); return; }
      this.array = arr;
      this.renderBars({ comparing: [j, minIdx], sorted: [...sorted] });
      this.updateStep(`Finding minimum: checking ${arr[j]} vs current min ${arr[minIdx]}`);
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
      await this.sleep();
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      this.array = arr;
      this.renderBars({ swapping: [i, minIdx], sorted: [...sorted] });
      this.updateStep(`Swapped ${arr[i]} (at ${i}) with ${arr[minIdx]} (at ${minIdx})`);
      await this.sleep();
    }
    sorted.add(i);
  }
  sorted.add(n - 1);
  this.array = arr;
  this.renderBars({ sorted: [...sorted] });
  this.updateStep('Sorting complete!');
}

async function insertionSortFn() {
  const arr = [...this.array];
  const n = arr.length;
  const sorted = new Set([0]);

  for (let i = 1; i < n; i++) {
    let j = i;
    this.array = arr;
    this.renderBars({ comparing: [j], sorted: [...sorted] });
    this.updateStep(`Picking element ${arr[j]} at index ${j}`);
    await this.sleep();
    while (j > 0 && arr[j - 1] > arr[j]) {
      if (!this.running) { this.array = arr; this.renderBars(); return; }
      [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
      this.array = arr;
      this.renderBars({ swapping: [j - 1, j], sorted: [...sorted] });
      this.updateStep(`Moving ${arr[j]} left`);
      j--;
      await this.sleep();
    }
    sorted.add(i);
  }
  this.array = arr;
  this.renderBars({ sorted: [...new Set(Array.from({length: n}, (_, i) => i))] });
  this.updateStep('Sorting complete!');
}

async function mergeSortFn() {
  const arr = [...this.array];
  const n = arr.length;

  async function mergeSort(arr, start, end, instance) {
    if (end - start <= 1) return;
    const mid = Math.floor((start + end) / 2);
    await mergeSort(arr, start, mid, instance);
    await mergeSort(arr, mid, end, instance);
    await merge(arr, start, mid, end, instance);
  }

  async function merge(arr, start, mid, end, instance) {
    const left = arr.slice(start, mid);
    const right = arr.slice(mid, end);
    let i = 0, j = 0, k = start;

    while (i < left.length && j < right.length) {
      if (!instance.running) { instance.array = arr; instance.renderBars(); return; }
      instance.array = arr;
      const comparing = Array.from({length: end - start}, (_, idx) => start + idx);
      instance.renderBars({ comparing });
      instance.updateStep(`Merging: comparing ${left[i]} and ${right[j]}`);
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        i++;
      } else {
        arr[k] = right[j];
        j++;
      }
      k++;
      await instance.sleep();
    }
    while (i < left.length) {
      arr[k] = left[i]; i++; k++;
    }
    while (j < right.length) {
      arr[k] = right[j]; j++; k++;
    }
    instance.array = arr;
    instance.renderBars({ sorted: Array.from({length: end}, (_, idx) => idx) });
    await instance.sleep();
  }

  await mergeSort(arr, 0, n, this);
  if (this.running) {
    this.array = arr;
    this.renderBars({ sorted: Array.from({length: n}, (_, i) => i) });
    this.updateStep('Sorting complete!');
  }
}

async function quickSortFn() {
  const arr = [...this.array];

  async function quickSort(arr, low, high, instance) {
    if (low < high) {
      const pi = await partition(arr, low, high, instance);
      await quickSort(arr, low, pi - 1, instance);
      await quickSort(arr, pi + 1, high, instance);
    }
  }

  async function partition(arr, low, high, instance) {
    const pivot = arr[high];
    let i = low - 1;
    instance.array = arr;
    instance.renderBars({ pivot: high, range: [low, high] });
    instance.updateStep(`Pivot: ${pivot}  —  range [${low}..${high}]`);
    await instance.sleep();

    for (let j = low; j < high; j++) {
      if (!instance.running) { instance.array = arr; instance.renderBars(); return i + 1; }
      instance.array = arr;
      instance.renderBars({ comparing: [j], pivot: high, range: [low, high] });
      instance.updateStep(`Compare arr[${j}]=${arr[j]} with pivot ${pivot}  —  i=${i}`);
      await instance.sleep();
      if (arr[j] < pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        instance.array = arr;
        instance.renderBars({ swapping: [i, j], pivot: high, range: [low, high] });
        instance.updateStep(`Swap arr[${i}] ↔ arr[${j}]  (${arr[i]} ↔ ${arr[j]})`);
        await instance.sleep();
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    instance.array = arr;
    instance.renderBars({ swapping: [i + 1, high], range: [low, high] });
    instance.updateStep(`Place pivot ${arr[i + 1]} at position ${i + 1}`);
    await instance.sleep();
    return i + 1;
  }

  await quickSort(arr, 0, arr.length - 1, this);
  if (this.running) {
    this.array = arr;
    this.renderBars({ sorted: Array.from({length: arr.length}, (_, i) => i) });
    this.updateStep('Sorting complete!');
  }
}

const bubbleSortCode = `for (let i = 0; i < n - 1; i++) {
  for (let j = 0; j < n - 1 - i; j++) {
    if (arr[j] > arr[j + 1]) {
      swap(arr[j], arr[j + 1]);
    }
  }
}`;

const selectionSortCode = `for (let i = 0; i < n - 1; i++) {
  let minIdx = i;
  for (let j = i + 1; j < n; j++) {
    if (arr[j] < arr[minIdx]) {
      minIdx = j;
    }
  }
  swap(arr[i], arr[minIdx]);
}`;

const insertionSortCode = `for (let i = 1; i < n; i++) {
  let j = i;
  while (j > 0 && arr[j - 1] > arr[j]) {
    swap(arr[j - 1], arr[j]);
    j--;
  }
}`;

const mergeSortCode = `function mergeSort(arr, start, end) {
  if (end - start <= 1) return;
  mid = floor((start + end) / 2);
  mergeSort(arr, start, mid);
  mergeSort(arr, mid, end);
  merge(arr, start, mid, end);
}`;

const quickSortCode = `function quickSort(arr, low, high) {
  if (low < high) {
    pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}

function partition(arr, low, high) {
  pivot = arr[high];
  i = low - 1;
  for (j = low; j < high; j++) {
    if (arr[j] < pivot) {
      i++;
      swap(arr[i], arr[j]);
    }
  }
  swap(arr[i + 1], arr[high]);
  return i + 1;
}`;

App.register('bubble-sort', createSortingModule('bubble-sort', 'Bubble Sort', 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.', bubbleSortCode, bubbleSortFn));
App.register('selection-sort', createSortingModule('selection-sort', 'Selection Sort', 'Divides the input into a sorted and unsorted region, repeatedly selecting the smallest element from the unsorted region.', selectionSortCode, selectionSortFn));
App.register('insertion-sort', createSortingModule('insertion-sort', 'Insertion Sort', 'Builds the final sorted array one element at a time by repeatedly picking the next element and inserting it into the correct position.', insertionSortCode, insertionSortFn));
App.register('merge-sort', createSortingModule('merge-sort', 'Merge Sort', 'Divide and conquer algorithm that divides the array into halves, recursively sorts them, then merges the sorted halves.', mergeSortCode, mergeSortFn));
App.register('quick-sort', createSortingModule('quick-sort', 'Quick Sort', 'Divide and conquer algorithm that picks a pivot element and partitions the array around the pivot.', quickSortCode, quickSortFn));
