/* ═══════════════════════════════════════════════════════
   DAQAI — shared.js
   Used by every page in the project.
   ═══════════════════════════════════════════════════════ */

/* ── EMAILJS CONFIG ──────────────────────────────────────
   Setup (free, takes 5 mins):
   1. Sign up at https://www.emailjs.com
   2. Add an Email Service (Gmail recommended) → copy Service ID
   3. Create an Email Template using the variables below → copy Template ID
   4. Account page → copy your Public Key
   5. Replace the three placeholder values below

   Template variables available:
   {{from_name}}, {{organisation}}, {{email}},
   {{phone}}, {{service}}, {{message}}, {{sent_at}}
─────────────────────────────────────────────────────── */
const EJS_PUBLIC_KEY  = 'a2jlimaKu329hn9DA';
const EJS_SERVICE_ID  = 'service_9ku198j';
const EJS_TEMPLATE_ID = 'template_16q65ni';

/* ── INIT EMAILJS ── */
if (typeof emailjs !== 'undefined') {
  emailjs.init({ publicKey: EJS_PUBLIC_KEY });
}

/* ═══════════════════════════════════════════════════════
   MODAL
═══════════════════════════════════════════════════════ */

/**
 * Open the consultation request modal.
 * Resets the form and hides the success screen each time.
 */
function openModal() {
  const overlay = document.getElementById('modal-overlay');
  const modal   = document.getElementById('modal');
  const form    = document.getElementById('consult-form');
  const success = document.getElementById('form-success');

  if (!overlay || !modal) return;

  overlay.style.display = 'block';
  modal.style.display   = 'block';
  document.body.style.overflow = 'hidden';

  if (form)    { form.style.display = 'block'; form.reset(); }
  if (success) { success.style.display = 'none'; }

  /* Clear any previous error */
  const errDiv = document.getElementById('form-error');
  if (errDiv) { errDiv.textContent = ''; errDiv.style.display = 'none'; }
}

/**
 * Close the consultation request modal.
 */
function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  const modal   = document.getElementById('modal');

  if (overlay) overlay.style.display = 'none';
  if (modal)   modal.style.display   = 'none';
  document.body.style.overflow = '';
}

/* Close modal on Escape key */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeModal();
});

/* Close modal when clicking overlay */
document.addEventListener('DOMContentLoaded', function () {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.addEventListener('click', closeModal);
  }
});

/* ═══════════════════════════════════════════════════════
   FORM SUBMISSION
═══════════════════════════════════════════════════════ */

/**
 * Handle consultation form submission.
 * Uses EmailJS if configured, otherwise falls back to mailto.
 */
