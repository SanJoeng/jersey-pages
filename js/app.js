/* =========================================================================
   邓泽西 JERSEY DENG — 毒蘑菇图鉴 / interaction layer  (v4)
   内容（演出、链接、logo、合照）都在 js/content.js，这里只有交互
   ========================================================================= */
(() => {
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let motion = !(RM || navigator.connection?.saveData);
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const LOOSE = matchMedia('(min-width:1025px) and (hover:hover)');   // the photo page as a free board; otherwise it is a grid


/* ------------------------------------------------------------------ DATA */
const C = window.DZX || {};
const SHOWS = C.shows || {};
const asset = f => !f ? '' : /^(https?:|data:|assets\/)/.test(f) ? f : 'assets/' + f;
const SPEC = [
  { k:'s00', no:'00', zh:'未归档', la:'Incertae sedis', tox:0, love:'???',
    hab:'不明', beh:'待定义',
    line:'「……我也不知道我是谁。」',
    desc:'现有分类法容纳不下它。颜色和形状都像独眼菇，却又像别的什么——像一份还没写完的档案。暂列于图鉴之外，等一个新名字。',
    warn:'无法评估。这不是危险，只是还没有被定义。' },
  { k:'s01', no:'01', zh:'独眼菇', la:'Monoculus unoculus', tox:4, love:'♥♥♡♡♡',
    hab:'办公室天花板渗水处', beh:'凝视 / 记录',
    line:'「讲道理？！」',
    desc:'伞盖上只有一只眼睛，从不眨。它把你从头看到尾，然后决定要不要把你留下来。被它看过的人，会开始默默整理自己的工位。',
    warn:'与它对视超过三秒，你会开始怀疑被看着的才是自己。' },
  { k:'s02', no:'02', zh:'笑笑菇', la:'Fungus subridens', tox:3, love:'♥♥♥♡♡',
    hab:'打印机卡纸的瞬间', beh:'微笑 / 麻痹',
    line:'「把我当人情了？」',
    desc:'半透明的蓝色伞盖，底下一张一直在笑的脸。它的笑不是为了友好，是为了让你放松警惕，把手伸过去。',
    warn:'它笑的时候，你最好也跟着笑。' },
  { k:'s03', no:'03', zh:'小炸菇', la:'Parvus bombus', tox:5, love:'♥♡♡♡♡',
    hab:'会议室投影灯下', beh:'张口 / 吞',
    line:'「人说啥我干啥，是不能行的。」',
    desc:'名字叫小，嘴可不小。伞盖底下是一整张红色口腔，一整排牙在等东西自己掉进来。它很有耐心。',
    warn:'不要把手伸进任何看起来像入口的东西。' },
  { k:'s04', no:'04', zh:'单头菇', la:'Soliceps hians', tox:2, love:'♥♥♥♥♡',
    hab:'茶水间饮水机旁', beh:'复读 / 追问',
    line:'「什么时候谈？」',
    desc:'蓝色的锯齿口永远张着。它会一字不差地重复你说过的最后一句话，用你的语气、你的停顿、你不敢承认的犹豫。',
    warn:'在它面前说出口的话，都会变成它的。' },
  { k:'s05', no:'05', zh:'多头菇', la:'Hydra capitata', tox:4, love:'♥♥♡♡♡',
    hab:'群聊的未读红点里', beh:'增殖 / 抢麦',
    line:'「我简单说两句。」',
    desc:'伞盖上不停长出更小的自己，每一个都觉得自己才是本体。开会时最吵的是它，散会后最安静的也是它。',
    warn:'不要试图找出哪一个才是真的。' },
  { k:'s06', no:'06', zh:'地刺菇', la:'Dentatus humilis', tox:5, love:'♥♡♡♡♡',
    hab:'周五 18:00 的电梯口', beh:'合拢 / 咀嚼',
    line:'「下班？再等等。」',
    desc:'伞盖边缘一圈獠牙朝内，合上就是一口。它看起来一直在笑，其实只是在关门。',
    warn:'靠近时请保持张开状态。' },
  { k:'s07', no:'07', zh:'倒刺菇', la:'Hamus recurvus', tox:3, love:'♥♥♡♡♡',
    hab:'绩效面谈那把椅子上', beh:'勾住 / 拖拽',
    line:'「你再想想？」',
    desc:'倒钩状的牙，越挣扎越深。它从不主动攻击，只是让你自己动，然后安静地等。',
    warn:'感觉到疼的时候，已经晚了。' },
  { k:'s08', no:'08', zh:'爆炸菇', la:'Bombus planus', tox:4, love:'♥♥♡♡♡',
    hab:'项目复盘会', beh:'弹射 / 扩散',
    line:'「这个需求很简单的。」',
    desc:'扁平的伞盖像一只飞碟，边缘带刺。成熟时整朵弹射出去，不管落在谁头上，也不管谁还在原地。',
    warn:'听到「很简单」三个字，立刻低头。' }
];
const toxStr = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '未知';

/* ------------------------------------------------------------------ SVG SCENE HELPERS */
const pointer = { px: innerWidth / 2, py: innerHeight / 2 };
function buildHero () {
  const sky = $('.sky');
  let seed = 532;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = [];
  for (let i = 0; i < 225; i++) {
    const x = random()*100, y = random()*53, r = random()**3*3+.6;
    if (y>16 && x>56 && x<86) continue;
    stars.push(`<b style="left:${x}%;top:${y}%;width:${r}px;opacity:${.1+random()*.75}"></b>`);
  }
  for (const [x,y,w] of [[47,25,16],[87,20,21],[90,28,8],[53,36,9],[3,43,9],[30,14,10],[15,48,12],[95,36,15],[60,11,7]]) {
    stars.push(`<svg class="spark" style="left:${x}%;top:${y}%;width:${w}px"><use href="#s"/></svg>`);
  }
  sky.innerHTML = stars.join('');
  // Positions in the 16:9 source frame, before the responsive crop.
  const lights = $('.forest-lights'), hero = $('#hero');
  for (const [x,y,w,tilt] of [[22,84,8,0],[49,70,18,12],[60,80,20,12],[82,78,15,-7],[97,70,14,-9]]) {
    const cap = document.createElement('i');
    cap.className = 'cap-light';
    cap.style.cssText = `left:${x}%;top:${y}%;width:${w}%;rotate:${tilt}deg;animation-delay:-${random()*6}s`;
    lights.append(cap);
  }
  for (let i=0; i<44; i++) {
    const dot = document.createElement('i');
    dot.className = 'firefly';
    const x = 8 + random()*88, size = 1.5 + random()**2*4;
    dot.style.cssText = `left:${x}%;top:${74+random()*14}%;width:${size}px;--dx:${-20-random()*100}px;--dy:-${65+random()*145}px;animation-duration:${4+random()*7}s;animation-delay:-${random()*11}s`;
    lights.append(dot);
  }
  let visible = false;
  const syncForest = () => hero.classList.toggle('awake', visible && !document.hidden);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio > .01;
    syncForest();
  }, {threshold:.01}).observe(hero);
  document.addEventListener('visibilitychange', syncForest);
  if (!RM && FINE) {
    const layers = $$('.depth', hero);
    const look = (x,y) => {
      if (!motion) return;
      for (const layer of layers) {
        layer.style.setProperty('--look-x', x + 'px');
        layer.style.setProperty('--look-y', y + 'px');
      }
      sky.style.transform = `translate(${x*.28}px,${y*.28}px)`;
    };
    hero.addEventListener('pointermove', e => {
      if (!visible || !motion || e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      look((.5-e.clientX/rect.width)*Math.min(rect.width*.045,80), (.5-(e.clientY-rect.top)/rect.height)*22);
    });
    hero.addEventListener('pointerleave', () => look(0,0));
  }
}

function soundtrack () {
  const bgm = $('#bgm'), button = $('#sound');
  const state = () => {
    button.setAttribute('aria-pressed', String(!bgm.paused));
    button.classList.toggle('playing', !bgm.paused);
    $('#soundlab').textContent = bgm.paused ? 'SOUND OFF' : 'SOUND ON';
  };
  bgm.volume = .45;
  bgm.onplay = bgm.onpause = state;
  button.addEventListener('click', () => {
    if (!bgm.paused) return bgm.pause();
    stopMv();
    bgm.play().catch(err => { if (err.name !== 'AbortError') tip('音乐暂时无法播放'); });
  });
}

/* ------------------------------------------------------------------ CURSOR + SPORES */
const cur = $('#cur'), curLab = $('#curLab');
function cursor () {
  if (!FINE || RM || !cur) { cur && (cur.style.display = 'none'); return; }
  document.documentElement.classList.add('has-cur');
  let x = innerWidth / 2, y = innerHeight / 2, vx = 0;
  const HOT = 'a,button,[data-cur],.st,.mob,.card';
  addEventListener('pointerdown', e => { cur.classList.add('down'); spores(e.clientX, e.clientY); });
  addEventListener('pointerup', () => cur.classList.remove('down'));
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  document.addEventListener('pointerenter', () => cur.classList.remove('hide'));
  document.addEventListener('pointerover', e => {
    const t = e.target.closest(HOT);
    if (!t) { cur.classList.remove('hot'); return; }
    cur.classList.add('hot');
    curLab.textContent = t.dataset.cur || (t.classList.contains('st') ? '拖走' : t.tagName === 'A' ? '前往' : '点我');
  });
  const loop = () => {
    const nx = lerp(x, pointer.px, .3), ny = lerp(y, pointer.py, .3);
    vx = lerp(vx, nx - x, .2);
    x = nx; y = ny;
    cur.style.transform = `translate3d(${x}px,${y}px,0) rotate(${clamp(vx * 1.6, -24, 24).toFixed(1)}deg)`;
    requestAnimationFrame(loop);
  };
  loop();
}
const SPORE_C = ['#F5B9D2', '#FFFFFF', '#E1363C', '#CFC8F0', '#FFE58A'];
function spores (x, y, n = 9) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    const r = 3 + Math.random() * 5;
    s.className = 'spore';
    s.style.cssText = `left:${x - r / 2}px;top:${y - r / 2}px;width:${r}px;height:${r}px;background:${SPORE_C[i % SPORE_C.length]};box-shadow:0 0 0 1px rgba(27,24,48,.35)`;
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 46;
    s.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 18}px) scale(.3)`, opacity: 0 }
    ], { duration: 600 + Math.random() * 400, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => s.remove();
  }
}

/* ------------------------------------------------------------------ SPLIT + REVEAL */
function split (el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const txt = el.textContent; el.textContent = '';
  [...txt].forEach((ch, i) => {
    const s = document.createElement('span');
    s.className = 'ch'; s.textContent = ch;
    s.style.transitionDelay = `${i * 55}ms`;
    s.setAttribute('aria-hidden', 'true');
    el.appendChild(s);
  });
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', txt);
}
function reveal () {
  const headings = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) if (entry.isIntersecting) {
      if (motion) entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, {threshold:.35});
  $$('.chapter-title,.musichead,.livehead,.written-title').forEach(el => headings.observe(el));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    if (t.classList.contains('pop')) {
      const sib = [...t.parentElement.children].filter(c => c.classList.contains('pop'));
      t.style.transitionDelay = `${sib.indexOf(t) * 120}ms`;
      setTimeout(() => { t.style.transitionDelay = ''; }, 1400);     // otherwise the hover effect would lag too
    }
    // phones show the cards as a swipe row: bring in the neighbours, so it is clear there is more
    if (t.classList.contains('card')) $$('.card').forEach(c => { c.classList.add('in'); io.unobserve(c); });
    t.classList.add('in');
    io.unobserve(t);
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.pop,.rise,[data-split]').forEach(el => io.observe(el));
}

/* ------------------------------------------------------------------ HUD: love bar, nav, subtitles */
function hud () {
  const fill = $('#loveFill'), nav = $('#nav'), sub = $('#subtitle');
  const secs = $$('main > section');
  let cur = null, typeT = null;

  const type = text => {
    clearTimeout(typeT);
    sub.textContent = ''; sub.classList.toggle('sub-on', !!text); sub.classList.add('typing');
    const rest = () => { sub.classList.remove('typing'); typeT = setTimeout(() => sub.classList.remove('sub-on'), 2200); };
    if (RM) { sub.textContent = text; rest(); return; }
    let i = 0;
    const step = () => {
      sub.textContent = text.slice(0, ++i);
      if (i < text.length) typeT = setTimeout(step, 85);
      else typeT = setTimeout(rest, 600);
    };
    typeT = setTimeout(step, 250);
  };

  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.width = `${(clamp(scrollY / Math.max(1, max), 0, 1) * 100).toFixed(1)}%`;
    let act = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top <= nav.offsetHeight * .65) act = s;
    if (max > 0 && scrollY >= max - 2) act = secs[secs.length-1];
    if (act !== cur) {
      cur = act;
      nav.dataset.scene = act.id;
      if (act.id === 'bonus') type(act.dataset.sub || '');
      else type('');
      $$('a', nav).forEach(a => {
        const chapter = act.id === 'writing' && a.closest('.primary') ? 'music' : act.id;
        const on = a.getAttribute('href') === '#' + chapter;
        a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    nav.classList.toggle('solid', Math.abs(act.getBoundingClientRect().top) > 18 || act.id === 'bonus');
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
}

/* ------------------------------------------------------------------ MENU (phones and tablets) */
function menu () {
  const nav = $('#nav'), btn = $('#navBtn'), lab = $('#navLab');
  if (!nav || !btn) return;
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) set(false); });
  const set = on => { nav.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); lab.textContent = on ? '收起' : '菜单'; };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target === nav || e.target.closest('a')) set(false); });
  document.addEventListener('pointerdown', e => { if (!nav.contains(e.target)) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
}

/* ------------------------------------------------------------------ TIP + FOCUS TRAP */
let tipT = null;
function tip (text) {
  const t = $('#tip'); if (!t) return;
  t.textContent = text; t.classList.add('on');
  clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('on'), 2000);
}
function focusTrap () {
  addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const box = $('.lbx.open') || $('.show.open') || $('.tome.open') || $('.monitor.expanded') || $('.start:not(.gone)'); if (!box) return;
    const f = $$('a[href],button:not([disabled]),iframe,video[controls]', box).filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === -1 || i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  });
}

/* ------------------------------------------------------------------ LIGHTBOX */
let openPhotos = () => {};
function lightbox () {
  const box = $('#lbx'), img = $('#lbxImg'); if (!box) return;
  let list = [], i = 0, last = null, x0 = null;
  const show = n => {
    i = (n + list.length) % list.length;
    img.src = list[i].src; img.alt = list[i].cap;
    if (list.length > 1) new Image().src = list[(i+1) % list.length].src;
    if (!RM) img.animate([{opacity:.3, scale:'.985'}, {opacity:1, scale:'1'}], { duration:240 });
    $('#lbxCap').textContent = list[i].cap; $('#lbxNo').textContent = `${i + 1} / ${list.length}`;
  };
  openPhotos = (items, n) => {
    if (!items.length) return;
    list = items; last = document.activeElement; show(n);
    box.classList.toggle('single', items.length < 2);
    box.classList.add('open'); box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked'); $('#lbxClose').focus();
  };
  const close = () => {
    box.classList.remove('open'); box.setAttribute('aria-hidden', 'true');
    if (!$('.show.open')) document.body.classList.remove('is-locked');
    last && last.focus({ preventScroll: true });
  };
  $('#lbxClose').addEventListener('click', close);
  $('#lbxPrev').addEventListener('click', () => show(i - 1));
  $('#lbxNext').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) show(i + (dx < 0 ? 1 : -1));
  });
  // capture phase, so ESC closes the photo first and leaves the show behind it open
  addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
  }, true);
}

/* ------------------------------------------------------------------ IDENTITY CARDS (hover only, no flip) */
function cards () {
  const strip = $('.cards'), tabs = $('.identity-tabs');
  const order = [...$$('.card--main', strip), ...$$('.card:not(.card--main)', strip)];
  const buttons = order.map(card => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = card.dataset.cur;
    btn.addEventListener('click', () => {
      const offset = card.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      strip.scrollBy({left:offset + (card.offsetWidth-strip.clientWidth)/2,behavior:motion?'smooth':'instant'});
    });
    tabs.append(btn); return btn;
  });
  function activeCard () {
    if (!tabs.offsetWidth) return;
    const deltas = order.map(card => Math.abs(card.getBoundingClientRect().left + card.offsetWidth/2 - innerWidth/2));
    const i = deltas.indexOf(Math.min(...deltas));
    buttons.forEach((b,k) => b.setAttribute('aria-pressed',String(k===i)));
  }
  strip.addEventListener('scroll',activeCard,{passive:true});
  addEventListener('resize',activeCard); activeCard();
  $$('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });
}

/* ------------------------------------------------------------------ MUSIC: the TV, its channels, the full MVs */
let tune = () => {}, stopMv = () => {};
function tv () {
  const scr = $('#crt'), box = $('#tv'); if (!scr) return;
  const MV = C.mv || {}, NO = { album:'01', toxic:'02', magic:'03' };
  const views = { album: $('#viewAlbum'), toxic: $('#viewToxic'), magic: $('#viewMagic') };
  const slots = $$('.song', $('#slots')), osd = $('#crtOsd'), play = $('#tvPlay');
  const title = $('#tvTitle'), btn = $('#tvBtn'), lab = $('#tvBtnLab'), out = $('#tvOut'), away = $('#mvStop'), albumTitle = title.textContent;
  let ch = 'magic', frame = null, near = false, failed = false;
  // Resize the existing player in place, keeping the current playback position.
  const zoom = $('#tvZoom');
  const expand = on => {
    if (on === box.classList.contains('expanded')) return;
    box.classList.toggle('expanded', on);
    document.body.classList.toggle('cinema', on);
    zoom.textContent = on ? '缩回电视' : '放大播放';
    zoom.setAttribute('aria-pressed', String(on));
    $('.mast').inert = on;
    for (const node of $$('main > section:not(#music), #music > :not(#tv)')) node.inert = on;
    if (on) {
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      box.setAttribute('aria-labelledby','tvTitle');
    } else {
      for (const k of ['role','aria-modal','aria-labelledby']) box.removeAttribute(k);
    }
    zoom.focus({preventScroll:true});
  };
  zoom.addEventListener('click', () => expand(!box.classList.contains('expanded')));
  box.addEventListener('click', e => { if (e.target === box) expand(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') expand(false); });

  // a local clip, when there is one, replaces the still pictures
  for (const k in MV) {
    const view = views[k]; if (!view || !MV[k].clip) continue;
    let v = $('video', view);
    if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; view.prepend(v); }
    v.src = asset(MV[k].clip);
  }

  const rest = () => { for (const v of $$('video:not(.crt__mv)',scr)) v.pause(); };
  const roll = () => {                 // the silent picture on screen until the full MV has loaded
    rest();
    if (!motion || document.hidden || !near || ch === 'album' || frame) return;
    const v = $('video', views[ch]);
    if (v && v.getAttribute('src')) v.play().catch(() => {});
  };
  document.addEventListener('motionchange',roll);
  document.addEventListener('visibilitychange',roll);
  const paint = () => {
    const mv = MV[ch];
    box.dataset.channel = ch;
    box.classList.toggle('watching', Boolean(frame) || failed);
    zoom.hidden = !frame;
    $('#listen').hidden = ch !== 'album';
    slots.forEach(s => {
      const on = s.dataset.view === ch;
      s.classList.toggle('active', on);
      s.setAttribute('aria-pressed', String(on));
    });
    osd.textContent = `CH ${NO[ch]} ${frame ? '载入中…' : '▶'}`;
    title.textContent = mv ? mv.title + (mv.len ? ' · ' + mv.len : '') : albumTitle;
    btn.hidden = !mv; btn.classList.toggle('on', !!frame); lab.textContent = frame ? '停止播放' : '播放完整 MV';
    play.hidden = !mv || !!frame;
    out.hidden = !mv; if (mv) out.href = `https://www.bilibili.com/video/${mv.bv}/`;
    away.hidden = !frame || near;      // the MV plays on after the TV has left the screen, so there is always a way to stop it
  };

  stopMv = () => {
    if (!frame) return;
    const focused = box.contains(document.activeElement);
    expand(false);
    const old = frame;
    frame = null;
    old.pause(); old.removeAttribute('src'); old.load(); old.remove();
    scr.classList.remove('live'); paint(); roll();
    if (focused && near) play.focus({preventScroll:true});
  };
  const startMv = () => {
    const mv = MV[ch]; if (!mv || frame) return;
    if (!mv.file) { out.click(); return; }
    $('#bgm').pause();
    rest();
    const f = frame = document.createElement('video');
    f.className = 'crt__mv';
    f.controls = f.playsInline = true;
    f.setAttribute('aria-label', mv.title);
    f.src = asset(mv.file);
    f.addEventListener('error', () => {
      if (frame !== f) return;
      failed = true;
      stopMv();
      tip('加载失败，可重试或前往 B 站观看');
    });
    failed = false;
    views[ch].appendChild(f);
    scr.classList.add('live');
    paint();
    f.play().catch(() => {}); // autoplay restrictions leave native controls available
    if (document.activeElement === play || document.activeElement === document.body) zoom.focus({preventScroll:true});
  };
  tune = (k, full) => {
    if (!views[k]) return;
    if (k !== ch) {
      stopMv(); rest(); failed = false; ch = k; paint();

      const swap = () => { if (k !== ch) return; for (const v in views) views[v].classList.toggle('on', v === k); roll(); };
      if (!motion || RM) swap();
      else { scr.classList.add('zap'); setTimeout(() => { swap(); setTimeout(() => scr.classList.remove('zap'), 120); }, 170); }
    }
    if (full) startMv();
  };
  const reach = () => {                // phones: the buttons are below the TV, so bring the TV back on screen
    if (ch === 'album' && innerWidth > 900) {
      $('#music').scrollIntoView({block:'start',behavior:RM?'instant':'smooth'});
      return;
    }
    if (ch === 'album' && $('#listen').offsetHeight) {
      $('#listen').scrollIntoView({block:'center',behavior:RM?'instant':'smooth'});
      return;
    }
    const r = scr.getBoundingClientRect();
    if (r.top < 74 || r.bottom > innerHeight-60) scrollTo({ top: scrollY + r.top - Math.max(80,(innerHeight - r.height) * .4), behavior: RM ? 'auto' : 'smooth' });
  };
  slots.forEach(s => { s.dataset.cur = '换台'; });
  slots.forEach(s => s.addEventListener('click', () => { tune(s.dataset.view, s.dataset.view !== 'album'); reach(); }));
  $$('[data-tv]').forEach(a => a.addEventListener('click', e => {
    tune(a.dataset.tv, a.dataset.tv !== 'album');
    if (innerWidth <= 900) {
      e.preventDefault();
      if (location.hash !== '#music') history.pushState(null, '', '#music');
      if (a.dataset.tv === 'album') reach();
      else scr.scrollIntoView({ block:'center', behavior:RM?'instant':'smooth' });
    }
  }));
  play.addEventListener('click', startMv);
  btn.addEventListener('click', () => { if (frame) stopMv(); else startMv(); });
  away.addEventListener('click', () => stopMv());

  // phones: the listening links do not fit on the screen of the TV, so they are repeated below at full size
  const more = $('#listen'); if (more) $$('.plat', views.album).forEach(a => more.appendChild(a.cloneNode(true)));

  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) roll(); else rest(); paint(); }, { threshold: .2 }).observe(scr);
  paint();
}

