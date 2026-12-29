(function () {
  'use strict';
  var C = window.LIFE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var largo = matchMedia('(min-width: 900px)');
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- conteúdo vindo de config.js ---------- */
  function wa(msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) { a.href = wa(a.dataset.wa); });

  $$('[data-preco]').forEach(function (p) {
    var v = C.precos[p.dataset.preco];
    if (v) p.textContent = v + ' por mês';
  });

  $$('[data-eq]').forEach(function (f) {
    var e = C.equipe[f.dataset.eq];
    if (!e || !e.nome) return;
    var cap = document.createElement('figcaption');
    var n = document.createElement('strong'); n.textContent = e.nome; cap.appendChild(n);
    if (e.area) { var s = document.createElement('span'); s.textContent = e.area; cap.appendChild(s); }
    f.appendChild(cap);
  });

  /* ---------- aberta agora? sempre no fuso do Recife ---------- */
  function hora(h) { var p = h.split(':'); return +p[0] + 'h' + (p[1] === '00' ? '' : p[1]); }
  function minutos(h) { var p = h.split(':'); return p[0] * 60 + +p[1]; }
  function faixa(iso) {
    if (iso in C.excecoes) return C.excecoes[iso];
    return C.horarios[new Date(iso + 'T12:00:00Z').getUTCDay()];
  }
  function status() {
    var r = new Date(Date.now() - 3 * 3600e3); // Recife é UTC-3 o ano todo
    var iso = r.toISOString().slice(0, 10), agora = r.getUTCHours() * 60 + r.getUTCMinutes();
    var hoje = faixa(iso), txt, on = false;
    if (hoje === 'confirmar') txt = 'Horário especial hoje, confirme no WhatsApp';
    else if (hoje && agora >= minutos(hoje[0]) && agora < minutos(hoje[1])) { on = true; txt = 'Aberta agora, até ' + hora(hoje[1]); }
    else if (hoje && agora < minutos(hoje[0])) txt = 'Fechada agora, abre hoje às ' + hora(hoje[0]);
    else {
      for (var i = 1; i < 8; i++) {
        var d = new Date(r.getTime() + i * 864e5), f = faixa(d.toISOString().slice(0, 10));
        if (f === 'confirmar') { txt = 'Fechada agora, confirme no WhatsApp o horário ' + (i === 1 ? 'de amanhã' : 'dos próximos dias'); break; }
        if (f) {
          var dias = ['no domingo', 'na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado'];
          txt = 'Fechada agora, abre ' + (i === 1 ? 'amanhã' : dias[d.getUTCDay()]) + ' às ' + hora(f[0]);
          break;
        }
      }
    }
    $$('[data-status]').forEach(function (s) { s.textContent = txt; s.className = on ? 'on' : 'off'; });
    $$('[data-dias]').forEach(function (tr) { tr.classList.toggle('hoje', !(iso in C.excecoes) && tr.dataset.dias.split(',').indexOf(String(r.getUTCDay())) > -1); });
  }
  status(); setInterval(status, 60000);

  /* ---------- formulário: monta a mensagem e abre o WhatsApp ---------- */
  var form = $('#form'), nome = $('#fNome'), eNome = $('#eNome');
  function erro(on) { eNome.hidden = !on; nome.setAttribute('aria-invalid', on); }
  nome.addEventListener('input', function () { if (nome.value.trim()) erro(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!nome.value.trim()) { erro(true); nome.focus(); return; }
    var msg = 'Olá! Meu nome é ' + nome.value.trim() + '. Quero agendar uma aula experimental na Life. Interesse: ' + form.objetivo.value + '. Melhor período: ' + form.turno.value + '.';
    window.open(wa(msg), '_blank', 'noopener');
  });

  /* ---------- rolagem suave no computador; no celular fica a nativa ---------- */
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var lenis = null;
  if (!calmo && mouse) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    if (a.classList.contains('skip')) return;
    a.addEventListener('click', function (e) {
      var alvo = $(a.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault(); menu(false);
      var y = alvo.id === 'topo' ? 0 : alvo.getBoundingClientRect().top + scrollY;
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else scrollTo({ top: y, behavior: calmo ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
      alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
    });
  });

  /* ---------- menu e barras ---------- */
  var pb = $('#pauseBtn'), btn = $('#menuBtn'), men = $('#menu'), nav = $('#nav'), dock = $('#dock'), conteudo = $('#conteudo');
  function menu(on) {
    if (men.hidden === !on) return;
    btn.setAttribute('aria-expanded', on); $('#menuLabel').textContent = on ? 'Fechar menu' : 'Abrir menu';
    men.hidden = !on; conteudo.inert = on; dock.inert = on; $('.footer').inert = on; pb.inert = on;
    if (lenis) on ? lenis.stop() : lenis.start();
    document.body.style.overflow = on ? 'hidden' : '';
    if (on && !calmo) {
      gsap.fromTo(men, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .6, ease: 'expo.out' });
      gsap.fromTo($$('a', men), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, stagger: .04, delay: .1, ease: 'expo.out' });
    }
  }
  btn.addEventListener('click', function () { menu(btn.getAttribute('aria-expanded') !== 'true'); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !men.hidden) { menu(false); btn.focus(); } });
  matchMedia('(min-width: 1080px)').addEventListener('change', function () { menu(false); });

  var antes = 0;
  function barras() {
    var y = scrollY, h = innerHeight;
    nav.classList.toggle('solid', y > $('#topo').offsetHeight - h * .5);
    if (Math.abs(y - antes) > 6) { nav.classList.toggle('away', y > antes && y > h * .6 && men.hidden); antes = y; }
    var l = $('#local').getBoundingClientRect();
    dock.classList.toggle('hide', y < h * .5 || (l.top < h * .5 && l.bottom > h * .5));
  }
  addEventListener('scroll', barras, { passive: true }); barras();

  /* ---------- vídeos: carregam e tocam só quando aparecem ---------- */
  var heroV = $('#heroVideo'), pausado = calmo, visiveis = new Set();
  heroV.dataset.src = largo.matches ? 'media/hero.mp4' : 'media/hero-m.mp4';
  if (!largo.matches) heroV.poster = 'media/hero-m.webp';
  function toca(v) {
    if (pausado) return;
    if (!v.src) v.src = v.dataset.src;
    var p = v.play(); if (p) p.catch(function () {});
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { visiveis.add(e.target); toca(e.target); }
      else { visiveis.delete(e.target); e.target.pause(); }
    });
    pb.classList.toggle('fora', !visiveis.size);
  }, { rootMargin: '10% 20%' });
  $$('video[data-src]').forEach(function (v) { io.observe(v); });
  function pausa(on) {
    pausado = on; pb.classList.toggle('parado', on); pb.setAttribute('aria-label', on ? 'Tocar vídeos' : 'Pausar vídeos');
    visiveis.forEach(function (v) { on ? v.pause() : toca(v); });
  }
  pb.addEventListener('click', function () { pausa(!pausado); });
  if (calmo) pausa(true);

  /* ---------- vista: quadros na tela conforme a rolagem ---------- */
  function vista() {
    var cv = $('#vistaCanvas'), cx = cv.getContext('2d'), total, pasta, imgs = [], pedido = false, atual = 0;
    var est = calmo;
    function escolhe() { var w = largo.matches; total = w ? 72 : 49; pasta = w ? 'media/vista/' : 'media/vista-m/'; imgs = []; }
    function pronta(i) { return imgs[i] && imgs[i].complete && imgs[i].naturalWidth; }
    function desenha(p) {
      atual = p;
      var i = Math.round(p * (total - 1)), k = i, d = 0;
      while (!pronta(k) && d < total) { d++; k = pronta(i - d) ? i - d : i + d; }
      if (!pronta(k)) return;
      var im = imgs[k], W = cv.width, H = cv.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      cx.drawImage(im, (W - im.naturalWidth * s) / 2, (H - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    }
    function mede() { var r = Math.min(devicePixelRatio || 1, 1.5); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; desenha(atual); }
    function carrega() {
      if (pedido) return; pedido = true;
      // primeiro um quadro a cada 8, depois o restante
      var ordem = [], j;
      for (var passo = 8; passo >= 1; passo /= 2) for (j = 0; j < total; j += passo) if (ordem.indexOf(j) < 0) ordem.push(j);
      if (est) ordem = [Math.round(total / 2)];
      var meu = imgs, fila = 0;
      function proximo() {
        if (fila >= ordem.length || meu !== imgs) return;
        var i = ordem[fila++], im = new Image();
        im.onload = im.onerror = function () { desenha(atual); proximo(); };
        im.src = pasta + String(i + 1).padStart(3, '0') + '.webp'; meu[i] = im;
      }
      for (j = 0; j < 6; j++) proximo();
    }
    escolhe(); mede();
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { carrega(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(cv);
    addEventListener('resize', mede);
    largo.addEventListener('change', function () { var ja = pedido; escolhe(); pedido = false; if (ja) carrega(); });
    if (est) return;
    var b = $$('.beat');
    gsap.set(b.slice(1), { autoAlpha: 0, y: 60 });
    gsap.timeline({ defaults: { ease: 'power2.inOut', duration: .12 }, scrollTrigger: { trigger: '#vista', start: 'top top', end: 'bottom bottom', scrub: true } })
      .to(b[0], { autoAlpha: 0, y: -60 }, .26).to(b[1], { autoAlpha: 1, y: 0 }, .34)
      .to(b[1], { autoAlpha: 0, y: -60 }, .6).to(b[2], { autoAlpha: 1, y: 0 }, .68)
      .to({}, { duration: .01 }, .99);
    ScrollTrigger.create({ trigger: '#vista', start: 'top bottom', end: 'bottom bottom', onUpdate: function (s) { desenha(s.progress); } });
  }
  vista();

  if (calmo) { return; }

  /* ---------- hero: a câmera atravessa a letra "l" da logo ---------- */
  var mask = $('#heroMask'), mx = mask.getContext('2d'), life = new Path2D(window.LIFE_PATH), mp = 1;
  function pintaMask(p) { // p = 0 vídeo inteiro, p = 1 vídeo dentro da logo
    mp = p;
    var W = mask.width, H = mask.height;
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, W, H);
    if (p <= 0.0005) return;
    var FX = 179, FY = 150, CX = 279.6, CY = 161.2; // haste do "l" e centro da palavra
    var s1 = Math.min(W * (W > H ? .62 : .84) / 220, H * .62 / 130), s0 = Math.max(W / 17.6, H / 84) * 1.12;
    var s = s0 * Math.pow(s1 / s0, p), k = (1 / s - 1 / s0) / (1 / s1 - 1 / s0);
    var x = FX + (CX - FX) * k, y = FY + (CY - FY) * k;
    mx.fillStyle = '#1E1918'; mx.fillRect(0, 0, W, H);
    mx.globalCompositeOperation = 'destination-out';
    mx.setTransform(s, 0, 0, s, W / 2 - x * s, H / 2 - y * s); mx.fill(life, 'evenodd');
    mx.globalCompositeOperation = 'source-over';
  }
  function medeMask() { var r = Math.min(devicePixelRatio || 1, 1.5); mask.width = mask.clientWidth * r; mask.height = mask.clientHeight * r; pintaMask(mp); }
  medeMask(); addEventListener('resize', medeMask);

  var copy = $('#heroCopy'), partes = [$('.hero .status'), $('.hero h1'), $('.hero .lead'), $('.hero .actions')];
  var intro = null, tag = $('#heroTag'), shade = $('.hero-shade');
  function heroScroll(p) {
    if (intro) { if (p < .01) return; intro.progress(1); intro = null; }
    pintaMask(gsap.parseEase('power1.inOut')(clamp((p - .08) / .68, 0, 1)));
    var c = clamp(p / .16, 0, 1);
    copy.style.opacity = 1 - c; copy.style.transform = 'translate3d(0,' + -c * 60 + 'px,0)'; copy.style.visibility = c === 1 ? 'hidden' : '';
    shade.style.opacity = 1 - clamp((p - .1) / .4, 0, 1);
    tag.style.opacity = clamp((p - .74) / .1, 0, 1);
  }
  if (scrollY < 10 && !location.hash) {
    var o = { p: 1 };
    pintaMask(1); gsap.set(partes, { opacity: 0, y: 50 }); gsap.set([nav, pb], { opacity: 0 });
    intro = gsap.timeline({ onComplete: function () { intro = null; } })
      .to(o, { p: 0, duration: 1.7, delay: .45, ease: 'power3.inOut', onUpdate: function () { pintaMask(o.p); } })
      .to(partes, { opacity: 1, y: 0, duration: 1, stagger: .08, ease: 'expo.out', clearProps: 'transform' }, '-=.55')
      .to([nav, pb], { opacity: 1, duration: .6, clearProps: 'opacity' }, '<.1');
  } else pintaMask(0);
  ScrollTrigger.create({ trigger: '#topo', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { heroScroll(s.progress); }, onRefresh: function (s) { heroScroll(s.progress); } });

  /* ---------- estrutura: trilho horizontal no computador ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', function () {
    var sec = $('#estrutura'), tr = $('#track');
    sec.classList.add('hz'); tr.removeAttribute('tabindex');
    var dist = function () { return Math.max(0, tr.scrollWidth - document.documentElement.clientWidth); };
    var ajusta = function () { sec.style.height = innerHeight + dist() + 'px'; };
    ajusta(); ScrollTrigger.addEventListener('refreshInit', ajusta);
    var st = { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true };
    var tl = gsap.timeline({ scrollTrigger: st, defaults: { ease: 'none', duration: 1 } });
    tl.to(tr, { x: function () { return -dist(); } }, 0).to('#estBar', { scaleX: 1 }, 0);
    $$('.room video, .room img', sec).forEach(function (m) { tl.fromTo(m, { xPercent: -6 }, { xPercent: 6 }, 0); });
    return function () { ScrollTrigger.removeEventListener('refreshInit', ajusta); sec.classList.remove('hz'); sec.style.height = ''; tr.setAttribute('tabindex', '0'); };
  });

  /* ---------- aulas: prévia acompanha o cursor ---------- */
  if (mouse) {
    var fl = $('#aulaFloat'), px = gsap.quickTo(fl, 'x', { duration: .55, ease: 'power3' }), py = gsap.quickTo(fl, 'y', { duration: .55, ease: 'power3' });
    var temVideo = { yoga: 1, danca: 1, local: 1 }, pecas = {};
    $$('#aulaList li').forEach(function (li) {
      li.addEventListener('mouseenter', function () {
        var k = li.dataset.media;
        if (!pecas[k]) {
          var n = document.createElement(temVideo[k] ? 'video' : 'img');
          if (temVideo[k]) { n.muted = true; n.loop = true; n.playsInline = true; n.poster = 'media/' + k + '.webp'; n.dataset.src = 'media/' + k + '.mp4'; }
          else { n.alt = ''; n.src = $('img', li).src; }
          fl.appendChild(n); pecas[k] = n;
        }
        for (var q in pecas) { pecas[q].classList.toggle('show', q === k); if (q !== k && pecas[q].pause) pecas[q].pause(); }
        if (pecas[k].play) toca(pecas[k]);
        gsap.to(fl, { autoAlpha: 1, scale: 1, duration: .4, ease: 'power3.out' });
      });
    });
    var lista = $('#aulaList');
    lista.addEventListener('mousemove', function (e) { px(clamp(e.clientX + 30, 0, innerWidth - 280)); py(clamp(e.clientY - 170, 12, innerHeight - 352)); });
    lista.addEventListener('mouseleave', function () { gsap.to(fl, { autoAlpha: 0, scale: .92, duration: .3 }); for (var q in pecas) if (pecas[q].pause) pecas[q].pause(); });
  }

  /* ---------- textos e demais movimentos, depois das fontes ---------- */
  document.fonts.ready.then(function () {
    SplitText.create('#manifesto', {
      type: 'words', autoSplit: true, onSplit: function (s) {
        return gsap.fromTo(s.words, { opacity: .3 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 78%', end: 'bottom 55%', scrub: true } });
      }
    });
    $$('.head h2, .plus-copy h2, .rev-head h2, .local h2').forEach(function (h) {
      SplitText.create(h, {
        type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: function (s) {
          // folga para acentos não serem cortados pela máscara
          s.masks.forEach(function (m) { m.style.paddingTop = '.16em'; m.style.marginTop = '-.16em'; m.style.paddingBottom = '.12em'; m.style.marginBottom = '-.12em'; });
          return gsap.from(s.lines, { yPercent: 130, duration: 1.1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
        }
      });
    });

    gsap.fromTo('.plus-media video', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#life-plus', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.plan-plus', { clipPath: 'inset(0 0 100% 0 round 18px)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.plan-grid', start: 'top 75%', once: true } });

    mm.add('(min-width: 900px)', function () {
      $$('.faces figure').forEach(function (f, i) {
        gsap.fromTo(f, { y: [70, 150, 20, 120, 60][i] }, { y: 0, ease: 'none', scrollTrigger: { trigger: '#faces', start: 'top bottom', end: 'top 25%', scrub: true } });
      });
      $$('.rev-col').forEach(function (c, i) {
        gsap.fromTo(c, { y: [40, 170, 90][i] }, { y: 0, ease: 'none', scrollTrigger: { trigger: '#revGrid', start: 'top bottom', end: 'bottom 90%', scrub: true } });
      });
    });

    var nota = $('#nota'), n = { v: 1 };
    gsap.to(n, { v: +nota.dataset.valor, duration: 1.6, ease: 'expo.out', onUpdate: function () { nota.textContent = n.v.toFixed(1).replace('.', ','); }, scrollTrigger: { trigger: nota, start: 'top 85%', once: true } });
    gsap.fromTo('.foot-logo', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top 90%', end: 'top 45%', scrub: true } });
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  });
})();
