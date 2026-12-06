(function () {
  var d = document;

  // Duplicate marquee + logo sets for a seamless loop
  [['.marq-track', 0], ['.logos', 1]].forEach(function (p) {
    var t = d.querySelector(p[0]);
    if (t) {
      t.insertAdjacentHTML('beforeend', t.innerHTML.replace(/alt="[^"]*"/g, 'alt=""'));
    }
  });

  // Scroll reveal
  var els = d.querySelectorAll('.head,.about-copy>*,.rv');
  els.forEach(function (el) {
    el.classList.add('rv');
    if (el.parentNode) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', (i % 4) * 0.1 + 's');
    }
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Active nav link highlight
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  d.querySelectorAll('.links a:not(.btn), .drawer nav a').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (href === page) a.setAttribute('aria-current', 'page');
  });

  // Nav background on scroll
  var nav = d.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('stuck', scrollY > 40); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  // Video popup
  var vm = d.getElementById('vm');
  var vf = vm ? vm.querySelector('.vframe') : null;
  var lastFocus;
  function openV(id) {
    if (!vm || !vf) return;
    lastFocus = d.activeElement;
    vf.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="Digital Synergie showreel" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    vm.classList.add('open');
    d.body.classList.add('lock');
    var vx = vm.querySelector('.vx');
    if (vx) vx.focus();
  }
  function closeV() {
    if (!vm || !vm.classList.contains('open')) return;
    vm.classList.remove('open');
    d.body.classList.remove('lock');
    if (vf) vf.innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }
  if (vm) {
    d.querySelectorAll('[data-video]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openV(a.getAttribute('data-video'));
      });
    });
    vm.querySelectorAll('[data-vclose]').forEach(function (b) {
      b.addEventListener('click', closeV);
    });
  }

  // Mobile side drawer
  var burger = d.querySelector('.burger');
  function setMenu(o) {
    d.body.classList.toggle('menu-open', o);
    d.body.classList.toggle('lock', o);
    if (burger) {
      burger.setAttribute('aria-expanded', o);
      if (!o) burger.focus({ preventScroll: true });
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(true);
      var dx = d.querySelector('.drawer .x');
      if (dx) dx.focus();
    });
  }
  d.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', function () { setMenu(false); });
  });
  d.querySelectorAll('.drawer a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeV();
      if (d.body.classList.contains('menu-open')) setMenu(false);
    }
  });
  matchMedia('(min-width:961px)').addEventListener('change', function (m) {
    if (m.matches && d.body.classList.contains('menu-open')) setMenu(false);
  });

  // Stat counters + hero scroll parallax
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var heroShot = d.querySelector('.hero .shot');
  if (heroShot && !reduce) {
    var ticking = false;
    addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(scrollY, 600);
        heroShot.style.transform = 'translateY(' + (y * 0.08).toFixed(1) + 'px)';
        ticking = false;
      });
    }, { passive: true });
  }
  d.querySelectorAll('[data-count]').forEach(function (el) {
    var to = +el.getAttribute('data-count');
    if (reduce) return;
    el.textContent = '0';
    setTimeout(function () {
      var t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, 600);
  });

  // Reviews slider
  var rt = d.querySelector('.rev-track');
  var arrows = d.querySelectorAll('.arrow');
  if (rt && arrows.length === 2) {
    var upd = function () {
      arrows[0].disabled = rt.scrollLeft < 4;
      arrows[1].disabled = rt.scrollLeft + rt.clientWidth >= rt.scrollWidth - 4;
    };
    arrows.forEach(function (a) {
      a.addEventListener('click', function () {
        var c = rt.querySelector('.rcard');
        if (c) rt.scrollBy({ left: a.getAttribute('data-dir') * (c.offsetWidth + 20), behavior: 'smooth' });
      });
    });
    rt.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  // Local production form handling (no dead # reload)
  d.querySelectorAll('.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('input[type="email"]');
      var msg = form.querySelector('.form-msg');
      if (!msg) {
        msg = d.createElement('p');
        msg.className = 'form-msg';
        msg.setAttribute('role', 'status');
        form.appendChild(msg);
      }
      msg.textContent = 'Thank you' + (email && email.value ? ' (' + email.value + ')' : '') + '! Your strategy plan request is ready. Reach us anytime at contact@digitalsynergie.com or +91 91444 00072.';
      form.reset();
    });
  });

  // Startup strategy plan popup
  if (!d.getElementById('pmodal')) {
    var pm = d.createElement('div');
    pm.className = 'pmodal';
    pm.id = 'pmodal';
    pm.setAttribute('role', 'dialog');
    pm.setAttribute('aria-modal', 'true');
    pm.setAttribute('aria-labelledby', 'pm-title');
    pm.innerHTML =
      '<div class="pback" data-pclose></div>' +
      '<div class="pbox">' +
        '<button class="px" type="button" data-pclose aria-label="Close popup">&times;</button>' +
        '<div class="pmedia">' +
          '<span class="ptag">5+ Years · Real Estate Marketing</span>' +
          '<img src="assets/images/popup-visual.png" alt="Digital Synergie real estate marketing campaign">' +
          '<p>Performance ads, WhatsApp automation &amp; landing pages built to turn enquiries into site visits.</p>' +
        '</div>' +
        '<div class="pform-wrap">' +
          '<h2 id="pm-title">Your Brand Deserves A Fresh Marketing Approach</h2>' +
          '<form class="pform" action="#" method="post">' +
            '<input type="text" name="name" placeholder="Your Name" aria-label="Your Name" required>' +
            '<input type="email" name="email" placeholder="Your Email" aria-label="Your Email" required>' +
            '<input type="tel" name="phone" placeholder="Your Phone" aria-label="Your Phone" required>' +
            '<input type="url" name="website" placeholder="Company Website URL" aria-label="Company Website URL">' +
            '<select name="budget" aria-label="Monthly AD Budget (INR)" required>' +
              '<option value="" disabled selected>Monthly AD Budget (INR)</option>' +
              '<option>Below 50K</option><option>Below 1 Lakh</option><option>Below 2 Lakh</option>' +
              '<option>Below 5 Lakh</option><option>Below 10 Lakh</option><option>Above 10 Lakh</option>' +
            '</select>' +
            '<textarea name="message" placeholder="Your Message" aria-label="Your Message"></textarea>' +
            '<button class="btn" type="submit">GET FREE STRATEGY PLAN <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg></button>' +
          '</form>' +
        '</div>' +
      '</div>';
    d.body.appendChild(pm);

    var pLastFocus;
    function openP() {
      pLastFocus = d.activeElement;
      pm.classList.add('open');
      d.body.classList.add('lock');
      var px = pm.querySelector('.px');
      if (px) px.focus();
    }
    function closeP() {
      if (!pm.classList.contains('open')) return;
      pm.classList.remove('open');
      d.body.classList.remove('lock');
      try { sessionStorage.setItem('ds_popup_seen', '1'); } catch (err) {}
      if (pLastFocus) pLastFocus.focus();
    }

    pm.querySelectorAll('[data-pclose]').forEach(function (b) {
      b.addEventListener('click', closeP);
    });
    addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeP();
    });

    var pf = pm.querySelector('.pform');
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = pf.querySelector('input[type="email"]');
      var msg = pf.querySelector('.form-msg');
      if (!msg) {
        msg = d.createElement('p');
        msg.className = 'form-msg';
        msg.setAttribute('role', 'status');
        pf.appendChild(msg);
      }
      msg.textContent = 'Thank you' + (email && email.value ? ' (' + email.value + ')' : '') + '! Your strategy plan request has been received.';
      pf.reset();
      try { sessionStorage.setItem('ds_popup_seen', '1'); } catch (err) {}
    });

    var seen = false;
    try { seen = sessionStorage.getItem('ds_popup_seen') === '1'; } catch (err) {}
    if (!seen) {
      setTimeout(openP, 700);
    }
  }
})();