/* ------------------------------------------------------------------ LIVE: list, poster preview, show window */
function liveShows () {
  const list = $('#liveList'), view = $('#liveView'), poster = $('#livePoster'), modal = $('#showModal');
  if (!list || !view || !modal) return;
  const rows = $$('.gig', list).filter(r => SHOWS[r.dataset.show]), ids = rows.map(r => r.dataset.show);
  let active = null, open = null, back = null;

  const art = (sh, lazy) => sh.poster || sh.sidePhoto
    ? `<img src="${asset(sh.sidePhoto || sh.poster)}" alt="${sh.sidePhoto ? sh.captions[sh.sidePhoto] : sh.title + ' 海报'}"${lazy ? ' loading="lazy"' : ''}>`
    : `<span class="typo typo--${sh.art || 'plain'}" style="--p1:${sh.p1};--p2:${sh.p2}"><small>${sh.small || ''}</small><b>${sh.big || sh.short}</b><em>${sh.en || ''}</em></span>`;
  const frame = (el, sh) => el.style.setProperty('--ar', sh.ratio || (sh.sidePhoto ? 1.15 : 3 / 4.4));

  const stage = $('.stage-photo');
  const select = (id, instant) => {
    const sh = SHOWS[id];
    if (!sh || active === id) return;
    active = id;
    $('.gig-step span').textContent = String(ids.indexOf(id)+1).padStart(2,'0') + ' / ' + String(ids.length).padStart(2,'0');
    const background = sh.background || sh.photos[0];
    stage.hidden = !background;
    if (background && stage.getAttribute('src') !== asset(background)) stage.src = asset(background);
    $('#tour').dataset.gig = id;
    $('#openShowLab').textContent = sh.photos.length || sh.videos.length ? '查看现场' : '演出详情';
    const row = rows.find(r => r.dataset.show === id);
    $('.venue h3').textContent = $('b',row).textContent;
    $('.venue small').textContent = [sh.meta[0], sh.venueShort || sh.meta[1]].join('　/　');
    view.setAttribute('aria-label', sh.title + ' 详情');
    rows.forEach(r => r.classList.toggle('active', r === row));
    poster.innerHTML = art(sh, instant);
    frame(poster, sh);
    if (motion && !instant) {
      if (background) stage.animate([{opacity:.35},{opacity:1}],{duration:430});
      poster.animate([{opacity:.35},{opacity:1}],{duration:250});
    }
  };


  const fill = id => {
    const sh = SHOWS[id]; open = id;
    modal.dataset.gig = id;
    $('#showTag').innerHTML = `<span class="hrt"></span>${sh.tag}`;
    $('#showTitle').textContent = sh.title.replace(/(?=「)/g, '\u200b');      // a long title breaks before the 「name」, not inside it
    const p = $('#showPoster'); p.innerHTML = art(sh); frame(p, sh); p.disabled = !sh.poster && !sh.sidePhoto;
    p.setAttribute('aria-label', sh.sidePhoto ? '查看现场大图' : '查看海报大图');
    $('#showMeta').innerHTML = sh.meta.map(m => `<span>${m}</span>`).join('');
    $('#showDesc').textContent = sh.desc;
    $('#showLineup').hidden = !sh.lineup && !(sh.sidePhoto && sh.poster);
    $('#showLineup').textContent = sh.sidePhoto && sh.poster ? '查看海报与演出时间表 ↗' : '查看阵容海报 ↗';
    const counts = [sh.photos.length, sh.videos.length];
    const labels = [sh.photoLabel || '现场照片', sh.videoLabel || '现场视频'];
    $('#showPhotosWrap .show__sec').textContent = labels[0] + ' · Photos';
    $('#showVideosWrap .show__sec').textContent = labels[1] + ' · Videos';
    $('#showJump').hidden = !counts.some(Boolean);
    $$('#showJump button').forEach((button,i) => {
      button.hidden = !counts[i];
      button.textContent = labels[i] + ' ' + counts[i] + ' ↓';
    });
    modal.classList.toggle('show--bare', !sh.photos.length && !sh.videos.length);
    $('#showPhotosWrap').hidden = !sh.photos.length;
    const gallery = sh.photos.filter(f => f !== sh.sidePhoto);
    $('#showPhotos').innerHTML = gallery.map((f, i) => {
      const caption = sh.captions?.[f] || sh.title + ' · 现场照片 ' + (i+1);
      return `<a href="${asset(f)}" target="_blank" rel="noopener" data-cur="看大图"${i ? '' : ' class="big"'}><img src="${asset(sh.thumbs?.[f] || f)}" alt="${caption}" loading="lazy"></a>`;
    }).join('');
    $('#showVideosWrap').hidden = !sh.videos.length;
    $('#showVideos').innerHTML = sh.videos.map(v => `<a class="vidlink" href="${v.href}" target="_blank" rel="noopener" data-cur="去看">${v.cover ? `<img class="show-still" src="${asset(v.cover)}" alt="" loading="lazy">` : ''}<i aria-hidden="true">▶</i><span class="vidlink__t"><b>${v.t}</b><small>${v.s}</small></span><span class="vidlink__go">打开 ↗</span></a>`).join('');
    const at = ids.indexOf(id), n = ids.length;
    [['#showPrev', ids[(at - 1 + n) % n]], ['#showNext', ids[(at + 1) % n]]].forEach(([b, to]) => { $(b).dataset.to = to; $('b', $(b)).textContent = SHOWS[to].short || SHOWS[to].title; });
    $('.show__box', modal).scrollTop = 0;
  };
  $$('#showJump button').forEach(button => button.addEventListener('click', () => {
    const panel = $('.show__box', modal), dst = document.getElementById(button.dataset.jump);
    const top = panel.scrollTop + dst.getBoundingClientRect().top - $('.show__head',panel).getBoundingClientRect().bottom - 12;
    panel.scrollTo({top,behavior:RM?'instant':'smooth'});
    $('a',dst)?.focus({preventScroll:true});
  }));
  const openShow = id => {
    if (!SHOWS[id]) return;
    back = document.activeElement; fill(id);
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked');
    $('#showClose').focus();
  };
  const go = b => {
    const id = b.dataset.to;
    fill(id); select(id, true);
    if (rows.includes(back)) back = rows.find(row => row.dataset.show === id);
    $('#showClose').focus({preventScroll:true});
  };
  $('#showPrev').addEventListener('click', e => go(e.currentTarget));
  $('#showNext').addEventListener('click', e => go(e.currentTarget));
  const posters = index => {
    const sh = SHOWS[open];
    if (!sh || !sh.poster) return;
    const images = [{src:asset(sh.poster), cap:sh.title + ' · 海报'}];
    if (sh.lineup) images.push({src:asset(sh.lineup), cap:sh.title + ' · 阵容海报'});
    openPhotos(images,index);
  };
  const livePhoto = file => {
    const sh = SHOWS[open];
    openPhotos(sh.photos.map((f,i) => ({src:asset(f), cap:sh.captions?.[f] || sh.title + ' · 现场照片 ' + (i+1)})),sh.photos.indexOf(file));
  };
  $('#showPoster').addEventListener('click', () => {
    const sh = SHOWS[open];
    if (sh.sidePhoto) livePhoto(sh.sidePhoto);
    else posters(0);
  });
  $('#showLineup').addEventListener('click', () => posters(SHOWS[open].sidePhoto ? 0 : 1));
  $('#showPhotos').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault();
    livePhoto(SHOWS[open].photos.find(f => asset(f) === a.getAttribute('href')));
  });
  const closeShow = () => {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked'); back && back.focus({ preventScroll: true });
  };
  $('#showClose').addEventListener('click', closeShow);
  modal.addEventListener('click', e => { if (e.target === modal) closeShow(); });
  addEventListener('keydown', e => {
    if (!modal.classList.contains('open') || $('.lbx.open')) return;
    if (e.key === 'Escape') closeShow();
    if (e.key === 'ArrowLeft') go($('#showPrev'));
    if (e.key === 'ArrowRight') go($('#showNext'));
  });

  rows.forEach(row => {
    const id = row.dataset.show;
    if (FINE) row.addEventListener('pointermove', () => select(id));
    row.addEventListener('focus', () => select(id));
    row.addEventListener('click', () => { select(id); openShow(id); });
  });
  const step = dir => select(ids[(ids.indexOf(active) + dir + ids.length) % ids.length]);
  $$('.gig-step button').forEach((b,i) => b.addEventListener('click', () => step(i ? 1 : -1)));
  let touch = null;
  const tour = $('#tour');
  tour.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !e.target.closest('.shows') ? e.touches[0] : null;
  }, {passive:true});
  tour.addEventListener('touchend', e => {
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if (Math.abs(dx) > Math.max(45,Math.abs(dy)*1.6)) step(dx<0?1:-1);
  }, {passive:true});
  select(SHOWS.switch ? 'switch' : ids[0], true);
  view.addEventListener('click', () => openShow(active));
  $('#openShow').addEventListener('click', () => openShow(active));
  // have the posters ready before the mouse gets there
  if (FINE) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); ids.forEach(id => { if (SHOWS[id].poster) new Image().src = asset(SHOWS[id].poster); }); }, { rootMargin: '500px' }).observe(list);
}

