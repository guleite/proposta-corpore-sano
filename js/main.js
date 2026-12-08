/* Corpore Sano · interações */
(() => {
  const WA_NUMBER = '5561995020520';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Hero: letras + coluna ---------- */
  const latin = $('[data-split]');
  let d = 0;
  $$('.ln', latin).forEach(line => {
    const txt = line.textContent;
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    [...txt].forEach(c => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      s.style.transitionDelay = (0.25 + d * 0.035) + 's';
      d++;
      line.appendChild(s);
    });
  });

  const heroSpine = $('[data-hero-spine]');
  for (let i = 0; i < 9; i++) {
    const v = document.createElement('i');
    v.style.transitionDelay = (0.9 + i * 0.09) + 's';
    heroSpine.appendChild(v);
  }

  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
    latin.classList.add('is-in');
  });

  /* ---------- Topo ---------- */
  const top = $('#top');
  const burger = $('[data-burger]');
  const drawer = $('[data-drawer]');
  const toggleDrawer = (open) => {
    burger.setAttribute('aria-expanded', open);
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleDrawer(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a, button', drawer).forEach(el => el.addEventListener('click', () => toggleDrawer(false)));

  /* ---------- Aberto agora (horário de Brasília) ---------- */
  (function status() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const wd = get('weekday'); const h = +get('hour') % 24; const m = +get('minute');
    const weekday = !['Sat', 'Sun'].includes(wd);
    const mins = h * 60 + m;
    const open = weekday && mins >= 480 && mins < 1080;
    const el = $('[data-status]'); const txt = $('[data-status-text]'); const long = $('[data-status-long]');
    if (open) {
      el.classList.add('is-open');
      txt.textContent = 'Aberto agora, até as 18h';
      long.textContent = 'Estamos abertos agora. Atendemos até as 18h.';
    } else {
      txt.textContent = weekday && mins < 480 ? 'Abrimos hoje às 8h' : 'Fechado agora. Seg a sex, 8h às 18h';
      long.textContent = 'Fechado agora. Deixe sua mensagem no WhatsApp e retornamos no próximo horário de atendimento.';
    }
  })();

  /* ---------- Coluna que se alinha ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('[data-spine]');
  const N = 16, CX = 110, Y0 = 34, GAP = 36.5;
  const axis = document.createElementNS(NS, 'line');
  axis.setAttribute('class', 'axis');
  axis.setAttribute('x1', CX); axis.setAttribute('x2', CX); axis.setAttribute('y1', 6); axis.setAttribute('y2', 634);
  svg.appendChild(axis);
  const cord = document.createElementNS(NS, 'path');
  cord.setAttribute('class', 'cord');
  svg.appendChild(cord);
  const verts = [];
  for (let i = 0; i < N; i++) {
    const g = document.createElementNS(NS, 'g');
    const t = i / (N - 1);
    const sc = 0.72 + t * 0.48;
    g.innerHTML =
      `<g transform="scale(${sc.toFixed(3)})">` +
      `<ellipse class="disc" cx="0" cy="17" rx="20" ry="4"/>` +
      `<path class="proc" d="M-24 -2 L-40 -7 M24 -2 L40 -7 M0 -10 L0 -16"/>` +
      `<rect class="vb" x="-25" y="-11" width="50" height="22" rx="8"/></g>`;
    svg.appendChild(g);
    verts.push({ g, t });
  }
  const axisOut = $('[data-axis]');
  const steps = $$('.steps li');
  function drawSpine(mis) {
    const A = 58 * mis;
    const pts = verts.map(({ g, t }) => {
      const y = Y0 + t * (N - 1) * GAP;
      const k = t * Math.PI * 2.1 + 0.4;
      const x = CX + A * Math.sin(k) * (0.5 + 0.5 * Math.sin(t * Math.PI));
      const dx = A * (Math.cos(k) * Math.PI * 2.1 * (0.5 + 0.5 * Math.sin(t * Math.PI)) + Math.sin(k) * 0.5 * Math.PI * Math.cos(t * Math.PI)) / ((N - 1) * GAP);
      const ang = -Math.atan(dx) * 180 / Math.PI;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${ang.toFixed(2)})`);
      return [x, y];
    });
    cord.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
  }
  const alignSec = $('[data-align]');
  function onAlign() {
    const r = alignSec.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = clamp(-r.top / total);
    const aligned = clamp((p - 0.05) / 0.8);
    const eased = aligned < .5 ? 2 * aligned * aligned : 1 - Math.pow(-2 * aligned + 2, 2) / 2;
    drawSpine(1 - eased);
    axisOut.textContent = Math.round(eased * 100);
    const idx = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
    steps.forEach((li, i) => li.classList.toggle('is-on', isMobile() ? i === idx : i <= idx));
  }
  drawSpine(1);

  /* ---------- Tratamentos: relógio de sol ---------- */
  const dial = $('[data-dial]');
  const dItems = $$('.dial-item', dial);
  const dImgs = $$('.dial-core img', dial);
  const dPanels = $$('.tr-panel');
  const dCount = $('[data-dial-count]');
  const NT = dItems.length, STEP = 360 / NT;
  let trRot = 0, trCur = 0, touched = false;
  const setRot = v => dial.style.setProperty('--trRot', v + 'deg');
  function goTr(i, focus) {
    i = ((i % NT) + NT) % NT;
    let target = -i * STEP;
    target += Math.round((trRot - target) / 360) * 360;
    trRot = target; setRot(trRot); trCur = i;
    dItems.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    dImgs.forEach((im, k) => { im.classList.toggle('is-on', k === i); if (Math.abs(k - i) <= 1) im.loading = 'eager'; });
    dPanels.forEach((p, k) => { const on = k === i; p.inert = !on; p.setAttribute('aria-hidden', !on); p.classList.toggle('is-on', on); });
    dCount.textContent = `${i + 1} de ${NT}`;
    if (focus) dItems[i].focus({ preventScroll: true });
  }
  const stopAuto = () => { touched = true; };
  dItems.forEach((b, i) => {
    b.addEventListener('click', e => { if (dragMoved) { e.preventDefault(); return; } stopAuto(); goTr(i); });
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stopAuto(); goTr(trCur + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stopAuto(); goTr(trCur - 1, true); }
    });
  });
  $('[data-tr-next]').addEventListener('click', () => { stopAuto(); goTr(trCur + 1); });
  $('[data-tr-prev]').addEventListener('click', () => { stopAuto(); goTr(trCur - 1); });

  // arrastar para girar
  let dragging = false, dragMoved = false, startAng = 0, startRot = 0, lastAng = 0, acc = 0;
  const angOf = e => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  dial.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true; dragMoved = false; startAng = lastAng = angOf(e); startRot = trRot; acc = 0;
  });
  addEventListener('pointermove', e => {
    if (!dragging) return;
    const a = angOf(e);
    let dlt = a - lastAng; if (dlt > 180) dlt -= 360; if (dlt < -180) dlt += 360;
    lastAng = a; acc += dlt;
    if (!dragMoved && Math.abs(acc) > 4) { dragMoved = true; dial.classList.add('is-drag'); try { dial.setPointerCapture(e.pointerId); } catch (_) {} stopAuto(); }
    if (dragMoved) { trRot = startRot + acc; setRot(trRot); }
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved) { dial.classList.remove('is-drag'); goTr(Math.round(-trRot / STEP)); setTimeout(() => { dragMoved = false; }, 0); }
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  // giro automático lento enquanto ninguém mexe
  let dialVisible = false;
  new IntersectionObserver(es => es.forEach(e => { dialVisible = e.isIntersecting; }), { threshold: .45 }).observe(dial);
  if (!reduce) setInterval(() => { if (dialVisible && !touched && modal.hidden) goTr(trCur + 1); }, 4800);

  /* ---------- Aparelhos ---------- */
  $$('.draw path, .draw circle').forEach(p => p.setAttribute('pathLength', '1'));
  const tabs = $$('[data-tab]');
  const panels = $$('.app-panel');
  function selectTab(i, focus) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
      panels[k].classList.remove('is-drawn');
    });
    void panels[i].offsetWidth;
    panels[i].classList.add('is-drawn');
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') selectTab((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') selectTab((i - 1 + tabs.length) % tabs.length, true);
    });
  });
  const appObs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { panels.find(p => !p.hidden).classList.add('is-drawn'); appObs.disconnect(); } });
  }, { threshold: .35 });
  appObs.observe($('.app-stage'));

  /* ---------- Espaço: rolagem horizontal ---------- */
  const hSec = $('[data-hscroll]');
  const track = $('[data-track]');
  const hbar = $('[data-hbar]');
  let hDist = 0;
  function sizeH() {
    if (isMobile()) { hSec.style.height = ''; track.style.transform = ''; return; }
    hDist = Math.max(0, track.scrollWidth - innerWidth);
    hSec.style.height = (hDist + innerHeight) + 'px';
  }
  function onH() {
    if (isMobile()) return;
    const r = hSec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    track.style.transform = `translate3d(${-p * hDist}px,0,0)`;
    hbar.style.transform = `scaleX(${p})`;
  }
  $$('img', track).forEach(img => img.addEventListener('load', () => { sizeH(); onH(); }));

  /* ---------- Rolagem ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      top.classList.toggle('is-solid', scrollY > 40);
      onAlign(); onH();
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeH(); onScroll(); });
  sizeH(); onScroll();

  /* ---------- Convênios ---------- */
  const PLANS = ['AFEB', 'Allianz', 'BACEN', 'BNDES', 'CAPPSESP', 'Casembrapa', 'Codevasf', 'Embratel / Telos', 'Fascal', 'FUSEX', 'INAS', 'Luminar', 'NotreDame', 'Omint', 'PF Saúde', 'Proasa', 'Real Grandeza', 'SAMP / AGMP', 'Saúde Caixa', 'Saúde Petrobras', 'SIS', 'Serpro', 'STM · PLAS/JMU', 'TJDFT', 'TRE', 'TRF Pró-Social', 'TRT', 'Unafisco'];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const list = $('[data-plan-list]');
  list.innerHTML = PLANS.map(p => `<li>${p}</li>`).join('');
  $('#lista-convenios').innerHTML = PLANS.map(p => `<option value="${p}">`).join('');
  const items = $$('li', list);
  const answer = $('[data-plan-answer]');
  $('[data-plan-search]').addEventListener('input', e => {
    const q = norm(e.target.value);
    if (!q) { list.classList.remove('is-filtering'); items.forEach(li => li.classList.remove('hit')); answer.textContent = ''; answer.className = 'plan-answer'; return; }
    list.classList.add('is-filtering');
    const hits = [];
    items.forEach((li, i) => { const ok = norm(PLANS[i]).includes(q); li.classList.toggle('hit', ok); if (ok) hits.push(PLANS[i]); });
    if (hits.length) {
      answer.className = 'plan-answer ok';
      answer.innerHTML = hits.length === 1 ? `Sim, atendemos <strong>${hits[0]}</strong>.` : `Encontramos ${hits.length} convênios com esse nome. Veja os destacados na lista.`;
    } else {
      answer.className = 'plan-answer';
      answer.innerHTML = 'Esse plano não está na lista desta página. Pergunte pra gente: a confirmação sai rápido.<br><button class="btn btn-line btn-sm" data-open-form>Perguntar pelo WhatsApp</button>';
    }
  });

  /* ---------- Formulário / modal ---------- */
  const modal = $('[data-modal]');
  const form = $('[data-form]');
  const stepsF = $$('.mf-step', form);
  const bones = $$('[data-mf-spine] i');
  const count = $('[data-mf-count]');
  const back = $('[data-back]');
  const done = $('[data-done]');
  const err = $('[data-error]');
  const planField = $('[data-plan-field]');
  const nextBtn = $('[data-next]');
  let cur = 0, lastTrigger = null, waURL = '';

  function go(i) {
    cur = i;
    stepsF.forEach((s, k) => s.classList.toggle('is-on', k === i));
    bones.forEach((b, k) => b.classList.toggle('is-done', k < i));
    count.textContent = `Pergunta ${i + 1} de ${stepsF.length}`;
    back.hidden = i === 0;
    err.textContent = '';
    const first = $('input:checked', stepsF[i]) || $('input', stepsF[i]);
    if (first && !isMobile()) setTimeout(() => first.focus({ preventScroll: true }), 60);
  }
  function openModal(trigger) {
    lastTrigger = trigger;
    const treat = trigger && trigger.dataset.treat;
    if (treat) { const r = form.querySelector(`input[name="tratamento"][value="${treat}"]`); if (r) r.checked = true; }
    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (!modal.classList.contains('is-done')) go(cur);
    $('.modal-card').scrollTop = 0;
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (t) { e.preventDefault(); openModal(t); }
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
    if (e.key === 'Tab' && !modal.hidden) {
      const f = $$('button:not([hidden]), a[href], input:not([type=radio]), input[type=radio]:checked, .mf-step.is-on input[type=radio]', $('.modal-card')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // avanço automático nas perguntas de escolha única
  ['objetivo', 'tratamento', 'tempo'].forEach(name => {
    $$(`input[name="${name}"]`, form).forEach(r => r.addEventListener('click', () => {
      setTimeout(() => go(cur + 1), 320);
    }));
  });
  $$('input[name="pagamento"]', form).forEach(r => r.addEventListener('change', () => {
    const conv = r.value === 'Convênio';
    planField.hidden = !conv;
    nextBtn.hidden = !conv;
    if (conv) setTimeout(() => $('input', planField).focus(), 50);
    else setTimeout(() => go(cur + 1), 320);
  }));
  nextBtn.addEventListener('click', () => {
    const v = form.convenio.value.trim();
    if (!v) { form.convenio.focus(); form.convenio.placeholder = 'Informe o convênio para continuar'; return; }
    go(cur + 1);
  });
  form.convenio.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nextBtn.click(); } });
  back.addEventListener('click', () => go(Math.max(0, cur - 1)));

  // máscara de telefone
  form.whats.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}`;
    else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    else if (v.length) v = `(${v}`;
    e.target.value = v;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const nome = (fd.get('nome') || '').trim();
    const tel = (fd.get('whats') || '').replace(/\D/g, '');
    if (nome.length < 2) { err.textContent = 'Escreva seu nome para continuarmos.'; form.nome.focus(); return; }
    if (tel.length < 10) { err.textContent = 'Informe um WhatsApp com DDD, por exemplo (61) 99999-9999.'; form.whats.focus(); return; }
    const pag = fd.get('pagamento') === 'Convênio' ? `Convênio (${fd.get('convenio')})` : 'Particular';
    const msg = [
      'Olá, Corpore Sano! Vim pelo site e gostaria de agendar uma avaliação.',
      '',
      `*Nome:* ${nome}`,
      `*Objetivo:* ${fd.get('objetivo') || '-'}`,
      `*Cuidado de interesse:* ${fd.get('tratamento') || '-'}`,
      `*Há quanto tempo:* ${fd.get('tempo') || '-'}`,
      `*Atendimento:* ${pag}`,
      `*Melhor período:* ${fd.get('periodo')}`,
      `*WhatsApp:* ${form.whats.value}`
    ].join('\n');
    waURL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    $('[data-wa-again]').href = waURL;
    stepsF.forEach(s => s.classList.remove('is-on'));
    bones.forEach(b => b.classList.add('is-done'));
    back.hidden = true;
    done.hidden = false;
    modal.classList.add('is-done');
    window.open(waURL, '_blank', 'noopener');
  });

  $('[data-restart]').addEventListener('click', () => {
    form.reset();
    planField.hidden = true; nextBtn.hidden = true;
    done.hidden = true;
    modal.classList.remove('is-done');
    go(0);
  });
})();
