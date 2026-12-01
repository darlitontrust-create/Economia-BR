(() => {
  let atual = 'capa';
  const TRI = {'1': ['01', '02', '03'], '2': ['04', '05', '06'], '3': ['07', '08', '09'], '4': ['10', '11', '12']};
  const mostrar = (id, rolar) => {
    const secs = Array.from(document.querySelectorAll('.k-page'));
    if (!secs.length) return;
    if (!secs.some((s) => s.id === id)) id = 'capa';
    atual = id;
    secs.forEach((s) => { s.hidden = s.id !== id; });
    document.querySelectorAll('.k-item').forEach((b) => {
      if (b.dataset.goto === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    try { dash.setLink(id); } catch (e) {}
    const ativo = document.querySelector(`.k-item[data-goto='${id}'] .k-lbl`), mp = document.getElementById('k-mpage');
    if (mp) mp.textContent = ativo && id !== 'capa' ? ativo.textContent : '';
    // Símbolo da barra do celular: o mesmo do botão da página (na capa, o símbolo do painel)
    const mi = document.getElementById('k-mico');
    if (mi) {
      if (!mi.dataset.padrao) mi.dataset.padrao = mi.innerHTML;
      const ico = id !== 'capa' && document.querySelector(`.k-item[data-goto='${id}'] .k-ico svg`);
      mi.innerHTML = ico ? ico.outerHTML : mi.dataset.padrao;
      mi.classList.toggle('k-mico-pg', !!ico);
    }
    menuMobile(false);
    if (rolar) window.scrollTo({top: 0, behavior: 'auto'});
  };
  // Menu lateral como gaveta no celular
  const wrap = document.querySelector('.k-wrap'), burger = document.getElementById('k-burger'), scrim = document.getElementById('k-scrim');
  function menuMobile(abrir) {
    if (!wrap) return;
    wrap.classList.toggle('k-nav-open', abrir);
    if (burger) { burger.setAttribute('aria-expanded', abrir ? 'true' : 'false'); burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu'); }
    if (scrim) scrim.hidden = !abrir;
    document.body.classList.toggle('k-travado', abrir);
  }
  if (burger) burger.addEventListener('click', () => menuMobile(!wrap.classList.contains('k-nav-open')));
  if (scrim) scrim.addEventListener('click', () => menuMobile(false));
  // Em telas de toque não existe Ctrl: cada toque soma ou tira da seleção
  const toque = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (toque) document.querySelectorAll('.k-hint').forEach((h) => { h.textContent = 'Toque para marcar ou desmarcar'; });
  const fecharTodos = () => {
    document.querySelectorAll('.k-pop').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.k-sbtn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };
  // Marca nas listas de todas as telas o que está selecionado
  const sincronizar = () => {
    ['ano', 'mes'].forEach((k) => {
      const s = IE.getSel(k);
      document.querySelectorAll(`[data-slicer='${k}'] .k-opt`).forEach((o) => {
        let on;
        o.classList.remove('k-part');
        if (o.dataset.v === 'todos') on = s.size === 0;
        else if (o.dataset.tri) {
          const n = TRI[o.dataset.tri].filter((m) => s.has(m)).length;
          on = n === 3;
          if (n > 0 && n < 3) o.classList.add('k-part');
        } else on = s.has(o.dataset.v);
        o.classList.toggle('k-on', on);
        o.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    });
  };
  const aplicar = () => {
    sincronizar();
    ['fresumo', 'combo', 'linha', 'tabela', 'diario'].forEach((n) => dash.draw(n));
  };
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    const btn = t.closest('.k-sbtn');
    if (btn) {
      const pop = btn.parentElement.querySelector('.k-pop');
      const abrir = pop.hidden;
      fecharTodos();
      pop.hidden = !abrir;
      btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      return;
    }
    const exp = t.closest('.k-exp');
    if (exp) {
      const box = exp.closest('.k-pop').querySelector(`.k-meses[data-tri='${exp.dataset.tri}']`);
      box.hidden = !box.hidden;
      exp.setAttribute('aria-expanded', box.hidden ? 'false' : 'true');
      exp.classList.toggle('k-open', !box.hidden);
      return;
    }
    const opt = t.closest('.k-opt');
    if (opt) {
      // Clique: escolhe só este item (de novo: volta a Todos). Ctrl/Cmd + clique: soma ou tira da seleção
      const kind = opt.closest('[data-slicer]').dataset.slicer;
      const s = new Set(IE.getSel(kind));
      const multi = ev.ctrlKey || ev.metaKey || toque;
      const vals = opt.dataset.v === 'todos' ? null : opt.dataset.tri ? TRI[opt.dataset.tri] : [opt.dataset.v];
      let novo;
      if (!vals) novo = new Set();
      else if (multi) {
        const todos = vals.every((v) => s.has(v));
        vals.forEach((v) => (todos ? s.delete(v) : s.add(v)));
        novo = s;
      } else {
        const igual = s.size === vals.length && vals.every((v) => s.has(v));
        novo = igual ? new Set() : new Set(vals);
      }
      IE.setSel(kind, novo);
      aplicar();
      return;
    }
    if (!t.closest('.k-pop')) fecharTodos();
    const alvo = t.closest('[data-goto]');
    if (!alvo) return;
    ev.preventDefault();
    mostrar(alvo.dataset.goto, true);
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { fecharTodos(); menuMobile(false); } });
  window.addEventListener('beforeprint', () => document.querySelectorAll('.k-page').forEach((s) => { s.hidden = false; }));
  window.addEventListener('afterprint', () => mostrar(atual, false));
  window.IEnav = {aplicar};
  sincronizar();
  const h = (location.hash || '').replace('#', '');
  mostrar(h || 'capa', false);
})();
