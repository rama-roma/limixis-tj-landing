(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* header state + mobile menu */
  var header = $('.site-header'), burger = $('#burger'), nav = $('#nav');
  function onScroll() { header.classList.toggle('is-solid', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  function closeMenu() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* scroll reveal */
  var items = $$('.reveal, .reveal-img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* counters */
  $$('[data-count]').forEach(function (el) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var end = parseInt(el.dataset.count, 10), suf = el.dataset.suffix || '';
    var co = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      co.disconnect();
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.6 });
    el.textContent = '0' + suf;
    co.observe(el);
  });

  /* gentle parallax */
  var par = $$('[data-speed]');
  if (!reduce && par.length && window.matchMedia('(min-width: 901px)').matches) {
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
        el.style.transform = 'translate3d(0,' + (-off).toFixed(1) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* store switcher */
  var stores = {
    dushanbe: {
      city: 'Душанбе', addr: '82 мкр, ТЦ «Гулдаста», 2 этаж',
      note: 'Второй этаж торгового центра «Гулдаста»',
      q: 'ТЦ Гулдаста Душанбе'
    },
    khujand: {
      city: 'Худжанд', addr: '19 мкр, перекресток Рахими',
      note: 'Район 19 микрорайона, у перекрестка Рахими',
      q: 'перекресток Рахими 19 мкр Худжанд'
    }
  };
  var panel = $('#panel');
  $$('.sw').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = stores[btn.dataset.store], q = encodeURIComponent(s.q);
      $$('.sw').forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
      panel.setAttribute('aria-labelledby', btn.id);
      $('#s-city').textContent = s.city;
      $('#s-addr').textContent = s.addr;
      $('#s-note').textContent = s.note;
      $('#s-google').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      $('#s-yandex').href = 'https://yandex.ru/maps/?text=' + q;
      $('#s-map').src = 'https://maps.google.com/maps?q=' + q + '&hl=ru&z=15&output=embed';
      panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
    });
  });
})();
