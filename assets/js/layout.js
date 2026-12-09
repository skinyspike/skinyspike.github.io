/* =============================================================
   공통 레이아웃 렌더러 — 헤더 · 모바일 드로어
   -------------------------------------------------------------
   site-config.js (WP_SITE) 를 읽어 아래 자리표시자를 채웁니다.

     <div id="site-header"></div>   → 헤더 + 모바일 드로어

   푸터는 여기서 그리지 않습니다. 크롤러가 읽을 수 있도록
   tools/build.mjs 가 각 HTML 에 정적 마크업으로 넣습니다 (<!-- BUILD:FOOTER -->).

   페이지별로 드로어 하단 버튼을 바꾸려면 자리표시자에 속성을 붙입니다.
     <div id="site-header" data-cta="드라이버 가입 문의하기" data-cta-href="contact.html"></div>

   ⚠️ 로드 순서: site-config.js → layout.js → main.js
      (셋 다 defer 로 넣으면 이 순서가 보장됩니다. layout.js 가 만든 DOM 을
       main.js 가 찾아 이벤트를 붙이므로 순서가 바뀌면 메뉴가 동작하지 않습니다.)
   ============================================================= */
(function () {
  'use strict';

  var S = window.WP_SITE;
  if (!S) return;

  var C = S.company;
  /* 사용자가 넣은 값이 마크업으로 새지 않도록 이스케이프한다. */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function logo(extraClass) {
    return '<a class="logo' + (extraClass ? ' ' + extraClass : '') + '" href="index.html" aria-label="' + esc(C.logoKo) + ' 홈">' +
      /* CI 워드마크 — 원본은 assets/img/ci-logo.* (투명 배경, 480×279) */
      '<img class="logo__img" src="assets/img/ci-logo.webp" alt="' + esc(C.logoKo) + ' ' + esc(C.logoEn) + '" width="110" height="64">' +
      '</a>';
  }

  /* 하위메뉴가 있는 상단 메뉴에 붙는 꺾쇠 */
  function caret() {
    return '<svg class="nav__caret" viewBox="0 0 10 6" aria-hidden="true" focusable="false">' +
      '<path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* 하위메뉴 링크의 data-nav.
     main.js 의 현재 페이지 활성화는 data-nav 를 '현재 파일명'과 비교하므로,
     같은 페이지 안의 앵커(about.html#values)에 붙이면 그 페이지의 하위메뉴가
     전부 활성 상태가 된다. 그래서 # 가 없는 '독립 페이지' 항목에만 붙인다. */
  function navAttr(href) {
    return String(href).indexOf('#') === -1 ? ' data-nav="' + esc(href) + '"' : '';
  }

  /* ---------- 헤더 + 드로어 ---------- */
  function renderHeader(mount) {
    var ctaLabel = mount.getAttribute('data-cta') || S.drawerCta.label;
    var ctaHref = mount.getAttribute('data-cta-href') || S.drawerCta.href;

    var navLinks = S.nav.map(function (n, i) {
      var subs = n.sections || [];
      if (!subs.length) {
        return '<div class="nav__item">' +
          '<a class="nav__link" data-nav="' + esc(n.href) + '" href="' + esc(n.href) + '">' + esc(n.label) + '</a>' +
          '</div>';
      }
      var panelId = 'subnav-' + i;
      return '<div class="nav__item nav__item--has-sub">' +
        '<a class="nav__link nav__link--parent" data-nav="' + esc(n.href) + '" href="' + esc(n.href) + '"' +
          ' aria-describedby="' + panelId + '">' +
          esc(n.label) + caret() +
        '</a>' +
        '<div class="subnav" id="' + panelId + '">' +
          '<div class="subnav__inner">' +
            subs.map(function (s) {
              return '<a class="subnav__link"' + navAttr(s.href) + ' href="' + esc(s.href) + '">' + esc(s.label) + '</a>';
            }).join('') +
          '</div>' +
        '</div>' +
        '</div>';
    }).join('');

    var drawerLinks = S.nav.map(function (n) {
      var html = '<a class="drawer__link" data-nav="' + esc(n.href) + '" href="' + esc(n.href) + '">' + esc(n.label) + '</a>';
      var subs = n.sections || [];
      if (subs.length) {
        html += '<div class="drawer__sub">' +
          subs.map(function (s) {
            return '<a class="drawer__sublink"' + navAttr(s.href) + ' href="' + esc(s.href) + '">' + esc(s.label) + '</a>';
          }).join('') +
          '</div>';
      }
      return html;
    }).concat([
      '<a class="drawer__link" data-nav="' + esc(S.headerCta.href) + '" href="' + esc(S.headerCta.href) + '">' +
        esc(S.headerCta.label) + '</a>'
    ]).join('');

    mount.innerHTML =
      '<header class="header">' +
        '<div class="container header__inner">' +
          logo() +
          '<nav class="nav" aria-label="주요 메뉴">' + navLinks + '</nav>' +
          '<div class="header__actions">' +
            '<a class="btn btn--primary btn--sm" href="' + esc(S.headerCta.href) + '">' + esc(S.headerCta.label) + '</a>' +
            '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="drawer" aria-label="메뉴 열기">' +
              '<span class="nav-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="drawer" id="drawer" aria-hidden="true">' +
        '<nav aria-label="모바일 메뉴">' + drawerLinks + '</nav>' +
        '<div class="drawer__cta">' +
          '<a class="btn btn--primary btn--block btn--lg" href="' + esc(ctaHref) + '">' + esc(ctaLabel) + '</a>' +
        '</div>' +
      '</div>';
  }

  var header = document.getElementById('site-header');
  if (header) renderHeader(header);
})();
