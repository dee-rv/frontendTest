import { useState, useRef } from 'react';
import { block } from 'million/react';
import { data } from './data';
import { openDB, clearStore, saveItems, loadItems } from './idb';
import './index.css';

const dbReady = openDB().then(db => clearStore(db).then(() => db));

const basicItems = data.map(d => ({
  id: d.id,
  primary: d.value,
  imageUrl: '/item-icon.svg',
  imageClass: 'w-8 h-8 shrink-0 rounded',
}));

const Item = block(function Item({ id, primary, imageUrl, imageClass }) {
  return (
    <div
      className="flex items-center gap-3 bg-gray-800/50 hover:bg-gray-800 rounded-lg px-4 py-2.5 transition-colors"
      data-id={id}
    >
      <img src={imageUrl} alt="" className={imageClass} />
      <span className="flex-1 text-gray-300 text-sm truncate">{primary}</span>
      <button className="shrink-0 px-3 py-1 text-xs rounded-md bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-red-500 transition-all cursor-pointer">
        Delete
      </button>
    </div>
  );
});

function App() {
  const [items, setItems] = useState([]);
  const [renderTime, setRenderTime] = useState(null);
  const [idbTime, setIdbTime] = useState(null);
  const [apiTime, setApiTime] = useState(null);
  const [avatarTime, setAvatarTime] = useState(null);
  const listRef = useRef(null);

  const runTest = () => {
    const start = performance.now();
    setItems(basicItems.slice());
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setRenderTime((performance.now() - start).toFixed(2));
      });
    });
  };

  const runIdbTest = async () => {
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
    setItems(newItems);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIdbTime((performance.now() - start).toFixed(2));
      });
    });
  };

  const runApiTest = async () => {
    const start = performance.now();

    const results = Array.from({ length: 10000 }, (_, i) => ({
      id: (i % 5000) + 1,
      title: `Mock Photo ${i + 1}`,
      // thumbnailUrl: `https://via.placeholder.com/150/${Math.floor(Math.random()*16777215).toString(16)}`
    }));

    setItems(
        results.map(photo => ({
          id: crypto.randomUUID(),
          primary: photo.title,
          imageClass: 'w-10 h-10 shrink-0 rounded object-cover',
        }))
    );

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setApiTime((performance.now() - start).toFixed(2));
      });
    });
  };

  const runAvatarTest = () => {
    const start = performance.now();
    setItems(
      Array.from({ length: 10000 }, () => {
        const num = Math.floor(Math.random() * 10000);
        const num2 = Math.min(50, num);
        return {
          id: crypto.randomUUID(),
          primary: `Item ${num}`,
          imageUrl: `https://ui-avatars.com/api/?name=Item${num2}&background=random&size=100`,
          imageClass: 'w-[100px] h-[100px] shrink-0 rounded',
        };
      })
    );
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAvatarTime((performance.now() - start).toFixed(2));
      });
    });
  };

  const runAnimationTest = () => {
    const el = listRef.current;
    if (!el) return;
    el.classList.remove('animate-items');
    void el.offsetWidth;
    el.classList.add('animate-items');
    setTimeout(() => el.classList.remove('animate-items'), 600);
  };

  const handleListClick = (e) => {
    if (e.target.tagName === 'BUTTON') {
      const itemEl = e.target.closest('[data-id]');
      if (itemEl) {
        const id = itemEl.getAttribute('data-id');
        setItems(prev => prev.filter(item => item.id !== id));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="mb-6 flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight">React + Million.js Benchmark</h1>
        <div className="flex flex-wrap gap-3">
          <button onClick={runTest} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
            Run Test
          </button>
          <button onClick={runIdbTest} className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
            Run IndexedDB Test
          </button>
          <button onClick={runApiTest} className="px-5 py-2 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
            Run API Test
          </button>
          <button onClick={runAvatarTest} className="px-5 py-2 bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
            Run Avatar Test
          </button>
          <button onClick={runAnimationTest} className="px-5 py-2 bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
            Animate All
          </button>
        </div>
        <div className="flex flex-col gap-1">
          {renderTime !== null && <p className="text-emerald-400 font-mono text-sm font-semibold">Final Render Time: {renderTime}ms</p>}
          {idbTime !== null && <p className="text-cyan-400 font-mono text-sm font-semibold">IndexedDB Render Time: {idbTime}ms</p>}
          {apiTime !== null && <p className="text-amber-400 font-mono text-sm font-semibold">API Test Time: {apiTime}ms</p>}
          {avatarTime !== null && <p className="text-violet-400 font-mono text-sm font-semibold">Avatar Test Time: {avatarTime}ms</p>}
        </div>
      </div>
      <div ref={listRef} className="flex flex-col gap-1.5" onClick={handleListClick}>
        {items.map(item => (
          <Item key={item.id} id={item.id} primary={item.primary} imageUrl={item.imageUrl} imageClass={item.imageClass} />
        ))}
      </div>
    </div>
  );
}

export default App;
