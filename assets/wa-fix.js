/* Corrigeert het WhatsApp-nummer uit site.js (daar nog het vaste nummer als placeholder) naar het juiste mobiele nummer. */
(function () {
  var OLD = '903525031905', NEW = '905303075815';
  function fix(a) { if (a && a.href && a.href.indexOf(OLD) > -1) a.href = a.href.split(OLD).join(NEW); }
  function all() { document.querySelectorAll('a[href*="' + OLD + '"]').forEach(fix); }
  document.addEventListener('click', function (e) { fix(e.target.closest && e.target.closest('a')); }, true);
  document.addEventListener('DOMContentLoaded', all); window.addEventListener('load', all); setTimeout(all, 1500);
})();