/* ------------------------------------------------------------------ ARENA */
const TROOP_POS = [[3, 30], [13, 2], [23, 34], [34, 0], [44, 30], [55, 2], [65, 32], [75, 0], [85, 28]];
const SEEN = 'dzx-seen';                       // which mushrooms this visitor has met, kept between visits
let arenaIdx = 4, autoT = null, seen = new Set();
try { JSON.parse(localStorage.getItem(SEEN) || '[]').forEach(i => { if (SPEC[i]) seen.add(i); }); } catch (_) {}
function progress (fresh) {
  const all = seen.size === SPEC.length, el = $('#arena');
  $('#score').textContent = `${seen.size} / ${SPEC.length}`;
  $('#arenaDone').hidden = !all; el.classList.toggle('cleared', all); $('.boss__burst').textContent = all ? 'CLEAR!' : 'BOSS!';
  if (!fresh) return;
  try { localStorage.setItem(SEEN, JSON.stringify([...seen])); } catch (_) {}
  if (!all) return;
  tip(`图鉴收录完成 ${seen.size} / ${SPEC.length}`);
  $$('.mob').forEach((m, i) => setTimeout(() => { const r = m.getBoundingClientRect(); spores(r.left + r.width / 2, r.top + r.height / 2, 7); }, RM ? 0 : i * 90));
}
function arena () {
  const troop = $('#troop');
  if (!troop) return;
  troop.innerHTML = SPEC.map((s, i) => `
    <button class="mob" type="button" data-i="${i}" data-cur="${s.zh}" style="left:${TROOP_POS[i][0]}%;top:${TROOP_POS[i][1]}%;z-index:${TROOP_POS[i][1] > 20 ? 2 : 1};--dl:-${(i * .37).toFixed(2)}s;transform-origin:50% 100%" aria-label="${s.zh}">
      <img class="sticker" src="images/${s.k}.webp" alt="" draggable="false">
    </button>`).join('');
  troop.addEventListener('click', e => { const m = e.target.closest('.mob'); if (m) pick(+m.dataset.i); });

  // ferns + leaves around the arena

  let p = '';
  const fern = (x, y, h, col, flip) => {
    let d = `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M0 0 C10 ${-h * .4} 30 ${-h * .8} 60 ${-h}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i < 9; i++) {
      const t = i / 9, px = 60 * t * t, py = -h * t;
      d += `<path d="M${px} ${py} q${-26 + t * 10} ${-10} ${-38 + t * 18} ${14}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      d += `<path d="M${px} ${py} q${22} ${-16} ${34 - t * 10} ${6}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    }
    return d + '</g>';
  };
  p += fern(40, 560, 260, '#E25C8B') + fern(120, 600, 200, '#1C8F7E') + fern(1180, 560, 280, '#E25C8B', 1) + fern(1100, 610, 180, '#2CB49A', 1);
  p += fern(600, 600, 120, '#F07BA4') + fern(820, 610, 90, '#1C8F7E', 1);
  $('#plants').innerHTML = `<svg viewBox="0 0 1240 620" preserveAspectRatio="xMidYMax slice">${p}</svg>`;

  $('#dlg').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'skip') pick((arenaIdx + 1) % SPEC.length);
    if (a === 'back') pick((arenaIdx - 1 + SPEC.length) % SPEC.length);
    if (a === 'save') { $('#dlgMeta').textContent = `♥ 已存档 · ${SPEC[arenaIdx].zh} · 好感度 ${SPEC[arenaIdx].love}`; }
    if (a === 'auto') {
      if (autoT) stopAuto();
      else { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); autoT = setInterval(() => pick((arenaIdx + 1) % SPEC.length), 3400); }
    }
  });
  const stopAuto = () => { clearInterval(autoT); autoT = null; const b = $('[data-act="auto"]'); b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && autoT) stopAuto(); }).observe($('#arenaStage'));
  pick(arenaIdx, true);
}
let dlgT = null;
function pick (i, silent) {
  arenaIdx = tomeIdx = i;                      // the book opens on the same mushroom
  const s = SPEC[i];
  $$('.mob').forEach(m => m.classList.toggle('on', +m.dataset.i === i));
  const face = $('#dlgFace');
  face.classList.add('swap');
  setTimeout(() => { face.src = `images/${s.k}c.webp`; face.classList.remove('swap'); }, 180);
  $('#dlgName').textContent = s.zh;
  $('#dlgMeta').textContent = `Nº${s.no} · ${s.la} · 毒性 ${toxStr(s.tox)}`;
  $('#bossHp').style.width = (s.tox ? s.tox * 20 : 8) + '%';
  const fresh = !seen.has(i); seen.add(i); progress(fresh && !silent);
  const txt = $('#dlgTxt'); clearTimeout(dlgT);
  if (RM || silent) { txt.textContent = s.line; return; }
  txt.textContent = ''; let k = 0;
  const step = () => { txt.textContent = s.line.slice(0, ++k); if (k < s.line.length) dlgT = setTimeout(step, 55); };
  step();
}

