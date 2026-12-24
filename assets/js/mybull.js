// MyBull shared UI for WordPress and local preview.
(() => {
  'use strict';

  const config = window.MYBULL_CONFIG || {};
  const lang = config.lang || document.documentElement.lang.split('-')[0];
  const ui = config.ui || {};
  const {catalog = {}, homeSections = {}, rfq = {}, roi = {}, share = {}} = ui;
  // WordPress can supply the original language pack without preview-only labels.
  const extra = ui.extra || ({
    zh:{hours:'每班工时',days:'每年工作天数',hoursError:'每天总工时不能超过 24 小时。',catalogRequest:'请发送最新版铁木牛机器人产品手册。',close:'关闭',remove:'移除'},
    ja:{hours:'1シフトの時間',days:'年間稼働日数',hoursError:'1日当たりの合計稼働時間は24時間以内にしてください。',catalogRequest:'最新の製品カタログをお送りください。',close:'閉じる',remove:'削除'}
  }[lang] || {});
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function enter(node) {
    if (!node || motion.matches) return;
    // Commit the removed class before replaying an interrupted entrance.
    if (node.classList.contains('mb-fade-slide-in')) {
      node.classList.remove('mb-fade-slide-in');
      void getComputedStyle(node).animationName;
    }
    node.classList.add('mb-fade-slide-in');
  }
  const params = new URLSearchParams(location.search);
  const setText = (selector, value, root) => {
    const node = one(selector, root);
    if (node) node.textContent = value;
  };
  const select = (nodes, active) => nodes.forEach(node => {
    const on = node === active;
    node.classList.toggle('is-active', on);
    if (node.getAttribute('role') === 'tab') {
      node.setAttribute('aria-selected', on);
      node.tabIndex = on ? 0 : -1;
    } else node.setAttribute('aria-pressed', on);
  });

  function navigation() {
    const toggle = one('[data-nav-toggle]');
    const menu = one('[data-nav-menu]');
    if (!toggle || !menu) return;
    const expanders = all('[data-menu-expand]', menu);
    const items = all('.mb-nav-item', menu);
    const desktop = matchMedia('(min-width: 1081px)');
    const expand = current => expanders.forEach(button => {
      button.setAttribute('aria-expanded', button === current);
      button.parentElement.classList.toggle('is-open', button === current);
    });
    const drawer = open => {
      toggle.setAttribute('aria-expanded', open);
      menu.classList.toggle('is-open', open);
      if (!open) expand(null);
    };
    toggle.addEventListener('click', () => drawer(!menu.classList.contains('is-open')));
    expanders.forEach(b => b.addEventListener('click', () => {
      const closing = b.getAttribute('aria-expanded') === 'true';
      b.parentElement.classList.toggle('is-dismissed', desktop.matches && closing);
      expand(closing ? null : b);
    }));
    document.addEventListener('click', e => {
      if (toggle.contains(e.target)) return;
      if (!menu.contains(e.target) || e.target.closest('a')) drawer(false);
    });
    items.forEach(item => {
      const collapseOthers = () => {
        item.classList.remove('is-dismissed');
        if (!item.classList.contains('is-open')) expand(null);
        // A clicked trigger can retain focus while the pointer opens a sibling.
        if (desktop.matches) items.forEach(other => {
          if (other !== item && other.matches(':hover,:focus-within')) other.classList.add('is-dismissed');
        });
      };
      item.addEventListener('focusin',collapseOthers);
      item.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') collapseOthers();
      });
    });
    menu.addEventListener('focusout', e => {
      if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== toggle) drawer(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (menu.classList.contains('is-open')) toggle.focus();
      else if (desktop.matches) {
        const item = one('.mb-nav-item:is(.is-open,:focus-within,:hover):not(.is-dismissed)',menu);
        if (item?.contains(document.activeElement)) one('[data-menu-expand]',item)?.focus();
        item?.classList.add('is-dismissed');
      }
      drawer(false);
    });
    desktop.addEventListener('change', () => drawer(false));
  }

  function siteSearch() {
    const dialog = one('[data-search-modal]');
    if (!dialog?.showModal) return;
    const input = one('[data-search-input]', dialog);
    const results = one('[data-search-results]', dialog);
    const index = config.searchIndex || [];
    const {quick = 'Featured models', empty = 'No results found.', viewAll = 'View all results for “%s”'} = ui.search || {};
    const element = (tag, text, className) => {
      const node = document.createElement(tag);
      node.textContent = text;
      node.className = className;
      return node;
    };
    function update() {
      const query = input.value.trim().slice(0,120);
      const terms = query.toLowerCase().split(/\s+/);
      const matches = query ? index.filter(({t,s,k,q}) => {
        const text = [t,s,k,q].join(' ').toLowerCase();
        return terms.every(term => text.includes(term));
      }) : index.slice(0,6);
      const list = document.createDocumentFragment();
      if (!matches.length || !query) list.append(element('p', matches.length ? quick : empty, 'mb-meta'));
      for (const item of matches.slice(0,8)) {
        const link = element('a', '', 'mb-search-hit');
        link.href = item.u;
        link.append(element('span', item.k, 'mb-meta'), element('span', item.t, 'mb-search-name'));
        list.append(link);
      }
      if (matches.length > 8) {
        const url = new URL(input.form.action);
        url.searchParams.set('s', query);
        const more = element('a', viewAll.replace('%s', () => query), 'mb-search-more');
        more.href = url.href;
        list.append(more);
      }
      results.replaceChildren(list);
      results.scrollTop = 0;
    }
    function open() {
      if (one('dialog[open]')) return;
      input.value = '';
      update();
      dialog.showModal();
      input.focus();
    }
    all('[data-search-open]').forEach(button => button.addEventListener('click', open));
    input.addEventListener('input', update);
    one('[data-search-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      // Escape in a native search field otherwise clears the text first.
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      dialog.close();
    });
    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.repeat ||
          event.target.isContentEditable || event.target.closest?.('input,textarea,select') || one('dialog[open]')) return;
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier ? event.key.toLowerCase() !== 'k' : event.key !== '/') return;
      event.preventDefault();
      open();
    });
  }

  function cookiePreferences() {
    const banner = one('[data-cookie-banner]');
    if (!banner) return;
    const key = 'mybull_cookie_consent';
    const reopen = one('[data-cookie-reopen]');
    let choice, fromFooter = false;
    try { choice = localStorage.getItem(key); } catch { /* Storage may be blocked. */ }
    banner.hidden = choice === 'essential' || choice === 'accepted';
    // Leave both controls usable before a visitor makes a cookie choice.
    const tray = one('[data-compare-tray]');
    const heroActions = one('.mb-v6-host .mb-hero-cinema-inner');
    if ((tray || heroActions) && window.ResizeObserver) {
      new ResizeObserver(() => {
        const offset = banner.hidden ? 0 : banner.offsetHeight + 12;
        tray?.style.setProperty('--mb-cookie-offset', offset + 'px');
        heroActions?.style.setProperty('--mb-cookie-offset', offset + 'px');
      }).observe(banner);
    }
    reopen?.addEventListener('click', () => {
      fromFooter = true;
      banner.hidden = false;
      one('[data-cookie-choice]', banner).focus({preventScroll:true});
    });
    all('[data-cookie-choice]', banner).forEach(button => button.addEventListener('click', () => {
      choice = button.dataset.cookieChoice;
      try { localStorage.setItem(key, choice); } catch { /* Apply the choice on this page. */ }
      banner.hidden = true;
      if (fromFooter) reopen.focus({preventScroll:true});
      fromFooter = false;
      window.dispatchEvent(new CustomEvent('mybull:consent', {detail:choice}));
    }));
  }

  function quickActions() {
    const top = one('[data-back-to-top]');
    if (!top) return;
    const sync = () => { top.hidden = window.scrollY <= 520; };
    window.addEventListener('scroll', sync, {passive:true});
    sync();
    top.addEventListener('click', () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({top:0, behavior:reduced ? 'instant' : 'smooth'});
    });
  }

  function heroHeader() {
    const header = one('[data-hero-header]');
    if (!header) return;
    const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    window.addEventListener('scroll', sync, {passive:true});
    sync();
  }

  function heroSlider(root) {
    const slides = all('[data-hero-slide]', root);
    const dots = all('[data-hero-dot]', root);
    if (slides.length < 2 || slides.length !== dots.length) return;
    let track = one('.mb-hero-track', root);
    // Older WordPress templates place the slides directly inside the viewport.
    if (!track) {
      track = document.createElement('div');
      track.className = 'mb-hero-track';
      track.setAttribute('data-hero-track', '');
      slides[0].before(track);
      track.append(...slides);
    }
    function cloneSlide(slide, edge) {
      if (one(`[data-hero-clone="${edge}"]`, track)) return;
      const clone = slide.cloneNode(true);
      clone.className = 'mb-hero-slide mb-hero-clone';
      clone.removeAttribute('data-hero-slide');
      clone.dataset.heroClone = edge;
      clone.inert = true;
      clone.setAttribute('aria-hidden', 'true');
      all('[id]',clone).forEach(el => el.removeAttribute('id'));
      one('[data-open-brand-film]',clone)?.removeAttribute('data-open-brand-film');
      // Keep a single page heading. The duplicate renders identically at both breakpoints.
      const title = one('h1',clone);
      if (title) {
        const duplicate = document.createElement('h2');
        duplicate.className = 'mb-hero-first-title';
        duplicate.append(...title.childNodes);
        title.replaceWith(duplicate);
      }
      if (edge === 'last') track.prepend(clone);
      else track.append(clone);
    }
    cloneSlide(slides.at(-1), 'last');
    cloneSlide(slides[0], 'first');
    const film = one('[data-brand-film-modal]');
    const dwell = 6000;
    root.style.setProperty('--mb-hero-dwell', dwell + 'ms');
    let index = 0, requested = 0, timer, touch, snapTimer;
    let hovered = false, wrapping = false;
    const move = position => { track.style.transform = `translateX(${-position * 100}%)`; };

    function snap() {
      clearTimeout(snapTimer);
      wrapping = false;
      track.style.transition = 'none';
      move(index + 1);
      // Commit the real slide before allowing another transition in the same frame.
      void track.offsetWidth;
      track.style.removeProperty('transition');
    }
    track.addEventListener('transitionend', event => {
      if (wrapping && event.target === track && event.propertyName === 'transform') snap();
    });
    snap();

    function schedule() {
      clearTimeout(timer);
      const paused = hovered || touch || document.hidden || motion.matches || film?.open || root.matches(':focus-within');
      root.classList.toggle('is-playing', !paused);
      if (!paused) timer = setTimeout(() => change(index + 1), dwell);
    }

    async function change(next) {
      if (wrapping) snap();
      const target = (next + slides.length) % slides.length;
      requested = target;
      const photo = one('img', slides[target]);
      // Keep the current photograph visible on a slow connection.
      if (target !== index && photo && !photo.complete) {
        photo.loading = 'eager';
        try { await photo.decode(); } catch { /* Keep the slide controls usable. */ }
        if (target !== requested || film?.open) return;
      }
      if (slides[index].contains(document.activeElement)) root.focus({preventScroll:true});
      const forward = index === slides.length - 1 && target === 0;
      const backward = index === 0 && target === slides.length - 1;
      index = target;
      wrapping = !motion.matches && (forward || backward);
      if (wrapping) {
        move(forward ? slides.length + 1 : 0);
        // A hidden tab or a reduced-motion change may suppress transitionend.
        snapTimer = setTimeout(snap, 800);
      } else move(index + 1);
      slides.forEach((slide,i) => {
        const active = i === index;
        slide.inert = !active;
        slide.setAttribute('aria-hidden', !active);
        slide.classList.toggle('is-active', active);
      });
      select(dots, dots[index]);
      schedule();
    }

    one('[data-hero-prev]', root)?.addEventListener('click', () => change(requested - 1));
    one('[data-hero-next]', root)?.addEventListener('click', () => change(requested + 1));
    dots.forEach((dot,i) => dot.addEventListener('click', () => change(i)));
    root.addEventListener('keydown', async event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      await change(requested + (event.key === 'ArrowRight' ? 1 : -1));
      if (dots.includes(event.target) && document.activeElement === event.target) dots[index].focus({preventScroll:true});
    });
    root.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') { hovered = true; schedule(); }
    });
    root.addEventListener('pointerleave', () => { hovered = false; schedule(); });
    root.addEventListener('focusin', schedule);
    root.addEventListener('focusout', () => queueMicrotask(schedule));
    root.addEventListener('touchstart', e => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
      schedule();
    }, {passive:true});
    root.addEventListener('touchcancel', () => { touch = null; schedule(); });
    root.addEventListener('touchend', e => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > Math.max(46, Math.abs(dy) * 1.4)) change(index + (dx < 0 ? 1 : -1));
      else schedule();
    }, {passive:true});
    document.addEventListener('visibilitychange', schedule);
    film?.addEventListener('toggle', () => {
      if (film.open) requested = index;
      schedule();
    });
    film?.addEventListener('close', schedule);
    motion.addEventListener('change', () => {
      if (motion.matches && wrapping) snap();
      schedule();
    });
    change(0);
  }

  function brandFilm() {
    const trigger = one('[data-open-brand-film]');
    const dialog = one('[data-brand-film-modal]');
    if (!trigger || !dialog?.showModal) return;
    const video = one('[data-brand-film-video]', dialog);
    if (!video) return;
    trigger.addEventListener('click', () => {
      dialog.showModal();
      // Native controls remain available if playback is blocked or interrupted.
      video.play().catch(() => {});
    });
    one('[data-close-brand-film]', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) video.pause();
    });
  }

  function bindChoices(buttons, show) {
    buttons.forEach((btn,i) => {
      btn.addEventListener('click', () => show(btn));
      btn.addEventListener('keydown', e => {
        const target = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:buttons.length-1}[e.key];
        if (target === undefined) return;
        e.preventDefault();
        const next = buttons[(target + buttons.length) % buttons.length];
        next.focus();
        show(next);
      });
    });
  }

  function tabs(group) {
    const belongs = selector => all(selector,group).filter(el => el.closest('[data-tab-group]') === group);
    const buttons = belongs('[data-tab-btn]');
    const panels = belongs('[data-tab-panel]');
    function show(button) {
      const changed = button.getAttribute('aria-selected') === 'false';
      select(buttons, button);
      panels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== button.dataset.tabBtn;
        panel.classList.toggle('is-active', !panel.hidden);
        if (changed && !panel.hidden) enter(panel);
      });
    }
    bindChoices(buttons, show);
    if (buttons.length) show(buttons.find(b => b.matches('.is-active,[aria-pressed="true"],[aria-selected="true"]')) || buttons[0]);
  }

  function insightFilters() {
    const filters = one('.mb-insight-filters');
    const grid = one('.mb-article-grid');
    if (!filters || !grid) return;
    const buttons = all('[data-insight-filter]', filters);
    const cards = all('[data-insight-type]', grid);
    const hashes = {all:'#insights', news:'#news', blog:'#guides'};
    function show(button) {
      const type = button.dataset.insightFilter;
      const changed = grid.getAttribute('aria-labelledby') !== button.id;
      select(buttons, button);
      grid.setAttribute('aria-labelledby', button.id);
      cards.forEach(card => {
        card.hidden = type !== 'all' && card.dataset.insightType !== type;
      });
      if (changed) enter(grid);
    }
    function fromHash() {
      const hash = location.hash || hashes.all;
      const button = buttons.find(b => hashes[b.dataset.insightFilter] === hash);
      if (button) show(button);
    }
    bindChoices(buttons, button => {
      show(button);
      // Keep the selected view shareable without jumping on click or arrow keys.
      history.replaceState(history.state, '', hashes[button.dataset.insightFilter]);
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  function docFilters() {
    const filters = one('[data-doc-filters]');
    const panel = one('[data-doc-panel]');
    if (!filters || !panel) return;
    const tabs = all('[data-doc-filter]', filters);
    const empty = one('[data-doc-empty]', panel);
    function show(tab) {
      const group = tab.dataset.docFilter;
      const rows = all('[data-doc-group]', panel);
      const counts = {all:rows.length};
      select(tabs, tab);
      panel.setAttribute('aria-labelledby', tab.id);
      rows.forEach(row => {
        const key = row.dataset.docGroup;
        counts[key] = (counts[key] || 0) + 1;
        row.hidden = group !== 'all' && key !== group;
        row.classList.toggle('is-active', !row.hidden);
      });
      tabs.forEach(button => setText('span', `(${counts[button.dataset.docFilter] || 0})`, button));
      if (empty) empty.hidden = counts[group] > 0;
    }
    function fromHash() {
      const hash = location.hash.slice(1);
      const group = !hash || hash === 'document-library' ? 'all' : hash;
      const tab = tabs.find(button => button.dataset.docFilter === group);
      if (!tab) return;
      show(tab);
      if (group !== 'all') filters.scrollIntoView({behavior:'instant', block:'start'});
    }
    bindChoices(tabs, tab => {
      show(tab);
      const group = tab.dataset.docFilter;
      history.replaceState(history.state, '', group === 'all' ? '#document-library' : '#' + group);
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // Preserve the intrinsic ratio when a switcher changes media.
  function swap(image, button, src, alt) {
    const {width, height} = button.dataset;
    if (width && height) {
      image.width = Number(width);
      image.height = Number(height);
    }
    image.alt = alt;
    image.src = src;
  }

  function heroModels(root) {
    const buttons = all('[data-hero-model-btn]', root);
    const image = one('[data-hero-model-img]', root);
    const link = one('[data-hero-model-link]', root);
    if (!buttons.length || !image || !link) return;
    const copy = one('[data-hero-model-name]', root)?.parentElement;
    const cached = new Set([image.src]);
    const preload = button => {
      const src = new URL(button.dataset.src, document.baseURI).href;
      if (cached.has(src)) return;
      cached.add(src);
      const photo = new Image();
      photo.fetchPriority = 'low';
      photo.src = src;
    };
    buttons.forEach(button => button.addEventListener('pointerenter', () => preload(button), {once:true}));
    if (!navigator.connection?.saveData) {
      const warm = () => buttons.forEach(preload);
      if (window.requestIdleCallback) requestIdleCallback(warm, {timeout:2500});
      else setTimeout(warm, 1200);
    }
    let request = 0;
    bindChoices(buttons, async button => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const id = ++request;
      const {src, alt, href, model, category, capacity, dimensions, accuracy, environment} = button.dataset;
      // All observable state changes in the click handler. Decode gates only the effect.
      select(buttons, button);
      swap(image, button, src, alt || model);
      link.href = href;
      setText('[data-hero-model-name]', model, root);
      setText('[data-hero-category]', category, root);
      setText('[data-hero-environment]', environment, root);
      setText('[data-hero-capacity]', capacity, root);
      setText('[data-hero-dimensions]', dimensions, root);
      setText('[data-hero-accuracy]', accuracy, root);
      enter(copy);
      if (motion.matches) return;
      try { await image.decode?.(); } catch { return; }
      if (request === id) enter(image);
    });
  }

  // Older WordPress templates still use animated images.
  function imagePlayer(image, pause) {
    let still;
    function play() {
      image?.removeEventListener('load',freeze);
      still?.remove();
      still = null;
      if (image) image.hidden = false;
      if (pause) pause.textContent = homeSections.pause || 'Pause';
    }
    function freeze() {
      if (!image || still) return;
      if (!image.naturalWidth) {
        image.addEventListener('load',freeze,{once:true});
        return;
      }
      still = document.createElement('canvas');
      still.width = image.naturalWidth;
      still.height = image.naturalHeight;
      still.setAttribute('role','img');
      still.setAttribute('aria-label', image.alt);
      still.getContext('2d').drawImage(image,0,0);
      image.after(still);
      image.hidden = true;
      pause.textContent = homeSections.play || 'Play';
    }
    if (pause && image) {
      pause.addEventListener('click', () => still ? play() : freeze());
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) freeze();
    }
    return (btn, title) => {
      const {src,media,img,scenarioBtn} = btn.dataset;
      play();
      swap(image, btn, src || media || img || scenarioBtn, title);
    };
  }

  function videoControls(video, toggle) {
    const player = video.closest('.mb-video') || video.parentElement;
    let bar = one('.mb-video-bar', player);
    if (!bar) {
      // Older WordPress markup has only the localized play/pause button.
      bar = document.createElement('div');
      bar.className = 'mb-video-bar';
      if (toggle) bar.append(toggle);
      const [seekLabel,rateLabel,fullLabel] = {
        zh:['调整播放进度','播放速度','全屏'],
        ja:['再生位置を変更','再生速度','全画面表示']
      }[lang] || ['Seek video','Playback speed','Full screen'];
      bar.insertAdjacentHTML('beforeend', `
        <input type="range" class="mb-video-seek" data-video-seek min="0" max="1000" value="0" aria-label="${seekLabel}">
        <span class="mb-video-time" data-video-time>0:00 / 0:00</span>
        <button type="button" data-video-rate aria-label="${rateLabel}">1×</button>
        <button type="button" data-video-fullscreen aria-label="${fullLabel}" aria-pressed="false"></button>`);
      player.append(bar);
    }
    const seek = one('[data-video-seek]',bar);
    const time = one('[data-video-time]',bar);
    const rate = one('[data-video-rate]',bar);
    const fullscreen = one('[data-video-fullscreen]',bar);
    const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2,'0');
    function syncTime() {
      const duration = video.readyState && Number.isFinite(video.duration) ? video.duration : 0;
      const current = duration ? video.currentTime : 0;
      seek.value = duration ? Math.round(current / duration * 1000) : 0;
      seek.style.setProperty('--mb-progress', seek.value / 10 + '%');
      const label = clock(current) + ' / ' + clock(duration);
      if (time.textContent !== label) time.textContent = label;
      seek.setAttribute('aria-valuetext',label);
    }
    seek.addEventListener('input', () => {
      if (Number.isFinite(video.duration)) video.currentTime = video.duration * seek.valueAsNumber / 1000;
      syncTime();
    });
    for (const event of ['timeupdate','loadedmetadata','durationchange','emptied','seeked']) {
      video.addEventListener(event, syncTime);
    }
    syncTime();

    const speeds = [1,1.5,2,.5];
    const label = rate.getAttribute('aria-label');
    let speed = 0;
    function syncRate() {
      video.defaultPlaybackRate = video.playbackRate = speeds[speed];
      rate.textContent = speeds[speed] + '×';
      rate.setAttribute('aria-label',label + ' ' + rate.textContent);
    }
    rate.addEventListener('click', () => {
      speed = (speed + 1) % speeds.length;
      syncRate();
    });
    video.addEventListener('loadedmetadata', syncRate);
    syncRate();
    if (fullscreen) {
      fullscreen.hidden = !document.fullscreenEnabled || !player.requestFullscreen;
      fullscreen.addEventListener('click', async () => {
        try {
          if (document.fullscreenElement === player) await document.exitFullscreen();
          else await player.requestFullscreen();
        } catch { /* Some embedded browsers deny fullscreen. */ }
      });
      player.addEventListener('fullscreenchange', () =>
        fullscreen.setAttribute('aria-pressed',document.fullscreenElement === player));
    }
    return syncTime;
  }

  function videoPlayer(video, toggle) {
    const source = one('source', video);
    const syncTime = videoControls(video, toggle);
    const syncToggle = () => {
      if (toggle) toggle.textContent = video.paused ? homeSections.play || 'Play' : homeSections.pause || 'Pause';
    };
    const play = () => video.play().catch(syncToggle);
    const respectMotion = () => {
      if (motion.matches) {
        video.autoplay = false;
        video.pause();
      }
    };
    respectMotion();
    motion.addEventListener('change', respectMotion);
    video.addEventListener('play', syncToggle);
    video.addEventListener('pause', syncToggle);
    toggle?.addEventListener('click', () => video.paused ? play() : video.pause());
    syncToggle();
    return (btn, title) => {
      const {video:src, poster} = btn.dataset;
      video.poster = poster || '';
      video.setAttribute('aria-label', title);
      (source || video).src = src || btn.dataset.src;
      video.load();
      syncTime();
      if (!motion.matches) play();
    };
  }

  function liteYouTube() {
    const buttons = all('[data-yt-play]');
    if (!buttons.length) return;
    const origin = 'https://www.youtube-nocookie.com';
    const warmup = new AbortController();
    const preconnect = () => {
      warmup.abort();
      if (one(`link[rel="preconnect"][href="${origin}"]`)) return;
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      document.head.append(link);
    };

    // Keep the original button (including its image and listeners) for instant replay.
    let restore;
    const local = all('video');
    const stopOthers = current => {
      restore?.();
      restore = null;
      local.forEach(video => {
        if (video !== current) video.pause();
      });
    };
    local.forEach(video => video.addEventListener('play', () => {
      if (!video.paused) stopOthers(video);
    }));
    buttons.forEach(button => {
      button.addEventListener('pointerenter', preconnect, {signal:warmup.signal});
      button.addEventListener('focusin', preconnect, {signal:warmup.signal});
      button.addEventListener('click', () => {
        const card = button.closest('[data-yt-card]');
        const stage = button.closest('[data-yt-stage]');
        const {ytId:id, ytTitle:title} = card.dataset;
        if (!/^[\w-]{11}$/.test(id)) return;
        stopOthers();
        const frame = document.createElement('iframe');
        frame.className = 'mb-yt-iframe';
        frame.src = `${origin}/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        frame.title = title;
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allowFullscreen = true;
        stage.replaceChildren(frame);
        restore = () => stage.replaceChildren(button);
        frame.focus({preventScroll:true});
        trackEvent('mybull_youtube_play',{videoId:id,title});
      });
    });
  }

  function galleries() {
    const scenes = all('[data-scenario-btn]');
    const video = one('[data-scenario-video]');
    const image = one('[data-scenario-img]');
    const toggle = one('[data-scene-toggle]');
    const showScene = video ? videoPlayer(video, toggle) : image && imagePlayer(image, toggle);
    if (showScene) bindChoices(scenes, btn => {
      const {title = btn.textContent.trim(), caption} = btn.dataset;
      select(scenes,btn);
      showScene(btn, title);
      setText('[data-scenario-title]', title);
      setText('[data-scenario-caption]', caption || '');
      enter(one('[data-scenario-caption]'));
    });
  }

  function products() {
    const cards = all('[data-product-card]');
    if (!cards.length) return;
    const cat = one('[data-product-filter-cat]');
    const env = one('[data-product-filter-env]');
    const query = one('[data-product-search]');
    const capacity = one('[data-product-filter-capacity],[data-mb-capacity]');
    const controls = [cat,env,query,capacity].filter(Boolean);
    const modelsUnit = catalog.modelsUnit === '機種' ? 'モデル' : catalog.modelsUnit || 'models';
    const val = node => (node?.value || '').toLowerCase().trim();
    function filter() {
      const category = val(cat), condition = val(env);
      const terms = val(query).split(/\s+/);
      let count = 0;
      cards.forEach(card => {
        const d = card.dataset;
        const tags = (d.env || '').toLowerCase().split(/[\s,|()]+/);
        const search = [d.searchText,d.model,d.env,d.cat,card.textContent].join(' ').toLowerCase();
        const matches = (!category || category === 'all' || category === d.cat) &&
          (!condition || condition === 'all' || tags.includes(condition) || d.env?.toLowerCase() === condition) &&
          (!Number(val(capacity)) || Number(d.capacity) >= Number(val(capacity))) &&
          terms.every(term => search.includes(term));
        card.hidden = !matches;
        if (matches) count++;
      });
      setText('[data-product-count]', `${count} ${lang === 'en' && count === 1 ? 'model' : modelsUnit}`);
      setText('[data-result-count]',count);
      const empty = one('[data-product-empty],[data-mb-empty]');
      if (empty) empty.hidden = !!count;
    }
    controls.forEach(el => {
      el.addEventListener('input',filter);
      el.addEventListener('change',filter);
    });
    all('[data-filter-reset]').forEach(btn => btn.addEventListener('click', () => {
      controls.forEach(el => { if (el.tagName === 'SELECT') el.selectedIndex = 0; else el.value = ''; });
      filter();
    }));
    filter();
    compare();
  }

  function compare() {
    const tray = one('[data-compare-tray]');
    const dialog = one('[data-compare-dialog]');
    const open = one('[data-compare-open]');
    if (!tray || !dialog || !open) return;
    const boxes = all('input[data-compare]');
    const items = one('[data-compare-items]',tray);
    const chosen = () => boxes.filter(b => b.checked);
    const card = box => box.closest('[data-product-card]');
    const model = b => card(b).dataset.model || b.value;
    function update() {
      const selected = chosen();
      tray.hidden = !selected.length;
      open.disabled = selected.length < 2;
      open.textContent = `${catalog.compareOpen || 'Compare'} (${selected.length}/3)`;
      boxes.forEach(b => { b.disabled = selected.length >= 3 && !b.checked; });
      items.replaceChildren();
      for (const box of selected) {
        const remove = document.createElement('button');
        remove.textContent = `${model(box)} ×`;
        remove.setAttribute('aria-label',(extra.remove || 'Remove') + ' ' + model(box));
        remove.addEventListener('click', () => { box.checked = false; update(); });
        items.append(remove);
      }
    }
    boxes.forEach(b => {
      b.checked = b.value === params.get('compare');
      b.addEventListener('change',update);
    });
    one('[data-compare-clear]',tray).addEventListener('click', () => {
      boxes.forEach(b => { b.checked = false; });
      update();
    });
    open.addEventListener('click', () => {
      const selected = chosen();
      const specs = selected.map(b => JSON.parse(card(b).dataset.specs || '{}'));
      const wrap = document.createElement('div');
      wrap.className = 'mb-table-wrap';
      wrap.tabIndex = 0;
      const table = document.createElement('table');
      table.className = 'mb-table';
      const head = table.createTHead().insertRow();
      const heading = (row,text,scope) => {
        const th = document.createElement('th');
        th.scope = scope;
        th.textContent = text;
        row.append(th);
        return th;
      };
      heading(head,ui.product?.parameter || 'Specification','col');
      selected.forEach(b => {
        const link = document.createElement('a');
        link.href = one('a',card(b)).href;
        link.textContent = model(b) + ' ↗';
        heading(head,'','col').append(link);
      });
      const body = table.createTBody();
      for (const key of new Set(specs.flatMap(s => Object.keys(s)))) {
        const row = body.insertRow();
        heading(row,key,'row');
        specs.forEach(s => { row.insertCell().textContent = s[key] || '—'; });
      }
      wrap.append(table);
      one('[data-compare-table]', dialog).replaceChildren(wrap);
      dialog.showModal();
    });
    one('[data-compare-close]',dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    update();
  }

  function calculator(root) {
    const input = name => one(`[name="${name}"]`,root);
    const number = (name, fallback) => input(name) ? Number(input(name).value) : fallback;
    const money = value => value.toLocaleString(document.documentElement.lang || 'en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
    const output = (name, value) => setText(`[data-roi-${name}]`,value,root);
    const payload = input('payload');
    const type = input('vehicleType');
    const link = one('[data-roi-to-rfq]',root);
    const contact = config.contact || link?.getAttribute('href')?.split(/[?#]/)[0] || (lang === 'en' ? '/contact/' : '/' + lang + '/contact/');
    const months = roi.months || 'months';
    let destination;
    function recalculate() {
      const vehicle = type?.value.toLowerCase() || 'towing';
      const forklift = /fork|fp20/.test(vehicle);
      const flatbed = /flat|c200/.test(vehicle);
      if (payload?.tagName === 'SELECT' && payload.dataset.vehicle !== vehicle) {
        const capacities = forklift ? [1.5,2,3.5] : flatbed ? [2,3,10,20] : [2,4,6,10,25,40];
        const previous = Number(payload.value);
        payload.replaceChildren(...capacities.map(n => new Option(n+' '+(catalog.tonnes || 'tonnes'),n)));
        payload.value = payload.dataset.vehicle ? (forklift ? 2 : flatbed ? 20 : 10) :
          capacities.includes(previous) ? previous : capacities[0];
        payload.dataset.vehicle = vehicle;
      }
      const tonnes = number('payload', /400|40t/.test(vehicle) ? 40 : /250|25t/.test(vehicle) ? 25 : /60|6t|ce/.test(vehicle) ? 6 : 10);
      const model = forklift ? `TMN-FP${tonnes * 10}` : flatbed ? `TMN-C${tonnes * 10}` :
        tonnes === 6 ? 'TMN-T60-CE' : `TMN-T${tonnes * 10}`;
      const hours = number('hours',8), days = number('days',250);
      setText('[data-roi-method="hours"]',hours || '—',root);
      setText('[data-roi-method="days"]',days || '—',root);
      const shifts = number('shifts',2), operators = number('operators',2);
      const wage = number('hourlyWage',25), fleet = number('fleetSize',2);
      const budget = number('unitCost',120000), annualCost = number('runningCost',5000);
      input('hours')?.setCustomValidity(hours * shifts > 24 ? extra.hoursError || 'Total shift hours must fit within one day.' : '');
      const valid = all('input,select',root).every(el => el.validity.valid) &&
        [shifts,operators,wage,fleet,budget].every(n => n > 0 && Number.isFinite(n)) && annualCost >= 0;
      const savings = shifts * operators * wage * hours * days;
      const net = savings - annualCost * fleet;
      const investment = budget * fleet;
      const payback = net > 0 ? (investment / net * 12).toFixed(1) : roi.noPayback || 'No payback';
      const threeYears = 3 * net - investment;
      output('annual-savings',valid ? money(savings) : '—');
      output('payback-months',valid ? payback : '—');
      const unit = one('[data-roi-payback-months] + span',root);
      if (unit) {
        unit.hidden = !valid || net <= 0;
        unit.textContent = months;
      }
      output('3yr-net',valid ? money(threeYears) : '—');
      output('recommended',model);
      const summary = [
        `${fleet} × ${model} (${tonnes} ${catalog.tonnes || 'tonnes'})`,
        [roi.shifts || 'Shifts per day',shifts], [extra.hours || 'Hours per shift',hours],
        [extra.days || 'Operating days per year',days], [roi.operators || 'Operators per shift',operators],
        [roi.hourlyWage || 'Hourly labor cost',wage], [roi.unitCost || 'Budget per robot',money(budget)],
        [roi.runningCost || 'Annual cost per robot',money(annualCost)], [roi.annualSavings || 'Annual labor savings',money(savings)],
        [roi.resultEyebrow || 'Estimated payback',net > 0 ? `${payback} ${months}` : payback],
        [roi.threeYearNet || '3-year net return',money(threeYears)]
      ].map(line => Array.isArray(line) ? line.join(lang === 'en' ? ': ' : '：') : line).join('\n');
      destination = contact + '?' + new URLSearchParams({model,roi:summary}) + '#inquiry';
      if (link) {
        link.setAttribute('aria-disabled',!valid);
        link.disabled = !valid;
        if (valid) link.setAttribute('href',destination);
        else link.removeAttribute('href');
      }
    }
    link?.addEventListener('click',e => {
      if (link.disabled || link.tagName !== 'A') {
        e.preventDefault();
        if (!link.disabled) location.assign(destination);
      }
    });
    root.addEventListener('input',recalculate);
    root.addEventListener('change',recalculate);
    recalculate();
  }

  function partnerRequest(type) {
    const messages = {
      distributor: {
        en:'I would like to discuss becoming a regional distributor for MyBull.',
        zh:'您好，我想了解铁木牛区域代理合作的条件和流程。',
        ja:'MyBullの地域販売代理店になるための条件について教えてください。'
      },
      integrator: {
        en:'I would like to discuss a system integration project with MyBull.',
        zh:'您好，我想与铁木牛团队洽谈系统集成项目合作。',
        ja:'MyBullとのシステム連携や導入プロジェクトについて相談させてください。'
      },
      'oem-partner': {
        en:'I would like to discuss an OEM partnership or a joint bid with MyBull.',
        zh:'您好，我想与铁木牛团队洽谈 OEM 合作或联合投标。',
        ja:'MyBullとのOEM連携や共同入札について相談させてください。'
      }
    };
    return messages[type]?.[lang];
  }

  function trackEvent(event, details) {
    // A missing or failing third-party script must never change a form's outcome.
    try {
      if (Array.isArray(window.dataLayer)) window.dataLayer.push({event,lang,...details});
      else if (typeof window.gtag === 'function') window.gtag('event',event,{lang,...details});
      else if (window.dataLayer == null) window.dataLayer = [{event,lang,...details}];
    } catch { /* Analytics is optional. */ }
  }

  function trackLinkClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.matches('[data-direct-download]')) {
      trackEvent('mybull_pdf_direct', {doc_id:link.dataset.docId, locale:lang});
      return;
    }
    let channel;
    if (link.protocol === 'mailto:') channel = 'email';
    else if (link.protocol === 'tel:') channel = 'phone';
    else if (link.protocol === 'whatsapp:' || /(^|\.)(wa\.me|whatsapp\.com)$/.test(link.hostname)) channel = 'whatsapp';
    if (channel) trackEvent('mybull_contact_click',{channel});
  }

  const typoDomains = {
    'gmial.com':'gmail.com', 'gmal.com':'gmail.com', 'gamil.com':'gmail.com', 'gnail.com':'gmail.com',
    'hotmial.com':'hotmail.com', 'outlok.com':'outlook.com', 'yaho.com':'yahoo.com',
    'qq.con':'qq.com', '163.con':'163.com', 'icloud.con':'icloud.com'
  };
  const fieldText = {
    zh:{empty:'请填写此项。',invalid:'请输入有效的电子邮箱地址。',suggest:email => `您是指 ${email} 吗？`},
    ja:{empty:'この項目を入力してください。',invalid:'有効なメールアドレスを入力してください。',suggest:email => `${email} の入力ミスではありませんか？`}
  }[lang] || {empty:'This field is required.',invalid:'Enter a valid email address.',suggest:email => `Did you mean ${email}?`};

  function emailSuggestion(input, id) {
    // Keep the fix button outside the label while preserving the same grid cell.
    const label = input.closest('label.mb-field');
    if (label) {
      const cell = document.createElement('div');
      cell.className = label.className;
      label.removeAttribute('class');
      input.id ||= id;
      label.htmlFor = input.id;
      label.before(cell);
      cell.append(label,input);
    }
    let hint;
    const clear = () => { hint?.remove(); hint = null; };
    input.addEventListener('input',clear);
    input.addEventListener('blur', () => {
      if (!input.validity.valid || hint) return;
      const [local,domain] = input.value.trim().split('@');
      const corrected = typoDomains[domain?.toLowerCase()];
      if (!corrected) return;
      const address = local + '@' + corrected;
      hint = document.createElement('button');
      hint.type = 'button';
      hint.className = 'mb-email-hint';
      hint.textContent = fieldText.suggest(address);
      hint.addEventListener('click', () => {
        input.value = address;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        input.focus({preventScroll:true});
      });
      input.after(hint);
    });
  }

  function formValidation(form) {
    form.noValidate = true;
    const fields = all('input[required]',form);
    const prefix = 'mb-form-' + [...document.forms].indexOf(form) + '-';
    function validate(input) {
      const value = input.value.trim();
      const email = input.type === 'email';
      input.setCustomValidity('');
      const message = !value ? fieldText.empty :
        email && (!input.validity.valid || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value)) ? fieldText.invalid : '';
      input.setCustomValidity(message);
      input.classList.toggle('is-invalid', !!message);
      const id = prefix + input.name + '-error';
      let error = document.getElementById(id);
      if (message) {
        input.setAttribute('aria-invalid','true');
        input.setAttribute('aria-describedby',id);
        if (!error) {
          error = document.createElement('span');
          error.id = id;
          error.className = 'mb-field-error';
          error.setAttribute('role','alert');
          input.after(error);
        }
        if (error.textContent !== message) error.textContent = message;
      } else if (error) {
        error.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }
    fields.forEach(input => {
      input.addEventListener('blur', () => validate(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) validate(input);
      });
      if (input.type === 'email') emailSuggestion(input,prefix + input.name);
    });
    return () => {
      fields.forEach(validate);
      const invalid = one(':invalid',form);
      if (invalid) invalid.focus();
      return !invalid;
    };
  }

  function inquiryTracks(form) {
    const tabs = all('[data-inquiry-track]',form);
    if (!tabs.length) return;
    const input = one('[data-inquiry-track-input]',form);
    const panel = one('[role="tabpanel"]',form);
    const label = one('[data-inquiry-submit]',form);
    const partnerFields = all('[data-partner-only]',form);
    const role = form.elements.namedItem('partnerRole');
    const notes = form.elements.namedItem('notes');
    const notesLabel = notes?.labels[0]?.querySelector('span');
    const projectNotes = notesLabel?.textContent;
    const projectPlaceholder = notes?.placeholder;
    const type = params.get('inquiryType') || params.get('track');
    if (role && partnerRequest(type)) role.value = type;
    const initial = type === 'partner' || role?.value ? 'partner' : 'project';
    let suggestion = '';
    function suggestNotes() {
      // Replace only an untouched preset. Keep hand-written notes and ROI summaries.
      if (!notes || (notes.value && notes.value !== suggestion)) return;
      const message = input.value === 'partner' && partnerRequest(role?.value);
      suggestion = message ? message + '\n' : '';
      notes.value = suggestion;
    }
    function show(tab) {
      select(tabs,tab);
      input.value = tab.dataset.inquiryTrack;
      panel?.setAttribute('aria-labelledby',tab.id);
      partnerFields.forEach(field => {
        field.hidden = input.value !== 'partner';
        all('input,select,textarea',field).forEach(control => { control.disabled = field.hidden; });
      });
      if (label) label.textContent = tab.dataset.submitLabel;
      if (notesLabel && notes.dataset.partnerLabel) {
        const partner = input.value === 'partner';
        notesLabel.textContent = partner ? notes.dataset.partnerLabel : projectNotes;
        notes.placeholder = partner ? notes.dataset.partnerPlaceholder : projectPlaceholder;
      }
      suggestNotes();
    }
    const find = track => tabs.find(tab => tab.dataset.inquiryTrack === track);
    bindChoices(tabs,show);
    role?.addEventListener('change',suggestNotes);
    show(find(initial));
    all('[data-open-inquiry-track]').forEach(link => link.addEventListener('click', event => {
      const tab = find(link.dataset.openInquiryTrack);
      if (!tab || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (form.classList.contains('is-submitted')) {
        form.classList.remove('is-submitted');
        one('[type="submit"]',form).disabled = false;
        one('[data-rfq-status]',form).hidden = true;
      }
      show(tab);
      tab.focus({preventScroll:true});
      form.scrollIntoView({behavior:motion.matches ? 'instant' : 'smooth',block:'start'});
    }));
  }

  function inquiry(form) {
    const status = one('[data-rfq-status]',form) || one('[data-rfq-status]');
    const send = one('[type="submit"]',form);
    const valid = formValidation(form);
    for (const [key,name] of [['model','model'],['industry','industry'],['note','notes'],['roi','notes']]) {
      const field = form.elements.namedItem(name);
      const value = params.get(key)?.trim().slice(0,name === 'notes' ? 4000 : 200);
      if (!value || !field) continue;
      if (field.tagName === 'SELECT' && ![...field.options].some(o => o.value === value))
        field.add(new Option(value, value));
      field.value = value;
    }
    inquiryTracks(form);
    if (params.get('request') === 'catalog' && form.elements.notes && !params.has('inquiryType')) {
      form.elements.notes.value = extra.catalogRequest || 'Please send the current MyBull equipment catalog.';
      if (send) (one('[data-inquiry-submit]',send) || send).textContent = ui.topbar?.catalog || 'Request Catalog';
    }
    const notes = form.elements.namedItem('notes');
    if (!one('[data-inquiry-tabs]',form) && notes && !notes.value && /\/contact\/?$/.test(location.pathname)) {
      const prefix = partnerRequest(params.get('inquiryType'));
      if (prefix) notes.value = prefix + '\n';
    }
    const original = send ? [...send.childNodes] : [];
    const required = rfq.errRequired || 'Enter your name, valid work email, company and country.';
    const network = rfq.errNetwork || 'Could not confirm your submission. Check your connection and try again.';
    const notify = (state,message) => {
      if (!status) return;
      status.hidden = false;
      status.className = `mb-status is-${state}`;
      status.textContent = message;
      status.focus();
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (send?.disabled || !valid()) return;
      const values = Object.fromEntries(new FormData(form));
      if (send) {
        send.disabled = true;
        send.textContent = rfq.submitting || 'Submitting…';
      }
      form.setAttribute('aria-busy','true');
      if (status) status.hidden = true;
      const headers = {'Content-Type':'application/json'};
      if (config.nonce) headers['X-WP-Nonce'] = config.nonce;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(),20000);
      let success = false;
      try {
        const response = await fetch(config.endpoint || form.dataset.endpoint || config.restUrl, {
          method:'POST', headers, signal:controller.signal,
          body:JSON.stringify({...values,lang})
        });
        const data = await response.json();
        if (!response.ok || !(data.ok || data.success)) {
          notify('error',response.status >= 500 ? network : data.message || data.data?.message || required);
          return;
        }
        success = true;
        trackEvent('mybull_rfq_submit',{model:values.model || '',industry:values.industry || ''});
        form.classList.add('is-submitted');
        const id = data.id || data.data?.id;
        notify('success',id && rfq.successPrefix ? rfq.successPrefix + id + rfq.successSuffix :
          data.message || data.data?.message || 'Your inquiry has been received.');
      } catch {
        notify('error',network);
      } finally {
        clearTimeout(timeout);
        form.removeAttribute('aria-busy');
        if (send) {
          send.disabled = success;
          send.replaceChildren(...original);
        }
      }
    });
  }

  function liveShareURL() {
    return /^https?:$/.test(location.protocol) && location.hostname !== 'example.test'
      ? location.origin + location.pathname : '';
  }

  function shareLinks(bar) {
    const url = liveShareURL();
    if (!url) return;
    bar.dataset.url = url;
    const button = one('[data-share-copy]',bar);
    if (button) button.dataset.url = url;
    const title = document.title;
    const query = params => new URLSearchParams(params).toString().replaceAll('+','%20');
    for (const link of all('a[href]',bar)) {
      if (link.protocol === 'mailto:') link.href = 'mailto:?' + query({subject:title,body:url});
      else if (/(^|\.)linkedin\.com$/.test(link.hostname)) link.href = 'https://www.linkedin.com/sharing/share-offsite/?' + query({url});
      else if (/(^|\.)(twitter|x)\.com$/.test(link.hostname)) link.href = 'https://x.com/intent/tweet?' + query({url,text:title});
      else if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(link.hostname)) link.href = 'https://api.whatsapp.com/send?' + query({text:title+' '+url});
    }
  }

  function shareCopy(button) {
    const label = button.textContent;
    let reset;
    button.addEventListener('click', async () => {
      const url = liveShareURL() || button.dataset.url || button.dataset.shareCopy || button.closest('[data-share-bar]')?.dataset.url ||
        one('link[rel=canonical]')?.href || location.href;
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const field = document.createElement('textarea');
        field.value = url;
        field.readOnly = true;
        field.style.position = 'fixed';
        field.style.inset = '0 auto auto 0';
        document.body.append(field);
        field.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch { /* Offer manual copy below. */ }
        field.remove();
        button.focus({preventScroll:true});
        if (!copied) {
          window.prompt(share.copy || 'Copy this link', url);
          return;
        }
      }
      button.textContent = share.copied === 'リンクをコピーしました' ? 'コピーしました' : share.copied || 'Copied';
      button.classList.add('is-copied');
      reset = setTimeout(() => {
        button.classList.remove('is-copied');
        button.textContent = label;
      },2000);
    });
  }

  function downloadSpecSheetFile(sheet) {
    if (!sheet) return;
    const text = [(ui.brand || (lang === 'zh' ? '铁木牛机器人' : 'MyBull Robotics')) + ' | ' + sheet.dataset.model, location.href, '',
      ...all('tr',sheet).map(row => [...row.cells].map(c => c.innerText).join('\t'))].join('\r\n');
    const a = document.createElement('a');
    a.download = sheet.dataset.model.replace(/\W+/g,'-') + '-specifications.txt';
    a.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),10000);
  }

  function datasheetGate() {
    const dialog = one('[data-datasheet-modal]');
    if (!dialog || !window.HTMLDialogElement) return;
    const form = one('[data-datasheet-form]', dialog);
    const unlocked = one('[data-datasheet-unlocked]', dialog);
    const docLabel = one('[data-datasheet-doc-label]', dialog);
    const downloadLink = one('[data-datasheet-download]', dialog);
    const printBtn = one('[data-datasheet-print]', dialog);
    const status = one('[data-datasheet-status]', dialog);
    const closeBtn = one('[data-datasheet-close]', dialog);
    const send = one('[type="submit"]', form);
    const modalUI = ui.datasheetModal || {};
    const STORAGE_KEY = 'mybull_datasheet_unlocked';
    const required = rfq.errRequired || 'Enter your valid work email, company and country.';
    const network = rfq.errNetwork || 'Could not confirm your submission. Check your connection and try again.';
    const original = send ? [...send.childNodes] : [];
    let current = { pdfUrl: '', title: '', model: '', hasSpecSheet: false };

    const hasUnlocked = () => {
      try { return sessionStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
    };
    const markUnlocked = () => {
      try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
    };
    const notify = (state, message) => {
      if (!status) return;
      status.hidden = false;
      status.className = `mb-status is-${state}`;
      status.textContent = message;
      status.focus();
    };
    const showUnlocked = () => {
      if (form) form.hidden = true;
      if (unlocked) unlocked.hidden = false;
      if (downloadLink) downloadLink.href = current.pdfUrl;
      if (printBtn) printBtn.hidden = !current.hasSpecSheet;
      downloadLink?.focus();
    };

    document.addEventListener('click', event => {
      const trigger = event.target.closest?.('[data-open-datasheet]');
      if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const sheet = one('[data-spec-sheet]');
      current = {
        pdfUrl: trigger.dataset.pdfUrl || trigger.getAttribute('href') || '#',
        title: trigger.dataset.pdfTitle || trigger.getAttribute('title') || trigger.textContent.trim(),
        model: trigger.dataset.model || sheet?.dataset.model || '',
        hasSpecSheet: trigger.dataset.hasSpecSheet === 'true' && !!sheet
      };
      if (docLabel) docLabel.textContent = current.title;
      if (downloadLink) downloadLink.href = current.pdfUrl;
      if (printBtn) printBtn.hidden = !current.hasSpecSheet;
      if (form) {
        const modelInput = form.elements.namedItem('model');
        const sourceInput = form.elements.namedItem('source');
        if (modelInput) modelInput.value = current.model;
        if (sourceInput) sourceInput.value = location.pathname;
      }
      if (status) status.hidden = true;
      if (hasUnlocked()) {
        showUnlocked();
      } else {
        if (form) form.hidden = false;
        if (unlocked) unlocked.hidden = true;
      }
      if (!dialog.open) dialog.showModal();
      if (!hasUnlocked()) one('input[name="email"]', form)?.focus();
    });

    closeBtn?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    printBtn?.addEventListener('click', () => downloadSpecSheetFile(one('[data-spec-sheet]')));

    if (form) {
      const valid = formValidation(form);
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (send?.disabled || !valid()) return;
        const emailEl = one('input[name="email"]', form);
        const companyEl = one('input[name="company"]', form);
        const countryEl = one('input[name="country"]', form);

        const email = emailEl.value.trim();
        const company = companyEl.value.trim();
        const country = countryEl.value.trim();
        const honey = one('input[name="company_website"]', form)?.value || '';
        if (send) {
          send.disabled = true;
          send.textContent = modalUI.submitting || rfq.submitting || 'Submitting…';
        }
        form.setAttribute('aria-busy', 'true');
        if (status) status.hidden = true;

        const headers = {'Content-Type':'application/json'};
        if (config.nonce) headers['X-WP-Nonce'] = config.nonce;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        try {
          const response = await fetch(config.endpoint || form.dataset.endpoint || config.restUrl, {
            method: 'POST', headers, signal: controller.signal,
            body: JSON.stringify({
              name: company,
              email,
              company,
              country,
              model: current.model || 'Datasheet Request',
              industry: 'Datasheet Download',
              notes: 'Datasheet/Catalog download: ' + current.title,
              source: location.pathname,
              company_website: honey,
              lang
            })
          });
          const data = await response.json();
          if (!response.ok || !(data.ok || data.success)) {
            notify('error', response.status >= 500 ? network : data.message || data.data?.message || required);
            return;
          }
          markUnlocked();
          showUnlocked();
          trackEvent('mybull_pdf_unlock',{model:current.model,pdf:current.pdfUrl});
        } catch {
          notify('error', network);
        } finally {
          clearTimeout(timeout);
          form.removeAttribute('aria-busy');
          if (send) {
            send.disabled = false;
            send.replaceChildren(...original);
          }
        }
      });
    }
  }

  function init() {
    document.addEventListener('click',trackLinkClick);
    navigation();
    siteSearch();
    cookiePreferences();
    quickActions();
    heroHeader();
    brandFilm();
    all('[data-hero-slider]').forEach(heroSlider);
    all('[data-share-bar]').forEach(shareLinks);
    all('[data-share-copy]').forEach(shareCopy);
    all('.mb-hero, .mb-studio-showcase').forEach(heroModels);
    all('[data-tab-group]').forEach(tabs);
    insightFilters();
    docFilters();
    galleries();
    liteYouTube();
    products();
    datasheetGate();
    all('[data-roi-calc]').forEach(calculator);
    all('form[data-rfq-form]').forEach(inquiry);
    const sheet = one('[data-spec-sheet]');
    if (sheet) all('[data-spec-download]').forEach(button => button.addEventListener('click', () => downloadSpecSheetFile(sheet)));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();

})();

/* Static GitHub Pages Review Shim (staging-only) */
(() => {
  const cfg = window.MYBULL_CONFIG || {};
  if (!cfg.staticPreview) return;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.includes('/api/inquiry') && init && String(init.method || '').toUpperCase() === 'POST') {
      let body = {};
      try { body = JSON.parse(init.body || '{}'); } catch {}
      const rfq = (cfg.ui && cfg.ui.rfq) || {};
      if (!body.name || !body.company || !body.country || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(body.email || '')) {
        return new Response(JSON.stringify({ ok: false, message: rfq.errRequired || 'Please complete all required fields.' }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        });
      }
      const id = 'PREVIEW-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      try {
        const list = JSON.parse(localStorage.getItem('mybull_preview_inquiries') || '[]');
        list.push({ id, ...body, at: new Date().toISOString() });
        localStorage.setItem('mybull_preview_inquiries', JSON.stringify(list));
      } catch {}
      return new Response(JSON.stringify({ ok: true, id, lang: cfg.lang || 'en', message: (rfq.successPrefix || 'Received (#') + id + (rfq.successSuffix || ').') }), {
        status: 200, headers: { 'Content-Type': 'application/json' }
      });
    }
    return origFetch(input, init);
  };

  // Client-side query hydration for static /search/?s=...
  const page = document.querySelector('.mb-search-page');
  if (page && Array.isArray(cfg.searchIndex)) {
    const q = (new URLSearchParams(location.search).get('s') || '').trim().slice(0, 120);
    const input = page.querySelector('input[name="s"]');
    if (input && q) input.value = q;
    if (q) {
      const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = cfg.searchIndex.filter(it => {
        const hay = (it.t + ' ' + it.s + ' ' + it.k + ' ' + (it.q || '')).toLowerCase();
        return tokens.every(tk => hay.includes(tk));
      });
      const groups = new Map();
      for (const h of hits) {
        if (!groups.has(h.k)) groups.set(h.k, []);
        groups.get(h.k).push(h);
      }
      const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      let holder = page.querySelector('.mb-search-static-mount');
      if (!holder) {
        holder = document.createElement('div');
        holder.className = 'mb-search-static-mount';
        const existing = page.querySelectorAll('.mb-search-group, .mb-search-empty, .mb-search-summary');
        existing.forEach(n => n.remove());
        const formEl = page.querySelector('form.mb-search-form');
        if (formEl) formEl.insertAdjacentElement('afterend', holder);
        else page.appendChild(holder);
      }
      if (!hits.length) {
        const emptyTpl = (cfg.ui && cfg.ui.search && cfg.ui.search.empty) || 'No results for "%s".';
        holder.innerHTML = '<p class="mb-lead">' + esc(emptyTpl.replace('%s', q)) + '</p>';
      } else {
        holder.innerHTML = [...groups.entries()].map(([k, items]) =>
          '<section class="mb-search-group"><h2>' + esc(k) + ' (' + items.length + ')</h2><div class="mb-grid mb-grid-3">' +
          items.map(it => '<a class="mb-search-card" href="' + esc(it.u) + '"><span class="mb-meta">' + esc(it.k) + '</span><h3>' + esc(it.t) + '</h3><p>' + esc(it.s) + '</p></a>').join('') +
          '</div></section>'
        ).join('');
      }
    }
  }
})();
