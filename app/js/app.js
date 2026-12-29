{
  const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = L.nf, uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), clone = o => JSON.parse(JSON.stringify(o));
  const d = (t, o) => new Date(t).toLocaleDateString('nl-NL', o || { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  const ago = t => { const a = new Date(t).setHours(0, 0, 0, 0), n = Math.round((new Date().setHours(0, 0, 0, 0) - a) / L.DAY); return n <= 0 ? 'vandaag' : n === 1 ? 'gisteren' : n < 14 ? n + ' dagen geleden' : n < 60 ? Math.round(n / 7) + ' weken geleden' : d(t); };
  const dur = ms => { const m = Math.round(ms / 6e4); return m >= 60 ? Math.floor(m / 60) + ' u ' + (m % 60 ? m % 60 + ' min' : '') : m + ' min'; };
  // Lopende tijd: 00:01, en vanaf een uur 1:00:01.
  const clock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), p = n => String(n).padStart(2, '0'), h = Math.floor(t / 3600); return (h ? h + ':' : '') + p(Math.floor(t % 3600 / 60)) + ':' + p(t % 60); };
  const local = t => { const x = new Date(t), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`; };
  const I = { home: '<path d="M3 11l9-8 9 8M5 9.500V20h14V9.500M9.5 20v-5a2.5 2.5 0 0 1 5 0v5"/>', train: '<path d="M2.5 10v4M5.5 7v10M8.5 9v6M8.5 12h7M15.5 9v6M18.5 7v10M21.5 10v4"/>', user: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-5 3.5-7 8-7s8 2 8 7"/>', chart: '<path d="M3.5 4v16H21M7 15l4-4 3 2.500L19.5 8M16 8h3.500v3.5"/>', look: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20.5 20.500l-5.3-5.3"/>', gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>', back: '<path d="M20 12H4.500M11 5l-7 7 7 7"/>', next: '<path d="M4 12h15.500M13 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>', check: '<path d="M5 12l5 5 9-10"/>', plus: '<path d="M12 5v14M5 12h14"/>', pen: '<path d="M4 20l1-4.500L16.5 4a2.1 2.1 0 0 1 3 0l.5.500a2.1 2.1 0 0 1 0 3L8.5 19z"/>', share: '<path d="M12 15V3.500M7.5 8L12 3.5 16.5 8M4 14v6h16v-6"/>', clock: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.500l3-3M9.5 3h5"/>', aim: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>', up: '<path d="M12 20V5M6 11l6-6 6 6"/>', body: '<path d="M4 20V4h16v16zM8.5 9a5 5 0 0 1 7 0l-2 2.500h-3z"/>', heart: '<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>', log: '<path d="M4 6h16v14H4zM4 10.500h16M8.5 3.500V7M15.5 3.500V7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
  const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const KIND = { kg: 'Gewicht en herhalingen', reps: 'Lichaamsgewicht', assist: 'Met hulpgewicht', cardio: 'Cardio', tijd: 'Tijd', dragen: 'Dragen over afstand' };

  let W = [], K = {}, H = {}, charts = {}, audio = null, lock = null, undo = null;
  const ui = { view: 'home', period: 365, metric: 'max', rm: 'vol', pm: 'dur', pp: 12, shown: 15, q: '', stack: [] }, ROOT = ['home', 'workouts', 'profiel'];
  const vol = w => { const t = w.start || Date.now(), l = [...K.weights].sort((a, b) => a.date - b.date); return L.volume(w, ([...l].reverse().find(x => x.date <= t) || l[0])?.kg || 0, K.custom); };
  const info = n => L.info(n, K.custom), fig = n => figure(n, info(n).muscle);
  const fail = e => { console.error(e); toast('Opslaan is mislukt. Maak een back-up en herstart de app.'); };
  const setK = (k, v) => { K[k] = v; return DB.set(k, v).catch(fail); };
  const reindex = () => { W.sort((a, b) => b.start - a.start); H = L.buildHistory(W); };
  const saveW = async w => { const i = W.findIndex(x => x.id === w.id); if (i < 0) W.push(w); else W[i] = w; reindex(); await DB.putWorkouts([w]).catch(fail); };
  let tt; function toast(t, act) { const e = $('#toast'); e.innerHTML = esc(t) + (act ? ` <button class="link" data-a="undo">Ongedaan maken</button>` : ''); e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), act ? 7000 : 3500); }
  const open = h => { sheet.innerHTML = h; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }, close = () => sheet.open && sheet.close();
  const go = (view, o, replace) => { if (ROOT.includes(view)) ui.stack = []; else if (!replace && ui.view !== view) ui.stack.push({ view: ui.view, id: ui.id, ex: ui.ex, y: scrollY }); Object.assign(ui, { view, shown: 15 }, o); render(); scrollTo(0, 0); };
  const back = () => { const p = ui.stack.pop() || { view: 'home' }; Object.assign(ui, { view: p.view, id: p.id, ex: p.ex }); render(); scrollTo(0, p.y || 0); };

  /* ---------- grafiek ---------- */
  // sel: [actie, gekozen, [[waarde, tekst]]] voor de periodekeuze rechtsboven.
  function chart(points, fmt, o = {}) {
    const id = 'c' + Object.keys(charts).length; charts[id] = { points, fmt, ...o };
    return `<div class="ct"><span id="${id}t"></span>${o.sel ? `<span class="sel"><select id="${o.sel[0]}" aria-label="Periode">${o.sel[2].map(([v, t]) => `<option value="${v}" ${v === o.sel[1] ? 'selected' : ''}>${t}</option>`).join('')}</select>${ic('down')}</span>` : ''}</div><div class="chart" id="${id}" role="img" aria-label="${esc(o.label || 'Grafiek')}"></div>`;
  }
  function draw() {
    for (const [id, c] of Object.entries(charts)) {
      const el = document.getElementById(id), P = c.points; if (!el) continue;
      if (!P.length) { el.innerHTML = '<p class="empty">Nog geen gegevens in deze periode.</p>'; el.style.height = 'auto'; continue; }
      const w = el.clientWidth, h = 210, r = 8, t = 10, b = 28, vs = P.map(p => p.v), ax = c.axis || nf;
      let lo = c.bars ? 0 : Math.min(...vs), hi = Math.max(...vs, c.goal || 0); if (!c.bars) { const pad = (hi - lo) * .12 || Math.max(1, Math.abs(hi) * .05); lo = Math.max(0, lo - pad); hi += pad; } if (hi <= lo) hi = lo + 1;
      const raw = (hi - lo) / 3, mag = 10 ** Math.floor(Math.log10(raw)), st = Math.max(c.int ? 1 : 0, [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw)), ticks = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) ticks.push(v || 0);
      const l = Math.max(...ticks.map(v => ax(v).length)) * 7 + 12, Y = v => t + (hi - v) / (hi - lo) * (h - t - b), n = P.length, bw = (w - l - r) / n, t0 = P[0].t, t1 = P[n - 1].t;
      const X = i => c.bars ? l + bw * (i + .5) : l + 8 + (n === 1 ? .5 : c.time ? (P[i].t - t0) / (t1 - t0 || 1) : i / (n - 1)) * (w - l - r - 16);
      let s = ticks.map(v => `<line x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2c2c2e"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(ax(v))}</text>`).join('') + `<line x1="${l}" x2="${l}" y1="${t}" y2="${h - b}" stroke="#3a3a3c"/><line x1="${l}" x2="${w - r}" y1="${h - b}" y2="${h - b}" stroke="#3a3a3c"/>`;
      if (c.bars) s += P.map((p, i) => p.v ? `<rect x="${X(i) - bw * .3}" y="${Y(p.v)}" width="${bw * .6}" height="${Y(0) - Y(p.v)}" fill="var(--blue)"/>` : '').join('');
      else s += `<polyline points="${P.map((p, i) => X(i) + ',' + Y(p.v)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2.2" stroke-linejoin="round"/>` + (n < 45 ? P.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="${n < 30 ? 4 : 3}" fill="var(--blue)"/>`).join('') : '');
      const f = { day: 'numeric', month: 'short' }, lab = t => d(t, t1 - t0 > 400 * L.DAY ? { month: 'short', year: '2-digit' } : f), m = Math.max(1, Math.min(n, Math.floor((w - l) / 66))); let lastX = -99;
      for (let k = 0; k < m; k++) { const i = m === 1 ? 0 : Math.round(k * (n - 1) / (m - 1)), x = Math.min(w - r - 18, Math.max(l + 14, X(i))); if (x - lastX < 56) continue; lastX = x; s += `<text x="${x}" y="${h - 7}" text-anchor="middle">${esc(lab(P[i].t))}</text>`; }
      el.innerHTML = `<svg width="${w}" height="${h}">${s}<g class="cur"></g></svg>`;
      const pick = (i, first) => { const p = P[i]; document.getElementById(id + 't').innerHTML = `<b>${esc(c.fmt(p))}</b> <span class="${c.bars ? 'mut' : 'link'}">${esc(first && c.now ? c.now : (c.pre || '') + d(p.t))}</span>`; el.querySelector('.cur').innerHTML = first ? '' : c.bars ? `<rect x="${X(i) - bw * .3}" y="${Y(p.v)}" width="${bw * .6}" height="${Math.max(0, Y(0) - Y(p.v))}" fill="#fff" opacity=".35"/>` : `<line x1="${X(i)}" x2="${X(i)}" y1="${t}" y2="${h - b}" stroke="#8e8e93"/><circle cx="${X(i)}" cy="${Y(p.v)}" r="6" fill="var(--blue)" stroke="#000" stroke-width="2"/>`; };
      el.onpointerdown = el.onpointermove = e => { const x = e.clientX - el.getBoundingClientRect().left; let bi = 0, bd = 1e9; P.forEach((p, i) => { const q = Math.abs(X(i) - x); if (q < bd) { bd = q; bi = i; } }); pick(bi); }; pick(n - 1, true);
    }
  }

  /* ---------- schermen ---------- */
  const goal = () => K.settings.goal, routineOf = w => L.classify(w, K.routines, K.custom), nm = () => K.settings.name || 'Mijn profiel';
  const btns = l => l.length ? `<span class="glass">${l.map(([i, a, t, x]) => `<button data-a="${a}" ${x || ''} aria-label="${esc(t)}">${ic(i)}</button>`).join('')}</span>` : '<span></span>';
  const root = (t, l = []) => `<header class="hd"><h1>${esc(t)}</h1>${btns(l)}</header>`, sub = (t, l = []) => `<header class="hd sub">${btns([['back', 'back', 'Terug']])}<h1>${esc(t)}</h1>${btns(l)}</header>`;
  const avatar = c => `<span class="av ${c || ''}">${/^data:image\//.test(K.photo || '') ? `<img alt="" src="${esc(K.photo)}">` : esc(nm()[0].toUpperCase())}</span>`;
  const kv = l => l.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join(''), chips = (a, cur, l) => `<div class="chips">${l.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`;
  const kg = v => nf(Math.round(v)) + ' kg', reps = w => w.exercises.reduce((a, x) => a + x.sets.reduce((b, s) => b + (s.type === 'warmup' ? 0 : s.reps || 0), 0), 0), nsets = x => x.sets.length + (x.sets.length === 1 ? ' set ' : ' sets ');
  const METR = { vol: ['Volume', w => vol(w), kg, v => nf(v) + ' kg'], reps: ['Herhalingen', reps, v => nf(v) + ' herh.', v => nf(v)], dur: ['Duur', w => (w.end - w.start) / 6e4, v => dur(v * 6e4), v => nf(v) + ' min'] };
  const COL = { kg: ['kg', 'Herh.'], reps: ['+kg', 'Herh.'], assist: ['Hulp', 'Herh.'], dragen: ['kg', 'Meter'], tijd: ['Min', 'Sec'], cardio: ['Min', 'km'] };
  function table(sets, k) {
    const c0 = sets.some(s => get(s, k, 0) !== ''), c1 = sets.some(s => get(s, k, 1) !== ''); let n = 0;
    return `<div class="tb"><div class="tr th"><span>Set</span>${c0 ? `<span>${COL[k][0]}</span>` : ''}${c1 ? `<span>${COL[k][1]}</span>` : ''}</div>${sets.map(s => `<div class="tr"><span${s.type === 'warmup' ? ' class="w">W' : '>' + ++n}</span>${c0 ? `<span>${esc(get(s, k, 0) || '–')}</span>` : ''}${c1 ? `<span>${esc(get(s, k, 1) || '–')}</span>` : ''}</div>`).join('')}</div>`;
  }
  const exHead = (n, r = '') => `<header>${fig(n)}<button class="link" data-a="ex" data-n="${esc(n)}">${esc(n)}</button>${r}</header>`, meta = (i, t, c = '') => `<p class="meta ${c}">${ic(i)}<span>${esc(t)}</span></p>`;
  const restTxt = s => s ? (s >= 60 ? Math.floor(s / 60) + ' min ' : '') + (s % 60 ? s % 60 + ' sec' : '') : 'uit', restOf = x => x.rest ?? L.restFor(info(x.name));
  function post(w) {
    const g = new Map(); w.exercises.forEach(x => g.set(x.name, (g.get(x.name) || 0) + x.sets.length)); const l = [...g], v = vol(w), id = esc(w.id);
    return `<article class="post"><div class="who">${avatar()}<span>${esc(nm())}<small>${ago(w.start)}</small></span><button class="dots" data-a="postmenu" data-id="${id}" aria-label="Opties voor ${esc(w.title)}">${ic('dots')}</button></div>
    <button class="t" data-a="view" data-id="${id}">${esc(w.title)}</button><div class="kv">${kv([['Tijd', dur(w.end - w.start)], v ? ['Volume', kg(v)] : ['Sets', w.exercises.reduce((a, x) => a + x.sets.length, 0)]])}</div><hr class="rule">
    ${l.slice(0, 3).map(([n, c]) => `<button class="li" data-a="view" data-id="${id}">${fig(n)}<span class="g">${c} ${c === 1 ? 'set' : 'sets'} ${esc(n)}</span></button>`).join('')}${l.length > 3 ? `<button class="mut wide" data-a="view" data-id="${id}">Nog ${l.length - 3} ${l.length === 4 ? 'oefening' : 'oefeningen'}</button>` : ''}</article>`;
  }
  const found = () => { const q = ui.q.toLowerCase(); return q ? W.filter(w => (w.title + ' ' + w.exercises.map(x => x.name).join(' ')).toLowerCase().includes(q)) : W; };
  const feed = l => l.length ? l.slice(0, ui.shown).map(post).join('') + (l.length > ui.shown ? '<div class="post"><button class="btn" data-a="more">Meer tonen</button></div>' : '') : '<p class="empty">Geen trainingen gevonden.</p>';
  const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  function monthDots(y, m, days, x0, y0, st, r) { const n = new Date(y, m + 1, 0).getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7; let s = ''; for (let i = 0; i < 42; i++) { const k = i - off + 1; if (k < 1 || k > n) continue; s += `<circle cx="${x0 + (i % 7) * st}" cy="${y0 + Math.floor(i / 7) * st}" r="${r}" fill="${days.has(m + '-' + k) ? 'var(--blue)' : '#38383a'}"/>`; } return s; }
  const daysOf = y => new Set(W.filter(w => new Date(w.start).getFullYear() === y).map(w => { const x = new Date(w.start); return x.getMonth() + '-' + x.getDate(); }));
  function streak() { let n = 0, s = L.weekStart(Date.now()); const has = a => W.some(w => w.start >= a && w.start < L.addDays(a, 7)); if (!has(s)) s = L.addDays(s, -7); while (has(s)) { n++; s = L.addDays(s, -7); } return n; }
  const V = {
    home() {
      const now = Date.now(), st = K.settings, old = W.length && DB.persistent && now - (st.backupAt || st.since || 0) > 14 * L.DAY, nx = L.nextRoutine(W, K.routines, K.custom, goal(), now);
      if (!W.length && !ui.skip) return onboarding();
      return root('Home', [['look', 'go', 'Zoeken', 'data-v="zoeken"'], ['log', 'jaar', 'Kalender']])
        + (nx ? `<button class="banner" data-a="routine" data-id="${esc(nx.routine.id)}"><span>Volgende training: ${esc(nx.routine.name)}</span>${ic('next')}</button>` : '')
        + (old ? `<div class="note pad"><p>Tijd voor een back-up. Je logboek staat alleen op dit toestel.</p><button class="btn main" style="margin-top:12px" data-a="backup">Back-up bewaren</button></div>` : '') + `<div id="list">${W.length ? feed(W) : '<p class="empty">Je trainingen komen hier te staan.</p>'}</div>`;
    },
    zoeken() { return sub('Zoeken') + `<input class="search" id="q" type="search" placeholder="Zoek op training of oefening" aria-label="Zoek in je trainingen" value="${esc(ui.q)}"><div id="list">${feed(found())}</div>`; },
    workouts() {
      const last = {}, nx = L.nextRoutine(W, K.routines, K.custom, goal(), Date.now()); W.slice(0, 80).forEach(w => { const c = routineOf(w); if (c && !last[c]) last[c] = w.start; });
      return root('Workout', [['plus', 'newroutine', 'Nieuw schema']])
        + `<div class="two" style="margin-top:10px"><button class="tile" data-a="start">${ic('plus')}Leeg starten</button><button class="tile" data-a="cardio">${ic('heart')}Cardio</button></div><h2>Schema’s</h2>`
        + [...K.routines.filter(r => !r.paused), ...K.routines.filter(r => r.paused)].map(r => `<section class="card"><div class="between"><button class="g" style="flex:1" data-a="routine" data-id="${esc(r.id)}"><h3>${esc(r.name)}</h3></button><button class="dots" data-a="rmenu" data-id="${esc(r.id)}" aria-label="Opties voor ${esc(r.name)}">${ic('dots')}</button></div><p class="mut">${esc(r.exercises.map(x => x.name).join(', ')) || 'Nog geen oefeningen'}</p><p style="margin-top:6px">${nx && nx.routine === r ? '<span class="link">Aan de beurt</span> ' : ''}<small>${r.paused ? 'Gepauzeerd. ' : ''}${last[r.id] ? 'Laatst: ' + ago(last[r.id]) : 'Nog niet gedaan'}</small></p><button class="btn main" data-a="start" data-id="${esc(r.id)}">Start schema</button></section>`).join('');
    },
    schema() {
      const r = K.routines.find(x => x.id === ui.id); if (!r) return V[ui.view = 'workouts']();
      const from = ui.period ? Date.now() - ui.period * L.DAY : 0, l = W.filter(w => routineOf(w) === r.id).reverse(), M = METR[ui.rm];
      return sub('Schema', [['pen', 'redit', 'Schema aanpassen'], ['dots', 'rmenu', 'Opties', `data-id="${esc(r.id)}"`]]) + `<h2 class="big">${esc(r.name)}</h2><p class="mut pad">${l.length ? `${l.length} keer gedaan, laatst ${ago(l[l.length - 1].start)}` : 'Nog niet gedaan'}</p><button class="btn main" data-a="start" data-id="${esc(r.id)}">Start schema</button><div style="height:12px"></div>`
        + chart(l.filter(w => w.start >= from).map(w => ({ t: w.start, v: M[1](w) })), p => M[2](p.v), { axis: M[3], label: M[0] + ' per training', sel: ['period', ui.period, PER] }) + chips('rm', ui.rm, Object.entries(METR).map(([k, m]) => [k, m[0]]))
        + `<div class="between" style="margin-top:14px"><h2 style="margin:0">Oefeningen</h2><button class="link" data-a="redit">Schema bewerken</button></div>`
        + r.exercises.map(x => { const p = plan(x.name, x), g = [...(x.range || L.range(info(x.name)))].sort((a, b) => a - b), k = info(x.name).kind; return `<section class="ex">${exHead(x.name)}${meta('clock', 'Rusttimer: ' + restTxt(restOf(x)))}${['kg', 'reps', 'assist'].includes(k) ? meta('aim', `Doel ${g[0]}-${g[1]} herhalingen`) : ''}${meta('up', p.why, 'tip2')}${table(p.sets, k)}</section>`; }).join('');
    },
    schemaedit() {
      const r = K.routines.find(x => x.id === ui.id); if (!r) return V[ui.view = 'workouts']();
      return sub('Schema bewerken', [['check', 'back', 'Klaar']]) + `<label class="field">Naam<input id="rname" data-r="name" value="${esc(r.name)}"></label><label class="chk"><input type="checkbox" id="ropt" data-r="optional" ${r.optional ? 'checked' : ''}>Optioneel: pas voorstellen als het weekdoel gehaald is</label>
      ${r.exercises.map((x, i) => { const g = x.range || L.range(info(x.name)); return `<section class="ex">${exHead(x.name, `<button class="dots" style="margin:0" data-a="rmove" data-i="${i}" data-d="-1" aria-label="${esc(x.name)} omhoog" ${i ? '' : 'disabled hidden'}>${ic('up')}</button><button class="dots" data-a="rdel" data-i="${i}" aria-label="Verwijder ${esc(x.name)}">${ic('x')}</button>`)}<div class="set">${[['sets', 'Sets', x.sets], ['min', 'Herh. van', g[0]], ['max', 'Herh. tot', g[1]], ['rest', 'Rust (sec)', restOf(x)]].map(([k, t, v]) => `<label>${t}<input inputmode="numeric" data-r="${k}" data-i="${i}" value="${esc(v)}"></label>`).join('')}</div></section>`; }).join('')}
      <div style="height:16px"></div><button class="btn main" data-a="pick" data-to="routine">Oefening toevoegen</button><button class="btn danger" data-a="rremove" data-id="${esc(r.id)}">Schema verwijderen</button>`;
    },
    workout() {
      const A = K.active; if (!A) return V[ui.view = 'workouts'](); const D = { exercises: clean(A) };
      return `<header class="hd sub">${btns([['down', 'back', 'Verkleinen']])}<h1>${esc(A.title)}</h1><button class="fin" data-a="finish">${A.edit ? 'Opslaan' : 'Afronden'}</button></header>
      <div class="kv status">${kv([['Duur', `<span class="link" id="clock">${A.edit ? dur(A.end - A.start) : clock(Date.now() - A.start)}</span>`], ['Volume', kg(vol(D))], ['Sets', D.exercises.reduce((a, x) => a + x.sets.length, 0)]])}</div>
      ${A.exercises.map((x, i) => exCard(x, i, A)).join('') || '<p class="empty">Voeg je eerste oefening toe.</p>'}
      <div style="height:18px"></div><button class="btn main" data-a="pick" data-to="active">Oefening toevoegen</button><button class="btn danger" data-a="discard">${A.edit ? 'Wijzigingen weggooien' : 'Training weggooien'}</button>`;
    },
    profiel() {
      const now = Date.now(), M = METR[ui.pm], n = ui.pp || Math.max(1, Math.round((L.weekStart(now) - L.weekStart(Math.min(now, ...W.map(w => w.start)))) / L.DAY / 7) + 1), s0 = L.weekStart(now), y = new Date().getFullYear(), days = daysOf(y);
      const P = Array.from({ length: n }, (_, i) => { const a = L.addDays(s0, -7 * (n - 1 - i)), b = L.addDays(a, 7); return { t: a, v: W.filter(w => w.start >= a && w.start < b).reduce((q, w) => q + M[1](w), 0) }; }), hr = ui.pm === 'dur', a = L.analyse(W, { custom: K.custom, goal: goal() });
      if (hr) P.forEach(p => p.v /= 60);
      return root(nm(), [['pen', 'me', 'Profiel aanpassen'], ['share', 'backup', 'Back-up bewaren'], ['gear', 'go', 'Instellingen', 'data-v="instellingen"']])
        + `<div class="me">${avatar('xl')}<div><strong>${esc(nm())}</strong><div class="kv">${kv([['Trainingen', W.length], ['Deze week', `${W.filter(w => w.start >= s0).length} van ${goal()}`], ['Weken op rij', streak()]])}</div></div></div>`
        + `<button class="banner" data-a="go" data-v="analyse"><span>${a.ready ? 'Analyse: ' + esc(a.insights[0].title[0].toLowerCase() + a.insights[0].title.slice(1)) : 'Bekijk je analyse'}</span>${ic('next')}</button>`
        + chart(P, p => M[2](hr ? p.v * 60 : p.v), { bars: 1, axis: hr ? v => nf(v) + ' uur' : M[3], now: 'deze week', pre: 'week van ', label: M[0] + ' per week', sel: ['pp', ui.pp, [[12, 'Laatste 3 maanden'], [52, 'Laatste jaar'], [0, 'Alles']]] }) + chips('pm', ui.pm, [['dur', 'Duur'], ['vol', 'Volume'], ['reps', 'Herhalingen']])
        + `<h2>Dashboard</h2><button class="year" data-a="jaar" aria-label="Jaaroverzicht ${y}, ${days.size} trainingsdagen"><svg viewBox="0 0 372 122">${MND.map((m, i) => { const x = 4 + (i % 6) * 62, yy = i < 6 ? 8 : 70; return `<text x="${x - 2}" y="${yy}" font-size="7" fill="#8e8e93">${m.toUpperCase()}</text>` + monthDots(y, i, days, x + 1, yy + 8, 7.6, 2.7); }).join('')}</svg><span class="o"><b>${String(y).slice(0, 2)}<i>${String(y).slice(2)}</i></b><em>JAAROVERZICHT</em></span></button>
        <div class="tiles">${[['chart', 'analyse', 'Analyse'], ['train', 'oefeningen', 'Oefeningen'], ['body', 'metingen', 'Metingen'], ['heart', 'cardio', 'Cardio']].map(([i, v, t]) => `<button class="tile" data-a="go" data-v="${v}">${ic(i)}${t}</button>`).join('')}</div>`;
    },
    jaar() {
      const y = ui.id, l = W.filter(w => new Date(w.start).getFullYear() === y), days = daysOf(y), c = {}; l.forEach(w => new Set(w.exercises.map(x => x.name)).forEach(n => c[n] = (c[n] || 0) + 1)); const years = W.map(w => new Date(w.start).getFullYear()), lo = Math.min(...years);
      return sub('Jaaroverzicht') + `<div class="between"><button class="dots" style="margin:0 0 0 -10px" data-a="yr" data-d="-1" aria-label="Vorig jaar" ${y > lo ? '' : 'disabled style="opacity:.25"'}>${ic('back')}</button><h2 class="big" style="font-size:40px;margin:0;font-weight:800">${String(y).slice(0, 2)}<span class="link">${String(y).slice(2)}</span></h2><button class="dots" data-a="yr" data-d="1" aria-label="Volgend jaar" ${y < new Date().getFullYear() ? '' : 'disabled style="opacity:.25"'}>${ic('next')}</button></div>
      <div class="kv" style="justify-content:space-between;margin:14px 0 24px">${kv([['Trainingen', l.length], ['Uren', nf(Math.round(l.reduce((a, w) => a + w.end - w.start, 0) / 36e5))], ['Volume', nf(Math.round(l.reduce((a, w) => a + vol(w), 0) / 1000)) + ' ton']])}</div>
      <div class="mon">${MND.map((m, i) => { const k = l.filter(w => new Date(w.start).getMonth() === i).length; return `<div><div class="between"><span>${m}</span><small>${k ? k + ' keer' : ''}</small></div><svg viewBox="0 0 142 122">${monthDots(y, i, days, 9, 10, 20.6, 7)}</svg></div>`; }).join('')}</div>
      <h2>Vaakst gedaan</h2>${Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, k]) => `<button class="li" data-a="ex" data-n="${esc(n)}">${fig(n)}<span class="g">${esc(n)}</span><span class="r mut">${k} keer</span></button>`).join('') || '<p class="empty">Geen trainingen in dit jaar.</p>'}`;
    },
    oefeningen() {
      const l = Object.keys(H).map(n => ({ n, r: H[n].filter(h => h.t > Date.now() - 180 * L.DAY).length, a: H[n].length })).sort((a, b) => b.r - a.r || b.a - a.a);
      return sub('Oefeningen') + `<input class="search" id="qe" type="search" placeholder="Zoek een oefening" aria-label="Zoek een oefening"><div id="exl">${l.map(({ n }) => { const b = L.best(H[n].flatMap(h => h.sets), info(n).kind); return `<button class="li s" data-a="ex" data-n="${esc(n)}">${fig(n)}<span class="g">${esc(n)}<small>${H[n].length} keer, laatst ${ago(H[n][H[n].length - 1].t)}</small></span><span class="r">${b ? esc(L.setTxt(b.s)) : '–'}<small>beste set</small></span></button>`; }).join('') || '<p class="empty">Na je eerste training staan je oefeningen hier.</p>'}</div>`;
    },
    oefening() {
      const n = ui.ex, k = info(n).kind, all = H[n] || [], from = ui.period ? Date.now() - ui.period * L.DAY : 0, isKg = k === 'kg', m = isKg ? ui.metric : 'max';
      const val = h => { if (m === 'vol') { const v = h.sets.reduce((a, s) => a + (s.type === 'warmup' ? 0 : (s.kg || 0) * (s.reps || 0)), 0); return v || null; } if (m === 'top') { const v = Math.max(0, ...h.sets.filter(s => s.type !== 'warmup' && s.reps > 0).map(s => s.kg || 0)); return v || null; } const b = L.best(h.sets, k); return !b ? null : k === 'assist' ? b.s.kg || 0 : k === 'reps' ? b.s.reps : k === 'dragen' ? b.s.kg : isKg ? b.v : b.s.sec / 60; };
      const P = all.filter(h => h.t >= from).map(h => ({ t: h.t, v: val(h) })).filter(p => p.v != null), rec = L.best(all.flatMap(h => h.sets), k), unit = { kg: ' kg', reps: ' herh.', assist: ' kg hulp', dragen: ' kg', tijd: ' min', cardio: ' min' }[k], ax = { kg: ' kg', dragen: ' kg', assist: ' kg', tijd: ' min', cardio: ' min', reps: '' }[k];
      const heavy = isKg && all.flatMap(h => h.sets).filter(s => s.type !== 'warmup' && s.reps > 0 && s.kg).sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
      return sub('Oefening') + `<div class="me" style="margin-bottom:14px"><div>${fig(n).replace('class="fig"', 'class="fig" style="width:84px;height:84px"')}</div><div><h2 class="big" style="margin:0">${esc(n)}</h2><p class="mut">${esc(info(n).muscle)}, ${all.length} keer gedaan</p></div></div>`
        + chart(P, p => nf(Math.round(p.v * 10) / 10) + unit, { axis: v => nf(v) + ax, label: 'Verloop van ' + n, sel: ['period', ui.period, PER] }) + (isKg ? chips('metric', m, [['max', 'Maximum'], ['top', 'Zwaarste set'], ['vol', 'Volume']]) : '')
        + (isKg && m === 'max' ? '<small>Geschat maximum voor 1 herhaling, berekend uit je beste set. Boven 12 herhalingen is het een ruwe schatting.</small>' : '')
        + `<h2>Records</h2>${(isKg ? [['Geschat maximum', rec ? kg(rec.v) : '–'], ['Zwaarste set', heavy ? L.setTxt(heavy) : '–'], ['Beste set', rec ? L.setTxt(rec.s) : '–']] : [['Beste set', rec ? L.setTxt(rec.s) : '–']]).map(([a, b]) => `<div class="li s"><span class="g mut">${a}</span><span class="r">${esc(b)}</span></div>`).join('')}
        <h2>Geschiedenis</h2>${[...all].reverse().slice(0, 20).map(h => `<section class="ex" style="padding-top:6px"><button class="in link" style="width:100%" data-a="view" data-id="${esc(h.id)}">${d(h.t)}</button>${table(h.sets, k)}</section>`).join('')}`;
    },
    training() {
      const w = W.find(x => x.id === ui.id); if (!w) return V[ui.view = 'home']();
      return sub('Training', [['dots', 'postmenu', 'Opties', `data-id="${esc(w.id)}"`]]) + `<h2 class="big">${esc(w.title)}</h2><p class="mut pad">${esc(d(w.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}, ${new Date(w.start).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</p>${w.note ? `<p class="pad">${esc(w.note)}</p>` : ''}
      <div class="kv">${kv([['Tijd', dur(w.end - w.start)], ['Volume', kg(vol(w))], ['Sets', w.exercises.reduce((a, x) => a + x.sets.length, 0)]])}</div><hr class="rule" style="margin-bottom:0">
      ${w.exercises.map(x => `<section class="ex">${exHead(x.name)}${x.note ? meta('pen', x.note) : ''}${table(x.sets, info(x.name).kind)}</section>`).join('')}<div style="height:18px"></div><button class="btn main" data-a="repeat" data-id="${esc(w.id)}">Nog eens doen</button>`;
    },
    analyse() {
      const a = L.analyse(W, { custom: K.custom, goal: goal() }), cl = '<button class="btn main" data-a="claude">Kopieer overzicht</button>';
      if (!a.ready) return sub('Analyse') + `<p class="empty">Na vier trainingen in acht weken verschijnt hier je analyse.</p>${W.length ? cl : ''}`;
      const at = ui.at || 'tips', R = L.review(W, K.routines, { custom: K.custom, goal: goal() }), top = sub('Analyse') + chips('atab', at, [['tips', 'Overzicht'], ['plan', 'Je schema'], ['ex', 'Oefeningen']]);
      if (at === 'plan') return top + aPlan(R); if (at === 'ex') return top + aEx(R);
      const mx = Math.max(22, ...a.muscles.map(m => m.sets));
      return top + (R.fits ? '' : `<button class="banner" data-a="atab" data-v="plan"><span>Er is een schema dat beter bij je past</span>${ic('next')}</button>`) + `<p class="mut pad" style="margin-top:8px">Gebaseerd op je laatste ${a.weeks} weken. Wat het meeste oplevert staat bovenaan.</p>
      ${a.insights.map(i => `<section class="ins ${i.tone}"><span class="tag">${i.tone === 'goed' ? '✓ Gaat goed' : 'Kan beter'}</span><h3>${esc(i.title)}</h3><p>${esc(i.fact)}</p><p class="do">${esc(i.tip)}</p></section>`).join('')}
      <h2>Sets per spiergroep per week</h2><p class="pad"><small>Tussen de lijnen zit je op ${L.VOL.from} tot ${L.VOL.to} sets, een gangbare richtlijn voor spiergroei. Spieren die meehelpen tellen half mee.</small></p>
      ${a.muscles.map(m => `<div class="bar"><span>${esc(m.muscle[0].toUpperCase() + m.muscle.slice(1))}</span><span class="track"><i style="width:${m.sets / mx * 100}%"></i><u style="left:${L.VOL.from / mx * 100}%;width:${(L.VOL.to - L.VOL.from) / mx * 100}%"></u></span><span class="r">${nf(Math.round(m.sets * 10) / 10)}</span></div>`).join('')}
      <h2>Doorvragen met Claude</h2><p class="pad">Kopieer een overzicht van je laatste acht weken en plak het in een gesprek met Claude.</p>${cl}
      <p style="margin-top:16px"><small>Dit is trainingsadvies op basis van je logboek. Bij pijn of een blessure gaat het advies van een arts of fysiotherapeut voor.</small></p>`;
    },
    metingen() {
      const l = [...K.weights].sort((a, b) => a.date - b.date);
      return sub('Metingen', [['plus', 'weigh', 'Gewicht invoeren']]) + `<h2>Lichaamsgewicht</h2>${l.length ? chart(l.map(x => ({ t: x.date, v: x.kg })), p => nf(p.v) + ' kg', { time: 1, axis: v => nf(v) + ' kg', label: 'Lichaamsgewicht' }) : ''}<button class="btn main" style="margin:12px 0 18px" data-a="weigh">Gewicht invoeren</button>${[...l].reverse().map(x => `<div class="li s"><span class="g">${nf(x.kg)} kg<small>${d(x.date)}</small></span><button class="dots" data-a="wdel" data-id="${esc(x.id)}" aria-label="Meting van ${d(x.date)} verwijderen">${ic('x')}</button></div>`).join('') || '<p class="empty">Nog geen metingen.</p>'}`;
    },
    cardio() {
      const l = []; for (const w of W) for (const x of w.exercises) if (info(x.name).kind === 'cardio') { const sec = x.sets.reduce((a, s) => a + (s.sec || 0), 0), km = x.sets.reduce((a, s) => a + (s.km || 0), 0); if (sec || km) l.push({ w, n: x.name, sec, km }); }
      const s = L.weekStart(Date.now()), P = Array.from({ length: 12 }, (_, i) => { const a = L.addDays(s, -7 * (11 - i)), b = L.addDays(a, 7); return { t: a, v: Math.round(l.filter(x => x.w.start >= a && x.w.start < b).reduce((q, x) => q + x.sec, 0) / 60) }; });
      return sub('Cardio', [['plus', 'cardio', 'Cardio loggen']]) + chart(P, p => p.v + ' min', { bars: 1, int: 1, now: 'deze week', pre: 'week van ', axis: v => nf(v) + ' min', label: 'Cardio in minuten per week' }) + `<button class="btn main" style="margin:12px 0 18px" data-a="cardio">Cardio loggen</button>${l.slice(0, 40).map(x => `<button class="li s" data-a="view" data-id="${esc(x.w.id)}">${fig(x.n)}<span class="g">${esc(x.n)}<small>${d(x.w.start)}</small></span><span class="r">${x.sec ? L.fmtSec(x.sec) : '–'}<small>${x.km && !/stair/i.test(x.n) ? nf(x.km) + ' km' : ''}</small></span></button>`).join('') || '<p class="empty">Nog geen cardio gelogd.</p>'}`;
    },
    instellingen() {
      const s = K.settings;
      return sub('Instellingen') + `<h2>Trainen</h2><label class="field">Weekdoel<select id="goal">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${n === s.goal ? 'selected' : ''}>${n} ${n === 1 ? 'training' : 'trainingen'}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="sound" ${s.sound !== false ? 'checked' : ''}>Geluid als de rusttijd voorbij is</label>
      <h2>Je gegevens</h2><p class="pad"><small>${DB.persistent ? `${W.length} trainingen en ${K.weights.length} metingen, alleen op dit toestel. ${s.backupAt ? 'Laatste back-up: ' + ago(s.backupAt) + '.' : 'Nog geen back-up gemaakt.'}` : 'Opslag is hier niet beschikbaar. Wat je invoert verdwijnt als je sluit.'}</small></p>
      <button class="btn" data-a="import">Hevy-export of back-up inlezen</button><button class="btn" data-a="backup">Back-up bewaren</button><button class="btn" data-a="csv">Exporteer als CSV</button><p style="margin-top:12px"><small>Bewaar je back-up in Bestanden of iCloud Drive. Verwijder je de app van je beginscherm, dan verdwijnt ook je logboek.</small></p>`;
    }
  };
  const n1 = v => nf(Math.round(v * 10) / 10), cap = s => s[0].toUpperCase() + s.slice(1);
  function aPlan(R) {
    const mx = Math.max(12, ...R.cur.concat(R.next).map(m => m.sets)), every = f => f > 0 ? nf(Math.round(7 / f)) + ' dagen' : 'nooit';
    const bars = l => `<h2>Sets per week bij ${R.goal} trainingen</h2><div class="lg"><span><i></i>${R.fits ? 'Je schema' : 'Nu'}</span>${l ? '<span><i class="n"></i>Voorstel</span>' : ''}</div>${R.cur.map((m, i) => `<div class="bar"><span>${cap(m.muscle)}</span><span class="pr"><i style="width:${m.sets / mx * 100}%"></i>${l ? `<i class="n" style="width:${l[i].sets / mx * 100}%"></i>` : ''}</span><span class="r">${n1(m.sets)}${l ? `<br>${n1(l[i].sets)}` : ''}</span></div>`).join('')}`;
    if (R.fits) return `<section class="ins goed"><span class="tag">✓ Past bij je doelen</span><h3>Je schema zit goed in elkaar</h3><p>Bij ${R.goal} trainingen per week komen je borst, rug en bovenbenen gemiddeld ${n1(L.midFreq(R.cur))} keer aan de beurt.</p><p class="do">Houd dit minstens acht weken vol voordat je iets verandert.</p></section>${bars()}`;
    return `<section class="ins"><span class="tag">Kan beter</span><h3>${esc(R.planName)} past beter bij hoe vaak je gaat</h3><p>Je traint gemiddeld ${n1(R.avg)} keer per week. Met ${esc(R.names.slice(0, 3).join(', '))} komen je borst, rug en bovenbenen dan ongeveer elke ${every(R.freq[0])} aan de beurt. Met ${esc(R.planName)} is dat elke ${every(R.freq[1])}.</p>${R.thin.length ? `<p>Ook als je je doel van ${R.goal} wel haalt, krijgen ${esc(R.thin.join(', ').replace(/, ([^,]*)$/, ' en $1'))} in je huidige schema minder dan 4 sets per week.</p>` : ''}<p class="do">Sla je een training over, dan komen je borst, rug en bovenbenen die week toch aan de beurt.</p>${R.next.some((m, i) => m.sets < R.cur[i].sets - .9) ? `<p class="mut" style="margin-top:8px">Wat je inlevert: ${R.next.map((m, i) => [m, R.cur[i]]).filter(([m, c]) => m.sets < c.sets - .9).map(([m, c]) => `${m.muscle} gaat van ${n1(c.sets)} naar ${n1(m.sets)} sets`).join(', ')}.</p>` : ''}</section>
    ${bars(R.next)}<h2>Het voorstel</h2>${R.plan.map((r, i) => `<section class="card"><h3>${esc(r.name)}</h3><p class="mut">Ongeveer ${R.mins[i]} minuten</p>${r.exercises.map(x => { const g = x.range || L.range(info(x.name)); return `<button class="li" data-a="ex" data-n="${esc(x.name)}">${fig(x.name)}<span class="g">${esc(x.name)}<small>${x.sets} sets van ${g[0]} tot ${g[1]}</small></span></button>`; }).join('')}</section>`).join('')}
    <button class="btn main" data-a="adopt">Gebruik dit schema</button><p style="margin:12px 0"><small>Je huidige schema’s verdwijnen niet, ze komen op pauze te staan. Je trainingen worden wel langer: nu ongeveer ${Math.min(...R.curMins)} tot ${Math.max(...R.curMins)} minuten.</small></p>
    <h2>Wil je Push, Pull, Benen houden?</h2><p class="pad">Dat kan ook. Bij evenveel sets per week leveren een splitschema en full body evenveel kracht en spiermassa op. Het verschil zit bij jou in de weken waarin je minder vaak gaat. Neem dan wel de aanpassingen over bij Oefeningen.</p><button class="btn" data-a="atab" data-v="ex">Bekijk aanpassingen</button>`;
  }
  function aEx(R) {
    const rn = id => K.routines.find(r => r.id === id)?.name || '';
    return `<h2>${R.tips.length ? 'Dit zou ik veranderen' : 'Geen wijzigingen nodig'}</h2>${R.tips.map(t => `<section class="ins"><span class="tag">${t.type === 'swap' ? 'Vervangen in ' + esc(rn(t.routine)) : t.type === 'add' ? 'Toevoegen aan ' + esc(rn(t.routine)) : 'Let op bij je keuze'}</span>${t.from ? `<div class="li">${fig(t.from)}<span class="g mut">${esc(t.from)}<small>nu</small></span></div>` : ''}<button class="li" data-a="ex" data-n="${esc(t.to)}">${fig(t.to)}<span class="g">${esc(t.to)}${t.sets && t.range ? `<small>${t.sets} sets van ${t.range[0]} tot ${t.range[1]}</small>` : '<small>beter</small>'}</span></button><p style="margin-top:8px">${esc(t.why)}</p>${t.care ? `<p class="mut">${esc(t.care)}</p>` : ''}${t.type === 'tip' ? '' : `<button class="btn main" style="margin-top:12px" data-a="apply" data-id="${t.id}">${t.type === 'swap' ? 'Vervangen' : 'Toevoegen'}</button>`}</section>`).join('')}
    <h2>Deze kun je houden</h2>${R.keep.map(k => `<button class="li s" data-a="ex" data-n="${esc(k.name)}">${fig(k.name)}<span class="g">${esc(k.name)}<small>${esc(k.why)}</small></span></button>`).join('')}
    <p style="margin-top:16px"><small>Vrije gewichten en machines geven in onderzoek ongeveer evenveel spiergroei. Wissel daarom niet zonder reden, want dan kun je je voortgang slecht vergelijken.</small></p>`;
  }
  const PER = [[90, '3 maanden'], [365, 'Jaar'], [0, 'Alles']];
  function onboarding() {
    const ios = /iPhone|iPad/.test(navigator.userAgent), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    return root('Je gymlogboek') + `<div class="two" style="grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0 22px">${['Bench Press (Barbell)', 'Lat Pulldown (Cable)', 'Squat (Barbell)', 'Shoulder Press (Dumbbell)'].map(n => fig(n).replace('class="fig"', 'class="fig" style="width:100%;height:auto"')).join('')}</div>
    ${ios && !app ? '<div class="note"><b>Zet de app eerst op je beginscherm</b><ol><li>Tik in Safari op Deel.</li><li>Kies Zet op beginscherm.</li><li>Open de app vanaf je beginscherm en ga daar verder.</li></ol><small>De app op je beginscherm heeft een eigen opslag. Gegevens die je hier inleest, gaan niet mee.</small></div>' : ''}
    <h2>Neem je historie mee uit Hevy</h2><p class="pad">Lees de CSV-bestanden met je workouts en metingen in. Je schema’s, records en grafieken staan dan meteen klaar.</p><button class="btn main" data-a="import">Bestanden kiezen</button><button class="btn" data-a="skip">Leeg beginnen</button>`;
  }
  // Vertaalt de twee invoervelden naar de opgeslagen eenheden en terug.
  const get = (s, k, c) => { const v = k === 'cardio' ? (c ? s.km : s.sec == null ? null : Math.round(s.sec / 6) / 10) : k === 'tijd' ? (s.sec == null ? null : c ? Math.round(s.sec % 60) : Math.floor(s.sec / 60)) : c ? (k === 'dragen' ? (s.km == null ? null : Math.round(s.km * 1000)) : s.reps) : s.kg; return v == null ? '' : String(v).replace('.', ','); };
  const put = (s, k, c, t) => { const v = L.num(t); if (k === 'cardio') c ? s.km = v : s.sec = v == null ? null : Math.round(v * 60); else if (k === 'tijd') { const m = Math.floor((s.sec || 0) / 60), q = (s.sec || 0) % 60; s.sec = c ? m * 60 + (v || 0) : (v || 0) * 60 + q; } else if (!c) s.kg = v; else if (k === 'dragen') s.km = v == null ? null : v / 1000; else s.reps = v == null ? null : Math.round(v); };
  function exCard(x, i, A) {
    const k = info(x.name).kind, h = (H[x.name] || []).filter(h => h.id !== A.id && h.t < A.start), p = h[h.length - 1]; let n = 0;
    const pw = p ? p.sets.filter(s => s.type === 'warmup') : [], pn = p ? p.sets.filter(s => s.type !== 'warmup') : []; let wi = 0;
    const short = s => !s ? '–' : ['kg', 'assist'].includes(k) && s.kg ? `${nf(s.kg)} × ${s.reps ?? '–'}` : L.setTxt(s).replace(' herh.', '').replace(' kg', '');
    return `<section class="ex live">${exHead(x.name, `<button class="dots" data-a="exmenu" data-i="${i}" aria-label="Opties voor ${esc(x.name)}">${ic('dots')}</button>`)}
    ${x.note ? meta('pen', x.note) : ''}${x.why && !A.edit ? meta('up', x.why, 'tip2') : ''}${A.edit ? '' : meta('clock', 'Rusttimer: ' + restTxt(restOf(x)))}
    <div class="tb"><div class="tr th"><span>Set</span><span>Vorige</span><span>${COL[k][0]}</span><span>${COL[k][1]}</span><span>${ic('check')}</span></div>
    ${x.sets.map((s, j) => { const wu = s.type === 'warmup', q = wu ? pw[wi++] : pn[n++], t = wu ? 'W' : n; return `<div class="tr ${s.done ? 'done' : ''}"><button class="${wu ? 'w' : ''}" data-a="setmenu" data-i="${i}" data-j="${j}" aria-label="Opties voor set ${t}">${t}</button><span class="pv">${esc(short(q))}</span>${[0, 1].map(c => `<input id="s${i}-${j}-${c}" data-i="${i}" data-j="${j}" data-c="${c}" inputmode="decimal" autocomplete="off" placeholder="–" aria-label="${COL[k][c]} set ${t}" value="${esc(get(s, k, c))}">`).join('')}<button class="ck" data-a="done" data-i="${i}" data-j="${j}" aria-pressed="${!!s.done}" aria-label="Set ${t} klaar"><span>${ic('check')}</span></button></div>`; }).join('')}</div>
    <button class="add" data-a="addset" data-i="${i}">Set toevoegen</button></section>`;
  }
  function render() {
    charts = {}; const y = scrollY; main.innerHTML = V[ui.view](); scrollTo(0, y); draw();
    const tab = ROOT.includes(ui.view) ? ui.view : ['workout', 'schema', 'schemaedit'].includes(ui.view) ? 'workouts' : [...ui.stack].reverse().find(s => ROOT.includes(s.view))?.view || 'home';
    $('#nav').innerHTML = [['home', 'home', 'Home'], ['workouts', 'train', 'Workout'], ['profiel', 'user', 'Profiel']].map(([v, i, t]) => `<button data-a="go" data-v="${v}" ${tab === v ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('');
    $('#nav').hidden = ui.view === 'workout' || (ui.view === 'home' && !W.length && !ui.skip); document.body.classList.toggle('nonav', $('#nav').hidden); restUI(); awake();
  }

  /* ---------- training ---------- */
  const saveA = () => setK('active', K.active);
  function plan(name, r) { const g = L.suggest(name, (H[name] || []), { info: info(name), sets: r && r.sets, range: r && r.range }); return { name, note: '', rest: r?.rest, why: g.why, sets: g.sets.map(s => ({ ...s, done: false })) }; }
  // Loopt er al een training, dan kies je eerst wat daarmee gebeurt. Daarna gaat `fn` alsnog door.
  const setsDone = () => K.active.exercises.reduce((a, x) => a + x.sets.filter(s => s.done).length, 0);
  function free(fn, what) {
    if (!K.active) return fn(); const A = K.active, n = setsDone(), t = esc(A.title); ui.next = fn;
    open(`<h2>${t} is nog bezig</h2><p>${A.edit ? 'Je hebt wijzigingen in deze training openstaan.' : n ? `Je hebt ${n} ${n === 1 ? 'set' : 'sets'} afgevinkt.` : 'Je hebt nog geen sets afgevinkt.'} Wat wil je ermee doen voordat je ${esc(what)}?</p>
    ${n ? `<button class="btn main" data-a="finish2">${A.edit ? 'Opslaan' : t + ' afronden'}</button>` : ''}<button class="btn" data-a="resume">Verder met ${t}</button><button class="btn danger" data-a="discard2">${A.edit ? 'Wijzigingen weggooien' : t + ' weggooien'}</button>`);
  }
  function begin(title, routineId, exercises) { K.active = { id: uid(), title, routineId, start: Date.now(), exercises }; saveA(); go('workout'); }
  function clean(A) { return A.exercises.map(x => ({ name: x.name, note: x.note || '', superset: x.superset || '', sets: x.sets.filter(s => s.done).map(({ done, ...s }) => s) })).filter(x => x.sets.length); }
  function records(w) {
    const out = [];
    for (const n of new Set(w.exercises.map(x => x.name))) { const k = info(n).kind; if (['cardio', 'tijd'].includes(k)) continue; const p = L.best((H[n] || []).filter(h => h.id !== w.id && h.t < w.start).flatMap(h => h.sets), k), c = L.best(w.exercises.filter(x => x.name === n).flatMap(x => x.sets), k); if (p && c && c.v > p.v + 1e-6) out.push(`${n}: ${L.setTxt(c.s)}`); }
    return out;
  }
  function finishSheet() {
    const A = K.active, done = clean(A), open_ = A.exercises.reduce((a, x) => a + x.sets.filter(s => !s.done).length, 0); if (!done.length) return open(`<h2>Nog geen sets afgevinkt</h2><p>Er is niets om op te slaan. Vink een set af, of sluit deze training zonder op te slaan.</p><button class="btn main" data-a="resume">Verder trainen</button><button class="btn danger" data-a="discard2">Sluiten zonder opslaan</button>`);
    const r = K.routines.find(r => r.id === A.routineId), diff = r && !A.edit && r.exercises.map(x => x.name).join() !== done.map(x => x.name).join(), end = A.edit ? A.end : Date.now();
    open(`<h2>${A.edit ? 'Wijzigingen opslaan' : 'Training afronden'}</h2>${open_ ? `<p>${open_} niet afgevinkte ${open_ === 1 ? 'set wordt' : 'sets worden'} niet bewaard.</p>` : ''}
    <label class="field">Naam<input id="ftitle" value="${esc(A.title)}"></label><div class="two"><label class="field">Begin<input id="fstart" type="datetime-local" value="${local(A.start)}"></label><label class="field">Duur in minuten<input id="fdur" inputmode="numeric" value="${Math.max(1, Math.round((end - A.start) / 6e4))}"></label></div>
    <label class="field">Notitie<textarea id="fnote">${esc(A.note || '')}</textarea></label>${diff ? '<label class="chk"><input type="checkbox" id="fsync">Gebruik deze oefeningen voortaan in het schema</label>' : ''}
    <button class="btn main" data-a="save">Opslaan</button><button class="btn" data-a="close">Terug</button>`);
  }
  async function saveWorkout() {
    const A = K.active, st = new Date($('#fstart').value).getTime() || A.start, start = Math.abs(st - A.start) < 6e4 ? A.start : st, w = { id: A.id, title: $('#ftitle').value.trim() || A.title, routineId: A.routineId || null, start, end: start + Math.max(1, L.num($('#fdur').value) || 1) * 6e4, note: $('#fnote').value.trim(), exercises: clean(A) };
    if (start > Date.now()) return toast('De begintijd ligt in de toekomst.');
    if ($('#fsync')?.checked) { const r = K.routines.find(r => r.id === A.routineId); r.exercises = w.exercises.map(x => ({ ...(r.exercises.find(y => y.name === x.name) || { name: x.name }), sets: Math.max(1, x.sets.filter(s => s.type !== 'warmup').length) })); setK('routines', K.routines); }
    const rec = A.edit ? [] : records(w); await saveW(w); await setK('active', null); setK('rest', null); restUI();
    if (ui.next) { const f = ui.next; ui.next = null; close(); ui.view = 'home'; f(); return toast(`${w.title} is opgeslagen` + (rec.length ? ` met ${rec.length} ${rec.length === 1 ? 'record' : 'records'}.` : '.')); }
    if (A.edit) { close(); ui.stack = [{ view: 'home' }]; return go('training', { id: w.id }, true); }
    go('home'); open(`<h2>Training opgeslagen</h2><div class="kv pad">${kv([['Tijd', dur(w.end - w.start)], ['Volume', kg(vol(w))], ['Sets', w.exercises.reduce((a, x) => a + x.sets.length, 0)]])}</div>${rec.length ? `<h2>${rec.length} ${rec.length === 1 ? 'nieuw record' : 'nieuwe records'}</h2><ul>${rec.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}<button class="btn main" data-a="close">Klaar</button>`);
  }
  // Balk boven het menu zolang er een training loopt; toont ook de resterende rust.
  function barUI() {
    const e = $('#bar'), A = K.active, on = !!A && ui.view !== 'workout'; e.hidden = !on; document.body.classList.toggle('hasbar', on); if (!on) return;
    const left = K.rest ? Math.ceil((K.rest.end - Date.now()) / 1000) : 0, n = setsDone(), t = A.edit ? 'Wijzigingen nog niet opgeslagen' : `${clock(Date.now() - A.start)}, ${n} ${n === 1 ? 'set' : 'sets'}` + (left > 0 ? `, rust ${L.fmtSec(left)}` : '');
    if (e.dataset.t !== A.id + A.title) { e.dataset.t = A.id + A.title; e.innerHTML = `<button class="g" data-a="resume" aria-label="Verder met ${esc(A.title)}"><i></i><span><b>${esc(A.title)} ${A.edit ? 'aanpassen' : 'is bezig'}</b><small></small></span></button><button class="fin" data-a="finish">${A.edit ? 'Opslaan' : 'Afronden'}</button><button class="dots" data-a="barmenu" aria-label="Opties voor lopende training">${ic('dots')}</button>`; }
    const m = e.querySelector('small'); if (m.textContent !== t) m.textContent = t;
  }
  function restUI() {
    const e = $('#rest'), r = K.rest; e.hidden = !r || ui.view !== 'workout'; barUI(); if (!r) return;
    const left = Math.ceil((r.end - Date.now()) / 1000); e.className = left <= 0 ? 'over' : '';
    if (left <= -120) { setK('rest', null); e.hidden = true; return; }
    if (!e.firstChild) e.innerHTML = '<div><b></b><button data-a="rest" data-d="-15">−15</button><button data-a="rest" data-d="15">+15</button><button data-a="rest" data-d="0">Stop</button></div>';
    e.querySelector('b').textContent = left > 0 ? 'Rust ' + L.fmtSec(left) : 'Volgende set';
    if (left <= 0 && !r.rang) { r.rang = true; if (left > -5) beep(); }
  }
  setInterval(() => { if (K.rest) restUI(); else barUI(); const c = $('#clock'); if (c && K.active && !K.active.edit) c.textContent = clock(Date.now() - K.active.start); }, 250);
  function beep() { if (!audio || K.settings.sound === false) return; try { [0, .25, .5].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .18); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .2); }); } catch { } }
  async function awake() { const want = ui.view === 'workout' && !document.hidden; try { if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); else if (!want && lock) { lock.release(); lock = null; } } catch { } }
  document.addEventListener('visibilitychange', () => { awake(); restUI(); });

  /* ---------- oefening kiezen ---------- */
  function picker(q = '') {
    const s = q.trim().toLowerCase(), all = [...new Set([...Object.keys(H), ...Object.keys(K.custom), ...Object.keys(LIB)])].filter(n => n.toLowerCase().includes(s) || info(n).muscle.includes(s)).sort((a, b) => (H[b]?.length || 0) - (H[a]?.length || 0) || a.localeCompare(b));
    return all.slice(0, 60).map(n => `<button class="li s" data-a="choose" data-n="${esc(n)}">${fig(n)}<span class="g">${esc(n)}<small>${esc(info(n).muscle)}${H[n] ? ' · ' + H[n].length + ' keer' : ''}</small></span></button>`).join('') + (s ? `<button class="btn" style="margin-top:12px" data-a="newex">Maak “${esc(q.trim())}” aan</button>` : '');
  }
  const openPicker = to => { ui.to = to; open(`<h2>Oefening kiezen</h2><input class="search" id="qp" type="search" placeholder="Zoek op naam of spiergroep" aria-label="Zoek een oefening"><div id="pl">${picker()}</div><button class="btn" data-a="close" style="margin-top:12px">Sluiten</button>`); };
  function choose(n) {
    const A = K.active, t = ui.to; close();
    if (t === 'routine') { K.routines.find(r => r.id === ui.id).exercises.push({ name: n, sets: 3 }); setK('routines', K.routines); }
    else { const x = plan(n); if (A.edit) x.sets.forEach(s => s.done = true); if (t === 'active') A.exercises.push(x); else A.exercises[+t] = x; saveA(); }
    render(); if (t === 'active') document.querySelectorAll('.ex')[A.exercises.length - 1]?.scrollIntoView({ block: 'center' });
  }

  /* ---------- bestanden ---------- */
  async function deliver(name, text, type) {
    const f = new File([text], name, { type });
    if (navigator.canShare?.({ files: [f] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
  }
  function checkBackup(b) {
    const ok = b && b.app === 'gym' && Array.isArray(b.workouts) && b.kv && Array.isArray(b.kv.routines) && Array.isArray(b.kv.weights) && b.workouts.every(w => typeof w.id === 'string' && typeof w.title === 'string' && isFinite(w.start) && isFinite(w.end) && Array.isArray(w.exercises) && w.exercises.every(x => typeof x.name === 'string' && Array.isArray(x.sets)));
    if (!ok) throw new Error('Deze back-up is niet volledig.'); return b;
  }
  async function readFiles(files) {
    const msg = []; let nw = 0;
    for (const f of files) try {
      const t = await f.text();
      if (t.trim()[0] === '{') { const b = checkBackup(JSON.parse(t)); ui.backup = b; open(`<h2>Back-up terugzetten?</h2><p>De back-up bevat ${b.workouts.length} workouts. Alles wat nu in de app staat (${W.length} workouts) wordt vervangen.</p><button class="btn main" data-a="restore">Terugzetten</button><button class="btn" data-a="close">Annuleren</button>`); return; }
      const r = L.importCSV(t);
      if (r.kind === 'workouts') {
        const key = w => Math.floor(w.start / 6e4) + '|' + w.title, ids = new Set(W.map(w => w.id)), ks = new Set(W.map(key)), first = !W.length, add = r.items.filter(w => !ids.has(w.id) && !ks.has(key(w)));
        await DB.putWorkouts(add); W.push(...add); reindex(); nw += add.length;
        if (first && !K.touched) await setK('routines', L.deriveRoutines(W, K.custom));
        msg.push(`${add.length} workouts toegevoegd` + (r.items.length - add.length ? `, ${r.items.length - add.length} stonden er al in` : ''));
      } else { const ids = new Set(K.weights.map(x => x.id)), add = r.items.filter(x => !ids.has(x.id)); await setK('weights', K.weights.concat(add)); msg.push(`${add.length} metingen toegevoegd`); }
      if (r.skipped) msg.push(`${r.skipped} regels overgeslagen`);
    } catch (e) { msg.push(`${f.name}: ${e.message}`); }
    navigator.storage?.persist?.().catch(() => { }); go('home'); toast(msg.join('. ') + '.');
  }
  const file = document.createElement('input'); file.type = 'file'; file.multiple = true; file.hidden = true; document.body.append(file); file.onchange = () => { const f = [...file.files]; file.value = ''; if (f.length) readFiles(f); };

  // Profielfoto: verkleind en alleen op dit toestel bewaard.
  const pic = document.createElement('input'); pic.type = 'file'; pic.accept = 'image/*'; pic.hidden = true; document.body.append(pic);
  pic.onchange = async () => { const f = pic.files[0]; pic.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image(); im.src = u; try { await im.decode(); const c = document.createElement('canvas'), z = Math.min(im.width, im.height); c.width = c.height = 256; c.getContext('2d').drawImage(im, (im.width - z) / 2, (im.height - z) / 2, z, z, 0, 0, 256, 256); act.me2(); setK('photo', c.toDataURL('image/jpeg', .85)); render(); } catch { toast('Deze foto kan ik niet openen.'); } URL.revokeObjectURL(u); };

  /* ---------- acties ---------- */
  const act = {
    go: e => go(e.v, { q: '' }), back, close, undo: () => { $('#toast').classList.remove('on'); undo?.(); undo = null; render(); },
    metric: e => { ui.metric = e.v; render(); }, rm: e => { ui.rm = e.v; render(); }, pm: e => { ui.pm = e.v; render(); }, more: () => { ui.shown += 20; render(); },
    jaar: () => go('jaar', { id: new Date().getFullYear() }), yr: e => { ui.id += +e.d; render(); }, redit: () => go('schemaedit'),
    rmenu: e => { const r = K.routines.find(x => x.id === e.id); open(`<h2>${esc(r.name)}</h2><button class="btn" data-a="redit2" data-id="${esc(r.id)}">Schema bewerken</button><button class="btn" data-a="pause" data-id="${esc(r.id)}">${r.paused ? 'Weer gebruiken' : 'Pauzeren'}</button><button class="btn danger" data-a="rremove" data-id="${esc(r.id)}">Schema verwijderen</button><button class="btn" data-a="close">Sluiten</button>`); },
    pause: e => { const r = K.routines.find(x => x.id === e.id); r.paused = !r.paused; setK('routines', K.routines); close(); render(); toast(`${r.name} ${r.paused ? 'staat op pauze.' : 'doet weer mee.'}`); },
    atab: e => { ui.at = e.v; render(); scrollTo(0, 0); },
    adopt: () => { const old = clone(K.routines), p = L.review(W, K.routines, { custom: K.custom, goal: goal() }).plan, ids = new Set(p.map(r => r.id)); setK('routines', [...p, ...K.routines.filter(r => !ids.has(r.id)).map(r => ({ ...r, paused: true }))]); setK('touched', true); undo = () => { setK('routines', old); }; go('workouts'); toast('Je nieuwe schema staat klaar. Je oude schema’s staan op pauze.', 1); },
    apply: e => { const old = clone(K.routines), t = L.review(W, K.routines, { custom: K.custom, goal: goal() }).tips.find(t => t.id === e.id), r = t && K.routines.find(r => r.id === t.routine); if (!r) return; const x = { name: t.to, sets: t.sets || 3, ...(t.range ? { range: t.range } : {}) }, i = r.exercises.findIndex(y => y.name === t.from); if (i >= 0) r.exercises.splice(i, 1); r.exercises.splice(t.at ?? (i >= 0 ? i : r.exercises.length), 0, x); setK('routines', K.routines); undo = () => setK('routines', old); render(); toast(`${t.to} staat nu in ${r.name}.`, 1); }, redit2: e => { close(); go('schemaedit', { id: e.id }); },
    postmenu: e => { const w = W.find(x => x.id === e.id), i = esc(w.id); open(`<h2>${esc(w.title)}</h2><button class="btn" data-a="repeat" data-id="${i}">Nog eens doen</button><button class="btn" data-a="edit" data-id="${i}">Aanpassen</button><button class="btn danger" data-a="del" data-id="${i}">Verwijderen</button><button class="btn" data-a="close">Sluiten</button>`); },
    me: () => open(`<h2>Profiel aanpassen</h2><label class="field">Naam<input id="mname" value="${esc(K.settings.name || '')}"></label><button class="btn" data-a="photo">${K.photo ? 'Andere foto kiezen' : 'Foto kiezen'}</button>${K.photo ? '<button class="btn danger" data-a="nophoto">Foto verwijderen</button>' : ''}<button class="btn main" data-a="me2">Opslaan</button>`),
    me2: () => { setK('settings', { ...K.settings, name: $('#mname').value.trim() }); close(); render(); }, photo: () => pic.click(), nophoto: () => { act.me2(); setK('photo', null); render(); },
    ex: e => go('oefening', { ex: e.n }), view: e => go('training', { id: e.id }), routine: e => go('schema', { id: e.id }), skip: () => go('home', { skip: 1 }),
    start: e => { const rt = K.routines.find(x => x.id === e.id); free(() => act.start2(e), rt ? `${rt.name} start` : 'een nieuwe training start'); },
    start2: e => { const r = K.routines.find(x => x.id === e.id); begin(r ? r.name : 'Workout', r?.id, r ? r.exercises.map(x => plan(x.name, x)) : []); },
    repeat: e => { close(); const w = W.find(x => x.id === e.id); free(() => begin(w.title, routineOf(w), [...new Set(w.exercises.map(x => x.name))].map(n => plan(n))), `${w.title} start`); },
    edit: e => { close(); free(() => act.edit2(e), 'een andere training aanpast'); },
    edit2: e => { const w = clone(W.find(x => x.id === e.id)); w.edit = true; w.exercises.forEach(x => x.sets.forEach(s => s.done = true)); K.active = w; saveA(); go('workout'); },
    del: e => { close(); const w = W.find(x => x.id === e.id); W = W.filter(x => x !== w); reindex(); DB.delWorkout(w.id)?.catch?.(fail); undo = () => saveW(w); go('home'); toast('Training verwijderd.', 1); },
    done: e => {
      const A = K.active, x = A.exercises[e.i], s = x.sets[e.j], k = info(x.name).kind; if (!s.done && ((['kg', 'reps', 'assist'].includes(k) && !(s.reps > 0)) || (['tijd', 'cardio'].includes(k) && !(s.sec > 0)) || (k === 'dragen' && !(s.kg > 0)))) return toast(['tijd', 'cardio'].includes(k) ? 'Vul eerst een tijd in.' : k === 'dragen' ? 'Vul eerst een gewicht in.' : 'Vul eerst je herhalingen in.');
      s.done = !s.done; try { audio ||= new (window.AudioContext || webkitAudioContext)(); audio.resume(); } catch { }
      const sec = s.type === 'warmup' ? Math.min(60, restOf(x)) : restOf(x); if (s.done && !A.edit && sec) { setK('rest', { end: Date.now() + sec * 1000 }); restUI(); }
      saveA(); render();
    },
    addset: e => { const x = K.active.exercises[e.i], l = x.sets[x.sets.length - 1]; x.sets.push({ ...(l || { kg: null, reps: null, km: null, sec: null }), type: 'normal', done: !!K.active.edit }); saveA(); render(); },
    setmenu: e => { const s = K.active.exercises[e.i].sets[e.j]; open(`<h2>Set</h2><button class="btn" data-a="warm" data-i="${+e.i}" data-j="${+e.j}">${s.type === 'warmup' ? 'Maak er een werkset van' : 'Maak er een warming-up van'}</button><button class="btn danger" data-a="delset" data-i="${+e.i}" data-j="${+e.j}">Set verwijderen</button><button class="btn" data-a="close">Sluiten</button>`); },
    warm: e => { const s = K.active.exercises[e.i].sets[e.j]; s.type = s.type === 'warmup' ? 'normal' : 'warmup'; saveA(); close(); render(); }, delset: e => { K.active.exercises[e.i].sets.splice(e.j, 1); saveA(); close(); render(); },
    exmenu: e => { const x = K.active.exercises[e.i], i = +e.i; open(`<h2>${esc(x.name)}</h2><label class="field">Notitie<textarea id="xnote" data-i="${i}">${esc(x.note)}</textarea></label><button class="btn" data-a="close">Klaar</button><button class="btn" data-a="pick" data-to="${i}">Vervangen door andere oefening</button>${i ? `<button class="btn" data-a="xup" data-i="${i}">Omhoog verplaatsen</button>` : ''}${H[x.name] ? `<button class="btn" data-a="exopen" data-n="${esc(x.name)}">Bekijk voortgang</button>` : ''}<button class="btn danger" data-a="xdel" data-i="${i}">Oefening verwijderen</button>`); },
    exopen: e => { close(); go('oefening', { ex: e.n }); }, xup: e => { const l = K.active.exercises, i = +e.i;[l[i - 1], l[i]] = [l[i], l[i - 1]]; saveA(); close(); render(); }, xdel: e => { K.active.exercises.splice(e.i, 1); saveA(); close(); render(); },
    pick: e => openPicker(e.to), choose: e => choose(e.n), finish: () => { ui.next = null; finishSheet(); }, finish2: finishSheet, resume: () => { ui.next = null; close(); if (ui.view !== 'workout') go('workout'); },
    barmenu: () => { const A = K.active, t = esc(A.title); open(`<h2>${t}</h2><button class="btn main" data-a="resume">Verder trainen</button><button class="btn" data-a="finish">${A.edit ? 'Wijzigingen opslaan' : 'Training afronden'}</button><button class="btn danger" data-a="discard">${A.edit ? 'Wijzigingen weggooien' : 'Training weggooien'}</button><button class="btn" data-a="close">Sluiten</button>`); }, save: saveWorkout,
    discard: () => { ui.next = null; open(`<h2>${K.active.edit ? 'Wijzigingen' : 'Training'} weggooien?</h2><p>${K.active.edit ? 'De oorspronkelijke training blijft staan.' : 'Alles wat je in deze training hebt ingevuld verdwijnt.'}</p><button class="btn main" data-a="discard2">Weggooien</button><button class="btn" data-a="close">Terug</button>`); },
    discard2: () => { const f = ui.next; ui.next = null; setK('active', null); setK('rest', null); restUI(); ui.view = 'workouts'; close(); go('workouts'); f?.(); },
    rest: e => { if (+e.d) { K.rest.end = Math.max(Date.now(), K.rest.end) + e.d * 1000; K.rest.rang = false; setK('rest', K.rest); } else setK('rest', null); restUI(); },
    newex: () => { const n = $('#qp').value.trim(); open(`<h2>Nieuwe oefening</h2><label class="field">Naam<input id="nn" value="${esc(n)}"></label><label class="field">Spiergroep<select id="nm">${L.MUSCLES.concat(L.EXTRA).map(m => `<option>${m}</option>`).join('')}</select></label><label class="field">Wat houd je bij?<select id="nk">${Object.entries(KIND).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="nc">Grote oefening met meerdere spieren</label><button class="btn main" data-a="newex2">Toevoegen</button>`); },
    newex2: () => { const n = $('#nn').value.trim(); if (!n) return toast('Geef de oefening een naam.'); K.custom[n] = { name: n, muscle: $('#nm').value, secondary: [], kind: $('#nk').value, compound: $('#nc').checked }; setK('custom', K.custom); choose(n); },
    newroutine: () => { const r = { id: uid(), name: 'Nieuw schema', optional: false, exercises: [] }; K.routines.push(r); setK('routines', K.routines); setK('touched', true); go('schemaedit', { id: r.id }); },
    rmove: e => { const l = K.routines.find(r => r.id === ui.id).exercises, i = +e.i, j = i + +e.d; if (j < 0) return;[l[i], l[j]] = [l[j], l[i]]; setK('routines', K.routines); render(); },
    rdel: e => { K.routines.find(r => r.id === ui.id).exercises.splice(e.i, 1); setK('routines', K.routines); render(); },
    rremove: e => { close(); const old = K.routines; setK('routines', old.filter(r => r.id !== e.id)); undo = () => setK('routines', old); go('workouts'); toast('Schema verwijderd.', 1); },
    cardio: () => { const names = Object.keys({ ...LIB, ...K.custom }).filter(n => info(n).kind === 'cardio').sort((a, b) => (H[b]?.length || 0) - (H[a]?.length || 0)); open(`<h2>Cardio loggen</h2><label class="field">Activiteit<select id="cn">${names.map(n => `<option>${esc(n)}</option>`).join('')}</select></label><div class="two"><label class="field">Minuten<input id="cm" inputmode="decimal"></label><label class="field">Afstand in km<input id="ck" inputmode="decimal" placeholder="mag leeg"></label></div><label class="field">Begin (leeg is zojuist)<input id="cd" type="datetime-local"></label><button class="btn main" data-a="cardio2">Opslaan</button><button class="btn" data-a="close">Annuleren</button>`); },
    cardio2: async () => { const m = L.num($('#cm').value); if (!m) return toast('Vul het aantal minuten in.'); const st = $('#cd').value ? new Date($('#cd').value).getTime() : Date.now() - m * 6e4; if (st > Date.now()) return toast('De begintijd ligt in de toekomst.'); const n = $('#cn').value; await saveW({ id: uid(), title: n, start: st, end: st + m * 6e4, note: '', exercises: [{ name: n, note: '', superset: '', sets: [{ type: 'normal', kg: null, reps: null, km: L.num($('#ck').value), sec: Math.round(m * 60) }] }] }); close(); render(); toast('Cardio opgeslagen.'); },
    weigh: () => { const l = [...K.weights].sort((a, b) => b.date - a.date)[0]; open(`<h2>Gewicht invoeren</h2><div class="two"><label class="field">Gewicht in kg<input id="wk" inputmode="decimal" placeholder="${l ? esc(nf(l.kg)) : ''}"></label><label class="field">Datum (leeg is nu)<input id="wd" type="date"></label></div><button class="btn main" data-a="weigh2">Opslaan</button><button class="btn" data-a="close">Annuleren</button>`); },
    weigh2: () => { const v = L.num($('#wk').value); if (!v || v > 400) return toast('Vul een gewicht in kg in.'); setK('weights', K.weights.concat({ id: uid(), date: $('#wd').value ? L.parseDate($('#wd').value) : Date.now(), kg: v })); close(); render(); toast('Gewicht opgeslagen.'); },
    wdel: e => { const old = K.weights; setK('weights', old.filter(x => x.id !== e.id)); undo = () => setK('weights', old); render(); toast('Meting verwijderd.', 1); },
    import: () => file.click(), restore: async () => { const b = ui.backup; const kv = { ...b.kv, active: null, rest: null }; try { await DB.replaceAll(b.workouts, kv); } catch (e) { return fail(e); } W = b.workouts; K = defaults(kv); reindex(); close(); go('home'); toast(`${W.length} workouts teruggezet.`); },
    backup: async () => { const { active, rest, ...kv } = K; if (await deliver(`gym-backup-${local(Date.now()).slice(0, 10)}.json`, JSON.stringify({ app: 'gym', v: 1, workouts: W, kv }), 'application/json')) { await setK('settings', { ...K.settings, backupAt: Date.now() }); render(); } },
    csv: () => deliver(`workouts-${local(Date.now()).slice(0, 10)}.csv`, L.exportCSV(W), 'text/csv'),
    claude: async () => { const t = L.claudePrompt(W, { custom: K.custom, goal: goal() }); try { await navigator.clipboard.writeText(t); toast('Gekopieerd. Plak het in een gesprek met Claude.'); } catch { open(`<h2>Overzicht voor Claude</h2><p>Kopiëren lukte niet vanzelf. Selecteer de tekst en kopieer hem.</p><label class="field"><textarea style="height:300px" readonly>${esc(t)}</textarea></label><button class="btn" data-a="close">Sluiten</button>`); } }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a]?.({ ...b.dataset }); else if (e.target === sheet) close(); });
  document.addEventListener('input', e => {
    const t = e.target, q = t.dataset;
    if (q.c != null) { const x = K.active.exercises[q.i], s = x.sets[q.j]; put(s, info(x.name).kind, +q.c, t.value); clearTimeout(ui.sv); ui.sv = setTimeout(saveA, 200); }
    else if (q.r) { const r = K.routines.find(r => r.id === ui.id), x = r.exercises[q.i], v = L.num(t.value); if (q.r === 'name') r.name = t.value.trim() || 'Schema'; else if (q.r === 'optional') r.optional = t.checked; else if (q.r === 'rest') { if (v != null) x.rest = Math.min(900, Math.round(v)); } else if (v > 0) { if (q.r === 'sets') x.sets = Math.min(20, Math.round(v)); else { x.range = [...(x.range || L.range(info(x.name)))]; x.range[q.r === 'min' ? 0 : 1] = Math.round(v); } } setK('routines', K.routines); }
    else if (t.id === 'q') { ui.q = t.value; ui.shown = 15; $('#list').innerHTML = feed(found()); }
    else if (t.id === 'period') { ui.period = +t.value; render(); } else if (t.id === 'pp') { ui.pp = +t.value; render(); }
    else if (t.id === 'qe') document.querySelectorAll('#exl .li').forEach(r => r.hidden = !r.dataset.n.toLowerCase().includes(t.value.toLowerCase()));
    else if (t.id === 'qp') $('#pl').innerHTML = picker(t.value);
    else if (t.id === 'xnote') { K.active.exercises[q.i].note = t.value; saveA(); }
    else if (t.id === 'goal') setK('settings', { ...K.settings, goal: +t.value });
    else if (t.id === 'sound') setK('settings', { ...K.settings, sound: t.checked });
  });
  document.addEventListener('focusin', e => { if (e.target.closest?.('.tb, .set')) e.target.select?.(); });
  sheet.addEventListener('close', () => ui.view === 'workout' && render());
  // iOS kan de app elk moment stilleggen: sla lopende invoer dan meteen op.
  addEventListener('pagehide', () => K.active && saveA());
  addEventListener('resize', () => draw());

  const defaults = kv => ({ custom: {}, weights: [], active: null, rest: null, touched: false, ...kv, settings: { goal: 3, sound: true, since: Date.now(), ...kv.settings }, routines: kv.routines || L.deriveRoutines([], {}) });
  (async () => {
    let s = { workouts: [], kv: {} }; try { s = await DB.load(); } catch (e) { fail(e); }
    if (window.PREVIEW && !s.workouts.length) { s = { workouts: window.PREVIEW.workouts, kv: { weights: window.PREVIEW.weights, routines: L.deriveRoutines(window.PREVIEW.workouts, {}), settings: { name: window.PREVIEW.name } } }; }
    W = s.workouts; K = defaults(s.kv); if (!s.kv.settings) setK('settings', K.settings); reindex(); if (K.active && !K.active.edit) ui.view = 'workout'; render(); restUI();
    if ('serviceWorker' in navigator && !window.PREVIEW && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  })();
}