/* ------------------------------------------------------------------ TOME */
let tomeIdx = 1, lastFocus = null;
function tome () {
  const t = $('#tome'), grid = $('#tGrid');
  if (!t || !grid) return;
  grid.innerHTML = SPEC.map((s, i) => `<button type="button" data-i="${i}" aria-label="${s.zh}"><img src="images/${s.k}c.webp" alt="" loading="lazy"></button>`).join('');
  grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  const show = (i, instant) => {
    tomeIdx = (i + SPEC.length) % SPEC.length;
    const s = SPEC[tomeIdx];
    $$('button', grid).forEach(b => b.classList.toggle('on', +b.dataset.i === tomeIdx));
    const img = $('#tImg');
    const apply = () => {
      img.src = `images/${s.k}.webp`; img.alt = `${s.zh} 标本`;
      $('#tNo').textContent = `Nº${s.no} / 08`;
      $('#tName').textContent = s.zh; $('#tLatin').textContent = s.la;
      $('#tDesc').textContent = s.desc; $('#tTox').textContent = toxStr(s.tox);
      $('#tHab').textContent = s.hab; $('#tBeh').textContent = s.beh; $('#tLove').textContent = s.love;
      $('#tLine').textContent = s.line; $('#tWarn').textContent = s.warn;
    };
    if (instant || RM) { apply(); return; }
    img.classList.add('swap'); setTimeout(() => { apply(); img.classList.remove('swap'); }, 200);
  };
  const open = () => { lastFocus = document.activeElement; t.classList.add('open'); t.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked'); show(tomeIdx, true); $('#tomeClose').focus(); };
  const close = () => { if (!t.classList.contains('open')) return; t.classList.remove('open'); t.setAttribute('aria-hidden', 'true'); document.body.classList.remove('is-locked'); lastFocus && lastFocus.focus(); };
  $('#openTome') && $('#openTome').addEventListener('click', open);
  $('#tomeClose') && $('#tomeClose').addEventListener('click', close);
  t.addEventListener('click', e => { if (e.target === t) close(); });
  addEventListener('keydown', e => {
    if (!t.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(tomeIdx + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(tomeIdx - 1); }
  });
}

/* ------------------------------------------------------------------ BONUS (easter egg) */
function bonus () {
  const sec = $('#bonus'), btn = $('#unlockBonus');
  if (!sec || !btn) return;
  sec.classList.add('is-locked');
  btn.addEventListener('click', () => {
    sec.classList.remove('is-locked');
    sec.classList.add('is-open');
    const a = $('#arena');
    if (a) a.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => { pick(arenaIdx, true); }, RM ? 0 : 500);
  });
}

/* ------------------------------------------------------------------ ACHIEVEMENTS */
function achievements () {
  const rows = $$('#toasts .toast'), tabs = $$('#awardTabs button');
  const photos = [
    {src:asset('award.jpg'),cap:'年度盛典 · 领奖时刻'},
    {src:asset('award-red.jpg'),cap:'RED · 新生代创作者'},
    {src:asset('press-wonderland.jpg'),cap:'Wonderland · 杂志内页'}
  ];
  let current = 0;
  function display (n) {
    current = (n+photos.length) % photos.length;
    const photo = photos[current], image = $('#pressOpen img');
    image.src = photo.src; image.alt = photo.cap;
    $('#pressLabel').textContent = photo.cap;
    if (!RM) image.animate([{opacity:.4},{opacity:1}],{duration:320});
  }
  $('#pressOpen').addEventListener('click', () => openPhotos(photos, current));
  $('#pressBack').addEventListener('click', () => display(current-1));
  $('#pressNext').addEventListener('click', () => display(current+1));
  function filter (tab) {
    const kind = tab.dataset.kind;
    tabs.forEach(button => button.setAttribute('aria-pressed',String(tab === button)));
    let count = 0;
    rows.forEach(row => {
      row.hidden = row.dataset.kind !== kind;
      if (row.hidden) return;
      row.classList.add('in');
      if (!RM) row.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:300,delay:count*36,fill:'backwards'});
      count++;
    });
    $('#achN').textContent = [count,rows.length].map(n => String(n).padStart(2,'0')).join(' / ');
    display({award:1,chart:0,press:2}[kind]);
  }
  tabs.forEach(tab => tab.addEventListener('click', () => filter(tab)));
  filter(tabs[0]);
}

