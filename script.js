/* =========================================================================
   CyberBasics — interactions
   ========================================================================= */

(() => {
  'use strict';

  /* ------------------------------------------------------------------
     1. Typing animation in hero terminal
     ------------------------------------------------------------------ */
  const typedEl = document.getElementById('typed');
  if (typedEl) {
    const lines = [
      'whoami',
      'learn cybersecurity --basics',
      'map the 5 phases of ethical hacking',
      'defend yourself. defend others.',
    ];
    let lineIdx = 0, charIdx = 0, deleting = false;

    const tick = () => {
      const current = lines[lineIdx];
      if (!deleting) {
        typedEl.textContent = current.slice(0, ++charIdx);
        if (charIdx === current.length) {
          deleting = true;
          return setTimeout(tick, 1400);
        }
      } else {
        typedEl.textContent = current.slice(0, --charIdx);
        if (charIdx === 0) {
          deleting = false;
          lineIdx = (lineIdx + 1) % lines.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 65);
    };
    tick();
  }

  /* ------------------------------------------------------------------
     2. Matrix rain background
     ------------------------------------------------------------------ */
  const canvas = document.getElementById('matrix-bg');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let width, height, columns, drops;
    const fontSize = 14;
    const chars = 'アカサタナハマヤラワ0123456789$#@&*<>/\\|'.split('');

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.floor(width / fontSize);
      drops = new Array(columns).fill(0).map(() => Math.random() * -height);
    };

    const draw = () => {
      // slight fade for trail effect
      ctx.fillStyle = 'rgba(7, 9, 12, 0.08)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#00ff9c';
      ctx.font = `${fontSize}px JetBrains Mono, monospace`;

      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    resize();
    window.addEventListener('resize', resize);
    setInterval(draw, 55);
  }

  /* ------------------------------------------------------------------
     3. Expandable phase cards
     ------------------------------------------------------------------ */
  document.querySelectorAll('.phase').forEach((phase) => {
    const head = phase.querySelector('.phase__head');
    head.addEventListener('click', () => {
      const isOpen = phase.classList.toggle('is-open');
      head.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ------------------------------------------------------------------
     4. Copy buttons on code blocks
     ------------------------------------------------------------------ */
  document.querySelectorAll('.code').forEach((block) => {
    const btn = block.querySelector('.code__copy');
    const code = block.querySelector('pre code');
    if (!btn || !code) return;

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.innerText);
        btn.textContent = 'copied';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = 'copy';
          btn.classList.remove('is-copied');
        }, 1500);
      } catch {
        btn.textContent = 'error';
        setTimeout(() => (btn.textContent = 'copy'), 1500);
      }
    });
  });

  /* ------------------------------------------------------------------
     5. Smooth-scroll active link highlight
     ------------------------------------------------------------------ */
  const sections = [...document.querySelectorAll('main section[id], header[id]')];
  const navLinks = [...document.querySelectorAll('.nav__links a')];

  const highlight = () => {
    const pos = window.scrollY + 120;
    let currentId = sections[0]?.id;
    for (const sec of sections) {
      if (sec.offsetTop <= pos) currentId = sec.id;
    }
    navLinks.forEach((a) =>
      a.classList.toggle('is-active', a.getAttribute('href') === `#${currentId}`)
    );
  };
  window.addEventListener('scroll', highlight, { passive: true });
  highlight();

  /* ------------------------------------------------------------------
     6. Mobile nav toggle
     ------------------------------------------------------------------ */
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------
     7. Animated stat counters
     ------------------------------------------------------------------ */
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = val;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ------------------------------------------------------------------
     8. Reveal on scroll + trigger stat counters
     ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(
    '.section__header, .lead, .grid > *, .stat, .callout, .banner, .phase, .triad li, .terminal'
  );
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        const counter = entry.target.querySelector?.('.stat__num[data-count]');
        if (counter && !counter.dataset.done) {
          counter.dataset.done = '1';
          animateCount(counter);
        }
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => io.observe(el));
})();
