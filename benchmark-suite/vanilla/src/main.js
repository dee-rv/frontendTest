import Navigo from 'navigo';
import { data } from './data.js';
import { openDB, clearStore, saveItems, loadItems } from './idb.js';
import './style.css';

const dbReady = openDB().then(db => clearStore(db).then(() => db));

const basicItems = data.map(d => ({
  id: d.id,
  primary: d.value,
  imageUrl: '/item-icon.svg',
  imageClass: 'w-8 h-8 shrink-0 rounded',
}));

const router = new Navigo('/');

function mountBenchmark() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.className = 'min-h-screen bg-gray-950 text-white p-8';

  const header = document.createElement('div');
  header.className = 'mb-6 flex flex-col gap-3';

  const h1 = document.createElement('h1');
  h1.textContent = 'Vanilla JS Benchmark';
  h1.className = 'text-3xl font-bold tracking-tight';

  const btnRow = document.createElement('div');
  btnRow.className = 'flex flex-wrap gap-3';

  const timeRow = document.createElement('div');
  timeRow.className = 'flex flex-col gap-1';

  const list = document.createElement('div');
  list.className = 'flex flex-col gap-1.5';

  function makeButton(label, bgClass) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.className = `px-5 py-2 ${bgClass} text-white font-semibold rounded-lg transition-colors cursor-pointer`;
    return btn;
  }

  function makeTimeDisplay(colorClass) {
    const p = document.createElement('p');
    p.className = `${colorClass} font-mono text-sm font-semibold hidden`;
    return p;
  }

  const runBtn = makeButton('Run Test', 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700');
  const idbBtn = makeButton('Run IndexedDB Test', 'bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700');
  const apiBtn = makeButton('Run API Test', 'bg-amber-600 hover:bg-amber-500 active:bg-amber-700');
  const avatarBtn = makeButton('Run Avatar Test', 'bg-violet-600 hover:bg-violet-500 active:bg-violet-700');
  const animBtn = makeButton('Animate All', 'bg-teal-600 hover:bg-teal-500 active:bg-teal-700');

  const renderTimeEl = makeTimeDisplay('text-emerald-400');
  const idbTimeEl = makeTimeDisplay('text-cyan-400');
  const apiTimeEl = makeTimeDisplay('text-amber-400');
  const avatarTimeEl = makeTimeDisplay('text-violet-400');

  btnRow.append(runBtn, idbBtn, apiBtn, avatarBtn, animBtn);
  timeRow.append(renderTimeEl, idbTimeEl, apiTimeEl, avatarTimeEl);
  header.append(h1, btnRow, timeRow);
  app.append(header, list);

  function renderItems(unifiedItems) {
    list.innerHTML = '';
    const fragment = document.createDocumentFragment();
    unifiedItems.forEach(item => {
      const div = document.createElement('div');
      div.className = 'flex items-center gap-3 bg-gray-800/50 hover:bg-gray-800 rounded-lg px-4 py-2.5 transition-colors';

      const img = document.createElement('img');
      img.src = item.imageUrl;
      img.alt = '';
      img.className = item.imageClass;

      const span = document.createElement('span');
      span.textContent = item.primary;
      span.className = 'flex-1 text-gray-300 text-sm truncate';

      const btn = document.createElement('button');
      btn.textContent = 'Delete';
      btn.className = 'shrink-0 px-3 py-1 text-xs rounded-md bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-red-500 transition-all cursor-pointer';
      btn.addEventListener('click', () => div.remove());

      div.append(img, span, btn);
      fragment.appendChild(div);
    });
    list.appendChild(fragment);
  }

  function showTime(el, label, start) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const time = (performance.now() - start).toFixed(2);
        console.log(`${label}: ${time}ms`);
        el.textContent = `${label}: ${time}ms`;
        el.classList.remove('hidden');
      });
    });
  }

  runBtn.addEventListener('click', () => {
    const start = performance.now();
    renderItems(basicItems);
    showTime(renderTimeEl, 'Final Render Time', start);
  });

  idbBtn.addEventListener('click', async () => {
    const db = await dbReady;
    const start = performance.now();
    const stored = await loadItems(db);
    let newItems;
    if (stored.length > 0) {
      newItems = stored;
    } else {
      newItems = basicItems.slice();
      await saveItems(db, newItems);
    }
    renderItems(newItems);
    showTime(idbTimeEl, 'IndexedDB Render Time', start);
  });

  apiBtn.addEventListener('click', async () => {
    const start = performance.now();
    const results = Array.from({ length: 10000 }, (_, i) => ({
      id: (i % 5000) + 1,
      title: `Mock Photo ${i + 1}`,
      // thumbnailUrl: `https://via.placeholder.com/150/${Math.floor(Math.random()*16777215).toString(16)}`
    }));
    const newItems = results.filter(Boolean).map(photo => ({
      id: crypto.randomUUID(),
      primary: photo.title,
      imageClass: 'w-10 h-10 shrink-0 rounded object-cover',
    }));
    renderItems(newItems);
    showTime(apiTimeEl, 'API Test Time', start);
  });

  animBtn.addEventListener('click', () => {
    list.classList.remove('animate-items');
    void list.offsetWidth;
    list.classList.add('animate-items');
    setTimeout(() => list.classList.remove('animate-items'), 600);
  });

  avatarBtn.addEventListener('click', () => {
    const start = performance.now();
    const newItems = Array.from({ length: 10000 }, () => {
      const num = Math.floor(Math.random() * 10000);
      const num2 = Math.min(50, num);

      return {
        id: crypto.randomUUID(),
        primary: `Item ${num}`,
        imageUrl: `https://ui-avatars.com/api/?name=Item${num2}&background=random&size=100`,
        imageClass: 'w-[100px] h-[100px] shrink-0 rounded',
      };
    });
    renderItems(newItems);
    showTime(avatarTimeEl, 'Avatar Test Time', start);
  });
}

router.on('/', mountBenchmark);
router.resolve();