function partners () {
  const dialog = $('#filmDialog'), video = $('video', dialog), source = $('a', dialog);
  $('button',dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    video.pause(); video.removeAttribute('src'); video.load();
    document.body.classList.remove('film-open');
  });
  video.addEventListener('error', () => {
    if (dialog.open && video.hasAttribute('src')) $('#filmName').textContent = '请前往原平台观看';
  });
  for (const card of $$('.vcard[data-cover]')) {
    const key = card.dataset.cover, file = C.films?.[key];
    if (!file || !dialog.showModal) continue;
    card.setAttribute('aria-haspopup','dialog');
    const peek = document.createElement('video');
    peek.muted = peek.loop = peek.playsInline = true;
    peek.preload = 'none'; peek.className = 'peek';
    peek.setAttribute('aria-hidden','true');
    let timer;
    const cancel = () => {
      clearTimeout(timer); peek.pause(); peek.classList.remove('show');
    };
    if (FINE) {
      card.prepend(peek);
      peek.addEventListener('playing', () => { if (!peek.paused) peek.classList.add('show'); });
      card.addEventListener('pointerenter', () => {
        if (!motion || dialog.open) return;
        timer = setTimeout(() => {
          if (!peek.hasAttribute('src')) peek.src = asset('peek-' + key + '.mp4');
          peek.play().catch(()=>{});
        },260);
      });
      card.addEventListener('pointerleave',cancel);
      document.addEventListener('visibilitychange',cancel);
      document.addEventListener('motionchange',cancel);
    }
    card.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.target.closest('.vcard__pf')) return;
      e.preventDefault();
      cancel(); stopMv(); $('#bgm').pause();
      $('#filmLabel').textContent = $('.vcard__b', card).textContent;
      $('#filmName').textContent = $('.vcard__t', card).textContent;
      source.href = card.href;
      source.textContent = $('.vcard__pf', card).textContent;
      video.setAttribute('aria-label', $('#filmName').textContent);
      video.poster = asset(C.covers[key]);
      video.src = asset(file);
      document.body.classList.add('film-open');
      dialog.showModal();
      video.play().catch(() => {});
    });
  }
  const wall = $$('.bw[data-brand]'), cards = $$('.vcard'), clear = $('#allBrands');
  function filter (active) {
    let count = 0;
    wall.forEach(b => b.setAttribute('aria-pressed',String(active === b)));
    cards.forEach(c => {
      c.hidden = !!active && (c.dataset.brandKey || c.dataset.cover) !== active.dataset.brand;
      if (!c.hidden && c.dataset.cover) count++;
    });
    $('.bvg').classList.toggle('filtered',!!active);
    $('#brandCount').textContent = String(count).padStart(2,'0');
    clear.hidden = !active;
    $('#brandHint').hidden = !!active;
  }
  wall.forEach(b => b.addEventListener('click', () => filter(b.getAttribute('aria-pressed') === 'true' ? null : b)));
  clear.addEventListener('click', () => {
    const last = $('.bw[aria-pressed="true"]');
    filter(null); last?.focus({preventScroll:true});
  });
  filter(null);
}

