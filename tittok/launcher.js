(() => {
  const assets = '/plugin/tittok/assets/app/';
  const app = assets + 'index.html';
  let panel, frame, popup, position;

  function playerURL(mode) {
    const query = new URLSearchParams({ mode });
    if (position) {
      query.set('scene', position.scene);
      query.set('time', position.time);
    }
    return app + '?' + query;
  }

  function hide() {
    panel.hidden = true;
    frame.remove();
    frame = null;
  }

  function show() {
    if (!panel) {
      panel = Object.assign(document.createElement('section'), { id: 'tittok-player' });
      panel.setAttribute('aria-label', 'TitTok player');
      panel.style.cssText = 'position:fixed;right:12px;bottom:12px;width:min(400px,calc(100vw - 24px));height:min(730px,calc(100dvh - 24px));min-width:min(260px,90vw);min-height:240px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);z-index:1050;resize:both;overflow:hidden;background:#21131a;color:#fff0f6;border:1px solid #aa5e6f;border-radius:12px;box-shadow:0 16px 42px #000a';
      panel.innerHTML = '<header style="height:38px;display:flex;align-items:center;padding:0 10px;gap:8px;cursor:move;touch-action:none"><strong style="margin-right:auto;display:flex;align-items:center;gap:7px;color:#ffb9d8"><img src="' + assets + 'tittok-glyph.svg" alt="" width="24" height="24">TitTok</strong><button type="button" data-detach>↗ Detach</button><button type="button" data-close aria-label="Close TitTok">×</button></header>';
      const header = panel.firstElementChild;
      for (const button of header.querySelectorAll('button')) {
        button.style.cssText = 'font:inherit;color:inherit;background:#38202a;border:1px solid #aa5e6f;border-radius:8px;padding:2px 8px;cursor:pointer';
      }
      header.querySelector('[data-close]').onclick = hide;
      header.querySelector('[data-detach]').onclick = () => {
        popup = window.open(playerURL('detached'), 'TitTokPlayer', 'popup=yes,width=420,height=740,resizable=yes');
        if (popup && !popup.closed) {
          hide();
          popup.focus();
        }
      };
      let drag;
      header.onpointerdown = (event) => {
        if (event.button !== 0 || event.target.closest('button')) return;
        const rect = panel.getBoundingClientRect();
        drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        header.setPointerCapture(event.pointerId);
      };
      header.onpointermove = (event) => {
        if (!drag) return;
        const left = Math.max(0, Math.min(innerWidth - panel.offsetWidth, event.clientX - drag.x));
        const top = Math.max(0, Math.min(innerHeight - 38, event.clientY - drag.y));
        Object.assign(panel.style, { left: left + 'px', top: top + 'px', right: 'auto', bottom: 'auto' });
      };
      header.onlostpointercapture = () => { drag = null; };
      document.body.append(panel);
    }
    panel.hidden = false;
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'TitTok feed';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.style.cssText = 'display:block;border:0;width:100%;height:calc(100% - 38px)';
    frame.src = playerURL('attached');
    panel.append(frame);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('[data-tittok-dock]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (popup && !popup.closed) popup.focus();
    else if (frame) hide();
    else show();
  });

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.source ||
        (event.source !== frame?.contentWindow && event.source !== popup)) return;
    const { type, scene, time } = event.data || {};
    if ((type === 'tittok-position' || type === 'tittok-reattach') &&
        typeof scene === 'string' && /^\d+$/.test(scene) && Number.isFinite(time) && time >= 0) {
      position = { scene, time };
    }
    if (type === 'tittok-reattach' && event.source === popup) {
      popup.close();
      popup = null;
      show();
    }
  });

  function addStashLink() {
    const navbar = document.querySelector('#root .navbar');
    if (!navbar || navbar.querySelector('[data-tittok-link]')) return;
    const link = document.createElement('a');
    link.dataset.tittokLink = '';
    link.className = 'btn btn-secondary';
    link.href = app;
    link.textContent = 'TitTok';
    (navbar.querySelector('.navbar-buttons') || navbar).append(link);
  }

  new MutationObserver(addStashLink).observe(document.documentElement, { childList: true, subtree: true });
  addStashLink();
})();
