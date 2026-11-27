(() => {
  const params = new URLSearchParams(location.search);
  const detached = params.get('mode') === 'detached';
  const host = detached ? window.opener : window.parent !== window ? window.parent : null;
  const video = document.querySelector('video');
  const sceneLink = document.querySelector('#scene');
  const performers = document.querySelector('#performers');
  const status = document.querySelector('#status');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const like = document.querySelector('#like');
  const reattach = document.querySelector('#reattach');
  const pageSize = 24;
  const sort = 'random_' + Math.floor(Math.random() * 1000000000);
  const scenes = [];
  const queued = new Set();
  let index = -1, page = 1, count = Infinity, loading = false;

  function likeKey() {
    return 'goo-tittok-like:' + scenes[index].id;
  }

  function updateLike() {
    like.disabled = index < 0;
    like.setAttribute('aria-pressed', String(index >= 0 && localStorage.getItem(likeKey()) === '1'));
  }

  like.onclick = () => {
    if (index < 0) return;
    const key = likeKey();
    if (localStorage.getItem(key) === '1') localStorage.removeItem(key);
    else localStorage.setItem(key, '1');
    updateLike();
  };
  window.addEventListener('storage', (event) => {
    if (index >= 0 && event.key === likeKey()) updateLike();
  });

  async function query(query, variables) {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    if (!response.ok) throw new Error('Library request failed (' + response.status + ')');
    const result = await response.json();
    if (result.errors?.length) throw new Error(result.errors[0].message);
    return result.data;
  }

  function send(type) {
    host?.postMessage({ type, scene: scenes[index]?.id, time: video.currentTime || 0 }, location.origin);
  }

  function show(at, time = 0) {
    index = at;
    const scene = scenes[index];
    const autoplay = video.currentSrc && !video.paused;
    video.poster = '/scene/' + scene.id + '/screenshot';
    video.onloadedmetadata = () => {
      if (time > 0) video.currentTime = Math.min(time, video.duration || time);
      send('goo-tittok-position');
    };
    video.src = '/scene/' + scene.id + '/stream';
    host?.postMessage({ type: 'goo-tittok-position', scene: scene.id, time }, location.origin);
    if (autoplay) video.play().catch(() => {});
    sceneLink.href = '/scenes/' + scene.id;
    sceneLink.textContent = scene.title || 'Scene ' + scene.id;
    sceneLink.hidden = false;
    const credits = (scene.performers || []).map(({ id, name, image_path }) => {
      const link = document.createElement('a');
      link.href = '/performers/' + encodeURIComponent(id);
      link.target = '_blank';
      link.rel = 'noopener';
      const avatar = document.createElement('span');
      avatar.className = 'performer-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = Array.from(name.trim())[0]?.toUpperCase() || '?';
      if (image_path) {
        const image = document.createElement('img');
        image.alt = '';
        image.addEventListener('error', () => image.remove(), { once: true });
        image.src = '/performer/' + encodeURIComponent(id) + '/image';
        avatar.append(image);
      }
      const label = document.createElement('span');
      label.textContent = name;
      link.append(avatar, label);
      return link;
    });
    performers.replaceChildren(...credits);
    performers.hidden = credits.length === 0;
    updateLike();
    status.textContent = '';
  }

  function updateControls() {
    previous.disabled = loading || index <= 0;
    next.disabled = loading || (index + 1 >= scenes.length && (page - 1) * pageSize >= count);
  }

  async function advance() {
    if (loading) return;
    loading = true;
    updateControls();
    try {
      while (index + 1 >= scenes.length && (page - 1) * pageSize < count) {
        status.textContent = 'Loading scenes…';
        const data = await query(
          'query TitTokFeed($page:Int!,$sort:String!){findScenes(filter:{page:$page,per_page:24,sort:$sort}){count scenes{id title performers{id name image_path}}}}',
          { page, sort },
        );
        count = data.findScenes.count;
        page++;
        for (const scene of data.findScenes.scenes) {
          if (queued.has(scene.id)) continue;
          queued.add(scene.id);
          scenes.push(scene);
        }
      }
      if (index + 1 < scenes.length) show(index + 1);
      else status.textContent = index < 0 ? 'No scenes available.' : 'You’ve reached the end of the feed.';
    } catch (error) {
      status.textContent = error.message + '. Select Next to retry.';
    } finally {
      loading = false;
      updateControls();
    }
  }

  previous.onclick = () => { if (index > 0) show(index - 1); updateControls(); };
  next.onclick = advance;
  video.onseeked = video.ontimeupdate = () => send('goo-tittok-position');
  video.onerror = () => { status.textContent = 'This scene could not play. Select Next to continue.'; };
  reattach.hidden = !detached || !host;
  reattach.onclick = () => send('goo-tittok-reattach');
  let lastWheel = -Infinity;
  video.addEventListener('wheel', (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) < 12) return;
    event.preventDefault();
    const now = performance.now();
    const idle = now - lastWheel > 200;
    lastWheel = now;
    if (idle) (event.deltaY > 0 ? next : previous).click();
  }, { passive: false });
  document.addEventListener('keydown', (event) => {
    if (event.target !== document.body) return;
    if (event.key === 'ArrowDown' && !next.disabled) { event.preventDefault(); next.click(); }
    if (event.key === 'ArrowUp' && !previous.disabled) { event.preventDefault(); previous.click(); }
  });

  async function start() {
    const scene = params.get('scene');
    if (/^\d+$/.test(scene || '')) {
      try {
        const data = await query('query TitTokScene($id:ID!){findScene(id:$id){id title performers{id name image_path}}}', { id: scene });
        if (data.findScene) {
          scenes.push(data.findScene);
          queued.add(data.findScene.id);
          show(0, Math.max(0, Number(params.get('time')) || 0));
          updateControls();
          return;
        }
      } catch { /* An unavailable scene can be skipped on launch. */ }
    }
    await advance();
  }
  start();
})();
