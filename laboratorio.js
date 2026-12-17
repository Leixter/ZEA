/* Laboratorio: ¿Mito o realidad? 10 preguntas al azar por partida. Sin cronómetro ni castigo. */
(() => {
  const Q = window.ZEA_PREGUNTAS || [], root = document.getElementById('juego');
  if (!root) return;
  const N = 10;
  const NIVELES = [[3, 'Zombie en entrenamiento', 'Aún tienes el cerebro un poco dormido, pero cada mito derribado te acerca. ¡Repite y verás cómo sube!'], [6, 'Superviviente en progreso', 'Ya sabes defenderte. Unos cuantos mitos más y estarás listo para cuidar tu huerto.'], [9, 'Experto en supervivencia vegetal', 'Tus plantas están en buenas manos. Pocos mitos se te escapan.'], [10, 'Cerebro legendario', '¡Perfecto! Ni un solo mito pudo contigo. Tus plantas te lo agradecerán.']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let deck, i, score, locked;
  const stage = h => { root.innerHTML = `<div class="stage">${h}</div>`; };
  const focusStage = () => { const t = root.querySelector('[data-focus]'); if (t) t.focus({ preventScroll: true }); };

  const intro = () => {
    stage(`<div class="row"><div><h2 data-focus tabindex="-1">Prueba de laboratorio</h2>
      <ol class="rules"><li>Te mostramos una afirmación sobre el cuidado de las plantas.</li><li>Decide si es <b>mito</b> o <b>realidad</b>.</li><li>Te explicamos la respuesta. Son ${N} preguntas y no hay castigo por fallar.</li></ol>
      <button class="btn" type="button" id="start">Empezar prueba</button></div>
      <div class="brainy"><p class="bubble flip">Ningún zombi es experto desde el primer día.</p><img src="assets/isabelino-2.webp" alt="Isabelino con un plato de cerebros" width="346" height="395"></div></div>`);
    root.querySelector('#start').onclick = start;
  };
  const start = () => { deck = shuffle(Q).slice(0, N); i = 0; score = 0; ask(); };

  const ask = () => {
    locked = false; const q = deck[i];
    stage(`<div class="progress" role="status"><div class="bar"><div class="fill" style="--p:${i / N}"></div></div><b>Pregunta ${i + 1} de ${N}</b></div>
      <p class="claim" data-focus tabindex="-1">${esc(q[0])}</p>
      <div class="choices"><button class="choice myth" type="button" data-a="0">Mito</button><button class="choice fact" type="button" data-a="1">Realidad</button></div><div id="fb" aria-live="polite"></div>`);
    root.querySelector('.fill').getBoundingClientRect(); // fuerza el estado inicial antes de animar
    root.querySelectorAll('.choice').forEach(b => b.onclick = () => answer(+b.dataset.a, b));
    focusStage();
  };

  const answer = (a, btn) => {
    if (locked) return; locked = true;
    const q = deck[i], ok = (a === 1) === q[1]; if (ok) score++;
    root.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
    btn.classList.add('picked');
    root.querySelector('.fill').style.setProperty('--p', (i + 1) / N);
    const last = i === N - 1;
    root.querySelector('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><img class="react" src="assets/${ok ? "pacha-3" : "isabelino-2"}.webp" alt="" width="${ok ? 443 : 346}" height="${ok ? 749 : 395}">
      <div><h3>${ok ? '¡Tu cerebro sigue funcionando!' : '¡Alerta de cerebro zombie! Pero todavía puedes aprender.'}</h3>
      <p><b>${q[1] ? 'Es una realidad.' : 'Es un mito.'}</b> ${esc(q[2])}</p>
      <button class="btn" type="button" id="next" data-focus>${last ? 'Ver mi resultado' : 'Siguiente'}</button></div></div>`;
    const n = root.querySelector('#next'); n.onclick = () => { i++; last ? result() : ask(); }; n.focus({ preventScroll: true });
  };

  const result = () => {
    const [, nivel, texto] = NIVELES.find(n => score <= n[0]) || NIVELES[3];
    stage(`<div class="result-top"><span class="stamp" role="status">${nivel}</span></div>
      <p class="score" data-focus tabindex="-1">${score} de ${N}</p>
      <div class="hands" aria-hidden="true">${Array.from({ length: N }, (_, k) => `<img src="assets/icono-dificultad.webp" alt="" width="42" height="42" style="opacity:${k < score ? 1 : .22}">`).join('')}</div>
      <p>${texto}</p><div class="row"><button class="btn" type="button" id="again">Jugar de nuevo</button><a class="btn" href="diagnostico.html">Ir a Diagnóstico</a></div>`);
    root.querySelector('#again').onclick = start; focusStage();
  };
  intro();
})();
