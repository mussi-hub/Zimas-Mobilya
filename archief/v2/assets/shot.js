/* Alleen voor screenshots in het verslag: ?demo=1&order=1&tab=spec&el=.pay-box */
(function () {
  var q = new URLSearchParams(location.search);
  if (!q.get('demo')) return;
  function go() {
    var b = document.querySelector('[data-act="demo"]'); if (b) b.click(); var r = document.querySelector('[data-act="reset"]'); if (r) r.click();
    setTimeout(function () {
      if (q.get('order')) { var o = document.querySelector('[data-order="' + q.get('order') + '"]'); if (o) o.click(); }
      setTimeout(function () {
        if (q.get('tab')) { var t = document.querySelector('[data-tab="' + q.get('tab') + '"]'); if (t) t.click(); }
        setTimeout(function () { var e = q.get('el') && document.querySelector(q.get('el')); if (e) e.scrollIntoView({ block: 'start' }); else scrollTo(0, 0); }, 200);
      }, 200);
    }, 300);
  }
  try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
  if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', function () { setTimeout(go, 300); });
})();
