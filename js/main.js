const App = {
  currentPage: null,
  currentInstance: null,
  pages: {},

  init() {
    this.setupNavigation();
    this.setupMenuToggle();
    this.setupWelcomeCards();
    window.addEventListener('hashchange', () => {
      const page = location.hash.slice(1) || 'welcome';
      this.navigate(page);
    });
    const page = location.hash.slice(1) || 'welcome';
    this.navigate(page);
  },

  register(name, instance) {
    this.pages[name] = instance;
  },

  setupNavigation() {
    document.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const page = el.dataset.page;
        this.navigate(page);
        if (window.innerWidth <= 768) {
          document.getElementById('sidebar').classList.remove('open');
        }
      });
    });
  },

  setupMenuToggle() {
    document.getElementById('menuToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
  },

  setupWelcomeCards() {
    document.querySelectorAll('.welcome-card').forEach(card => {
      card.addEventListener('click', () => {
        this.navigate(card.dataset.page);
      });
    });
  },

  navigate(page) {
    if (this.currentInstance && this.currentInstance.destroy) {
      this.currentInstance.destroy();
    }

    document.querySelectorAll('.nav-section a').forEach(a => a.classList.remove('active'));
    const navLink = document.querySelector(`[data-page="${page}"]`);
    if (navLink) navLink.classList.add('active');

    const contentArea = document.getElementById('contentArea');
    const pageTitle = document.getElementById('pageTitle');

    if (page === 'welcome') {
      contentArea.innerHTML = `
        <div class="welcome">
          <h1>Learn Data Structures & Algorithms</h1>
          <p>Interactive visualizations to help you understand how algorithms and data structures work.</p>
          <div class="welcome-grid">
            <div class="welcome-card" data-page="bubble-sort">
              <span class="icon">&#9881;</span>
              <h3>Sorting</h3>
              <p>Bubble, Selection, Insertion, Merge, Quick Sort</p>
            </div>
            <div class="welcome-card" data-page="linear-search">
              <span class="icon">&#128269;</span>
              <h3>Searching</h3>
              <p>Linear & Binary Search</p>
            </div>
            <div class="welcome-card" data-page="linked-list">
              <span class="icon">&#128196;</span>
              <h3>Data Structures</h3>
              <p>Linked List, Stack, Queue, Binary Tree</p>
            </div>
            <div class="welcome-card" data-page="graph">
              <span class="icon">&#128300;</span>
              <h3>Graphs</h3>
              <p>BFS & DFS Traversal</p>
            </div>
          </div>
        </div>
      `;
      this.setupWelcomeCards();
      pageTitle.textContent = 'Welcome to DSA Visualizer';
      this.currentPage = 'welcome';
      this.currentInstance = null;
      return;
    }

    this.currentPage = page;
    const instance = this.pages[page];
    if (instance) {
      pageTitle.textContent = instance.title || page;
      contentArea.innerHTML = instance.render();
      this.currentInstance = instance;
      instance.mount();
      if (location.hash.slice(1) !== page) {
        history.pushState(null, '', '#' + page);
      }
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
