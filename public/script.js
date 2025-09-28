// public/script.js — TK-Trades (TopStep originals + generated certs + modal + form)

document.addEventListener('DOMContentLoaded', () => {
  const $ = (s) => document.querySelector(s);
  const byId = (id) => document.getElementById(id);

  // ===== Mobile menu =====
  const menuBtn = byId('menuBtn');
  const navMenu = byId('navMenu');
  if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => navMenu.classList.toggle('show'));
  }

  // ===== Modal =====
  const modal = byId('modal');
  const openers = [byId('getStarted'), byId('getStartedTop'), byId('getStartedBottom')].filter(Boolean);
  openers.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
    });
  });
  modal?.addEventListener('click', (e) => {
    if (e.target.matches('[data-close]') || e.target.classList.contains('modal-backdrop')) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  });

  // Footer year
  const yearEl = byId('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== Certificates fade carousel (TopStep originals + generated) =====
  const track = document.querySelector('.fade-track');
  const dots  = document.querySelector('.fade-dots');

  async function preload(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ ok: true, src });
      img.onerror = () => resolve({ ok: false, src });
      img.src = src;
    });
  }

  async function buildCarousel() {
    if (!track || !dots) return;

    // EDIT THIS LIST to match your original TopStep images' paths and names.
    // Put your original images under /public/topstep/ (recommended) and list them here:
    const topstepOriginals = [
      // Examples (update to your exact filenames & extensions):
      // 'topstep/topstep1.png',
      // 'topstep/topstep2.jpg',
      // 'topstep/topstep3.png',
    ];

    // Our generated certs (keep if you want them too):
    const generated = Array.from({ length: 10 }, (_, i) => `certs/cert_${i + 1}.png`);

    // Combine (originals first, then generated)
    const candidates = [...topstepOriginals, ...generated];

    // Preload & filter to only existing images
    const results = await Promise.all(candidates.map(preload));
    const images = results.filter(r => r.ok).map(r => r.src);

    if (!images.length) {
      console.warn('[TK-Trades] No certificate images found. Check paths.');
      return;
    }

    // Inject slides
    images.forEach((src, i) => {
      const slide = document.createElement('div');
      slide.className = 'fade-slide';
      slide.innerHTML = `<img src="${src}" alt="Certificate ${i + 1}" />`;
      track.appendChild(slide);

      const d = document.createElement('button');
      d.addEventListener('click', () => goTo(i));
      dots.appendChild(d);
    });

    const slides = Array.from(document.querySelectorAll('.fade-slide'));
    const dotEls = Array.from(dots.children);
    let idx = 0;

    function render() {
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      dotEls.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    function goTo(i) {
      idx = (i + slides.length) % slides.length;
      render();
      resetAuto();
    }
    render();

    let timer = setInterval(() => goTo(idx + 1), 5000);
    function resetAuto() {
      clearInterval(timer);
      timer = setInterval(() => goTo(idx + 1), 5000);
    }
  }

  buildCarousel();

  // ===== Lead form =====
  const form = byId('leadForm');
  const formMsg = byId('formMsg');
  const submitBtn = byId('submitBtn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); // stop default GET submit
      if (formMsg) formMsg.textContent = 'Sending...';
      if (submitBtn) submitBtn.disabled = true;

      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          if (formMsg) formMsg.textContent = 'Thanks! I received your details.';
          form.reset();
          setTimeout(() => {
            if (modal) {
              modal.classList.add('hidden');
              modal.setAttribute('aria-hidden', 'true');
            }
            if (formMsg) formMsg.textContent = '';
          }, 1200);
        } else {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
      } catch (err) {
        if (formMsg) formMsg.textContent = 'Error sending. Please try again.';
        alert('Could not send your details. Please verify the server is running and .env SMTP is correct.');
        console.error('[TK-Trades] Submit error:', err);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  } else {
    console.warn('[TK-Trades] leadForm not found');
  }
});