function submitForm(e) {
  e.preventDefault();

  const form   = document.getElementById('consult-form');
  const btn    = form.querySelector('button[type="submit"]');
  const inputs = form.querySelectorAll('input, select, textarea');
  const errDiv = document.getElementById('form-error');

  /* Clear any previous error */
  if (errDiv) { errDiv.textContent = ''; errDiv.style.display = 'none'; }

  /* Collect form values reliably by input type/tag */
  const textInputs = form.querySelectorAll('input[type="text"]');
  const emailInput = form.querySelector('input[type="email"]');
  const phoneInput = form.querySelector('input[type="tel"]');
  const selects    = Array.from(form.querySelectorAll('select'))
    .map(s => s.value.trim())
    .filter(Boolean);
  const msgInput   = form.querySelector('textarea');

  const data = {
    from_name:    textInputs[0]?.value.trim() || inputs[0]?.value || '',
    organisation: textInputs[1]?.value.trim() || inputs[1]?.value || '',
    email:        emailInput?.value.trim()    || inputs[2]?.value || '',
    phone:        phoneInput?.value.trim()    || 'Not provided',
    service:      selects.length ? selects.join(' — ') : 'Not specified',
    message:      msgInput?.value.trim()      || 'No message provided',
    sent_at:      new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' }),
  };

  /* Loading state */
  const originalText  = btn.textContent;
  btn.textContent     = 'Sending…';
  btn.disabled        = true;
  btn.style.opacity   = '0.7';

  /* ── Fallback: EmailJS not configured ── */
  if (EJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
    _showFormSuccess(data);
    const subject = encodeURIComponent('Consultation Request from ' + data.from_name);
    const body = encodeURIComponent(
      'Name: '         + data.from_name    + '\n' +
      'Organisation: ' + data.organisation + '\n' +
      'Email: '        + data.email        + '\n' +
      'Phone: '        + data.phone        + '\n' +
      'Service: '      + data.service      + '\n' +
      'Message: '      + data.message      + '\n' +
      'Sent at: '      + data.sent_at
    );
    window.location.href = `mailto:contact@daqai.org,muzammil@daqai.org?subject=${subject}&body=${body}`;
    return;
  }

  /* ── Guard: EmailJS SDK failed to load ── */
  if (typeof emailjs === 'undefined') {
    btn.textContent   = originalText;
    btn.disabled      = false;
    btn.style.opacity = '1';
    if (errDiv) {
      errDiv.textContent   = 'Unable to connect to email service. Please email us directly at contact@daqai.org';
      errDiv.style.display = 'block';
    }
    return;
  }

  /* ── EmailJS send ── */
  emailjs.send(EJS_SERVICE_ID, EJS_TEMPLATE_ID, data)
    .then(() => {
      btn.textContent   = originalText;
      btn.disabled      = false;
      btn.style.opacity = '1';
      _showFormSuccess(data);
    })
    .catch((err) => {
      console.error('EmailJS error:', err);
      btn.textContent  = originalText;
      btn.disabled     = false;
      btn.style.opacity = '1';
      if (errDiv) {
        errDiv.textContent    = 'Something went wrong. Please email us directly at contact@daqai.org';
        errDiv.style.display  = 'block';
      }
    });
}

/**
 * Show the success screen inside the modal after form submission.
 * @param {Object} data - The submitted form data
 */
function _showFormSuccess(data) {
  const form    = document.getElementById('consult-form');
  const success = document.getElementById('form-success');
  const nameEl  = document.getElementById('success-name');

  if (form)    form.style.display    = 'none';
  if (success) success.style.display = 'block';
  if (nameEl)  nameEl.textContent    = (data.from_name || '').split(' ')[0] || 'there';
}

/* ═══════════════════════════════════════════════════════
   MOBILE NAV MENU & ACTIVE LINK HIGHLIGHT
═══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {
  const nav      = document.querySelector('nav');
  const navInner = document.querySelector('.nav-inner');
  const navLinks = document.querySelector('.nav-links');
  const navCta   = document.querySelector('.nav-cta');

  /* Scroll-aware glass navbar state (+ hero overlay mode on homepage) */
  if (nav) {
    const hero = document.querySelector('.hero');
    if (hero) {
      document.body.classList.add('has-hero-nav');
    }
    const syncNavScroll = () => {
      nav.classList.toggle('nav-scrolled', window.scrollY > 24);
      if (hero) {
        const pastHero = window.scrollY > Math.max(80, hero.offsetHeight - 84);
        nav.classList.toggle('nav-on-light', pastHero);
      }
    };
    window.addEventListener('scroll', syncNavScroll, { passive: true });
    window.addEventListener('resize', syncNavScroll, { passive: true });
    syncNavScroll();
  }

  /* Inject mobile hamburger menu button */
  if (nav && navInner && navLinks && !navInner.querySelector('.nav-toggle')) {
    const actions = document.createElement('div');
    actions.className = 'nav-actions';

    if (navCta && navCta.parentNode === navInner) {
      navInner.insertBefore(actions, navCta);
      actions.appendChild(navCta);
    } else {
      navInner.appendChild(actions);
    }

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-label', 'Toggle navigation menu');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    actions.appendChild(toggle);

    /* Close menu when clicking a link, CTA, or resizing to desktop */
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    if (navCta) {
      navCta.addEventListener('click', () => {
        nav.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    }
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && nav.classList.contains('nav-open')) {
        nav.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const path  = window.location.pathname;
  const links = document.querySelectorAll('.nav-links a');

  links.forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;

    /* Normalise paths for comparison */
    const normHref = href.replace('../', '/').replace('./', '/');
    const normPath = path;

    if (
      normPath.endsWith(normHref) ||
      (normHref !== '/' && normHref !== '/index.html' && normPath.includes(normHref.split('/').pop()))
    ) {
      link.classList.add('active');
    }
  });

  /* Mark Services active when on any service sub-page */
  if (path.includes('/services/')) {
    links.forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href.includes('#services') || href.includes('services')) {
        link.classList.add('active');
      }
    });
  }
});

