<script>
  import { data } from './data.js';
  import { openDB, clearStore, saveItems, loadItems } from './idb.js';

  const dbReady = openDB().then(db => clearStore(db).then(() => db));

  const basicItems = data.map(d => ({
    id: d.id,
    primary: d.value,
    imageUrl: '/item-icon.svg',
    imageClass: 'w-8 h-8 shrink-0 rounded',
  }));

  let items = $state([]);
  let renderTime = $state(null);
  let idbTime = $state(null);
  let apiTime = $state(null);
  let avatarTime = $state(null);

  function runTest() {
    const start = performance.now();
    items = basicItems.slice();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        renderTime = (performance.now() - start).toFixed(2);
      });
    });
  }

  async function runIdbTest() {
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
    items = newItems;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        idbTime = (performance.now() - start).toFixed(2);
      });
    });
  }

  async function runApiTest() {
    const start = performance.now();
    const results = Array.from({ length: 10000 }, (_, i) => ({
      id: (i % 5000) + 1,
      title: `Mock Photo ${i + 1}`,
      // thumbnailUrl: `https://via.placeholder.com/150/${Math.floor(Math.random()*16777215).toString(16)}`
    }));
    items = results.filter(Boolean).map(photo => ({
      id: crypto.randomUUID(),
      primary: photo.title,
      imageClass: 'w-10 h-10 shrink-0 rounded object-cover',
    }));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        apiTime = (performance.now() - start).toFixed(2);
      });
    });
  }

  function runAvatarTest() {
    const start = performance.now();
    items = Array.from({ length: 10000 }, () => {
      const num = Math.floor(Math.random() * 10000);
      const num2 = Math.min(50, num);
      return {
        id: crypto.randomUUID(),
        primary: `Item ${num}`,
        imageUrl: `https://ui-avatars.com/api/?name=Item${num2}&background=random&size=100`,
        imageClass: 'w-[100px] h-[100px] shrink-0 rounded',
      };
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        avatarTime = (performance.now() - start).toFixed(2);
      });
    });
  }

  function deleteItem(id) {
    items = items.filter(item => item.id !== id);
  }

  let listEl;
  function runAnimationTest() {
    if (!listEl) return;
    listEl.classList.remove('animate-items');
    void listEl.offsetWidth;
    listEl.classList.add('animate-items');
    setTimeout(() => listEl.classList.remove('animate-items'), 600);
  }
</script>

<div class="min-h-screen bg-gray-950 text-white p-8">
  <div class="mb-6 flex flex-col gap-3">
    <h1 class="text-3xl font-bold tracking-tight">Svelte 5 Benchmark</h1>
    <div class="flex flex-wrap gap-3">
      <button onclick={runTest} class="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
        Run Test
      </button>
      <button onclick={runIdbTest} class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
        Run IndexedDB Test
      </button>
      <button onclick={runApiTest} class="px-5 py-2 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
        Run API Test
      </button>
      <button onclick={runAvatarTest} class="px-5 py-2 bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
        Run Avatar Test
      </button>
      <button onclick={runAnimationTest} class="px-5 py-2 bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
        Animate All
      </button>
    </div>
    <div class="flex flex-col gap-1">
      {#if renderTime !== null}<p class="text-emerald-400 font-mono text-sm font-semibold">Final Render Time: {renderTime}ms</p>{/if}
      {#if idbTime !== null}<p class="text-cyan-400 font-mono text-sm font-semibold">IndexedDB Render Time: {idbTime}ms</p>{/if}
      {#if apiTime !== null}<p class="text-amber-400 font-mono text-sm font-semibold">API Test Time: {apiTime}ms</p>{/if}
      {#if avatarTime !== null}<p class="text-violet-400 font-mono text-sm font-semibold">Avatar Test Time: {avatarTime}ms</p>{/if}
    </div>
  </div>
  <div bind:this={listEl} class="flex flex-col gap-1.5">
    {#each items as item (item.id)}
      <div class="flex items-center gap-3 bg-gray-800/50 hover:bg-gray-800 rounded-lg px-4 py-2.5 transition-colors">
        <img src={item.imageUrl} alt="" class={item.imageClass} />
        <span class="flex-1 text-gray-300 text-sm truncate">{item.primary}</span>
        <button
          onclick={() => deleteItem(item.id)}
          class="shrink-0 px-3 py-1 text-xs rounded-md bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-red-500 transition-all cursor-pointer"
        >
          Delete
        </button>
      </div>
    {/each}
  </div>
</div>