function board () {
  const b = $('#board'); if (!b) return;
  const groups = $$('.board__g', b);
  const albums = new Map();
  $$('[data-group]', b).forEach(st => {
    const g = C.group?.[st.dataset.group];
    if (!g?.photos?.length) { st.hidden = true; return; }
    const entries = g.photos.map(([file,cap]) => ({src:asset(file),cap}));
    albums.set(st,entries);
    const im = new Image();
    im.loading = 'lazy'; im.src = entries[0].src; im.alt = entries[0].cap;
    const caption = $('figcaption',st), count = document.createElement('small');
    st.insertBefore(im,caption);
    caption.textContent = g.label;
    caption.dataset.names = g.names;
    count.textContent = entries.length + ' 张';
    caption.append(count);
    st.title = g.names;
  });
  const all = $$('.st', b), pics = $$('.st--ph:not([hidden])', b), reset = $('#boardReset');
  const home = new Map(all.map(st => [st, st.getAttribute('style')]));
  const tabs = $('#bookTabs');
  let filtered = null;
  function filter (i) {
    filtered = groups[i-1] || null;
    b.classList.toggle('focused', !!filtered);
    reset.hidden = !!filtered;
    groups.forEach(g => g.hidden = !!filtered && g !== filtered);
    $$('button', tabs).forEach((tab,j) => tab.setAttribute('aria-pressed', String(i === j)));
  }
  ['全部','专辑','打工人','Wonderland', '合照'].forEach((name,i) => {
    const tab = document.createElement('button');
    tab.textContent = name; tab.type = 'button';
    tab.addEventListener('click', () => filter(i)); tabs.append(tab);
  });
  filter(0);
  const view = st => {
    if (albums.has(st)) { openPhotos(albums.get(st),0); return; }
    const visible = pics.filter(p => !albums.has(p) && (!filtered || filtered.contains(p)));
    openPhotos(visible.map(p => ({src:$('img',p).getAttribute('src'),cap:$('img',p).alt})),visible.indexOf(st));
  };
  let z = 10;
  all.forEach(st => {
    let start = null, moved = false;
    if (pics.includes(st)) {
      st.tabIndex = 0; st.setAttribute('role', 'button'); st.setAttribute('aria-label', `查看大图：${$('img', st).alt}`); st.dataset.cur = albums.has(st) ? '相册' : '看大图';
      if (albums.has(st)) st.setAttribute('aria-label', st.title + '合照，共' + albums.get(st).length + '张');
      st.addEventListener('click', () => { if (!moved) view(st); });
      st.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); view(st); } });
    }
    st.addEventListener('pointerdown', e => {
      moved = false;
      if (!LOOSE.matches || filtered || e.button) return;
      e.preventDefault();
      const br = b.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, l: st.offsetLeft, t: st.offsetTop, bw: br.width, bh: br.height, r: parseFloat(st.style.getPropertyValue('--r')) || 0 };
      st.style.zIndex = ++z; st.classList.remove('back'); st.classList.add('drag'); st.setPointerCapture(e.pointerId);
    });
    st.addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true; reset.disabled = false;
      st.style.left = clamp((start.l + dx) / start.bw * 100, -4, 92) + '%';
      st.style.top  = clamp((start.t + dy) / start.bh * 100, -4, 94) + '%';
      st.style.transform = `rotate(${start.r + clamp(dx * .04, -10, 10)}deg) scale(1.05)`;
    });
    const end = () => {
      if (!start) return;
      if (moved) st.style.setProperty('--r', (start.r + (Math.random() * 6 - 3)).toFixed(1) + 'deg');
      st.style.transform = ''; st.classList.remove('drag'); start = null;
    };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  });
  reset.addEventListener('click', () => {
    home.forEach((css, st) => { st.classList.add('back'); st.setAttribute('style', css); });
    setTimeout(() => all.forEach(st => st.classList.remove('back')), 900);
    reset.disabled = true; z = 10;
  });
}

