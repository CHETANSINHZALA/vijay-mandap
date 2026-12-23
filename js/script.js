/* Vijay Mandap – site behaviour (vanilla JS) */
(() => {
  'use strict';
  const PHONE_WA = '918000765062';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Sticky nav styling */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Scroll reveal */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, o) => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); }
      }), { threshold: 0.12 })
    : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* Gallery filters */
  const items = $$('.g-item');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const f = chip.dataset.filter;
    items.forEach(it => it.classList.toggle('hide', f !== 'all' && it.dataset.cat !== f));
  }));

  /* Lightbox */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let current = 0, list = [];
  const show = i => {
    current = (i + list.length) % list.length;
    const it = list[current], img = $('img', it);
    if (img) { lbImg.src = img.src; lbImg.alt = img.alt; lbImg.style.display = ''; }
    else { lbImg.removeAttribute('src'); lbImg.style.display = 'none'; }
    lbCap.textContent = it.dataset.caption;
  };
  const openLb = it => {
    list = items.filter(x => !x.classList.contains('hide'));
    lb.hidden = false; document.body.style.overflow = 'hidden';
    show(list.indexOf(it));
  };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; };
  items.forEach(it => {
    it.tabIndex = 0; it.setAttribute('role', 'button');
    it.setAttribute('aria-label', 'View ' + it.dataset.caption);
    it.addEventListener('click', () => openLb(it));
    it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(it); } });
  });
  $('.lb-close').addEventListener('click', closeLb);
  $('.lb-prev').addEventListener('click', () => show(current - 1));
  $('.lb-next').addEventListener('click', () => show(current + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  /* "Enquire Now" buttons pre-select the event type */
  const form = $('#enquiryForm'), typeSel = $('#type');
  const guessType = label => {
    const l = label.toLowerCase();
    const opts = [...typeSel.options].map(o => o.text);
    const pick = t => opts.find(o => o === t) || '';
    if (/baby/.test(l)) return pick('Baby Shower');
    if (/birthday|balloon/.test(l)) return pick('Birthday');
    if (/haldi/.test(l)) return pick('Haldi');
    if (/mehndi/.test(l)) return pick('Mehndi');
    if (/reception/.test(l)) return pick('Reception');
    if (/engagement/.test(l)) return pick('Engagement');
    if (/corporate/.test(l)) return pick('Corporate Event');
    if (/political|social/.test(l)) return pick('Social / Political Event');
    if (/furniture|chair|equipment/.test(l)) return pick('Furniture / Equipment Rental');
    if (/wedding|mandap|stage|floral/.test(l)) return pick('Wedding / Mandap');
    return '';
  };
  $$('[data-enquire]').forEach(a => a.addEventListener('click', () => {
    const label = a.dataset.enquire, t = guessType(label);
    if (t) typeSel.value = t;
    const msg = $('#message');
    if (!msg.value.trim()) msg.value = 'I would like to enquire about: ' + label;
  }));

  /* Form validation + WhatsApp message */
  const dateInput = $('#date');
  dateInput.min = new Date().toISOString().split('T')[0];

  const rules = {
    name: v => v.trim().length >= 2 ? '' : 'Please enter your name.',
    mobile: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '')) ? '' : 'Enter a valid 10-digit Indian mobile number.',
    type: v => v ? '' : 'Please select an event type.',
    location: v => v.trim().length >= 3 ? '' : 'Please enter the event location.',
    date: v => !v ? 'Please choose the event date.' : (v < dateInput.min ? 'Date cannot be in the past.' : ''),
    guests: v => v === '' || (Number.isInteger(+v) && +v > 0) ? '' : 'Enter a valid number of guests.'
  };
  const check = el => {
    const rule = rules[el.name]; if (!rule) return true;
    const err = rule(el.value), box = el.closest('.field');
    box.classList.toggle('invalid', !!err);
    $('.err', box).textContent = err;
    el.setAttribute('aria-invalid', !!err);
    return !err;
  };
  $$('input,select', form).forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.closest('.invalid')) check(el); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input,select,textarea', form);
    const results = fields.map(check);
    if (results.includes(false)) { fields[results.indexOf(false)].focus(); return; }
    const v = n => form.elements[n].value.trim();
    const d = new Date(v('date') + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const lines = [
      'Hello Vijay Mandap, I would like a free quote.', '',
      '*Name:* ' + v('name'),
      '*Mobile:* ' + v('mobile'),
      '*Event Type:* ' + v('type'),
      '*Event Location:* ' + v('location'),
      '*Event Date:* ' + d,
      '*Guests:* ' + (v('guests') || 'Not specified'),
      '*Message:* ' + (v('message') || '-')
    ];
    window.open('https://wa.me/' + PHONE_WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  $('#year').textContent = new Date().getFullYear();
})();
