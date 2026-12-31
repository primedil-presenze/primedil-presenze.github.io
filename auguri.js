/* Auguri di buon anno: si vedono solo l'1/1/2027 (ora di Roma), poi spariscono da soli.
 * File a parte: non tocca timbrature, QR o dati. Se si rompe, l'app funziona lo stesso. */
(function () {
  'use strict';
  var GIORNO = '2027-01-01';
  function oggi() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }
  var box = null, audio = null, anima = 0, nascosta = 0;
  var fermo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function occupata() { // sta usando la fotocamera per il QR
    var s = document.getElementById('scan');
    return !!(s && !s.hidden);
  }

  /* Melodia tradizionale di Capodanno (Auld Lang Syne), suonata dal telefono */
  function musica() {
    if (audio) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
    if (audio.resume) audio.resume();
    var N = { C: 261.63, D: 293.66, F: 349.23, G: 392, A: 440, c: 523.25, d: 587.33 };
    var m = 'C1 F1.5 F.5 F1 A1 G1.5 F.5 G1 A1 F1.5 F.5 A1 c1 d3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F3'.split(' ');
    var t = audio.currentTime + 0.1, b = 0.42;
    var vol = audio.createGain(); vol.gain.value = 0.5; vol.connect(audio.destination);
    m.forEach(function (x) {
      var f = N[x[0]], d = parseFloat(x.slice(1)) * b;
      [[1, 'triangle', 0.6], [2, 'sine', 0.25]].forEach(function (v) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = v[1]; o.frequency.value = f * 2 * v[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v[2], t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.98);
        o.connect(g); g.connect(vol); o.start(t); o.stop(t + d);
      });
      t += d;
    });
  }
  function zitto() { if (audio) { try { audio.close(); } catch (e) {} audio = null; } }

  function chiudi() {
    cancelAnimationFrame(anima); zitto();
    if (box) { box.remove(); box = null; }
  }

  function fuochi(c) {
    var x = c.getContext('2d'), P = [], W, H, dpr = Math.min(2, window.devicePixelRatio || 1), ultimo = 0;
    var col = ['#ffd93b', '#ff4d6d', '#38e1ff', '#7cff6b', '#ff9f1c', '#e58bff', '#ffffff'];
    function misura() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    misura(); window.addEventListener('resize', function () { if (box) misura(); });
    function scoppio() {
      var cx = W * (0.1 + Math.random() * 0.8), cy = H * (0.06 + Math.random() * 0.5), k = col[Math.random() * col.length | 0];
      for (var i = 0; i < 46; i++) {
        var a = Math.PI * 2 * i / 46, v = 1.4 + Math.random() * 3;
        P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < .25 ? '#fff' : k });
      }
    }
    function giro(t) {
      if (!box) return;
      if (t - ultimo > 520) { scoppio(); ultimo = t; }
      x.clearRect(0, 0, W, H);
      P = P.filter(function (p) { return p.l > 0; });
      P.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.vx *= 0.985; p.vy *= 0.985; p.l -= 0.013;
        x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.c;
        x.beginPath(); x.arc(p.x, p.y, 2.6, 0, 7); x.fill();
      });
      x.globalAlpha = 1;
      anima = requestAnimationFrame(giro);
    }
    if (fermo) { for (var i = 0; i < 5; i++) scoppio(); P.forEach(function (p) { x.fillStyle = p.c; x.beginPath(); x.arc(p.x + p.vx * 22, p.y + p.vy * 22, 2.6, 0, 7); x.fill(); }); }
    else anima = requestAnimationFrame(giro);
  }

  function mostra() {
    if (box || oggi() !== GIORNO || occupata()) return;
    box = document.createElement('div');
    box.id = 'auguri';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Auguri di buon anno');
    box.innerHTML = '<style>' +
      '#auguri{position:fixed;inset:0;z-index:9999;overflow:auto;background:linear-gradient(160deg,#3a0ca3 0%,#b5179e 48%,#f3722c 100%);color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;text-align:center}' +
      '#auguri canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}' +
      '#auguri .d{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:min(3.2vh,26px);padding:calc(20px + env(safe-area-inset-top,0px)) 18px calc(20px + env(safe-area-inset-bottom,0px))}' +
      '#auguri .e{font-size:min(15vw,11vh,96px);line-height:1}' +
      '#auguri .a{font-size:min(29vw,20vh,220px);line-height:.95;font-weight:900;color:#ffe14d;letter-spacing:-.03em;text-shadow:0 5px 0 #7a0c5e,0 12px 30px rgba(0,0,0,.4)}' +
      '#auguri .t{font-size:min(11.2vw,7.4vh,78px);line-height:1.08;font-weight:900;margin:0;max-width:12em;text-wrap:balance;text-shadow:0 3px 10px rgba(0,0,0,.45)}' +
      '#auguri button{font:inherit;font-weight:800;border:0;border-radius:18px;width:100%;max-width:420px;padding:18px 14px;font-size:22px;cursor:pointer}' +
      '#auguri .m{background:#ffe14d;color:#3a0ca3;box-shadow:0 5px 0 rgba(0,0,0,.3)}' +
      '#auguri .x{background:#fff;color:#3a0ca3;box-shadow:0 5px 0 rgba(0,0,0,.3)}' +
      '#auguri button:focus-visible{outline:4px solid #38e1ff;outline-offset:3px}' +
      (fermo ? '' : '#auguri .a{animation:aug 1.5s ease-in-out infinite}@keyframes aug{50%{transform:scale(1.06)}}') +
      '</style><canvas aria-hidden="true"></canvas><div class="d"><div class="e" aria-hidden="true">🎉🥂🎆</div><div class="a">2027</div>' +
      '<h1 class="t">Auguri di buon anno a tutti voi ragazzi!</h1>' +
      '<button type="button" class="m">🎵 Fai suonare gli auguri</button><button type="button" class="x">Vai all’app</button></div>';
    document.body.appendChild(box);
    fuochi(box.querySelector('canvas'));
    box.querySelector('.x').onclick = function (e) { e.stopPropagation(); chiudi(); };
    box.querySelector('.m').onclick = function (e) { e.stopPropagation(); zitto(); suona(); };
    box.onclick = suona; // basta un tocco in qualsiasi punto
  }
  function suona() {
    try { musica(); } catch (e) {}
    if (navigator.vibrate) try { navigator.vibrate([200, 100, 200, 100, 500]); } catch (e) {}
  }

  try {
    mostra();
    setInterval(function () { if (box && oggi() !== GIORNO) chiudi(); }, 20000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { nascosta = Date.now(); zitto(); }
      else if (nascosta && Date.now() - nascosta > 120000) mostra();
    });
  } catch (e) { chiudi(); }
})();
