// Sayfa açılışlarını ve link/düğme tıklamalarını sayar. IP, isim ya da kişisel bilgi göndermez.
// Yeni sayfaya eklemek için </body> üstüne: <script src="/sayac.js" defer></script>
(function () {
  var yer = 'https://retropik.usbektas.workers.dev/say', depo = null, gorulen = {};
  try { depo = window.localStorage; gorulen = JSON.parse(depo.getItem('sayac') || '{}') || {}; } catch (e) {}
  // Kendi cihazını saydırmamak için bir kere ?sayma=1 ile aç, geri almak için ?sayma=0
  var q = /[?&]sayma=([01])/.exec(location.search);
  try { if (q) { if (q[1] === '1') depo.setItem('sayma', '1'); else depo.removeItem('sayma'); } if (depo.getItem('sayma')) return; } catch (e) {}
  if (!navigator.sendBeacon || location.hostname !== 'umutserkan.com') return;

  function duz(p) { p = p.replace(/index\.html$/, ''); return /\/$|\.\w+$/.test(p) ? p : p + '/'; }
  var sayfa = duz(location.pathname);

  function yolla(hedef) {
    var k = sayfa + '|' + hedef, ilk = gorulen[k] ? 0 : 1;
    gorulen[k] = 1;
    try { depo.setItem('sayac', JSON.stringify(gorulen)); } catch (e) {}
    try { navigator.sendBeacon(yer, JSON.stringify({ s: sayfa, h: hedef, t: document.title.slice(0, 120), i: ilk })); } catch (e) {}
  }
  function yazi(el) {
    var r = el.querySelector('img[alt]');
    var t = el.getAttribute('data-sayac') || el.getAttribute('aria-label') || el.textContent || (r && r.alt) || el.id || 'Adsız';
    return t.replace(/\s+/g, ' ').replace(/^[^0-9A-Za-zÇĞİÖŞÜçğıöşü@]+|[\s→]+$/g, '').slice(0, 60) || 'Adsız';
  }
  function ad(el) {
    if (el.tagName === 'A' && el.href && !el.getAttribute('data-sayac')) {
      if (/(^|\.)(instagram\.com|ig\.me)$/.test(el.hostname)) return 'Instagram';
      if (/(^|\.)tiktok\.com$/.test(el.hostname)) return 'TikTok';
      if (el.hostname === location.hostname && !el.hash && !/\.\w+$/.test(el.pathname)) return duz(el.pathname);
    }
    return yazi(el);
  }
  // Düğme yazısı basınca değişebiliyor ("Kopyalandı"), ilk halini aklında tut
  var hepsi = document.querySelectorAll('a,button'), i;
  for (i = 0; i < hepsi.length; i++) hepsi[i]._sayac = ad(hepsi[i]);

  function bas(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var el = e.target;
    while (el && el.tagName !== 'A' && el.tagName !== 'BUTTON') el = el.parentElement;
    if (el) yolla(el._sayac || ad(el));
  }
  document.addEventListener('click', bas, true);
  document.addEventListener('auxclick', bas, true);
  yolla('');
})();
