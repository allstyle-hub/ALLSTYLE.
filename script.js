(() => {
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu mobile */
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 821px)').addEventListener('change', () => setMenu(false));

  /* carrossel */
  const root = document.getElementById('heroViewport');
  const track = document.getElementById('heroTrack');
  const slides = [...track.children];
  const dotsBox = root.querySelector('.dots');
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dot';
    b.setAttribute('aria-label', `Ir para imagem ${i + 1}`);
    b.addEventListener('click', () => { show(i); play(); });
    dotsBox.appendChild(b); return b;
  });
  let active = 0, timer = null;
  function show(i) {
    active = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${active * 100}%)`;
    slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== active)));
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === active)));
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => { stop(); if (!reduced) timer = setInterval(() => show(active + 1), 6500); };
  root.querySelector('.prev').addEventListener('click', () => { show(active - 1); play(); });
  root.querySelector('.next').addEventListener('click', () => { show(active + 1); play(); });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', play);
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { show(active - 1); play(); }
    if (e.key === 'ArrowRight') { show(active + 1); play(); }
  });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  let x0 = null, y0 = null;
  root.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; stop(); }, { passive: true });
  root.addEventListener('touchend', e => {
    if (x0 !== null) {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
    }
    x0 = null; play();
  });
  show(0); play();

  /* entrada ao rolar */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; io.observe(el); });
  } else items.forEach(el => el.classList.add('in'));
})();
