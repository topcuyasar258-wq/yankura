(function () {
  'use strict';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const nav = $('.nav');
  if (nav) {
    const onScroll = () => { nav.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  (function setActiveLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    $$('.nav__links a, .nav__mobile a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
    });
  })();

  const hamburger = $('.nav__hamburger');
  const mobileMenu = $('.nav__mobile');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
    $$('.nav__mobile a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  (function initReveal() {
    const els = $$('.reveal,.reveal-left,.reveal-right,.stagger');
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  })();

  (function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const animate = (el, target, suffix, duration = 1800) => {
      const start = performance.now();
      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        el.textContent = Math.round(easeOut(progress) * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          animate(el, parseInt(el.dataset.count, 10), el.dataset.suffix || '');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => io.observe(c));
  })();

  (function initFilter() {
    const filterBar = $('.portfolio-filter');
    if (!filterBar) return;
    const buttons = $$('.filter-btn', filterBar);
    const items = $$('.portfolio-item');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        items.forEach(item => {
          const show = cat === 'all' || item.dataset.category === cat;
          item.style.display = show ? '' : 'none';
          if (show) setTimeout(() => item.classList.add('visible'), 10);
        });
      });
    });
  })();

  (function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    const rules = {
      name: { required: true, minLength: 2, msg: 'Lütfen adınızı girin (en az 2 karakter).' },
      email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Geçerli bir e-posta adresi girin.' },
      phone: { pattern: /^[\d\s\+\-\(\)]{7,}$/, msg: 'Geçerli bir telefon numarası girin.' },
      subject: { required: true, msg: 'Lütfen bir konu seçin.' },
      message: { required: true, minLength: 20, msg: 'Mesajınız en az 20 karakter olmalıdır.' },
    };
    const showError = (field, msg) => {
      const group = field.closest('.form-group');
      if (!group) return;
      group.classList.add('has-error');
      const err = group.querySelector('.error-msg');
      if (err) err.textContent = msg;
    };
    const clearError = field => { const group = field.closest('.form-group'); if (group) group.classList.remove('has-error'); };
    const validateField = (field) => {
      const rule = rules[field.name]; if (!rule) return true;
      const val = field.value.trim();
      if (rule.required && !val) { showError(field, rule.msg); return false; }
      if (val && rule.minLength && val.length < rule.minLength) { showError(field, rule.msg); return false; }
      if (val && rule.pattern && !rule.pattern.test(val)) { showError(field, rule.msg); return false; }
      clearError(field); return true;
    };
    $$('input, textarea, select', form).forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => { if (field.closest('.form-group')?.classList.contains('has-error')) validateField(field); });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      $$('input, textarea, select', form).forEach(field => { if (!validateField(field)) valid = false; });
      if (valid) {
        const btn = form.querySelector('[type="submit"]');
        const original = btn.textContent;
        btn.textContent = 'Gönderiliyor...'; btn.disabled = true;
        setTimeout(() => {
          const success = $('#formSuccess');
          if (success) { form.style.display = 'none'; success.style.display = 'block'; }
          else { alert('Mesajınız başarıyla gönderildi!'); form.reset(); }
          btn.textContent = original; btn.disabled = false;
        }, 1200);
      }
    });
  })();

  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  (function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;width:8px;height:8px;background:#E8FF00;border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);transition:transform 0.1s ease,opacity 0.3s ease;opacity:0;';
    document.body.appendChild(dot);
    document.addEventListener('mousemove', e => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; dot.style.opacity = '1'; }, { passive: true });
    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; });
    $$('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => { dot.style.transform = 'translate(-50%,-50%) scale(2.5)'; });
      el.addEventListener('mouseleave', () => { dot.style.transform = 'translate(-50%,-50%) scale(1)'; });
    });
  })();
})();
