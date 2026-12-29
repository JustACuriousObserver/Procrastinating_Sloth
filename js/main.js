// Procrastinating Sloth. No libraries, no build step for this file.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const text = JSON.parse($('#text').textContent);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Visitor statistics: same Google Analytics property as the old site, live domain only
  if (/(^|\.)procrastinatingsloth\.com$/.test(location.hostname)) {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-27FGM1N4SQ';
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', 'G-27FGM1N4SQ');
  }

  // ---- Toast
  const toast = $('#toast'); let toastTimer;
  const say = (msg, ms = 6000) => {
    toast.textContent = msg; toast.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('on'), ms);
  };

  // ---- Language: remember the choice, keep the section
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => {
    store.set('ps-lang', a.dataset.lang); a.href = a.getAttribute('href').split('#')[0] + location.hash;
  }));

  // ---- Header and menu
  const top = $('#top'), nav = $('#nav'), burger = $('#burger');
  const menu = open => {
    nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:1301px)').addEventListener('change', () => menu(false));

  // ---- Scrolling: solid header, and the sun goes down behind the hills
  const layers = $$('[data-depth]'); let queued = false;
  const onScroll = () => {
    queued = false; const y = scrollY;
    top.classList.toggle('solid', y > 60 || !$('.p-home'));
    if (!calm.matches && y < innerHeight * 1.2) layers.forEach(l => { l.style.translate = `0 ${(y * l.dataset.depth).toFixed(1)}px`; });
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const links = $$('a[href^="#"]', nav);
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('here', l.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50%' });
  $$('main > section, .contact').forEach(s => spy.observe(s));

  // ---- The napping sloth talks back
  const nap = $('#nap');
  if (nap) {
    const bubble = $('#say'); let n = 0, t;
    nap.addEventListener('click', () => {
      bubble.textContent = text.naps[n++ % text.naps.length]; bubble.classList.add('on');
      clearTimeout(t); t = setTimeout(() => bubble.classList.remove('on'), 3200);
    });
  }

  // ---- Portfolio stages
  $$('.project').forEach(p => {
    const imgs = $$('.frame img', p), btns = $$('.stages button', p);
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((x, j) => x.setAttribute('aria-pressed', i === j));
      imgs.forEach((x, j) => x.classList.toggle('on', i === j));
    }));
  });

  // ---- Larger view
  const light = $('#light'), all = $$('.frame img');
  if (all.length) {
    const pic = $('#li'), cap = $('#lc'); let at = 0;
    const show = i => { at = (i + all.length) % all.length; pic.src = all[at].currentSrc || all[at].src; pic.alt = cap.textContent = all[at].alt; };
    [['#lx', '✕', text.close], ['#lp', '←', text.prev], ['#ln', '→', text.next]].forEach(([s, c, l]) => { $(s).textContent = c; $(s).setAttribute('aria-label', l); });
    $$('.frame').forEach(f => f.addEventListener('click', () => { show(all.indexOf($('img.on', f))); light.showModal(); }));
    $('#lx').addEventListener('click', () => light.close());
    $('#lp').addEventListener('click', () => show(at - 1));
    $('#ln').addEventListener('click', () => show(at + 1));
    light.addEventListener('click', e => { if (e.target.closest('figure') && e.target !== pic) light.close(); });
    light.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }

  // ---- Project stages: the hammock slides along the vine, slowly
  const pipe = $('#pipe');
  if (pipe) {
    const nodes = $$('.nodes button', pipe), told = $('#told');
    nodes.forEach((b, i) => b.addEventListener('click', () => {
      nodes.forEach(x => x.setAttribute('aria-pressed', x === b));
      told.textContent = b.dataset.d; $('#rider').style.setProperty('--at', i);
      const track = $('.track', pipe);
      track.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - track.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
    }));
  }

  // ---- Hidden sloths
  const spots = $$('.spot'), tally = $('#tally'), list = $('#found');
  if (list) {
    const total = spots.length, root = $('.brand img').getAttribute('src').replace(/logo\.webp$/, '');
    let found = new Set((store.get('ps-sloths') || '').split(',').filter(Boolean).map(Number).filter(n => n >= 0 && n < total));
    list.innerHTML = '<li></li>'.repeat(total);
    const paint = () => {
      tally.textContent = `${found.size}/${total}`;
      [...list.children].forEach((li, i) => li.classList.toggle('got', i < found.size));
      spots.forEach(s => s.classList.toggle('got', found.has(+s.dataset.sloth)));
      $('#reset').hidden = !found.size; $('#hint').hidden = found.size === total;
    };
    spots.forEach(s => {
      const id = +s.dataset.sloth, b = document.createElement('button'), i = new Image();
      b.type = 'button'; b.setAttribute('aria-label', text.sloth); i.src = root + 'sloth-peek.webp'; i.alt = ''; b.append(i); s.append(b);
      b.addEventListener('click', () => {
        const fresh = !found.has(id); found.add(id); store.set('ps-sloths', [...found].join(',')); paint();
        if (fresh) { const c = $('#count'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
        say(fresh && found.size === total ? text.all : text.facts[id], 7000);
      });
    });
    const hint = () => { const next = [...Array(total).keys()].find(i => !found.has(i)); say(next === undefined ? text.all : text.hints[next]); };
    $('#count').addEventListener('click', hint); $('#hint').addEventListener('click', hint);
    $('#reset').addEventListener('click', () => { found = new Set(); store.set('ps-sloths', ''); paint(); $('#hint').focus(); });
    paint();
  }

  // ---- Contact
  const mail = 'andres@procrastinatingsloth.com', link = $('#mailto');
  const compose = () => {
    const x = $('input[name=need]:checked').value;
    link.href = `mailto:${mail}?subject=${encodeURIComponent(`${text.subject}: ${x}`)}&body=${encodeURIComponent(text.body.replace('{x}', x).replace(/\n/g, '\r\n'))}`;
  };
  $('#compose').addEventListener('change', compose); compose();
  $('#compose').addEventListener('submit', e => e.preventDefault());

  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail); say(text.copied); }
    catch { const r = document.createRange(); r.selectNodeContents($('.addr')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });

  $('#ics').addEventListener('click', () => {
    const p = n => String(n).padStart(2, '0'), d = new Date(); d.setDate(d.getDate() + 1);
    const day = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Procrastinating Sloth//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@procrastinatingsloth.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${day}T100000`, `DTEND:${day}T101500`, `SUMMARY:${text.icst}`,
      `DESCRIPTION:${mail}`, 'URL:https://procrastinatingsloth.com/', 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${text.icst}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'procrastinating-sloth.ics';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(text.ics);
  });
})();