/* ═══════════════════════════════════════════════════════
   SMOOTH ANCHOR SCROLL & HOMEPAGE SCROLLSPY
   Updates URL hash (#services, #sectors, #partners, etc.)
   and active navbar link both on click and while scrolling.
═══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {
  let isClickScrolling = false;
  let clickScrollTimer = null;

  function setHashSafe(newHash, push) {
    try {
      const cleanBase = window.location.pathname + window.location.search;
      const targetUrl = newHash ? cleanBase + newHash : cleanBase;
      if (window.location.hash === (newHash || '')) return;
      if (push) {
        history.pushState(null, '', targetUrl);
      } else {
        history.replaceState(null, '', targetUrl);
      }
    } catch (_) {
      /* Ignore SecurityError under restricted file:// contexts */
    }
  }

  function highlightHashNav(activeHash) {
    document.querySelectorAll('.nav-links a[href^="#"]').forEach(link => {
      link.classList.toggle('active', Boolean(activeHash) && link.getAttribute('href') === activeHash);
    });
  }

  /* Smooth in-page hash click */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const hash = this.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        isClickScrolling = true;
        clearTimeout(clickScrollTimer);
        setHashSafe(hash, true);
        highlightHashNav(hash);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        clickScrollTimer = setTimeout(() => {
          isClickScrolling = false;
        }, 750);
      }
    });
  });

  /* Homepage ScrollSpy — runs when homepage sections exist */
  const spyIds   = ['services', 'sectors', 'partners', 'why', 'contact'];
  const spyElems = spyIds.map(id => document.getElementById(id)).filter(Boolean);

  if (spyElems.length >= 3) {
    let ticking = false;

    function updateScrollSpy() {
      ticking = false;
      if (isClickScrolling) return;

      const triggerLine = Math.min(220, window.innerHeight * 0.32);
      const nearBottom  = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 40);

      let activeId = '';
      if (nearBottom) {
        activeId = spyElems[spyElems.length - 1].id;
      } else {
        for (const el of spyElems) {
          if (el.getBoundingClientRect().top <= triggerLine) {
            activeId = el.id;
          }
        }
      }

      const newHash = activeId ? '#' + activeId : '';
      setHashSafe(newHash, false);
      highlightHashNav(newHash);
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollSpy);
      }
    }, { passive: true });

    /* Initial sync on page load */
    if (window.location.hash) {
      highlightHashNav(window.location.hash);
    } else {
      updateScrollSpy();
    }
  }
});

