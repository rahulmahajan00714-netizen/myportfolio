/* DEV.PORTFOLIO - vanilla JS. Each block is independent and commented. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile hamburger menu
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => { burger.classList.toggle('open', open); menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  // 2. Typing animation (edit the titles array to customise)
  const titles = ['Frontend Developer', 'BCA Student', 'Web Development Enthusiast', 'Cybersecurity Enthusiast'];
  const typed = $('#typed');
  let t = 0, c = 0, del = false;
  (function tick() {
    if (reduce) { typed.textContent = titles[0]; return; }
    const word = titles[t];
    typed.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
    if (del && c === 0) { del = false; t = (t + 1) % titles.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 90);
  })();

  // 3. Scroll reveal
  const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); rev.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => rev.observe(el));

  // 4. Active navigation highlighting
  const links = $$('.menu a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  // 5. Project filtering
  const fbtns = $$('.fbtn'), projs = $$('.proj');
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.classList.toggle('active', x === b));
    projs.forEach(p => {
      const show = b.dataset.f === 'all' || p.dataset.cat === b.dataset.f;
      p.classList.toggle('hide', !show);
      if (show) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
    });
  }));

  // 6. Contact form validation (front-end only; no message is sent)
  const form = $('#form'), status = $('#status');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    subject: v => v.trim().length >= 3 || 'Enter a subject (at least 3 characters).',
    message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
  };
  const check = f => {
    const r = rules[f.name](f.value), err = $(`.err[data-for="${f.name}"]`);
    f.classList.toggle('invalid', r !== true);
    f.setAttribute('aria-invalid', r !== true);
    err.textContent = r === true ? '' : r;
    return r === true;
  };
  $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.contains('invalid') && check(f)));
  // Paste your Formspree endpoint here (e.g. https://formspree.io/f/xxxxxxxx) to receive messages by email.
  const FORM_ENDPOINT = 'https://formspree.io/f/xaejnwnl';
  if (FORM_ENDPOINT) { const n = $('.note'); if (n) n.textContent = 'Your message will be sent straight to my email.'; }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = $$('input, textarea', form).map(check).every(Boolean);
    if (!ok) { status.textContent = 'Fix the highlighted fields and try again.'; return; }
    if (!FORM_ENDPOINT) { status.textContent = 'Form is valid. Message not sent: add a Formspree endpoint in script.js to deliver it.'; return; }
    status.textContent = 'Sending...';
    const data = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (j.errors && j.errors.map(x => x.message).join(', ')) || 'Server replied ' + r.status);
      status.textContent = 'Thanks! Your message was sent.'; form.reset();
    } catch (err) {
      // Show the real reason + a mailto fallback so the visitor can still reach me
      const why = err instanceof TypeError ? 'the connection was blocked (open the live site, not a preview)' : err.message;
      status.textContent = 'Could not send: ' + why + '. ';
      const a = document.createElement('a');
      a.href = 'mailto:rahulmahajan00714@gmail.com?subject=' + encodeURIComponent(data.subject || 'Portfolio message') + '&body=' + encodeURIComponent((data.message || '') + '\n\nFrom: ' + (data.name || '') + ' (' + (data.email || '') + ')');
      a.textContent = 'Email me directly instead';
      status.append(a);
    }
  });

  // 7. Back-to-top + sticky nav shadow
  const top = $('#top');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 500), { passive: true });
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  // 8. Custom cursor glow (desktop only; CSS hides it elsewhere)
  const glow = $('.glow');
  if (matchMedia('(hover:hover) and (min-width:992px)').matches && !reduce) {
    addEventListener('mousemove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  }

  // 9. Scroll progress bar
  const prog = $('#progress');
  addEventListener('scroll', () => { prog.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });

  // 10. 3D tilt on project cards (mouse devices only)
  if (matchMedia('(hover:hover)').matches && !reduce) {
    $$('.proj').forEach(p => {
      p.addEventListener('mousemove', e => {
        const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        p.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
      });
      p.addEventListener('mouseleave', () => { p.style.transform = ''; });
    });
  }

  // 11. Footer year
  $('#year').textContent = new Date().getFullYear();
})();
