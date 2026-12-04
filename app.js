(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cl = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var eo = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var burger = $('.burger'), menu = $('#menu');
  if (burger) burger.addEventListener('click', function () {
    var a = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!a)); menu.classList.toggle('abierto', !a);
  });
  var cab = $('.cab');
  function onCab() { cab.classList.toggle('sol', scrollY > 30); }
  addEventListener('scroll', onCab, { passive: true }); onCab();

  function prog(el) { var r = el.getBoundingClientRect(); return cl(-r.top / ((el.offsetHeight - innerHeight) || 1), 0, 1); }
  var tareas = [];

  // HERO · el ramillete: las fotos flotan alrededor del nombre y al bajar se juntan en abanico, como un ramo
  var rm = $('[data-rm]');
  if (rm) {
    var cartas = $$('.rc', rm), tit = $('[data-rm-t]', rm), lazo = $('[data-rm-lazo]', rm), caja = $('[data-rm-cartas]', rm);
    // posición suelta (centro de la foto) en vw / vh, giro y escala
    var SD = [[-37, -18, -12, .6], [-18, -27, 7, .5], [-40, 22, 9, .56], [-20, 31, -6, .5], [0, 34, 3, .46], [19, -28, -8, .5], [37, -15, 11, .6], [21, 31, 8, .5], [40, 24, -9, .56]];
    var SM = [null, [-29, -26, -10, .42], [-31, 22, 8, .44], [-12, 34, -5, .4], [2, -36, 3, .36], [28, -25, 9, .42], [31, 21, -8, .44], [14, 35, 6, .4], null];
    requestAnimationFrame(function () { rm.classList.add('listo'); });
    tareas.push(function () {
      var r0 = rm.getBoundingClientRect(); if (r0.bottom < 0) return;
      var p = reduce ? 1 : prog(rm), w = innerWidth, h = innerHeight, mov = w < 760;
      var ch = cartas[4].offsetHeight || h * .46;
      var vis = cartas.filter(function (c, i) { return mov ? (i > 0 && i < 8) : true; }), m = vis.length, mid = (m - 1) / 2;
      var paso = mov ? 21 : Math.min(17, 136 / (m - 1));
      var alto = mov ? Math.min(h * .4, w * .82) : h * .68, fsc = alto / ch;
      var piv = alto - h * (mov ? .23 : .17);
      vis.forEach(function (c, j) {
        var i = +c.dataset.i, S = (mov ? SM : SD)[i];
        var d = Math.abs(j - mid) / mid; // las de fuera llegan antes
        var t = eio(cl((p - .04 - (1 - d) * .12) / .5, 0, 1));
        var sx = S[0] * w / 100, sy = S[1] * h / 100 + ch * S[3] / 2, sr = S[2], ss = S[3];
        var fr = (j - mid) * paso, fy = piv;
        c.style.setProperty('--x', (sx * (1 - t)).toFixed(1) + 'px');
        c.style.setProperty('--y', (sy + (fy - sy) * t).toFixed(1) + 'px');
        c.style.setProperty('--r', (sr + (fr - sr) * t).toFixed(2) + 'deg');
        c.style.setProperty('--s', (ss + (fsc - ss) * t).toFixed(3));
        c.style.zIndex = t > .5 ? String(20 - Math.round(Math.abs(j - mid) * 2)) : String(j);
      });
      var k = eio(cl(p / .5, 0, 1));
      tit.style.setProperty('--ty', (-k * h * (mov ? .3 : .315)).toFixed(1) + 'px');
      tit.style.setProperty('--ts', (1 - k * (mov ? .42 : .52)).toFixed(3));
      var q = eo(cl((p - .62) / .25, 0, 1));
      lazo.style.setProperty('--lo', q.toFixed(3)); lazo.style.setProperty('--pe', q > .5 ? 'auto' : 'none');
    });
  }

  // Bodas: las fotos suben una sobre otra mientras cambia la lista
  $$('[data-es]').forEach(function (es) {
    var fs = $$('.es-f', es), li = $$('.es-l li', es), num = $('[data-es-num]', es), n = fs.length;
    if (reduce) { li[0].classList.add('on'); return; }
    tareas.push(function () {
      var r0 = es.getBoundingClientRect(); if (r0.bottom < 0 || r0.top > innerHeight) return;
      var p = prog(es) * (n - .35), act = 0;
      fs.forEach(function (f, k) {
        var t = k === 0 ? 1 : eio(cl(p - k + .5, 0, 1));
        if (t > .5) act = k;
        f.style.setProperty('--fy', ((1 - t) * 100).toFixed(2) + '%');
        var u = cl(p - k + .5, 0, 2);
        f.style.setProperty('--fs', (1.14 - .1 * Math.min(1, u)).toFixed(3));
      });
      li.forEach(function (l, k) { l.classList.toggle('on', k === act); });
      num.textContent = act + 1;
    });
  });

  // parallax de cabecera
  $$('[data-parallax]').forEach(function (el) {
    if (reduce) return;
    tareas.push(function () { var r = el.parentNode.getBoundingClientRect(); if (r.bottom < 0) return; el.style.transform = 'translate3d(0,' + (-r.top * .15).toFixed(1) + 'px,0)'; });
  });

  var pend = false;
  function tick() { pend = false; tareas.forEach(function (f) { f(); }); }
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir); tick();

  // galería: filtros + ampliar
  var gal = $('[data-gal]');
  if (gal) {
    var bs = $$('.filtros button'), fig = $$('.gf', gal);
    function filtra(k) {
      bs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === k)); });
      fig.forEach(function (f) { f.hidden = !(k === 'todo' || f.dataset.c === k); });
    }
    bs.forEach(function (b) { b.addEventListener('click', function () { filtra(b.dataset.f); }); });
    var h0 = location.hash.slice(1); if (bs.some(function (b) { return b.dataset.f === h0; })) filtra(h0);
    var dlg = $('[data-caja]'), di = $('[data-caja-img]'), dt = $('[data-caja-t]');
    fig.forEach(function (f) {
      $('.gf-b', f).addEventListener('click', function () {
        var im = $('img', f); di.src = im.currentSrc.replace('-800.webp', '-1600.webp'); di.alt = im.alt; dt.textContent = im.alt;
        if (dlg.showModal) dlg.showModal();
      });
    });
    $('[data-caja-x]').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // horario
  var H = {}; try { H = JSON.parse($('#hor-datos').textContent); } catch (e) {}
  var ahora = new Date(), dia = ahora.getDay(), min = ahora.getHours() * 60 + ahora.getMinutes();
  $$('.hor li').forEach(function (li) { if (+li.dataset.dia === dia) li.classList.add('hoy'); });
  function hhmm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  $$('[data-estado]').forEach(function (e) {
    var tr = H[dia] || [], abierto = tr.filter(function (x) { return min >= x[0] && min < x[1]; })[0], b = $('b', e), txt;
    if (abierto) { e.classList.add('abierto'); txt = 'Abierto ahora · hasta las ' + hhmm(abierto[1]); }
    else {
      e.classList.add('cerrado');
      var luego = tr.filter(function (x) { return x[0] > min; })[0];
      if (luego) txt = 'Cerrado · abrimos hoy a las ' + hhmm(luego[0]);
      else { var nom = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
        for (var k = 1; k <= 7; k++) { var dd = (dia + k) % 7; if ((H[dd] || []).length) { txt = 'Cerrado · abrimos ' + (k === 1 ? 'mañana' : nom[dd]) + ' a las ' + hhmm(H[dd][0][0]); break; } } }
    }
    if (b && txt) b.textContent = txt;
  });

  // encargo
  var form = $('[data-form]');
  if (form) {
    var q = new URLSearchParams(location.search), mapa = { boda: 'Boda o evento (presupuesto)', centro: 'Centro de flores', corona: 'Corona', sombrerera: 'Sombrerera o cesta' };
    if (mapa[q.get('tipo')]) { var r0 = form.querySelector('input[name=tipo][value="' + mapa[q.get('tipo')] + '"]'); if (r0) r0.checked = true; }
    var inDia = $('[data-dia]', form);
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    var hoy = new Date(); inDia.min = iso(hoy);
    var fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    $('[data-r=ahora]').textContent = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(hoy) + ' ' + ('0' + hoy.getHours()).slice(-2) + ':' + ('0' + hoy.getMinutes()).slice(-2);
    function val(n) { var c = form.querySelector('input[type=radio][name=' + n + ']:checked'); if (c) return c.value; var el = form.elements[n]; return el && el.value ? el.value.trim() : ''; }
    function fecha() { if (!inDia.value) return null; var p = inDia.value.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function pinta() {
      ['tipo', 'tono', 'tam', 'franja', 'nombre', 'tel', 'ocasion', 'presu'].forEach(function (n) {
        var e = $('[data-r=' + n + ']'); if (!e) return; var v = val(n);
        if (n === 'presu' && v && !/€/.test(v)) v += ' €';
        e.textContent = v || (n === 'nombre' || n === 'tel' ? '—' : '');
      });
      var f = fecha(); $('[data-r=dia]').textContent = f ? fmt.format(f) : 'Elige día';
      ['ocasion', 'tarjeta', 'presu'].forEach(function (n) { var fl = $('[data-r-fila=' + n + ']'); if (fl) fl.hidden = !val(n); });
      var sel = form.querySelector('select[name=franja]');
      if (f) { sel.options[1].disabled = f.getDay() === 6; if (f.getDay() === 6) sel.value = 'Por la mañana'; }
    }
    form.addEventListener('input', pinta); form.addEventListener('change', pinta); pinta();
    var err = $('[data-error]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = fecha(), m = '';
      if (!f) m = 'Elige el día de recogida.';
      else if (inDia.value < inDia.min) m = 'Elige un día a partir de hoy.';
      else if (f.getDay() === 0) m = 'Los domingos está cerrado. Elige otro día.';
      if (!m && !val('nombre')) m = 'Escribe tu nombre.';
      if (!m && val('tel').replace(/\D/g, '').length < 9) m = 'Escribe un teléfono para poder llamarte.';
      if (m) { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      err.hidden = true;
      var L = ['Hola, quiero hacer un encargo:',
        '• ' + val('tipo') + ' · colores: ' + val('tono') + ' · tamaño: ' + val('tam'),
        '• Recogida en la tienda: ' + fmt.format(f) + ', ' + val('franja').toLowerCase()];
      if (val('ocasion')) L.push('• Ocasión: ' + val('ocasion'));
      if (val('tarjeta')) L.push('• Tarjeta: «' + val('tarjeta') + '»');
      if (val('presu')) L.push('• Presupuesto aprox.: ' + val('presu'));
      L.push('• Nombre: ' + val('nombre') + ' · Tel.: ' + val('tel'));
      window.open('https://wa.me/34661716705?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
    });
  }
})();
