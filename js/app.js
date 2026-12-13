/**
 * App shell, Android Bottom Navigation, "More" Sheet & Hash Router
 * for Suhagan Jewellers v3 (Android Mobile / PWA version).
 */
(function (global) {
  'use strict';

  var S = global.SuhaganStore;
  var UI = global.SuhaganUI;
  var PM = global.SuhaganPagesMain;
  var PO = global.SuhaganPagesOps;
  var icon = global.SuhaganIcon;

  var NAV = [
    { group: 'Overview', items: [{ path: '/', label: 'Dashboard', icon: 'dashboard', exact: true }] },
    {
      group: 'Operations',
      items: [
        { path: '/creditors', label: 'Creditors', icon: 'users' },
        { path: '/goods-received', label: 'Goods Received', icon: 'packagePlus' },
        { path: '/rate-cutting', label: 'Rate Cutting', icon: 'scissors' },
        { path: '/settlements', label: 'Payments & Settlements', icon: 'arrowLeftRight' },
      ],
    },
    {
      group: 'Accounts',
      items: [
        { path: '/ledger', label: 'Transaction Ledger', icon: 'bookOpen' },
        { path: '/reports', label: 'Reports', icon: 'barChart' },
      ],
    },
    { group: 'System', items: [{ path: '/settings', label: 'Settings', icon: 'settings' }] },
  ];

  var BOTTOM_TABS = [
    { path: '/', label: 'Home', icon: 'dashboard', exact: true },
    { path: '/goods-received', label: 'Goods', icon: 'packagePlus' },
    { path: '/rate-cutting', label: 'Rate Cut', icon: 'scissors' },
    { path: '/creditors', label: 'Creditors', icon: 'users' },
    { path: '__more__', label: 'More', icon: 'more' },
  ];

  var MORE_ITEMS = [
    { path: '/settlements', label: 'Payments & Settlements', icon: 'arrowLeftRight' },
    { path: '/ledger', label: 'Transaction Ledger', icon: 'bookOpen' },
    { path: '/reports', label: 'Reports', icon: 'barChart' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ];

  var TITLES = [
    [/^\/$/, 'Dashboard'],
    [/^\/creditors/, 'Creditors'],
    [/^\/goods-received/, 'Goods Received'],
    [/^\/rate-cutting/, 'Rate Cutting'],
    [/^\/settlements/, 'Payments & Settlements'],
    [/^\/ledger/, 'Transaction Ledger'],
    [/^\/reports/, 'Reports'],
    [/^\/settings/, 'Settings'],
  ];

  var resizeHandlers = [];
  global.addEventListener('resize', function () {
    resizeHandlers.forEach(function (fn) { fn(); });
  });

  function parseRoute() {
    var raw = global.location.hash || '#/';
    if (raw.charAt(0) === '#') raw = raw.slice(1);
    if (!raw || raw.charAt(0) !== '/') raw = '/' + raw;
    var qIdx = raw.indexOf('?');
    var path = qIdx === -1 ? raw : raw.slice(0, qIdx);
    var search = qIdx === -1 ? '' : raw.slice(qIdx + 1);
    if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
    return { path: path, params: new URLSearchParams(search) };
  }

  function buildChrome() {
    var navEl = document.getElementById('sidebar-nav');
    navEl.innerHTML = NAV.map(function (g) {
      return (
        '<nav class="nav-group" aria-label="' + g.group + '">' +
          '<div class="nav-label">' + g.group + '</div>' +
          g.items.map(function (it) {
            return '<a class="nav-link" href="#' + it.path + '" data-nav-path="' + it.path + '"' + (it.exact ? ' data-nav-exact="1"' : '') + '>' +
              icon(it.icon, 17) + ' ' + it.label + '</a>';
          }).join('') +
        '</nav>'
      );
    }).join('');

    document.getElementById('bottom-nav').innerHTML = BOTTOM_TABS.map(function (t) {
      if (t.path === '__more__') {
        return '<button type="button" class="bnav-btn" data-bnav-more aria-label="More menu">' +
          icon(t.icon, 20) + '<span>' + t.label + '</span></button>';
      }
      return '<a class="bnav-btn" href="#' + t.path + '" data-bnav-path="' + t.path + '"' + (t.exact ? ' data-bnav-exact="1"' : '') + '>' +
        icon(t.icon, 20) + '<span>' + t.label + '</span></a>';
    }).join('');

    document.getElementById('more-sheet-list').innerHTML = MORE_ITEMS.map(function (it) {
      return '<a class="sheet-item" href="#' + it.path + '" data-sheet-path="' + it.path + '">' +
        icon(it.icon, 19) + ' <span>' + it.label + '</span></a>';
    }).join('');

    document.getElementById('sidebar-foot-icon').innerHTML = icon('fileText', 12);
    document.getElementById('menu-btn').innerHTML = icon('menu', 18);
    document.getElementById('top-cal-icon').innerHTML = icon('calendarDays', 15);
    document.getElementById('more-close-btn').innerHTML = icon('x', 18);
  }

  function updateShellBrand() {
    var settings = S.getSettings();
    var biz = settings.businessName || 'Suhagan Jewellers';
    var sub = settings.tagline || 'Bullion & Creditor Ledger';
    var owner = settings.ownerName || 'Owner';
    var initials = owner.split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase() || 'O';

    document.getElementById('brand-name').textContent = biz;
    document.getElementById('brand-sub').textContent = sub;
    document.getElementById('top-biz').textContent = biz;
    document.getElementById('sheet-biz').textContent = biz;
    document.getElementById('sheet-sub').textContent = sub;
    document.getElementById('top-owner').textContent = owner;
    document.getElementById('top-initials').textContent = initials;
    document.getElementById('top-date').textContent = new Date().toLocaleDateString('en-IN', {
      weekday: 'long', day: '2-digit', month: 'short', year: 'numeric',
    });
    document.title = biz;
  }

  function setDrawerOpen(open) {
    document.getElementById('sidebar').classList.toggle('open', open);
    document.getElementById('drawer-backdrop').style.display = open ? 'grid' : 'none';
  }

  function setMoreSheetOpen(open) {
    document.getElementById('more-sheet-overlay').classList.toggle('hidden', !open);
  }

  function isMatch(path, target, exact) {
    return exact ? path === target : (path === target || path.indexOf(target + '/') === 0);
  }

  function renderCurrentRoute() {
    resizeHandlers = [];
    setDrawerOpen(false);
    setMoreSheetOpen(false);
    updateShellBrand();

    var r = parseRoute();
    var titleMatch = TITLES.find(function (t) { return t[0].test(r.path); });
    document.getElementById('top-page').textContent = ' / ' + (titleMatch ? titleMatch[1] : '');

    document.querySelectorAll('[data-nav-path]').forEach(function (a) {
      var p = a.getAttribute('data-nav-path');
      var exact = a.getAttribute('data-nav-exact') === '1';
      a.classList.toggle('active', isMatch(r.path, p, exact));
    });

    document.querySelectorAll('[data-bnav-path]').forEach(function (a) {
      var p = a.getAttribute('data-bnav-path');
      var exact = a.getAttribute('data-bnav-exact') === '1';
      a.classList.toggle('active', isMatch(r.path, p, exact));
    });

    var inMore = MORE_ITEMS.some(function (it) { return isMatch(r.path, it.path, false); });
    var moreBtn = document.querySelector('[data-bnav-more]');
    if (moreBtn) moreBtn.classList.toggle('active', inMore);

    document.querySelectorAll('[data-sheet-path]').forEach(function (a) {
      a.classList.toggle('active', isMatch(r.path, a.getAttribute('data-sheet-path'), false));
    });

    var content = document.getElementById('content');
    var ctx = {
      path: r.path,
      params: r.params,
      navigate: function (to) {
        var target = to.charAt(0) === '#' ? to : '#' + to;
        if (global.location.hash === target) renderCurrentRoute();
        else global.location.hash = target;
      },
      rerender: renderCurrentRoute,
      updateShellBrand: updateShellBrand,
      onResize: function (fn) { resizeHandlers.push(fn); },
    };

    var crDetail = r.path.match(/^\/creditors\/(\d+)$/);
    if (r.path === '/') PM.renderDashboard(content, ctx);
    else if (r.path === '/creditors') PM.renderCreditors(content, ctx);
    else if (crDetail) PM.renderCreditorDetail(content, ctx, Number(crDetail[1]));
    else if (r.path === '/goods-received') PM.renderGoodsReceived(content, ctx);
    else if (r.path === '/goods-received/new') PM.renderGoodsReceivedNew(content, ctx);
    else if (r.path === '/rate-cutting') PO.renderRateCutting(content, ctx);
    else if (r.path === '/settlements') PO.renderSettlements(content, ctx);
    else if (r.path === '/ledger') PO.renderLedger(content, ctx);
    else if (r.path === '/reports') PO.renderReports(content, ctx);
    else if (r.path === '/settings') PO.renderSettings(content, ctx);
    else content.innerHTML = UI.emptyHtml('Page not found');

    global.scrollTo(0, 0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildChrome();
    document.getElementById('menu-btn').addEventListener('click', function () { setDrawerOpen(true); });
    document.getElementById('drawer-backdrop').addEventListener('click', function () { setDrawerOpen(false); });
    document.querySelector('[data-bnav-more]').addEventListener('click', function () { setMoreSheetOpen(true); });
    document.getElementById('more-close-btn').addEventListener('click', function () { setMoreSheetOpen(false); });
    document.getElementById('more-sheet-overlay').addEventListener('mousedown', function (e) {
      if (e.target === document.getElementById('more-sheet-overlay')) setMoreSheetOpen(false);
    });

    if (!global.location.hash) {
      try { history.replaceState(null, '', '#/'); } catch (_e) { global.location.hash = '#/'; }
    }
    global.addEventListener('hashchange', renderCurrentRoute);
    renderCurrentRoute();

    // Register PWA Service Worker on HTTP/HTTPS only (not file://)
    if ('serviceWorker' in navigator && (global.location.protocol === 'https:' || global.location.hostname === 'localhost' || global.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  });
})(window);
