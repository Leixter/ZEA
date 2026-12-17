/* Comunidad: muro simulado. Todo queda en este navegador (localStorage); no hay servidor ni cuentas. */
(() => {
  const F = window.ZEA_FOTOS || {}, feed = document.getElementById('feed');
  if (!feed) return;
  const KEY = 'zea-comunidad-v1';
  const CATS = ['Emergencias vegetales', 'Consejos de cultivo', 'Mi primer huerto', 'Misión cumplida', 'Experiencias y descubrimientos'];
  const REACT = [['brote', '¡Brotó!', 'icono-germinacion'], ['animo', 'Ánimo', 'icono-sol'], ['yo', 'Yo también', 'icono-agua']];
  const AV = ['pacha', 'encocardo', 'nukui', 'isabelino'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEMO = [
    { id: 'd1', demo: 1, nombre: 'Camila R.', av: 'nukui', region: 'Amazonía', fecha: '2026-03-02', cat: CATS[2], texto: 'Mi primer huerto en macetas de botella reciclada. ¡Ya salieron los primeros brotes! No sé si van a sobrevivir, pero hoy me siento jardinera.', foto: 'g-brotes1', r: { brote: 6, animo: 3, yo: 1 }, c: [['Andrés', 'Qué bien, ¡a regar solo cuando la tierra esté seca!']] },
    { id: 'd2', demo: 1, nombre: 'Mateo V.', av: 'pacha', region: 'Sierra', fecha: '2026-03-05', cat: CATS[0], texto: 'Mi tomate tiene las hojas de abajo amarillas. Riego todos los días. ¿Será mucha agua? Alguien que me ayude antes del funeral.', r: { brote: 0, animo: 4, yo: 5 }, c: [['Lucía', 'A mí me pasó. Revisa que la maceta tenga agujeros y mete el dedo en la tierra antes de regar.'], ['Sofía', 'Mira la ficha «Hojas amarillas» en Diagnóstico.']] },
    { id: 'd3', demo: 1, nombre: 'Valeria S.', av: 'encocardo', region: 'Costa', fecha: '2026-03-09', cat: CATS[3], texto: 'Misión cumplida: primera cosecha de tomates cherry del balcón. Tardaron meses, pero valió cada hoja.', foto: 'g-cosecha1', r: { brote: 9, animo: 5, yo: 0 }, c: [] },
    { id: 'd4', demo: 1, nombre: 'Daniel P.', av: 'isabelino', region: 'Galápagos', fecha: '2026-03-12', cat: CATS[1], texto: 'Consejo de principiante: riega temprano en la mañana y deja espacio entre las plantas para que circule el aire. Mis hojas lo agradecieron.', r: { brote: 2, animo: 6, yo: 3 }, c: [['Camila', '¡Gracias por el dato!']] },
    { id: 'd5', demo: 1, nombre: 'Lucía M.', av: 'pacha', region: 'Sierra', fecha: '2026-03-15', cat: CATS[4], texto: 'Descubrí que no todos los bichos de mi huerto son enemigos. Había una mariquita comiéndose los pulgones. Ahora la dejo trabajar.', foto: 'g-huerto1', r: { brote: 5, animo: 2, yo: 4 }, c: [] }
  ];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { posts: [], r: {} }; } catch { return { posts: [], r: {} }; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };
  let data = load(), filter = 'Todas';
  const fmt = d => new Date(d + (d.length === 10 ? 'T12:00' : '')).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
  const photoOf = p => p.foto ? (p.foto.startsWith('data:') ? p.foto : `assets/fotos/${p.foto}-s.webp`) : '';

  const postHTML = (p, fresh) => {
    const mine = data.r[p.id] || [];
    const reacts = REACT.map(([k, t, ic]) => `<button class="react" type="button" data-r="${k}" aria-pressed="${mine.includes(k)}"><img src="assets/${ic}.webp" alt="" width="40" height="40"><span>${t} <b>${(p.r?.[k] || 0) + (mine.includes(k) ? 1 : 0)}</b></span></button>`).join('');
    const cm = (p.c || []).map(c => `<div class="comment"><b>${esc(c[0])}</b>${esc(c[1])}</div>`).join('');
    return `<article class="post${fresh ? ' fresh' : ''}" data-id="${p.id}"><div class="post-head"><span class="avatar"><img src="assets/icono-${p.av}.webp" alt="" width="52" height="52"></span>
      <div><div><span class="who">${esc(p.nombre)}</span>${p.demo ? '<span class="demo">contenido de demostración</span>' : ''}</div><div class="meta">${esc(p.region)} · ${fmt(p.fecha)}</div></div></div>
      <span class="tagcat">${esc(p.cat)}</span><p class="body">${esc(p.texto)}</p>
      ${p.foto ? `<img class="post-photo" src="${photoOf(p)}" alt="Foto compartida por ${esc(p.nombre)}" loading="lazy">` : ''}
      <div class="reacts">${reacts}</div>
      <details><summary>Comentarios (${(p.c || []).length})</summary><div class="cms">${cm}</div>
      <form class="comment-form"><input type="text" maxlength="160" placeholder="Escribe un comentario" aria-label="Escribe un comentario"><button class="pill" type="submit">Enviar</button></form></details></article>`;
  };
  const all = () => [...data.posts, ...DEMO];
  const draw = (freshId) => {
    const l = all().filter(p => filter === 'Todas' || p.cat === filter);
    feed.innerHTML = l.length ? l.map(p => postHTML(p, p.id === freshId)).join('') : '<p class="notice"><span>Aún no hay mensajes en esta categoría. ¡Sé el primero en pedir refuerzos!</span></p>';
    if (freshId) requestAnimationFrame(() => feed.querySelector('.fresh')?.classList.remove('fresh'));
  };
  const chips = document.getElementById('chips');
  chips.innerHTML = ['Todas', ...CATS].map(c => `<button class="chip" type="button" aria-pressed="${c === 'Todas'}" data-c="${c}">${c}</button>`).join('');
  chips.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.c; chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };

  feed.addEventListener('click', e => {
    const b = e.target.closest('.react'); if (!b) return;
    const id = b.closest('.post').dataset.id, k = b.dataset.r, cur = data.r[id] || [];
    data.r[id] = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k]; save(data);
    const p = all().find(x => x.id === id), on = data.r[id].includes(k);
    b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = (p.r?.[k] || 0) + (on ? 1 : 0);
  });
  feed.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, inp = f.querySelector('input'), t = inp.value.trim(); if (!t) return;
    const id = f.closest('.post').dataset.id, p = data.posts.find(x => x.id === id);
    const nuevo = ['Tú', t];
    if (p) { (p.c = p.c || []).push(nuevo); save(data); } else { (data.dc ||= {})[id] = (data.dc[id] || []); data.dc[id].push(nuevo); save(data); DEMO.find(x => x.id === id).c.push(nuevo); }
    const box = f.closest('details'); box.querySelector('.cms').insertAdjacentHTML('beforeend', `<div class="comment"><b>Tú</b>${esc(t)}</div>`);
    box.querySelector('summary').textContent = `Comentarios (${box.querySelectorAll('.comment').length})`; inp.value = '';
  });
  Object.entries(data.dc || {}).forEach(([id, cs]) => { const d = DEMO.find(x => x.id === id); if (d) d.c.push(...cs); });

  // Formulario
  const form = document.getElementById('nuevo'), msg = document.getElementById('msg'), file = document.getElementById('foto'), prev = document.getElementById('prev');
  let foto = '';
  document.getElementById('cat').innerHTML = CATS.map(c => `<option>${c}</option>`).join('');
  file.onchange = () => {
    foto = ''; prev.hidden = true; const f = file.files[0]; if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msg.textContent = 'Usa una imagen JPG, PNG o WebP.'; msg.className = 'form-msg err'; file.value = ''; return; }
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const s = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); foto = c.toDataURL('image/jpeg', .72); prev.src = foto; prev.hidden = false; URL.revokeObjectURL(url); msg.textContent = ''; };
    im.onerror = () => { msg.textContent = 'No pudimos leer esa imagen.'; msg.className = 'form-msg err'; };
    im.src = url;
  };
  form.onsubmit = e => {
    e.preventDefault(); const nombre = form.nombre.value.trim() || 'Superviviente anónimo', texto = form.texto.value.trim();
    if (texto.length < 5) { msg.textContent = 'Cuéntanos un poco más (mínimo 5 letras).'; msg.className = 'form-msg err'; return; }
    const p = { id: 'u' + Date.now(), nombre, av: AV[Math.floor(Math.random() * 4)], region: form.region.value, fecha: new Date().toISOString(), cat: form.cat.value, texto, foto, r: {}, c: [] };
    data.posts.unshift(p); const ok = save(data);
    msg.className = 'form-msg'; msg.textContent = ok ? '¡Mensaje publicado! Se guarda solo en este navegador.' : 'Se publicó, pero no pudimos guardarlo (la foto puede ser muy pesada). Se perderá al recargar.';
    if (!ok) { data.posts[0].foto = ''; }
    form.texto.value = ''; file.value = ''; foto = ''; prev.hidden = true; filter = 'Todas'; chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === 'Todas'));
    draw(p.id);
  };
  draw();

  // Galería «Evidencia de vida»
  const G = Object.keys(F).filter(k => k.startsWith('g-')), gal = document.getElementById('galeria'), lb = document.getElementById('lightbox'), lbc = document.getElementById('lb-content');
  const TITLES = { 'g-huerto1': 'Cama de cultivo', 'g-huerto2': 'Huerto en camas elevadas', 'g-brotes1': 'Brotes en la tierra', 'g-brotes2': 'Plántulas en un balde', 'g-brotes3': 'Plántula recién salida', 'g-cosecha1': 'Cosecha de tomates', 'g-cosecha2': 'Cesta de verduras', 'g-cosecha3': 'Cosecha en la mesa' };
  gal.innerHTML = G.map(k => { const f = F[k]; return `<button class="shot" type="button" data-k="${k}"><img src="assets/fotos/${k}-s.webp" alt="${TITLES[k] || 'Foto de huerto'}" width="520" height="${Math.round(520 * f.h / f.w)}" loading="lazy"><span>${TITLES[k] || ''}</span></button>`; }).join('');
  gal.onclick = e => { const b = e.target.closest('.shot'); if (!b) return; const k = b.dataset.k, f = F[k];
    lbc.innerHTML = `<div class="exp-head"><span class="tag">${TITLES[k] || 'Evidencia de vida'}</span><button type="button" data-close>Cerrar</button></div><img src="assets/fotos/${k}.webp" alt="${TITLES[k] || ''}"><figcaption>Foto: ${esc(f.titulo)} · ${esc(f.autor)} · ${esc(f.licencia)} · <a href="${f.pagina}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption>`; lb.showModal(); };
  lb.onclick = e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); };
})();
