document.documentElement.classList.add('js');

// Menú en celulares
const menu = document.querySelector('.menu');
const links = document.querySelector('#menu');
function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Cerrar' : 'Menú';
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Caminos y personaje que aparecen al desplazarse
const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    // .path está recortado al 100%, por eso se observa su contenedor
    (entry.target.querySelector('.path, .peek') || entry.target).classList.add('in');
    reveal.unobserve(entry.target);
  });
}, { threshold: 0.2 });
document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));

// Expedientes de los aliados
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
});

// Redes de demostración
const note = document.querySelector('.social-note');
document.querySelectorAll('.social button').forEach(button => {
  button.addEventListener('click', () => {
    note.textContent = `${button.getAttribute('aria-label')}: perfil de demostración.`;
  });
});

// Aparición escalonada (se observa al terminar de cargar, cuando ya existen los elementos creados por cada página)
document.addEventListener('DOMContentLoaded', () => {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
  document.querySelectorAll('[data-r]').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 4) * 60 + 'ms'); io.observe(el); });
});

// ===== Interactividad extra: los personajes responden al clic =====
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

  // Salto con "gravedad": sube rápido (ease-out) y cae acelerando (ease-in)
  function hop(el, alto = 24) {
    if (calm || !el.animate) return;
    el.animate([
      { translate: '0 0', rotate: '0deg', easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
      { translate: `0 -${alto}px`, rotate: '-2.5deg', easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)', offset: .45 },
      { translate: '0 0', rotate: '0deg' }
    ], { duration: 440 });
  }

  // Cambia el texto del globo al instante y lo hace "saltar" con una entrada suave
  function say(bubble, text) {
    if (bubble.textContent === text) return;
    bubble.textContent = text;
    if (!calm && bubble.animate) bubble.animate([{ opacity: 0, transform: 'scale(.9) translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
  }

  function makeButton(el, label, fn) {
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', label);
    el.addEventListener('click', fn);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }

  // Inicio: el equipo de 4 zombis
  const crew = document.querySelector('.crew');
  if (crew) {
    const bubble = crew.querySelector('.bubble');
    bubble.setAttribute('aria-live', 'polite');
    const base = bubble.textContent;
    const frases = {
      c1: '¡Yo riego, tú observas!',
      c2: 'Regla número uno: no entrar en pánico.',
      c3: 'Una hoja amarilla es una pista, no una condena.',
      c4: 'Cada hoja tiene algo que decirte.'
    };
    let activo = null;
    crew.querySelectorAll('figure').forEach(fig => {
      const clave = ['c1', 'c2', 'c3', 'c4'].find(c => fig.classList.contains(c));
      const nombre = (fig.querySelector('img')?.alt || 'personaje').split(' ')[0];
      makeButton(fig, `Habla con ${nombre}`, () => {
        hop(fig);
        const igual = activo === clave;
        activo = igual ? null : clave;
        say(bubble, igual ? base : frases[clave]);
      });
    });
  }

  // Inicio: Pacha de "Regla número uno" cambia de consejo
  const pacha = document.querySelector('.panel + .panel img');
  if (pacha) {
    const globo = document.querySelector('.panel + .panel .bubble');
    const consejos = ['Regla número uno: no entrar en pánico.', 'Respira. Mira la hoja. Luego actúa.', 'Ninguna planta se salvó con gritos.'];
    let i = 0;
    pacha.style.cursor = 'pointer';
    makeButton(pacha, 'Pedirle otro consejo a Pacha', () => { hop(pacha, 18); i = (i + 1) % consejos.length; say(globo, consejos[i]); });
  }

  // Páginas internas: el personaje de arriba y el de la prueba también saltan
  document.querySelectorAll('.hero-art img, .brainy img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => hop(img.closest('.hero-art, .brainy') || img, 18));
  });

  // Comunidad: las reacciones "revientan" al presionarlas
  document.addEventListener('click', e => {
    const b = e.target.closest('.react'); if (!b || calm || !b.querySelector('img')) return;
    b.querySelector('img').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 360, easing: EASE });
  });
})();
