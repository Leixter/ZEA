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
