// Guias.ai — comportamiento común. Sin dependencias ni envío de datos.
(() => {
  const G = window.GUIAS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Medición: solo emite un evento local. No hay proveedor de analítica configurado.
  const track = (name, data = {}) => document.dispatchEvent(new CustomEvent('guias:event', { detail: { name, ...data } }));
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ev]');
    if (a && !a.matches('form button')) track(a.dataset.ev, { guide: a.dataset.guide, service: a.dataset.service });
  });

  // Menú móvil
  const menu = $('.menu'), nav = $('#nav');
  if (menu) menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });

  // Desplegable de servicios
  const dropBtn = $('.drop > button'), drop = $('.drop');
  const setDrop = open => { drop.classList.toggle('open', open); dropBtn.setAttribute('aria-expanded', open); };
  if (dropBtn) {
    dropBtn.addEventListener('click', () => setDrop(!drop.classList.contains('open')));
    document.addEventListener('click', e => { if (!drop.contains(e.target)) setDrop(false); });
    drop.addEventListener('keydown', e => { if (e.key === 'Escape') { setDrop(false); dropBtn.focus(); } });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); menu.focus(); }
  });

  // Diálogos (Escape cierra de forma nativa)
  let opener = null;
  $$('[data-open]').forEach(b => b.addEventListener('click', () => { opener = b; $('#' + b.dataset.open).showModal(); }));
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => opener && opener.focus());
  });

  // Buscador de guías: ignora mayúsculas y tildes, admite alias.
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const q = $('#q');
  const filter = v => {
    const n = norm(v); let count = 0;
    $$('#tiles .tile').forEach(t => { t.hidden = !norm(t.dataset.search).includes(n); if (!t.hidden) count++; });
    let soon = 0;
    $$('#tiles .soonlist li').forEach(li => { li.hidden = !norm(li.dataset.search).includes(n); if (!li.hidden) soon++; });
    const box = $('#soonbox'); if (box) box.hidden = !soon;
    const empty = $('#empty');
    if (!empty) return;
    empty.replaceChildren();
    if (!count && !soon) {
      empty.append(G.noMatch + ' ');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link'; b.textContent = q.dataset.seeall;
      b.onclick = () => { q.value = ''; filter(''); q.focus(); };
      empty.append(b);
    }
  };
  if (q) q.addEventListener('input', () => filter(q.value));

  // Formulario provisional: prepara un borrador local. No envía nada.
  const params = new URLSearchParams(location.search);
  const origin = params.get('origen');
  const validOrigin = origin && (G.origins || []).includes(origin) ? origin : '';
  $$('form.draft').forEach(f => {
    const pre = params.get('servicio');
    if (pre && f.service.querySelector(`option[value="${CSS.escape(pre)}"]`)) f.service.value = pre;
    f.origin.value = validOrigin;
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      [f.biz, f.msg].forEach(el => {
        const bad = !el.value.trim();
        el.setAttribute('aria-invalid', bad);
        el.parentElement.querySelector('.err').hidden = !bad;
        if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      track('proposal_start', { service: f.service.value });
      const lines = [f.service.options[f.service.selectedIndex].text, f.biz.value.trim(), f.msg.value.trim()];
      if (f.origin.value) lines.push(G.origin + ': ' + f.origin.value);
      const r = $('.result', f);
      r.innerHTML = `<label>${G.draftLabel}<textarea readonly rows="7"></textarea></label><div class="row"><button type="button" class="link copy">${G.copy}</button><a class="link mail">${G.mail} →</a></div><p class="copymsg" role="status"></p>`;
      const ta = $('textarea', r); ta.value = lines.join('\n\n');
      $('a.mail', r).href = 'mailto:' + G.email + '?subject=' + encodeURIComponent('Guias.ai · ' + lines[0]) + '&body=' + encodeURIComponent(ta.value);
      $('.copy', r).onclick = async () => {
        const msg = $('.copymsg', r);
        try { await navigator.clipboard.writeText(ta.value); msg.textContent = '✓ ' + G.copied; track('draft_copy'); }
        catch { ta.select(); msg.textContent = document.execCommand && document.execCommand('copy') ? '✓ ' + G.copied : G.copyFail; }
      };
      ta.focus();
    });
  });
})();
