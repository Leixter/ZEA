/* Diagnóstico: tarjetas de síntomas y expediente (dialog) con pestañas. */
(() => {
  const S = window.ZEA_SINTOMAS || [], F = window.ZEA_FOTOS || {};
  const POSE = { pacha: 'pacha-3', encocardo: 'encocardo-1', nukui: 'nukui-4', isabelino: 'isabelino-4' };
  const KIT = { pacha: '#75B643', encocardo: '#FBDA2C', nukui: '#EFEEB3', isabelino: '#75B643' };
  const NOMBRE = { pacha: 'Pacha', encocardo: 'Encocardo', nukui: 'Nukui', isabelino: 'Isabelino' };
  const TABS = [['que', '¿Qué le pasa?', 'icono-alerta'], ['investiga', 'Investiga', 'icono-pala'], ['primeros', 'Primeros auxilios', 'icono-agua'], ['antidoto', 'Antídoto', 'icono-tijeras'], ['prevencion', 'Prevención', 'icono-sol']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = document.getElementById('sintomas'), dlg = document.getElementById('expediente'), body = document.getElementById('exp-content');
  if (!list || !dlg) return;
  let idx = 0, opener = null;

  const card = (s, i) => {
    const f = F[s.id];
    const ph = f ? `<img src="assets/fotos/${s.id}-s.webp" alt="${esc(s.nombre)}: foto real de una hoja" width="520" height="${Math.round(520 * f.h / f.w)}" loading="lazy">`
      : `<div class="nophoto"><img src="assets/icono-${s.quien}.webp" alt="" width="80" height="80"><span>Foto en camino</span></div>`;
    return `<li data-r style="--d:${Math.min(i % 5, 4) * 55}ms"><button class="sym" type="button" data-i="${i}" aria-haspopup="dialog"><span class="no">Caso ${String(i + 1).padStart(2, '0')}</span><span class="ph">${ph}</span><span class="nm">${esc(s.nombre)}</span></button></li>`;
  };
  list.innerHTML = S.map(card).join('');

  const panel = (s, k) => {
    if (k === 'que') return `<h3>¿Qué le está pasando?</h3><p>${esc(s.que)}</p>` + s.causas.map(c => `<div class="cause"><strong>${esc(c[0])}</strong><span>${esc(c[1])}</span></div>`).join('') +
      `<p class="sources">Son posibles causas, no un diagnóstico definitivo: varias se parecen entre sí.</p>`;
    if (k === 'investiga') return `<h3>Investiga antes del funeral</h3><p>Marca lo que observas en tu planta:</p><ul class="checks">` + s.investiga.map((q, n) => `<li><label><input type="checkbox" aria-label="Observación ${n + 1}"><span>${esc(q)}</span></label></li>`).join('') + `</ul>`;
    if (k === 'primeros') return `<h3>¡Primeros auxilios vegetales!</h3><ol class="steps">` + s.primeros.map(p => `<li><span>${esc(p)}</span></li>`).join('') + `</ol>`;
    if (k === 'antidoto') return `<h3>Encuentra el antídoto</h3>` + s.antidoto.map(a => `<div class="cause"><strong>${esc(a[0])}</strong><span>${esc(a[1])}</span></div>`).join('') +
      `<div class="warn"><img src="assets/icono-alerta.webp" alt="" width="60" height="60"><div><strong>Evita estos errores</strong><ul>` + s.evita.map(e => `<li>${esc(e)}</li>`).join('') + `</ul></div></div>`;
    return `<h3>Evita otra tragedia vegetal</h3><ol class="steps">` + s.prevencion.map(p => `<li><span>${esc(p)}</span></li>`).join('') + `</ol>`;
  };

  const render = i => {
    idx = i; const s = S[i], f = F[s.id], q = s.quien;
    dlg.style.setProperty('--kit', KIT[q]);
    const photo = f ? `<img src="assets/fotos/${s.id}.webp" alt="${esc(s.nombre)}: foto real" width="${f.w}" height="${f.h}"><figcaption>Foto: ${esc(f.titulo)} · ${esc(f.autor)} · ${esc(f.licencia)} · <a href="${f.pagina}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption>`
      : `<div class="nophoto big"><img src="assets/icono-${q}.webp" alt="" width="80" height="80"><span>Todavía no tenemos una foto libre y clara para este síntoma.</span></div>`;
    const fuentes = `<div class="sources"><strong>Fuentes consultadas</strong><ul>` + s.fuentes.map(u => `<li><a href="${u[1]}" target="_blank" rel="noopener">${esc(u[0])}</a>${u[2] === 'divulgación' ? ' <em>(divulgación)</em>' : ''}</li>`).join('') + `</ul></div>`;
    body.innerHTML = `<div class="exp-head"><span class="tag">Expediente ${String(i + 1).padStart(2, '0')}</span><button type="button" data-close>Cerrar</button></div>
<div class="exp-body"><figure class="exp-photo">${photo}<div class="says"><img src="assets/${POSE[q]}.webp" alt="${NOMBRE[q]}" width="120" height="160"><p class="bubble">${esc(s.frase)}</p></div></figure>
<div><h2 id="exp-title">${esc(s.nombre)}</h2><div class="tabs" role="tablist" aria-label="Secciones del expediente">` +
      TABS.map((t, n) => `<button class="tab" role="tab" id="t-${n}" aria-selected="${n === 0}" aria-controls="p-${n}" tabindex="${n === 0 ? 0 : -1}" data-t="${n}"><img src="assets/${t[2]}.webp" alt="" width="40" height="40">${t[1]}</button>`).join('') +
      `</div>` + TABS.map((t, n) => `<div class="tabpanel" role="tabpanel" id="p-${n}" aria-labelledby="t-${n}" ${n ? 'hidden' : ''}>${panel(s, t[0])}</div>`).join('') + fuentes + `</div></div>
<div class="exp-foot"><p class="sources" style="margin:0;max-width:34em">Esto es orientación para empezar, no un diagnóstico definitivo. Si el problema sigue, consulta a un técnico agrícola o a una entidad local.</p>
<div class="go"><button class="pill" type="button" data-go="-1">← Anterior</button><button class="pill" type="button" data-go="1">Otro síntoma →</button></div></div>`;
    dlg.scrollTop = 0;
  };

  const selectTab = n => {
    body.querySelectorAll('.tab').forEach((b, k) => { b.setAttribute('aria-selected', k === n); b.tabIndex = k === n ? 0 : -1; });
    body.querySelectorAll('.tabpanel').forEach((p, k) => p.hidden = k !== n);
  };

  list.addEventListener('click', e => {
    const b = e.target.closest('.sym'); if (!b) return;
    opener = b; render(+b.dataset.i); dlg.showModal();
  });
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
    const t = e.target.closest('.tab'); if (t) return selectTab(+t.dataset.t);
    const g = e.target.closest('[data-go]'); if (g) render((idx + +g.dataset.go + S.length) % S.length);
  });
  dlg.addEventListener('keydown', e => {
    const t = e.target.closest('.tab'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const n = (+t.dataset.t + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    selectTab(n); body.querySelector(`#t-${n}`).focus();
  });
  dlg.addEventListener('close', () => opener && opener.focus());
  // Enlace directo: diagnostico.html#agujeros
  const h = location.hash.slice(1), k = S.findIndex(s => s.id === h);
  if (k >= 0) { opener = list.querySelector(`[data-i="${k}"]`); render(k); dlg.showModal(); }
})();

// Créditos de fotografías al pie
(() => {
  const ul = document.getElementById('lista-creditos'), F = window.ZEA_FOTOS || {}, S = window.ZEA_SINTOMAS || [];
  if (!ul) return;
  ul.innerHTML = S.filter(s => F[s.id]).map(s => { const f = F[s.id]; return `<li>${s.nombre}: «${f.titulo}», ${f.autor}, ${f.licencia}. <a href="${f.pagina}" target="_blank" rel="noopener">Wikimedia Commons</a></li>`; }).join('');
})();
