/* Sizes the Linda's Town frame on the front page to fit its content. */
(function () {
  var f = document.getElementById('townFrame');
  if (!f) return;
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== f.contentWindow) return;
    var h = e.data && Number(e.data.townH);
    if (h > 200 && h < 3000) f.style.height = Math.ceil(h) + 'px';
  });
})();