/* ------------------------------------------------------------------ MISC */
function countUp () {
  $$('[data-count]').forEach(el => {
    const node = el.firstChild; const raw = node.textContent; const v = parseFloat(raw);
    const dec = (raw.split('.')[1] || '').length;
    if (RM || !isFinite(v)) return;
    const t0 = performance.now(), dur = 1600;
    const step = t => { const p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
      node.textContent = (v * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); else node.textContent = raw; };
    requestAnimationFrame(step);
  });
}
/* links, logos, covers and contact details that come from js/content.js */
function content () {
  $$('[data-listen]').forEach(a => {
    const k = a.dataset.listen, url = C.listen?.[k];
    if (url) { a.href = url; return; }
    a.dataset.cur = '搜索';
    $('b', a).textContent = k === 'qq' ? 'QQ音乐搜索' : '抖音搜索';
    if (k === 'qishui') {
      const icon = $('.plat__ic', a);
      icon.textContent = '抖';
      icon.removeAttribute('data-logo');
    }
  });
  for (const k in C.logos || {}) if (C.logos[k]) $$(`[data-logo="${k}"]`).forEach(el => {
    const plat = el.classList.contains('plat__ic'), im = new Image();
    im.src = asset(C.logos[k]); im.alt = el.getAttribute('aria-label') || '';
    if (plat) { el.classList.add('plat__ic--logo'); el.textContent = ''; el.append(im); } else el.replaceWith(im);
  });
  for (const k in C.covers || {}) if (C.covers[k]) $$(`[data-cover="${k}"]`).forEach(a => { a.classList.add('has-cover'); a.style.setProperty('--cover', `url("${new URL(asset(C.covers[k]), document.baseURI).href}")`); });
  const biz = C.contact || {}, ul = $('#bizList');
  if (ul && (biz.email || biz.wechat)) {
    ul.hidden = false;
    ul.innerHTML = (biz.email ? `<li>邮箱 <a href="mailto:${biz.email}">${biz.email}</a></li>` : '')
      + (biz.wechat ? `<li>微信 <button type="button" data-copy="${biz.wechat}" data-tip="去微信添加好友">${biz.wechat}</button></li>` : '');
  }
}
function misc () {
  $$('[data-copy]').forEach(a => a.addEventListener('click', async e => {
    e.preventDefault();
    let ok = true;
    try { await navigator.clipboard.writeText(a.dataset.copy); } catch (_) { ok = false; }
    tip(ok ? `已复制 ${a.dataset.copy}，${a.dataset.tip || '去抖音搜索并私信'}` : `复制失败，请手动搜索 ${a.dataset.copy}`);
    if (ok && curLab) { curLab.textContent = '已复制 ♥'; cur.classList.add('hot'); setTimeout(() => cur.classList.remove('hot'), 1300); }
    const r = a.getBoundingClientRect(); spores(r.left + r.width / 2, r.top + r.height / 2, 16);
  }));
  const clock = $('#clock');
  const tick = () => { const d = new Date(); clock.textContent = `25:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; };
  tick(); setInterval(tick, 1000);

  addEventListener('pointermove', e => {
    pointer.px = e.clientX; pointer.py = e.clientY;

  }, { passive: true });
}

/* ------------------------------------------------------------------ START SCREEN */
function startScreen () {
  const st = $('#start'), rest = [$('main'), ...$$('.hud')];
  const film = $('#reelVideo'), cover = $('#reelCover');
  const frames = $$('.reel-nav [aria-pressed]'), toggle = $('#reelToggle');
  let active = -1, tick = 0, failed = false;
  const opened = () => !st.classList.contains('gone');
  const lock = on => { rest.forEach(el => el.inert = on); document.body.classList.toggle('is-locked', on); };
  const clock = $('#reelClock');
  let lastSecond = -1;
  const render = (i, t) => {
    if (i !== active) {
      active = i;
      st.dataset.shot = i;
      cover.src = $('img',frames[i]).src;
      $('#reelIndex').textContent = '0' + (i+1) + ' / 03';
      $('#reelTitle').textContent = frames[i].getAttribute('aria-label');
      frames.forEach((b,k) => b.setAttribute('aria-pressed',String(k === i)));
    }
    if (Math.floor(t) !== lastSecond) {
      lastSecond = Math.floor(t);
      clock.textContent = '25:00:' + String(lastSecond).padStart(2,'0');
    }
    st.style.setProperty('--progress', (t-i*5)/5);
    if (i === 0) {
      const walk = clamp((t-1.05)/2.65,0,1);
      st.style.setProperty('--follow', (80 + 20 * walk*walk*(3-2*walk)) + '%');
    }
  };
  const update = () => {
    const t = Math.min(film.currentTime,14.999);
    render(Math.min(2,Math.floor(t / 5)), t);
  };
  function animate () {
    if (!opened() || film.paused) return;
    update();
    tick = requestAnimationFrame(animate);
  }
  const choose = i => {
    i = (i+frames.length)%frames.length;
    render(i, i*5);
    if (film.hasAttribute('src') && !failed) film.currentTime = i*5+.06;
  };
  function sync () {
    const start = opened() && !st.classList.contains('go');
    const button = $('#motionToggle');
    for (const b of [button,toggle]) {
      const title = (motion ? '暂停' : '播放') + (b === button ? '背景动态' : '片头');
      b.classList.toggle('paused',!motion);
      b.setAttribute('aria-label',title); b.title = title;
    }
    document.documentElement.classList.toggle('motion-off',!motion);
    if (motion && !document.hidden && start && !failed) {
      if (!film.hasAttribute('src')) {
        film.src = asset('opening.mp4');
        if (active > 0) film.currentTime = active*5+.06;
      }
      film.play().catch(err => {
        if (err.name === 'NotAllowedError' && opened()) setMotion(false);
      });
    } else film.pause();
  }
  function setMotion (value) {
    motion = value;
    sync();
    document.dispatchEvent(new Event('motionchange'));
  }
  const particles = document.createDocumentFragment();
  for(let i=0;i<36;i++){
    const dot = document.createElement('i');
    dot.style.cssText = 'left:' + Math.random()*100 + '%;--r:' + (1+Math.random()*3) + 'px;--wind:' + (Math.random()*20-10) + 'vw;--speed:' + (8+Math.random()*12) + 's;--delay:-' + Math.random()*18 + 's';
    particles.append(dot);
  }
  $('.dust').append(particles);
  film.addEventListener('playing', () => {
    film.parentElement.classList.add('playable');
    cancelAnimationFrame(tick); animate();
  });
  film.addEventListener('pause', () => cancelAnimationFrame(tick));
  film.addEventListener('seeked', update);
  film.addEventListener('error', () => {
    failed = true; film.parentElement.classList.remove('playable'); toggle.hidden = true;
  });
  frames.forEach((b,i) => b.addEventListener('click', () => choose(i)));
  for (const b of [toggle,$('#motionToggle')]) b.addEventListener('click', () => setMotion(!motion));
  document.addEventListener('visibilitychange',sync);
  const enter = (skip=false) => {
    if (!opened() || st.classList.contains('go')) return;
    st.classList.add('go');
    try { sessionStorage.setItem('dzx-motion-v1', '1'); } catch (_) {}
    const finish = () => {
      st.classList.add('gone'); film.pause(); lock(false); intro();
      $('.mark').focus({preventScroll:true});
    };
    if (skip || RM || !motion) finish(); else setTimeout(finish,950);
  };
  $('#goStart').addEventListener('click', () => enter());
  $('#skipStart').addEventListener('click', () => enter(true));
  addEventListener('keydown', e => {
    if (!opened() || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.key === 'Escape') enter(true);
    else if (e.key === 'Enter' && !e.target.closest('button')) enter();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); choose(active + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const replay = () => {
    stopMv(); $('#bgm').pause();
    if ($('#nav').classList.contains('open')) $('#navBtn').click();
    scrollTo({ top:0,behavior:'instant' });
    history.replaceState(null, '', location.pathname + location.search);
    st.classList.remove('gone','go'); $('.homehead').classList.remove('in'); lock(true);
    choose(0); sync(); $('#goStart').focus({preventScroll:true});
  };
  $('#replay').addEventListener('click', replay);
  $('#replayTop').addEventListener('click', replay);
  let seen = false, to = null;
  try { seen = sessionStorage.getItem('dzx-motion-v1') === '1'; } catch (_) {}
  try { to = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) {}
  render(0,0);
  if (!seen && !to) { lock(true); sync(); return; }
  st.classList.add('gone'); lock(false); sync(); intro();
  if (to) { const jump = () => to.scrollIntoView({ behavior: 'instant', block: 'start' }); requestAnimationFrame(jump); addEventListener('load', jump, { once: true }); }
}
function intro () {
  const name = $('.homehead');
  requestAnimationFrame(() => name.classList.add('in'));
  if (!location.hash) setTimeout(countUp, 200);
}

/* ------------------------------------------------------------------ INIT */
function init () {
  $$('[data-split]').forEach(split);
  content(); buildHero(); soundtrack();
  cursor(); reveal(); hud(); menu(); focusTrap(); lightbox();
  cards(); tv(); liveShows(); arena(); tome(); achievements(); partners(); board(); misc(); bonus();
  startScreen();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
