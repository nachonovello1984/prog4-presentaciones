/* =====================================================================
   Programación IV - Visor de presentaciones

   - Escala la presentación (28cm x 15.75cm) para que entre en la ventana.
   - Agrega a cada diapositiva el pie con la fecha y el número.
   - Achica el texto de los marcos que no entran (como "Ajustar texto
     al marco" de Impress).
   - Navegación: flechas, espacio, Inicio/Fin, clic en los bordes,
     deslizar en pantallas táctiles. F = pantalla completa, I = índice.
   - La dirección #n abre directamente la diapositiva n.
   ===================================================================== */
(function () {
  'use strict';

  const presentacion = document.querySelector('.presentacion');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  let actual = 0;

  /* ---------- Pie de cada diapositiva ---------- */
  const textoPie = document.body.dataset.pie || '';
  slides.forEach(function (slide, i) {
    const pie = document.createElement('footer');
    pie.className = 'pie';
    const fecha = document.createElement('span');
    fecha.textContent = slide.classList.contains('portada') ? '' : textoPie;
    const numero = document.createElement('span');
    numero.textContent = i + 1;
    pie.append(fecha, numero);
    slide.prepend(pie);   // primero, para que el contenido quede por encima
  });

  /* ---------- Barra de navegación ---------- */
  const barra = document.createElement('div');
  barra.className = 'barra';
  barra.innerHTML =
    '<button data-accion="primera" title="Primera (Inicio)">&#8676;</button>' +
    '<button data-accion="anterior" title="Anterior (&larr;)">&#8592;</button>' +
    '<span><input type="text" inputmode="numeric" aria-label="Número de diapositiva"> / ' + total + '</span>' +
    '<button data-accion="siguiente" title="Siguiente (&rarr;)">&#8594;</button>' +
    '<span class="titulo-barra"></span>' +
    '<button data-accion="indice" title="Índice (I)">&#9776; Índice</button>' +
    '<button data-accion="pantalla" title="Pantalla completa (F)">&#x26F6;</button>';
  barra.querySelector('.titulo-barra').innerHTML =
    '<b>' + (document.body.dataset.curso || '') + '</b> · ' + document.title;
  const progreso = document.createElement('div');
  progreso.className = 'progreso';
  const menu = document.createElement('nav');
  menu.className = 'menu-indice';
  slides.forEach(function (slide, i) {
    const t = slide.querySelector('.titulo');
    const a = document.createElement('a');
    a.href = '#' + (i + 1);
    a.innerHTML = '<span>' + (i + 1) + '</span>';
    a.append(t ? t.textContent.trim() : '(sin título)');
    a.addEventListener('click', function (e) { e.preventDefault(); ir(i); menu.classList.remove('abierto'); });
    menu.append(a);
  });
  document.body.append(progreso, menu, barra);
  const campo = barra.querySelector('input');

  /* ---------- Escala ---------- */
  function escalar() {
    const anchoCm = presentacion.offsetWidth, altoCm = presentacion.offsetHeight;
    const altoDisponible = window.innerHeight - (document.body.classList.contains('pantalla-completa') ? 0 : 44);
    const s = Math.min(window.innerWidth / anchoCm, altoDisponible / altoCm) * 0.98;
    presentacion.style.setProperty('--escala', s);
  }

  /* ---------- Ajuste de texto al marco ---------- */
  // Tope por un cuadro de texto o una imagen que está debajo del texto del cuerpo: el texto no debe
  // pisarlo. Cuenta si empieza en el cuarto inferior del cuerpo (por ejemplo, un fragmento de código
  // debajo de la última viñeta) o, si ocupa al menos la mitad del ancho, en su mitad inferior.
  function tope(marco) {
    const arriba = marco.offsetTop, alto = marco.offsetHeight;
    const izq = marco.offsetLeft, der = izq + marco.offsetWidth;
    let t = Infinity;
    marco.parentElement.querySelectorAll(':scope > .texto, :scope > .imagen').forEach(function (otro) {
      if (otro === marco) return;
      const y = otro.offsetTop;
      const cruce = Math.min(der, otro.offsetLeft + otro.offsetWidth) - Math.max(izq, otro.offsetLeft);
      if (cruce <= 0 || y >= arriba + alto) return;
      if (y > arriba + alto * 0.75 || (y > arriba + alto * 0.4 && cruce >= 0.5 * (der - izq))) t = Math.min(t, y - arriba);
    });
    return t;
  }

  function ajustar(marco, desborda) {
    let caja = marco.querySelector(':scope > .ajuste');
    if (!caja) {
      caja = document.createElement('div');
      caja.className = 'ajuste';
      while (marco.firstChild) caja.append(marco.firstChild);
      marco.append(caja);
    }
    caja.style.zoom = 1;
    caja.style.removeProperty('--k');
    caja.classList.remove('cortar-codigo');
    const cs = getComputedStyle(marco);
    const alto = marco.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const escala = marco.getBoundingClientRect().height / marco.offsetHeight;   // escala de pantalla
    const altoCaja = function () { return caja.getBoundingClientRect().height / escala; };
    // entra si no se pasa de alto ni de ancho (las líneas de código no se cortan)
    const entra = function () { return altoCaja() <= alto + 1 && caja.scrollWidth <= caja.clientWidth + 1; };
    const buscar = function () {
      let min = 0.3, max = 1;
      for (let i = 0; i < 14; i++) {
        const k = (min + max) / 2;
        caja.style.zoom = k;   // con zoom el ancho disponible se mantiene y el texto se achica
        caja.style.setProperty('--k', k);
        if (entra()) min = k; else max = k;
      }
      caja.style.zoom = min;
      caja.style.setProperty('--k', min);
      return min;
    };
    // primero se intenta no pisar el cuadro de texto de abajo, achicando como mucho al 85 %
    const t = tope(marco);
    if (t < Infinity) {
      // acá se mide hasta el final del último elemento (sin su margen inferior)
      const fin = function () {
        const u = caja.lastElementChild;
        return u ? (u.getBoundingClientRect().bottom - marco.getBoundingClientRect().top) / escala : 0;
      };
      const entraArriba = function () { return fin() <= t + 1 && caja.scrollWidth <= caja.clientWidth + 1; };
      if (entraArriba() && (!desborda || entra())) return;
      if (!entraArriba()) {
        let min = 0.3, max = 1;
        for (let i = 0; i < 14; i++) {
          const k = (min + max) / 2;
          caja.style.zoom = k; caja.style.setProperty('--k', k);
          if (entraArriba()) min = k; else max = k;
        }
        if (min >= 0.85) { caja.style.zoom = min; caja.style.setProperty('--k', min); return; }
        caja.style.zoom = 1; caja.style.removeProperty('--k');
      }
    }
    if (entra()) return;
    // si para no cortar una línea de código hay que achicar demasiado, se permite cortarla
    if (buscar() < 0.75 && caja.querySelector('p .tab')) {
      caja.classList.add('cortar-codigo');
      caja.style.zoom = 1; caja.style.removeProperty('--k');
      if (!entra()) buscar();
    }
  }
  function ajustarTodo() {
    document.querySelectorAll('.cuerpo, .subtitulo, .ajustar').forEach(function (m) {
      const desborda = m.scrollHeight > m.clientHeight + 1 || m.scrollWidth > m.clientWidth + 1;
      if (desborda || m.querySelector(':scope > .ajuste') || tope(m) < Infinity) ajustar(m, desborda || m.dataset.desborda === '1');
      if (desborda) m.dataset.desborda = '1';
    });
  }

  /* ---------- Navegación ---------- */
  function ir(i, actualizarUrl) {
    i = Math.max(0, Math.min(total - 1, i));
    slides[actual].classList.remove('activa');
    actual = i;
    slides[actual].classList.add('activa');
    campo.value = actual + 1;
    progreso.style.width = ((actual + 1) / total * 100) + '%';
    menu.querySelectorAll('a').forEach(function (a, k) { a.classList.toggle('actual', k === actual); });
    if (actualizarUrl !== false) history.replaceState(null, '', '#' + (actual + 1));
  }

  function pantallaCompleta() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen();
  }

  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;   // botones de las actividades
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { ir(actual + 1); e.preventDefault(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { ir(actual - 1); e.preventDefault(); }
    else if (k === 'Home') { ir(0); e.preventDefault(); }
    else if (k === 'End') { ir(total - 1); e.preventDefault(); }
    else if (k === 'f' || k === 'F') pantallaCompleta();
    else if (k === 'i' || k === 'I') menu.classList.toggle('abierto');
    else if (k === 'Escape') menu.classList.remove('abierto');
  });

  barra.addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    const accion = b.dataset.accion;
    if (accion === 'primera') ir(0);
    if (accion === 'anterior') ir(actual - 1);
    if (accion === 'siguiente') ir(actual + 1);
    if (accion === 'indice') menu.classList.toggle('abierto');
    if (accion === 'pantalla') pantallaCompleta();
  });
  campo.addEventListener('change', function () { ir(parseInt(campo.value || '1', 10) - 1); });

  // clic en el cuarto izquierdo/derecho de la pantalla
  document.addEventListener('click', function (e) {
    if (e.target.closest('a, button, .barra, .menu-indice')) return;
    if (e.clientX > window.innerWidth * 0.75) ir(actual + 1);
    else if (e.clientX < window.innerWidth * 0.25) ir(actual - 1);
  });

  // deslizar en pantallas táctiles
  let inicioX = null;
  document.addEventListener('touchstart', function (e) { inicioX = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (inicioX === null) return;
    const d = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(d) > 50) ir(actual + (d < 0 ? 1 : -1));
    inicioX = null;
  });

  document.addEventListener('fullscreenchange', function () {
    document.body.classList.toggle('pantalla-completa', !!document.fullscreenElement);
    setTimeout(escalar, 50);
  });
  window.addEventListener('resize', escalar);

  /* ---------- Inicio ---------- */
  escalar();
  ir((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(ajustarTodo);
  window.addEventListener('load', ajustarTodo);
})();
