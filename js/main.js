(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
  const stageE = $('#stage-e'), stageGift = $('#stage-gift'), main = $('#main'), gift = $('#gift'), flash = $('#flash');
  let run = 0; // changes on replay so pending timers are ignored

  /* ---------- stock photos: local file first, then Pexels, then a tidy panel ---------- */
  $$('img[data-stock]').forEach(img => {
    const id = img.dataset.stock;
    const remote = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;
    let triedRemote = false;
    img.onerror = () => {
      if (!triedRemote) { triedRemote = true; img.src = remote; }
      else { img.onerror = null; img.parentElement.classList.add('no-img'); img.removeAttribute('src'); }
    };
    img.src = `assets/images/graduation/${id}.jpg`;
  });

  /* ---------- floating gold dust ---------- */
  const cv = $('#particles'), ctx = cv.getContext('2d');
  let dots = [];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    dots = Array.from({ length: innerWidth < 700 ? 28 : 60 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.7 + .4, v: Math.random() * .28 + .07, p: Math.random() * 6.28
    }));
  };
  const draw = t => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!calm.matches) for (const d of dots) {
      d.y -= d.v; d.x += Math.sin(t / 1800 + d.p) * .12;
      if (d.y < -5) { d.y = innerHeight + 5; d.x = Math.random() * innerWidth; }
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t / 900 + d.p));
      ctx.fillStyle = '#e6c98b';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.29); ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  addEventListener('resize', size); size(); requestAnimationFrame(draw);

  const burst = opts => window.confetti && window.confetti(Object.assign({
    colors: ['#D6B779', '#F1DCAE', '#F8F3EA', '#E8C9CE', '#8c1c33'], disableForReducedMotion: true, zIndex: 45
  }, opts));

  /* ---------- stage one -> two ---------- */
  $('#enter').addEventListener('click', async () => {
    const me = run;
    if (stageE.classList.contains('leaving')) return;
    stageE.classList.add('leaving');
    await wait(900); if (me !== run) return;
    stageGift.hidden = false; stageGift.classList.add('is-active');
    await wait(250); if (me !== run) return;
    stageE.hidden = true;
    gift.focus({ preventScroll: true });
  });

  /* ---------- unwrap ---------- */
  gift.addEventListener('click', async () => {
    const me = run;
    if (gift.classList.contains('open')) return;
    gift.classList.add('open');
    $('.hint').style.visibility = 'hidden';
    await wait(1700); if (me !== run) return;
    const r = gift.getBoundingClientRect();
    const origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight };
    burst({ particleCount: 140, spread: 100, startVelocity: 48, origin });
    await wait(300); burst({ particleCount: 70, spread: 140, startVelocity: 32, origin, scalar: .8 });
    await wait(900); if (me !== run) return;
    flash.classList.add('on');
    await wait(700); if (me !== run) return;
    showMain();
    flash.classList.remove('on');
  });

  function showMain() {
    stageGift.hidden = true; stageE.hidden = true;
    main.hidden = false;
    document.body.classList.remove('locked');
    scrollTo({ top: 0, behavior: 'instant' });
    $('#hero').classList.add('go');
    main.focus({ preventScroll: true });
    observe(); onScroll();
  }

  /* ---------- scroll reveals ---------- */
  let io;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver(entries => {
      let n = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const delay = el.matches('.letter-body p') ? n++ * 420 : n++ * 120;
        el.dataset.timer = setTimeout(() => {
          el.classList.add('in');
          if (el.id === 'finale') el.dataset.confetti = setTimeout(() =>
            burst({ particleCount: 90, spread: 110, origin: { y: .7 }, scalar: .85 }), 1800);
        }, calm.matches ? 0 : delay);
        io.unobserve(el);
      });
    }, { threshold: .15 });
    $$('.reveal, .letter-body p, .finale').forEach(el => io.observe(el));
  }

  const bar = $('#progress i'), topBtn = $('#top');
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${main.hidden || max <= 0 ? 0 : Math.min(1, scrollY / max)})`;
    topBtn.hidden = main.hidden || scrollY < innerHeight * .8;
  }
  addEventListener('scroll', () => { onScroll(); if (!panel.hidden) setPanel(false); }, { passive: true });
  topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }));

  /* ---------- replay ---------- */
  $('#replay').addEventListener('click', () => {
    run++;
    video.pause(); video.currentTime = 0; video.controls = false; video.load(); bigplay.hidden = false;
    $$('.reveal, .letter-body p, .finale').forEach(el => {
      clearTimeout(el.dataset.timer); clearTimeout(el.dataset.confetti); el.classList.remove('in');
    });
    window.confetti && window.confetti.reset();
    main.hidden = true; $('#hero').classList.remove('go');
    gift.classList.remove('open'); $('.hint').style.visibility = '';
    stageGift.hidden = true; stageGift.classList.remove('is-active');
    stageE.classList.remove('leaving'); stageE.hidden = false;
    document.body.classList.add('locked');
    scrollTo({ top: 0, behavior: 'instant' }); onScroll();
    $('#enter').focus({ preventScroll: true });
  });

  /* ---------- music ---------- */
  const audio = $('#audio'), music = $('#music'), panel = $('#panel'), toggle = $('#m-toggle');
  const mPlay = $('#m-play'), mMute = $('#m-mute'), vol = $('#m-vol');
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  if (store.get('vol') !== null) vol.value = store.get('vol');
  audio.volume = +vol.value;
  audio.muted = store.get('muted') === '1';
  let resumeAfterVideo = false;

  function sync() {
    music.classList.toggle('playing', !audio.paused && !audio.muted);
    mPlay.textContent = audio.paused ? 'Resume' : 'Pause';
    mMute.textContent = audio.muted ? 'Unmute' : 'Mute';
    mMute.setAttribute('aria-pressed', audio.muted);
    toggle.setAttribute('aria-label', music.classList.contains('started') ? 'Music controls' : 'Play music');
  }
  const play = () => audio.play().then(() => { music.classList.add('started'); sync(); }).catch(() => {
    $('.m-label').textContent = 'Music unavailable';
  });
  const setPanel = open => { panel.hidden = !open; toggle.setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => {
    if (!music.classList.contains('started')) play();
    else setPanel(panel.hidden);
  });
  mPlay.addEventListener('click', () => { resumeAfterVideo = false; audio.paused ? play() : audio.pause(); });
  mMute.addEventListener('click', () => { audio.muted = !audio.muted; store.set('muted', audio.muted ? '1' : '0'); });
  vol.addEventListener('input', () => { audio.volume = +vol.value; store.set('vol', vol.value); });
  ['play', 'pause', 'volumechange'].forEach(ev => audio.addEventListener(ev, sync));
  document.addEventListener('click', e => { if (!music.contains(e.target)) setPanel(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setPanel(false); });
  sync();

  /* ---------- video (music pauses while it plays) ---------- */
  const video = $('#vid'), bigplay = $('#bigplay');
  bigplay.addEventListener('click', () => { video.controls = true; video.play().catch(() => {}); video.focus(); });
  video.addEventListener('play', () => {
    bigplay.hidden = true; video.controls = true;
    if (!audio.paused) { resumeAfterVideo = true; audio.pause(); }
  });
  const videoStopped = () => {
    bigplay.hidden = false;
    if (resumeAfterVideo) { resumeAfterVideo = false; play(); }
  };
  video.addEventListener('pause', videoStopped);
  video.addEventListener('ended', videoStopped);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !video.paused) video.pause(); }).observe(video);

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), shots = $$('.shot');
  let at = 0, startX = null;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const img = $('img', shots[at]);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbImg.classList.remove('swap'); void lbImg.offsetWidth; lbImg.classList.add('swap');
    $('#lb-count').textContent = `${at + 1} / ${shots.length}`;
  };
  shots.forEach((b, i) => b.addEventListener('click', () => { show(i); lb.showModal(); document.body.classList.add('locked'); }));
  $('.lb-close').addEventListener('click', () => lb.close());
  $('.lb-prev').addEventListener('click', () => show(at - 1));
  $('.lb-next').addEventListener('click', () => show(at + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', () => { document.body.classList.remove('locked'); shots[at].focus({ preventScroll: true }); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  lb.addEventListener('pointerdown', e => { startX = e.clientX; });
  lb.addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 50) show(at + (e.clientX < startX ? 1 : -1));
    startX = null;
  });
  lbImg.draggable = false;
  lbImg.style.touchAction = 'pan-y';
})();
