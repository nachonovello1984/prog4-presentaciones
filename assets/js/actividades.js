/* =====================================================================
   Programación IV - Diapositivas de actividad

   Cada pregunta es un <li class="pregunta" data-correcta="N">, donde N es
   el número (desde 1) de la opción correcta. Al elegir una opción se marca
   si es correcta, se muestra la explicación y se actualiza el puntaje.
   ===================================================================== */
(function () {
  'use strict';

  document.querySelectorAll('.cuestionario').forEach(function (cuestionario) {
    const preguntas = Array.from(cuestionario.querySelectorAll('.pregunta'));
    const resultado = cuestionario.querySelector('.resultado');

    function actualizarResultado() {
      const respondidas = preguntas.filter(function (p) { return p.classList.contains('respondida'); });
      const bien = preguntas.filter(function (p) { return p.classList.contains('bien'); }).length;
      resultado.textContent = '';
      if (respondidas.length < preguntas.length) {
        resultado.textContent = 'Respondidas: ' + respondidas.length + ' de ' + preguntas.length;
        return;
      }
      resultado.append('Resultado: ' + bien + ' de ' + preguntas.length + ' correctas' +
        (bien === preguntas.length ? ' ¡Excelente!' : ''));
      const reintentar = document.createElement('button');
      reintentar.type = 'button';
      reintentar.textContent = 'Volver a intentar';
      reintentar.addEventListener('click', reiniciar);
      resultado.append(reintentar);
    }

    function reiniciar() {
      preguntas.forEach(function (p) {
        p.classList.remove('respondida', 'bien', 'mal');
        p.querySelectorAll('button').forEach(function (b) {
          b.disabled = false;
          b.classList.remove('correcta', 'incorrecta');
        });
      });
      actualizarResultado();
    }

    preguntas.forEach(function (pregunta) {
      const correcta = parseInt(pregunta.dataset.correcta, 10);
      const botones = Array.from(pregunta.querySelectorAll('.opciones button'));
      botones.forEach(function (boton, i) {
        boton.addEventListener('click', function () {
          const acierto = (i + 1) === correcta;
          botones.forEach(function (b) { b.disabled = true; });
          botones[correcta - 1].classList.add('correcta');
          if (!acierto) boton.classList.add('incorrecta');
          pregunta.classList.add('respondida', acierto ? 'bien' : 'mal');
          actualizarResultado();
        });
      });
    });

    actualizarResultado();
  });
})();
