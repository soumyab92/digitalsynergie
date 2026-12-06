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

  // Stat counters
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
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
})();
