/* =============================================================
   주식회사 원더플랜트 — 공통 스크립트
   의존성 없음 (Vanilla JS). 모든 페이지에서 defer 로드.
   ============================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 헤더 스크롤 상태 ---------- */
  function initHeader() {
    var header = document.querySelector('.header');
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ---------- 2. 모바일 드로어 ---------- */
  function initDrawer() {
    var toggle = document.querySelector('.nav-toggle');
    var drawer = document.getElementById('drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('is-locked', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    // 데스크톱 폭으로 넓어지면 드로어를 닫아 body 잠금이 남지 않게 한다.
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });

    setOpen(false);
  }

  /* ---------- 3. 현재 페이지 네비 활성화 ---------- */
  function initActiveNav() {
    var here = location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      var target = links[i].getAttribute('data-nav');
      // 공지 상세는 공지사항 메뉴를, 요금 안내는 네발손님 메뉴를 활성 상태로 유지한다
      // (둘 다 상위 메뉴에 딸린 페이지라, 상위가 꺼져 있으면 현재 위치를 알 수 없다).
      var match = target === here ||
        (target === 'notice.html' && here === 'notice-detail.html') ||
        (target === 'platform-nebalson.html' && here === 'pricing.html');
      if (match) links[i].classList.add('is-active');
    }
  }

  /* ---------- 4. 스크롤 리빌 ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-in');
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.classList.add('is-in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ---------- 5. 숫자 카운트업 ---------- */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-prefix') || '';
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);

      if (reduceMotion) {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
        return;
      }

      var duration = 1400;
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = target * eased;
        el.textContent = prefix +
          value.toLocaleString('ko-KR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
          }) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < counters.length; i++) run(counters[i]);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    for (var k = 0; k < counters.length; k++) io.observe(counters[k]);
  }

  /* ---------- 6. 올해 연도 ---------- */
  function initYear() {
    var nodes = document.querySelectorAll('[data-year]');
    var y = String(new Date().getFullYear());
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = y;
  }

  /* ---------- 6-1. '곧 출시' 팝업 (App Store 배지 등) ---------- */
  /* [data-coming-soon="안내 문구"] 를 누르면 #coming-soon <dialog> 를 띄운다.
     <dialog> 를 지원하지 않는 오래된 브라우저에서는 alert 로 대신한다. */
  function initComingSoon() {
    var triggers = document.querySelectorAll('[data-coming-soon]');
    if (!triggers.length) return;

    var dialog = document.getElementById('coming-soon');
    var canModal = !!(dialog && typeof dialog.showModal === 'function');
    var msg = dialog ? dialog.querySelector('[data-coming-soon-msg]') : null;

    function open(e) {
      e.preventDefault();
      var text = this.getAttribute('data-coming-soon') || '곧 출시 예정입니다.';
      if (!canModal) { window.alert(text); return; }
      if (msg) msg.textContent = text;
      dialog.showModal();
    }

    for (var i = 0; i < triggers.length; i++) triggers[i].addEventListener('click', open);

    // 바깥(백드롭)을 누르면 닫는다 — 안쪽은 .modal__body 가 전부 덮고 있다.
    if (canModal) {
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();
      });
    }
  }

  /* ---------- 7. 문의 폼 (백엔드 없음 → 메일 클라이언트로 전달) ---------- */

  // 계정·데이터 삭제 문의 유형 → 안내 박스에 표시할 서비스명
  var DELETION_SUBJECTS = {
    '네발손님 계정 및 데이터 삭제': '네발손님',
    '패밀리 퀘스트 계정 및 데이터 삭제': '패밀리 퀘스트'
  };

  var DELETION_PLACEHOLDER =
    '본인 확인을 위해 가입 시 사용한 이름, 이메일 또는 휴대전화번호, ' +
    '로그인 수단(구글·네이버·카카오)을 적어주세요. 함께 전달할 내용이 있으면 이어서 작성해 주세요.';

  /* 삭제 요청 안내 박스: 유형에 따라 표시/숨김 전환.
     숨김 상태에서는 disabled 로 두어 유효성 검사 대상에서 제외한다.
     반환값은 체크된 확인 항목 목록을 돌려주는 함수. */
  function initDeletionNotice(form) {
    var notice = document.getElementById('deletion-notice');
    var subject = form.querySelector('[name="subject"]');
    if (!notice || !subject) return function () { return []; };

    var checks = notice.querySelectorAll('input[type="checkbox"]');
    var labels = notice.querySelectorAll('[data-deletion-service]');
    var message = form.querySelector('[name="message"]');
    var basePlaceholder = message ? (message.getAttribute('placeholder') || '') : '';

    function sync() {
      var service = DELETION_SUBJECTS[subject.value] || '';
      var on = !!service;

      notice.hidden = !on;
      for (var i = 0; i < checks.length; i++) {
        checks[i].required = on;
        checks[i].disabled = !on;
        if (!on) checks[i].checked = false;
      }
      for (var j = 0; j < labels.length; j++) {
        labels[j].textContent = service || '서비스';
      }
      if (message) {
        message.setAttribute('placeholder', on ? DELETION_PLACEHOLDER : basePlaceholder);
      }
    }

    subject.addEventListener('change', sync);
    sync();

    return function collect() {
      if (notice.hidden) return [];
      var acks = [];
      for (var i = 0; i < checks.length; i++) {
        if (checks[i].checked) acks.push(checks[i].getAttribute('data-ack') || '확인');
      }
      return acks;
    };
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var status = document.getElementById('form-status');
    var collectDeletionAcks = initDeletionNotice(form);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var to = form.getAttribute('data-mailto') || '';
      var subject = '[홈페이지 문의] ' + (data.get('subject') || '문의') +
        ' - ' + (data.get('name') || '');

      var body = [
        '■ 문의 유형 : ' + (data.get('subject') || ''),
        '■ 이름      : ' + (data.get('name') || ''),
        '■ 회사/소속 : ' + (data.get('company') || '-'),
        '■ 이메일    : ' + (data.get('email') || ''),
        '■ 연락처    : ' + (data.get('phone') || '-'),
        '',
        '■ 문의 내용',
        String(data.get('message') || '')
      ];

      var acks = collectDeletionAcks();
      if (acks.length) {
        body.push('', '■ 삭제 요청 확인 사항 (모두 동의)');
        for (var i = 0; i < acks.length; i++) body.push('- ' + acks[i]);
      }
      body = body.join('\n');

      window.location.href = 'mailto:' + to +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      if (status) {
        status.hidden = false;
        status.textContent =
          '메일 작성 창을 열었습니다. 창이 열리지 않으면 ' + to + ' 로 직접 보내주세요.';
      }
    });
  }

  /* ---------- 8. 하위메뉴 앵커로 스크롤 ----------
     상단 메뉴의 하위메뉴는 'about.html#values' 처럼 다른 페이지의 섹션을 가리킨다.
     그런 주소로 들어오면 브라우저가 로드 중에 한 번 스크롤하는데, 그 시점에는
     위쪽 이미지와 지연 스크립트가 아직 자리를 잡지 않아 엉뚱한 위치에 멈추거나
     아예 맨 위에 머무는 일이 있다. 그래서 로드가 끝난 뒤 한 번 더 맞춘다.
     scrollIntoView 는 CSS 의 scroll-padding-top(헤더 높이 + 16px)을 따르므로
     섹션 제목이 고정 헤더에 가리지 않는다. */
  function initHashScroll() {
    var hash = location.hash;
    if (!hash || hash.length < 2) return;

    var target;
    try {
      target = document.querySelector(hash);
    } catch (e) {
      return; // 선택자로 쓸 수 없는 해시(#1 등)는 무시
    }
    if (!target) return;

    /* 첫 진입은 애니메이션 없이 바로 그 자리에 있어야 한다.
       scrollIntoView 의 behavior:'auto' 는 "즉시"가 아니라 "CSS 값을 따른다"는 뜻이라
       html 의 scroll-behavior:smooth 가 그대로 걸린다. 그래서 스크롤하는 동안만
       smooth 를 끄고 위치를 직접 계산해 옮긴다(scroll-padding-top = 헤더 높이 + 16px). */
    function settle() {
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';

      var pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - pad;
      window.scrollTo(0, Math.max(0, top));

      root.style.scrollBehavior = prev;
    }

    settle();
    // 이미지가 늦게 자리를 잡으면 위치가 밀리므로 로드가 끝난 뒤 한 번 더 맞춘다.
    window.addEventListener('load', function () {
      settle();
      window.setTimeout(settle, 0);
    });
  }

  /* ---------- 앱 스크린샷 갤러리 ----------
     <div class="shots" data-shots>
       <button data-shots-prev> <button data-shots-next>
       <ul class="shots__track"> … <button class="shot" data-full="…"><img alt="…"></button> …
     이전/다음 버튼은 트랙을 한 화면 가까이 넘기고, 스크린샷을 누르면 라이트박스로 키웁니다. */
  function initShots() {
    var galleries = document.querySelectorAll('[data-shots]');
    Array.prototype.forEach.call(galleries, function (g) {
      var track = g.querySelector('.shots__track');
      var prev = g.querySelector('[data-shots-prev]');
      var next = g.querySelector('[data-shots-next]');
      if (!track) return;

      function sync() {
        var max = track.scrollWidth - track.clientWidth - 2;
        if (prev) prev.disabled = track.scrollLeft <= 2;
        if (next) next.disabled = track.scrollLeft >= max;
      }
      function go(dir) {
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (prev) prev.addEventListener('click', function () { go(-1); });
      if (next) next.addEventListener('click', function () { go(1); });
      track.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });

    var shots = Array.prototype.slice.call(document.querySelectorAll('.shot[data-full]'));
    if (!shots.length || typeof HTMLDialogElement !== 'function') return;

    var box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', '앱 화면 크게 보기');
    box.innerHTML =
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="닫기">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
      '<img class="lightbox__img" alt="">' +
      '<div class="lightbox__bar">' +
        '<button class="lightbox__btn" type="button" data-lb="-1" aria-label="이전 화면">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
        '<span class="lightbox__count" aria-live="polite"></span>' +
        '<button class="lightbox__btn" type="button" data-lb="1" aria-label="다음 화면">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>' +
      '</div>';
    document.body.appendChild(box);

    var img = box.querySelector('.lightbox__img');
    var count = box.querySelector('.lightbox__count');
    var bar = box.querySelector('.lightbox__bar');
    var list = shots;
    var idx = 0;

    function show(i) {
      idx = (i + list.length) % list.length;
      var s = list[idx];
      var thumb = s.querySelector('img');
      img.src = s.getAttribute('data-full');
      img.alt = thumb ? thumb.alt : '';
      count.textContent = (idx + 1) + ' / ' + list.length;
      bar.style.visibility = list.length > 1 ? 'visible' : 'hidden';
    }

    shots.forEach(function (s) {
      s.addEventListener('click', function () {
        // 같은 갤러리 안에서만 넘긴다 (페이지에 갤러리가 둘 이상일 수 있음)
        var scope = s.closest('[data-shots]') || s.closest('[data-shot-group]') || document;
        list = Array.prototype.slice.call(scope.querySelectorAll('.shot[data-full]'));
        show(list.indexOf(s));
        box.showModal();
      });
    });
    box.querySelector('.lightbox__close').addEventListener('click', function () { box.close(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-lb]'), function (b) {
      b.addEventListener('click', function () { show(idx + Number(b.getAttribute('data-lb'))); });
    });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------- 초기화 ---------- */
  function boot() {
    initHeader();
    initDrawer();
    initActiveNav();
    initReveal();
    initCounters();
    initYear();
    initComingSoon();
    initShots();
    initContactForm();
    initHashScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