/* ═══════════════════════════════════════════════════════
   HERO BACKGROUND SLIDESHOW (home page)
═══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {
  const slides = document.querySelectorAll('.hero-bg-slider .hero-slide');
  const dots   = document.querySelectorAll('.hero-dots .hero-dot');
  if (slides.length < 2) return;

  let current = 0;
  let timer   = null;

  function goToSlide(index) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => goToSlide(current + 1), 6000);
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      goToSlide(idx);
      startAuto();
    });
  });

  startAuto();
});

/* ═══════════════════════════════════════════════════════
   LIQUID GLASS CARD SHEEN (pointer-tracking rim highlight)
═══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {
  const selector = [
    '.svc-card', '.sector-card', '.partner-card', '.why-card',
    '.svc-feature', '.svc-step', '.stat-card', '.diff-card', '.article-card',
    '.featured-article', '.sw', '.vendor-card', '.cat-card', '.role-card',
    '.model-card', '.build-card', '.intel-card', '.sla-card', '.usecase-card',
    '.stack-group', '.vetting-step', '.consult-card', '.story-panel', '.mv-card',
    '.other-svc', '.cdet', '.vendor-item', '.stat-dark'
  ].join(', ');

  document.querySelectorAll(selector).forEach(card => {
    if (!card.querySelector('.glass-sheen')) {
      const sheen = document.createElement('span');
      sheen.className = 'glass-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      card.appendChild(sheen);
    }

    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });
});

/* ═══════════════════════════════════════════════════════
   PROFESSIONAL SVG ICON SYSTEM (Lucide-style 24×24)
   Replaces basic OS emojis with uniform crisp vector icons.
═══════════════════════════════════════════════════════ */
(function () {
  const DAQAI_ICONS = {
    // Shield / Security
    '🛡': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    '👮': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    '🔐': '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    '🔒': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    '🔥': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    '🚨': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    '👁': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',

    // Infrastructure / Tech / Dev
    '🖥': '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    '💻': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
    '📱': '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>',
    '💾': '<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/><line x1="10" y1="16" x2="10.01" y2="16"/>',
    '🗄': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    '🖧': '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    '☁': '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    '⚙': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    '🔧': '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    '🔌': '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    '🔗': '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>',
    '🔄': '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    '🧠': '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M20 9h3"/><path d="M20 14h3"/><path d="M1 9h3"/><path d="M1 14h3"/>',
    '🤖': '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>',
    '📦': '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',

    // Intelligence / Signal / Aerospace
    '🔭': '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M4 6h.01"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><path d="M12 18h.01"/><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
    '📡': '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    '📻': '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/>',
    '📶': '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    '✈': '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
    '🚁': '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',

    // Sectors / People / Comms
    '🎖': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    '🏛': '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    '🏥': '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    '💊': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    '🏢': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    '👥': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    '👩‍💻': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
    '🤝': '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    '🎓': '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    '📧': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    '📞': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    '🌐': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',

    // Strategy / Analytics / Documents
    '💡': '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    '🎯': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    '💎': '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    '✅': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    '⚡': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    '🏆': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    '🔍': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    '📊': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    '📈': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    '📋': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    '📜': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/>',
    '📄': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    '🏗': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    '🗺': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    '📅': '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    '⚖': '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    '💰': '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>'
  };

  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  const keys = Object.keys(DAQAI_ICONS).sort((a, b) => b.length - a.length);
  const emojiRe = new RegExp('(?:' + keys.map(escRe).join('|') + ')\\uFE0F?', 'g');

  function makeIconSpan(raw) {
    const clean = raw.replace(/\uFE0F/g, '');
    const inner = DAQAI_ICONS[clean];
    if (!inner) return null;
    const span = document.createElement('span');
    span.className = 'daqai-ico';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
      inner + '</svg>';
    return span;
  }

  function upgradeEmojisIn(root) {
    if (!root) return;
    const skip = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SVG: 1 };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || skip[p.tagName] || p.closest('.daqai-ico, svg')) return NodeFilter.FILTER_REJECT;
        emojiRe.lastIndex = 0;
        return emojiRe.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach(node => {
      const text = node.nodeValue;
      emojiRe.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let m;
      while ((m = emojiRe.exec(text)) !== null) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const iconEl = makeIconSpan(m[0]);
        frag.appendChild(iconEl || document.createTextNode(m[0]));
        last = emojiRe.lastIndex;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    upgradeEmojisIn(document.body);

    const postHeroImg = document.getElementById('post-hero-img');
    if (postHeroImg && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        if (postHeroImg.querySelector('.daqai-ico')) return;
        upgradeEmojisIn(postHeroImg);
      });
      obs.observe(postHeroImg, { childList: true, characterData: true, subtree: true });
    }
  });
})();

/* ═══════════════════════════════════════════════════════
   UTILITY — GO BACK
   Used by service pages to return to the previous page.
═══════════════════════════════════════════════════════ */
function goBack() {
  if (document.referrer && document.referrer !== window.location.href) {
    history.back();
  } else {
    window.location.href = '../index.html';
  }
}

/* ═══════════════════════════════════════════════════════
   UTILITY — SCROLL TO TOP
   Smooth scroll to the top of the page.
═══════════════════════════════════════════════════════ */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ═══════════════════════════════════════════════════════
   UTILITY — OPEN EXTERNAL LINK
   Opens a URL in a new tab safely.
═══════════════════════════════════════════════════════ */
function openLink(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
