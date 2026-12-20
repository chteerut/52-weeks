/* AI badge — tap toggle + Escape. ~0.6 KB, no dependencies. Spec: spec.md */
(function () {
  function closeAll(except) {
    var open = document.querySelectorAll('.ai-badge[data-open]');
    for (var i = 0; i < open.length; i++) {
      if (open[i] !== except) open[i].removeAttribute('data-open');
    }
  }
  document.addEventListener('click', function (e) {
    var badge = e.target.closest ? e.target.closest('.ai-badge') : null;
    closeAll(badge);
    if (!badge) return;
    e.preventDefault();
    e.stopPropagation();
    badge.removeAttribute('data-dismissed');
    if (badge.hasAttribute('data-open')) badge.removeAttribute('data-open');
    else badge.setAttribute('data-open', '');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeAll(null);
    var badges = document.querySelectorAll('.ai-badge:hover, .ai-badge:focus-visible');
    for (var i = 0; i < badges.length; i++) badges[i].setAttribute('data-dismissed', '');
  });
  function left(e) {
    var b = e.target.closest ? e.target.closest('.ai-badge') : null;
    return b && !(e.relatedTarget && b.contains(e.relatedTarget)) ? b : null;
  }
  document.addEventListener('mouseout', function (e) {
    var b = left(e);
    if (b) b.removeAttribute('data-dismissed');
  });
  document.addEventListener('focusout', function (e) {
    var b = left(e);
    if (b) { b.removeAttribute('data-dismissed'); b.removeAttribute('data-open'); }
  });
})();
