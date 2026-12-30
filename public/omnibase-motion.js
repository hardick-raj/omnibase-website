(() => {
  document.addEventListener('DOMContentLoaded', () => {
    // Theme Switcher (Dark <-> Light, Desktop + Mobile buttons)
    const themeToggles = Array.from(document.querySelectorAll('#ob-theme-toggle, [data-ob-theme-toggle]'));
    const rootEl = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(mode) {
      const isLight = mode === 'light';
      rootEl.classList.toggle('ob-light', isLight);
      rootEl.classList.toggle('ob-dark', !isLight);
      if (themeMeta) {
        themeMeta.setAttribute('content', isLight ? '#fafafa' : '#16171a');
      }
      themeToggles.forEach((btn) => btn.setAttribute('aria-pressed', String(isLight)));
      try {
        localStorage.setItem('ob-theme', mode);
      } catch {}
    }

    themeToggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(rootEl.classList.contains('ob-light')));
      btn.addEventListener('click', () => {
        const nextMode = rootEl.classList.contains('ob-light') ? 'dark' : 'light';
        applyTheme(nextMode);
      });
    });

    // Mobile Navigation Drawer
    const mobileMenuBtn = document.getElementById('ob-mobile-menu-btn');
    const mobileDrawer = document.getElementById('ob-mobile-drawer');
    if (mobileMenuBtn && mobileDrawer) {
      const setDrawer = (open) => {
        mobileMenuBtn.classList.toggle('is-open', open);
        mobileDrawer.classList.toggle('is-open', open);
        mobileMenuBtn.setAttribute('aria-expanded', String(open));
      };
      mobileMenuBtn.addEventListener('click', () => {
        setDrawer(!mobileDrawer.classList.contains('is-open'));
      });
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawer(false));
      });
    }

    // Core Platform Capabilities Highlight Sync
    const subTopics = Array.from(document.querySelectorAll('[data-topic]'));
    const capRows = Array.from(document.querySelectorAll('[data-ob-cell]'));

    function highlightCell(mode) {
      capRows.forEach((row) => {
        row.classList.toggle('is-highlighted', row.dataset.obCell === mode);
      });
      subTopics.forEach((topic) => {
        topic.classList.toggle('is-active', topic.dataset.topic === mode);
      });
    }

    subTopics.forEach((topic) => {
      topic.addEventListener('mouseenter', () => highlightCell(topic.dataset.topic));
      topic.addEventListener('click', () => {
        highlightCell(topic.dataset.topic);
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    capRows.forEach((row) => {
      row.addEventListener('mouseenter', () => highlightCell(row.dataset.obCell));
    });

    // Magnetic spotlight on Use-Case photography
    document.querySelectorAll('.ob-usecase-card').forEach((card) => {
      const wrap = card.querySelector('.ob-usecase-img-wrap');
      if (!wrap) return;
      card.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        wrap.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        wrap.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    // FAQ Accordion
    const faqItems = Array.from(document.querySelectorAll('[data-ob-faq]'));
    faqItems.forEach((item) => {
      const btn = item.querySelector('.ob-faq-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        faqItems.forEach((other) => other.classList.remove('is-open'));
        if (!wasOpen) item.classList.add('is-open');
      });
    });

    // Subtle Grid-Aligned Dot Matrix Canvas (Hero Backdrop)
    const dotCanvas = document.querySelector('.ob-dot-matrix');
    if (dotCanvas) {
      const ctx = dotCanvas.getContext('2d');
      const PITCH = 16;
      const DOT = 1.6;
      let cells = [];
      let cw = 0;
      let ch = 0;

      const buildGrid = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cw = dotCanvas.clientWidth;
        ch = dotCanvas.clientHeight;
        dotCanvas.width = Math.floor(cw * dpr);
        dotCanvas.height = Math.floor(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        cells = [];
        const cols = Math.floor(cw / PITCH);
        const rows = Math.floor(ch / PITCH);

        for (let r = 1; r < rows; r++) {
          const ny = r / rows;
          // Sparse near top, denser across mid-to-horizon band
          const density = 0.03 + Math.pow(ny, 1.45) * 0.28;
          for (let c = 1; c < cols; c++) {
            if (Math.random() < density) {
              cells.push({
                x: c * PITCH,
                y: r * PITCH,
                base: 0.045 + Math.random() * (0.14 + ny * 0.14),
                phase: Math.random() * Math.PI * 2,
                speed: 0.0005 + Math.random() * 0.001,
                accent: Math.random() < 0.12,
              });
            }
          }
        }
      };

      buildGrid();
      window.addEventListener('resize', buildGrid);

      const renderGrid = (now) => {
        ctx.clearRect(0, 0, cw, ch);
        const isLight = rootEl.classList.contains('ob-light');

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const wave = 0.6 + 0.4 * Math.sin(now * cell.speed + cell.phase);
          const alpha = cell.base * wave;

          if (cell.accent) {
            ctx.fillStyle = isLight
              ? `rgba(21, 128, 61, ${(alpha * 0.85).toFixed(3)})`
              : `rgba(40, 167, 108, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = isLight
              ? `rgba(17, 19, 21, ${(alpha * 0.68).toFixed(3)})`
              : `rgba(244, 244, 245, ${alpha.toFixed(3)})`;
          }

          ctx.fillRect(cell.x, cell.y, DOT, DOT);
        }

        requestAnimationFrame(renderGrid);
      };

      requestAnimationFrame(renderGrid);
    }

    // Contact Page Email Copy & Mailto Composer
    const emailCopyBtn = document.querySelector('[data-ob-copy-email]');
    if (emailCopyBtn) {
      emailCopyBtn.addEventListener('click', () => {
        const email = emailCopyBtn.dataset.obCopyEmail || 'hello@dotix.io';
        navigator.clipboard?.writeText(email);
        const orig = emailCopyBtn.textContent;
        emailCopyBtn.textContent = 'Copied';
        setTimeout(() => {
          emailCopyBtn.textContent = orig;
        }, 1600);
      });
    }

    const contactForm = document.getElementById('ob-contact-form');
    if (contactForm) {
      const statusEl = document.getElementById('ob-form-status');
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (contactForm.querySelector('[name="name"]')?.value || '').trim();
        const email = (contactForm.querySelector('[name="email"]')?.value || '').trim();
        const topic = (contactForm.querySelector('[name="topic"]')?.value || 'General Inquiry').trim();
        const message = (contactForm.querySelector('[name="message"]')?.value || '').trim();

        const subject = encodeURIComponent(`[Omnibase] ${topic}${name ? ` — ${name}` : ''}`);
        const bodyLines = [
          name ? `Name: ${name}` : '',
          email ? `Email: ${email}` : '',
          `Topic: ${topic}`,
          '',
          message,
        ].filter((line, idx, arr) => line !== '' || idx === arr.indexOf(''));
        const mailto = `mailto:hello@dotix.io?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

        if (statusEl) {
          statusEl.textContent = 'Opening email draft to hello@dotix.io...';
        }
        window.location.href = mailto;
      });
    }

    // Scroll reveal
    const reveals = document.querySelectorAll('.ob-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  });
})();
