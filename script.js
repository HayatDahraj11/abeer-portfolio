/* ============================================================
   Abeer Uddin Syed — Portfolio
   Lenis smooth scroll + GSAP reveals + canvas aurora + cursor.
   ============================================================ */

(() => {
  const prefersReduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------- Loader */
  const loaderEl = document.getElementById('loader');
  const loaderCount = document.getElementById('loader-count');
  const loaderBar = document.getElementById('loader-bar');

  function runLoader() {
    return new Promise((resolve) => {
      if (prefersReduced) {
        loaderEl.style.display = 'none';
        resolve();
        return;
      }
      let p = 0;
      const tick = () => {
        p += Math.random() * 9 + 3;
        if (p >= 100) p = 100;
        loaderCount.textContent = String(Math.floor(p)).padStart(2, '0');
        loaderBar.style.width = p + '%';
        if (p < 100) {
          setTimeout(tick, 60 + Math.random() * 60);
        } else {
          setTimeout(() => {
            loaderEl.style.transition = 'opacity 0.6s ease, transform 0.8s cubic-bezier(.7,0,.3,1)';
            loaderEl.style.opacity = '0';
            loaderEl.style.transform = 'translateY(-100%)';
            setTimeout(() => {
              loaderEl.style.display = 'none';
              resolve();
            }, 700);
          }, 280);
        }
      };
      tick();
    });
  }

  /* -------------------------------------------------- Cursor */
  const cursor = document.querySelector('.cursor');
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (cursor && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    }, { passive: true });

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const hoverables = document.querySelectorAll('a, button, [data-magnetic]');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });

    window.addEventListener('mouseleave', () => {
      dot.style.opacity = '0'; ring.style.opacity = '0';
    });
    window.addEventListener('mouseenter', () => {
      dot.style.opacity = '1'; ring.style.opacity = '1';
    });
  }

  /* -------------------------------------------------- Aurora canvas */
  const auroraCanvas = document.getElementById('aurora');
  if (auroraCanvas && !prefersReduced) {
    const ctx = auroraCanvas.getContext('2d');
    let w, h, dpr;
    const blobs = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      auroraCanvas.width = w * dpr;
      auroraCanvas.height = h * dpr;
      auroraCanvas.style.width = w + 'px';
      auroraCanvas.style.height = h + 'px';
      ctx.scale(dpr, dpr);
    }
    resize();
    window.addEventListener('resize', () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      resize();
    });

    const palette = [
      'rgba(232,162,60,0.45)',   // amber
      'rgba(102,58,180,0.35)',   // violet
      'rgba(40,120,160,0.30)',   // teal-blue
      'rgba(220,90,80,0.25)',    // rust
    ];

    for (let i = 0; i < 5; i++) {
      blobs.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        r: 280 + Math.random() * 280,
        color: palette[i % palette.length],
      });
    }

    let mx = w / 2, my = h / 2;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      blobs.forEach((b, i) => {
        // Slow drift + subtle mouse parallax
        const offX = (mx - w / 2) * 0.02 * (i + 1);
        const offY = (my - h / 2) * 0.02 * (i + 1);
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = w + b.r;
        if (b.x > w + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = h + b.r;
        if (b.y > h + b.r) b.y = -b.r;

        const g = ctx.createRadialGradient(
          b.x + offX, b.y + offY, 0,
          b.x + offX, b.y + offY, b.r
        );
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x + offX, b.y + offY, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* -------------------------------------------------- Lenis smooth scroll */
  let lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);

    if (window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
  }

  /* -------------------------------------------------- GSAP reveals */
  function setupReveals() {
    if (!window.gsap) return;
    const gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // Hero words: stagger fade-up
    const heroWords = document.querySelectorAll('.hero-title .word');
    gsap.set(heroWords, { yPercent: 110, opacity: 0 });
    gsap.to(heroWords, {
      yPercent: 0,
      opacity: 1,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.1,
      delay: 0.1,
    });

    // Generic reveals
    const reveals = document.querySelectorAll('[data-reveal]');
    reveals.forEach((el) => {
      // Skip hero words already animated above
      if (el.closest('.hero-title')) {
        el.classList.add('in');
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: window.ScrollTrigger
            ? { trigger: el, start: 'top 85%', once: true }
            : undefined,
          onStart: () => el.classList.add('in'),
        }
      );
    });

    // Section labels: line draw
    document.querySelectorAll('.section-label').forEach((label) => {
      gsap.fromTo(
        label,
        { borderTopColor: 'rgba(236,232,223,0)' },
        {
          borderTopColor: 'rgba(236,232,223,0.10)',
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: window.ScrollTrigger
            ? { trigger: label, start: 'top 90%', once: true }
            : undefined,
        }
      );
    });
  }

  /* -------------------------------------------------- Stat counters */
  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const isFloat = !Number.isInteger(target);
      const isYear = target >= 1000;
      const duration = 1600;
      const start = performance.now();
      const initial = isFloat ? 0 : 0;

      const run = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = initial + (target - initial) * eased;
        if (isYear) {
          el.textContent = Math.round(value).toString();
        } else if (isFloat) {
          el.textContent = value.toFixed(1);
        } else {
          el.textContent = Math.round(value).toString();
        }
        if (t < 1) requestAnimationFrame(run);
      };

      // Trigger when in view
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              requestAnimationFrame(run);
              io.unobserve(el);
            }
          });
        }, { threshold: 0.4 });
        io.observe(el);
      } else {
        requestAnimationFrame(run);
      }
    });
  }

  /* -------------------------------------------------- Magnetic buttons */
  function setupMagnetic() {
    if (prefersReduced) return;
    const els = document.querySelectorAll('[data-magnetic]');
    els.forEach((el) => {
      const strength = el.classList.contains('contact-btn') ? 0.35 : 0.2;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* -------------------------------------------------- Smooth in-page links */
  function setupAnchors() {
    document.querySelectorAll('a[href^="#"], [data-scrollto]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = a.getAttribute('href') || a.dataset.scrollto;
        if (!target || !target.startsWith('#')) return;
        const el = document.querySelector(target);
        if (!el) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(el, { offset: -20, duration: 1.4 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* -------------------------------------------------- LinkedIn/GitHub placeholder helper */
  function setupPlaceholders() {
    document.querySelectorAll('[data-placeholder]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (el.getAttribute('href') === '#') {
          e.preventDefault();
          const kind = el.dataset.placeholder;
          const label = kind === 'linkedin' ? 'LinkedIn' : 'GitHub';
          // Subtle non-alert UX: temporarily replace label
          const span = el.querySelector('span');
          if (!span) return;
          const original = span.textContent;
          span.textContent = `${label} link coming soon`;
          el.style.borderColor = 'var(--accent)';
          setTimeout(() => {
            span.textContent = original;
            el.style.borderColor = '';
          }, 1600);
        }
      });
    });
  }

  /* -------------------------------------------------- Init */
  document.addEventListener('DOMContentLoaded', async () => {
    await runLoader();
    document.body.classList.add('is-loaded');
    setupReveals();
    animateCounters();
    setupMagnetic();
    setupAnchors();
    setupPlaceholders();
  });
})();
