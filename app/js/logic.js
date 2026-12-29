// Rekenwerk zonder scherm of opslag, zodat het los te testen is.
(function (root) {
  const LIB = root.LIB || (typeof require !== 'undefined' ? require('./exercises.js') : {});
  const DAY = 864e5;
  const MUSCLES = ['borst', 'rug', 'schouders', 'biceps', 'triceps', 'quadriceps', 'hamstrings', 'billen', 'kuiten', 'buik'];
  const EXTRA = ['adductoren', 'onderarmen', 'cardio', 'overig'];
  const VOL = { low: 8, from: 10, to: 20 };
  const nf = n => (Math.round(n * 100) / 100).toLocaleString('nl-NL');
  const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };
  const round = (n, s) => Math.round(n / s) * s;

  /* ---------- datums ---------- */
  const MON = { jan: 0, feb: 1, mar: 2, mrt: 2, maa: 2, apr: 3, may: 4, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, okt: 9, nov: 10, dec: 11 };
  function parseDate(s) {
    let m = /^(\d{1,2}) ([A-Za-z]{3})[a-z.]* (\d{4})(?:, (\d{1,2}):(\d{2}))?/.exec(s || '');
    if (m && m[2].toLowerCase() in MON) return new Date(+m[3], MON[m[2].toLowerCase()], +m[1], +(m[4] || 0), +(m[5] || 0)).getTime();
    m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(s || '');
    return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime() : NaN;
  }
  const EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const p2 = n => String(n).padStart(2, '0');
  const fmtHevy = t => { const d = new Date(t); return `${d.getDate()} ${EN[d.getMonth()]} ${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  function weekStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
  function addDays(t, n) { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); }

  /* ---------- CSV ---------- */
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0]) rows.push(row); row = []; }
      else f += c;
    }
    row.push(f); if (row.length > 1 || row[0]) rows.push(row);
    const head = rows.shift() || [];
    return { head, rows: rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']))) };
  }
  // Geeft {kind:'workouts'|'weights', items, skipped}; gooit een fout bij een onbekend bestand.
  function importCSV(text) {
    const { head, rows } = parseCSV(text);
    let skipped = 0;
    if (head.includes('exercise_title') && head.includes('start_time')) {
      const by = new Map();
      for (const r of rows) {
        const start = parseDate(r.start_time);
        if (isNaN(start) || !r.exercise_title) { skipped++; continue; }
        const id = 'h' + r.start_time + '|' + r.title;
        let w = by.get(id);
        if (!w) { const e = parseDate(r.end_time); by.set(id, w = { id, title: r.title, start, end: isNaN(e) ? start : e, note: r.description || '', exercises: [] }); }
        // Set-index 0 begint een nieuw blok, ook als dezelfde oefening twee keer achter elkaar staat.
        let x = w.exercises[w.exercises.length - 1];
        if (!x || x.name !== r.exercise_title || +r.set_index === 0) w.exercises.push(x = { name: r.exercise_title, note: r.exercise_notes || '', superset: r.superset_id || '', sets: [] });
        const s = { type: r.set_type || 'normal', kg: num(r.weight_kg), reps: num(r.reps), km: num(r.distance_km), sec: num(r.duration_seconds) };
        if (num(r.rpe) != null) s.rpe = num(r.rpe);
        x.sets.push(s);
      }
      return { kind: 'workouts', items: [...by.values()], skipped };
    }
    if (head.includes('date') && head.includes('weight_kg')) {
      const items = [];
      for (const r of rows) { const t = parseDate(r.date), kg = num(r.weight_kg); if (isNaN(t) || kg == null) skipped++; else items.push({ id: 'h' + r.date, date: t, kg }); }
      return { kind: 'weights', items, skipped };
    }
    throw new Error('Dit bestand herken ik niet als een export van Hevy.');
  }
  function exportCSV(workouts) {
    const H = ['title', 'start_time', 'end_time', 'description', 'exercise_title', 'superset_id', 'exercise_notes', 'set_index', 'set_type', 'weight_kg', 'reps', 'distance_km', 'duration_seconds', 'rpe'];
    const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
    const out = [H.map(q).join(',')];
    for (const w of [...workouts].sort((a, b) => b.start - a.start)) for (const x of w.exercises) x.sets.forEach((s, i) =>
      out.push([q(w.title), q(fmtHevy(w.start)), q(fmtHevy(w.end)), q(w.note), q(x.name), x.superset || '', q(x.note), i, q(s.type), s.kg ?? '', s.reps ?? '', s.km ?? '', s.sec ?? '', s.rpe ?? ''].join(',')));
    return out.join('\n');
  }

  /* ---------- oefeningen ---------- */
  function info(name, custom) {
    if (custom && custom[name]) return custom[name];
    if (LIB[name]) return LIB[name];
    const n = name.toLowerCase();
    const rules = [[/run|treadmill|cycl|bike|spin|walk|swim|cardio/, 'cardio'], [/tricep|pushdown|skull/, 'triceps'], [/leg curl|romanian|hamstring/, 'hamstrings'], [/curl/, 'biceps'], [/calf/, 'kuiten'], [/glute|hip/, 'billen'],
      [/squat|leg|lunge/, 'quadriceps'], [/crunch|ab |plank|sit up/, 'buik'], [/shoulder|overhead|lateral raise|delt/, 'schouders'], [/row|pull|lat|deadlift/, 'rug'], [/bench|chest|fly|push/, 'borst']];
    const hit = rules.find(r => r[0].test(n));
    const muscle = hit ? hit[1] : 'overig';
    return { name, muscle, secondary: [], kind: muscle === 'cardio' ? 'cardio' : /assisted/.test(n) ? 'assist' : 'kg', compound: /press|squat|row|deadlift|pull/.test(n) && !/pushdown/.test(n) };
  }
  const range = i => i.kind === 'reps' ? [8, 15] : i.compound ? [6, 10] : [10, 15];
  const restFor = i => i.kind === 'cardio' ? 0 : i.compound ? 150 : 90;

  /* ---------- prestaties ---------- */
  const e1rm = (kg, reps) => reps <= 1 ? kg : kg * (1 + reps / 30);
  // Eén getal per set: hoger is beter. Bij hulpgewicht telt minder hulp.
  function score(s, kind) {
    if (s.type === 'warmup') return null;
    if (kind === 'kg') return s.kg > 0 && s.reps > 0 ? e1rm(s.kg, s.reps) : null;
    if (kind === 'reps') return s.reps > 0 ? s.reps + (s.kg || 0) / 2 : null;
    if (kind === 'assist') return s.reps > 0 ? -(s.kg || 0) + s.reps / 100 : null;
    if (kind === 'dragen') return s.kg > 0 ? s.kg + (s.km || 0) : null;
    if (kind === 'tijd' || kind === 'cardio') return s.sec > 0 ? s.sec : null;
    return null;
  }
  function best(sets, kind) { let b = null; for (const s of sets) { const v = score(s, kind); if (v != null && (!b || v > b.v)) b = { v, s }; } return b; }
  function buildHistory(workouts) {
    const h = {};
    for (const w of [...workouts].sort((a, b) => a.start - b.start)) for (const x of w.exercises) {
      const l = h[x.name] || (h[x.name] = []), last = l[l.length - 1];
      if (last && last.id === w.id) last.sets = last.sets.concat(x.sets);
      else l.push({ id: w.id, t: w.start, sets: x.sets, note: x.note });
    }
    return h;
  }
  // Telt als Hevy: warming-ups doen mee, en bij oefeningen met lichaamsgewicht telt je gewicht (min de hulp) mee.
  function volume(w, body = 0, custom) {
    return w.exercises.reduce((a, x) => { const k = info(x.name, custom), own = k.muscle !== 'cardio' && (k.kind === 'reps' || k.kind === 'assist') ? body : 0; return a + x.sets.reduce((b, s) => b + (s.reps || 0) * (k.kind === 'assist' ? Math.max(0, own - (s.kg || 0)) : own + (s.kg || 0)), 0); }, 0);
  }
  function working(sets) {
    const n = sets.filter(s => s.type !== 'warmup' && s.reps > 0), top = Math.max(0, ...n.map(s => s.kg || 0));
    return n.filter(s => (s.kg || 0) >= top * .85);
  }

  /* ---------- voorstel voor de volgende keer ---------- */
  function step(name, kg) { return /barbell|smith/i.test(name) ? 2.5 : /dumbbell/i.test(name) ? (kg >= 20 ? 4 : 2) : kg >= 30 ? 5 : 2.5; }
  function neighbour(name, kg, hist, dir) {
    const used = [...new Set(hist.flatMap(h => h.sets.map(s => s.kg)).filter(v => v > 0))];
    const c = used.filter(v => dir > 0 ? v > kg && v <= kg * 1.12 + 1 : v < kg && v >= kg * .85).sort((a, b) => dir * (a - b));
    return c.length ? c[0] : Math.max(0, kg + dir * step(name, kg));
  }
  function suggest(name, hist, opt = {}) {
    const inf = opt.info || info(name), [min, max] = [...(opt.range || range(inf))].sort((a, b) => a - b), now = opt.now || Date.now(), n = opt.sets || 3;
    const last = hist && hist[hist.length - 1];
    const blank = () => ({ type: 'normal', kg: null, reps: null, km: null, sec: null });
    if (!last) return { action: 'nieuw', why: 'Nog geen geschiedenis. Kies een gewicht waarmee je ' + min + ' tot ' + max + ' herhalingen haalt.', sets: Array.from({ length: inf.kind === 'cardio' ? 1 : n }, blank) };
    const sets = last.sets.map(s => ({ type: s.type, kg: s.kg, reps: s.reps, km: s.km, sec: s.sec }));
    while (opt.sets && sets.filter(s => s.type !== 'warmup').length < n && inf.kind !== 'cardio') sets.push({ ...sets[sets.length - 1], type: 'normal' });
    while (opt.sets && sets.filter(s => s.type !== 'warmup').length > n && sets.length > 1) sets.splice(sets.map(s => s.type !== 'warmup').lastIndexOf(true), 1);
    if (!['kg', 'reps', 'assist'].includes(inf.kind)) return { action: 'gelijk', why: 'Zelfde als de vorige keer.', sets };
    const work = working(sets); if (!work.length) return { action: 'gelijk', why: 'Zelfde als de vorige keer.', sets };
    const days = (now - last.t) / DAY, top = Math.max(...work.map(s => s.kg || 0));
    if (inf.kind === 'kg' && top > 0 && days > 28) {
      const to = neighbour(name, top, hist, -1);
      work.forEach(s => { if (s.kg === top) s.kg = to; });
      return { action: 'rustig', why: `${Math.round(days / 7)} weken niet gedaan. Begin met ${nf(to)} kg en bouw weer op.`, sets };
    }
    if (inf.kind === 'kg' && !top) return { action: 'gelijk', why: 'Vorige keer zonder gewicht gelogd. Vul je gewicht in, dan volgt er een voorstel.', sets };
    const allTop = work.every(s => s.reps >= max), topSets = work.filter(s => (s.kg || 0) === top);
    if (allTop && inf.kind === 'kg' && top > 0) {
      const to = neighbour(name, top, hist, 1), one = Math.max(...topSets.map(s => e1rm(s.kg, s.reps)));
      const r = Math.max(min, Math.min(max, Math.floor((one / to - 1) * 30)));
      topSets.forEach(s => { s.kg = to; s.reps = r; });
      return { action: 'zwaarder', why: `Al je werksets haalden ${max} of meer. Ga naar ${nf(to)} kg, mik op ${r}.`, sets };
    }
    if (allTop && inf.kind === 'assist' && top > 0) {
      const to = Math.max(0, top - 5); topSets.forEach(s => { s.kg = to; s.reps = min; });
      return { action: 'zwaarder', why: `Je haalde overal ${max}. Probeer ${nf(to)} kg hulp.`, sets };
    }
    if (inf.kind === 'kg' && top > 0 && topSets.every(s => s.reps < min - 1)) {
      const to = neighbour(name, top, hist, -1); topSets.forEach(s => { s.kg = to; s.reps = min; });
      return { action: 'lichter', why: `Je bleef onder ${min} herhalingen. Met ${nf(to)} kg zit je weer in je bereik.`, sets };
    }
    let low = null; for (const s of work) if (!low || s.reps < low.reps) low = s;
    low.reps++;
    return { action: 'herhaling', why: `Zelfde gewicht, probeer 1 herhaling meer. Bij ${max} in elke set ${inf.kind === 'reps' ? 'kun je gewicht toevoegen' : 'ga je omhoog'}.`, sets };
  }

  /* ---------- schema's ---------- */
  const median = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; };
  const PLAN = [['push', 'Push', ['Bench Press (Barbell)', 'Incline Bench Press (Dumbbell)', 'Butterfly (Pec Deck)', 'Skullcrusher (Barbell)']], ['pull', 'Pull', ['Lat Pulldown (Cable)', 'Seated Cable Row - V Grip (Cable)', 'Rear Delt Reverse Fly (Machine)', 'Preacher Curl (Barbell)']],
    ['benen', 'Benen', ['Leg Press (Machine)', 'Leg Extension (Machine)', 'Seated Leg Curl (Machine)', 'Calf Extension (Machine)']], ['schouders', 'Schouders en abs', ['Shoulder Press (Dumbbell)', 'Lateral Raise (Dumbbell)', 'Face Pull', 'Crunch (Machine)']]];
  function deriveRoutines(workouts, custom) {
    return PLAN.map(([id, name, fallback]) => {
      const mine = workouts.filter(w => w.title.trim().toLowerCase() === name.toLowerCase()).sort((a, b) => b.start - a.start).slice(0, 8);
      const st = {};
      mine.forEach(w => w.exercises.forEach((x, i) => { const e = st[x.name] || (st[x.name] = { n: 0, pos: [], sets: [], seen: null }); if (e.seen !== w.id) { e.n++; e.pos.push(i); e.sets.push(x.sets.filter(s => s.type !== 'warmup').length); e.seen = w.id; } }));
      const size = Math.max(4, median(mine.map(w => new Set(w.exercises.map(x => x.name)).size)));
      let names = Object.keys(st).filter(k => info(k, custom).kind !== 'cardio' && info(k, custom).muscle !== 'overig').sort((a, b) => st[b].n - st[a].n || Math.min(...st[a].pos) - Math.min(...st[b].pos)).slice(0, size);
      const avg = k => st[k].pos.reduce((a, b) => a + b, 0) / st[k].pos.length;
      names.sort((a, b) => avg(a) - avg(b));
      if (!names.length) names = fallback;
      return { id, name, optional: id === 'schouders', exercises: names.map(k => ({ name: k, sets: st[k] ? Math.max(1, median(st[k].sets)) : 3 })) };
    });
  }
  function profile(exs, custom, count) {
    const p = {};
    for (const x of exs) { const i = info(x.name, custom); if (!MUSCLES.includes(i.muscle)) continue; const n = count(x); p[i.muscle] = (p[i.muscle] || 0) + n; i.secondary.forEach(m => p[m] = (p[m] || 0) + n / 2); }
    return p;
  }
  // Herkent bij welk schema een workout hoort, ook als hij "Evening workout" heet.
  function classify(w, routines, custom) {
    const named = routines.find(r => r.id === w.routineId) || routines.find(r => r.name.toLowerCase() === w.title.trim().toLowerCase());
    if (named) return named.id;
    const a = profile(w.exercises, custom, x => x.sets.filter(s => s.type !== 'warmup').length), len = p => Math.sqrt(Object.values(p).reduce((s, v) => s + v * v, 0));
    let bestR = null, bv = .6;
    for (const r of routines) { if (r.plan) continue; const b = profile(r.exercises, custom, x => x.sets), d = len(a) * len(b); if (!d) continue; const c = Object.keys(a).reduce((s, k) => s + a[k] * (b[k] || 0), 0) / d; if (c > bv) { bv = c; bestR = r.id; } }
    return bestR;
  }
  function nextRoutine(workouts, routines, custom, goal, now) {
    const all = routines; routines = routines.filter(r => !r.paused);
    if (!routines.length) return null;
    const last = {};
    for (const w of [...workouts].sort((a, b) => b.start - a.start).slice(0, 60)) { const c = classify(w, all, custom); if (c && !(c in last)) last[c] = w.start; }
    const week = workouts.filter(w => w.start >= weekStart(now)).length;
    const pool = routines.filter(r => !r.optional || week >= goal);
    const r = [...(pool.length ? pool : routines)].sort((a, b) => (last[a.id] || 0) - (last[b.id] || 0))[0];
    return { routine: r, last: last[r.id] || null };
  }

  /* ---------- analyse ---------- */
  function weeklySets(workouts, custom, now, weeks) {
    const from = now - weeks * 7 * DAY, sets = {}, days = {};
    MUSCLES.concat(EXTRA).forEach(m => { sets[m] = 0; days[m] = new Set(); });
    for (const w of workouts) if (w.start > from && w.start <= now) for (const x of w.exercises) {
      const i = info(x.name, custom); if (i.kind === 'cardio') continue;
      const n = x.sets.filter(s => s.type !== 'warmup' && (s.reps > 0 || s.sec > 0 || s.km > 0)).length; if (!n) continue;
      sets[i.muscle] = (sets[i.muscle] || 0) + n; (days[i.muscle] || (days[i.muscle] = new Set())).add(w.id);
      i.secondary.forEach(m => sets[m] += n / 2);
    }
    return MUSCLES.map(m => ({ muscle: m, sets: sets[m] / weeks, freq: days[m].size / weeks }));
  }
  function weekCounts(workouts, now, n) {
    const out = []; let s = addDays(weekStart(now), -7 * (n - 1));
    for (let i = 0; i < n; i++) { const e = addDays(s, 7); out.push({ start: s, count: workouts.filter(w => w.start >= s && w.start < e).length }); s = e; }
    return out;
  }
  function trend(name, hist, inf, now) {
    const ss = hist.map(h => ({ t: h.t, b: best(h.sets, inf.kind) })).filter(x => x.b);
    const cur = ss.filter(x => x.t > now - 42 * DAY), prev = ss.filter(x => x.t <= now - 42 * DAY && x.t > now - 182 * DAY);
    if (cur.length < 3 || prev.length < 3) return null;
    const mx = a => a.reduce((m, x) => x.b.v > m.b.v ? x : m), c = mx(cur), p = mx(prev), all = mx(ss);
    return { name, cur: c, prev: p, all, n: cur.length, change: (c.b.v - p.b.v) / Math.abs(p.b.v), toBest: c.b.v / all.b.v - 1 };
  }
  const setTxt = s => s.sec && !s.reps ? fmtSec(s.sec) + (s.km ? ' · ' + nf(s.km) + ' km' : '') : s.km && !s.reps ? nf(s.kg || 0) + ' kg × ' + Math.round(s.km * 1000) + ' m' : (s.kg ? nf(s.kg) + ' kg × ' : '') + (s.reps ?? '–') + (s.kg ? '' : ' herh.');
  const fmtSec = s => s >= 3600 ? Math.floor(s / 3600) + ':' + p2(Math.floor(s % 3600 / 60)) + ':' + p2(Math.round(s % 60)) : Math.floor(s / 60) + ':' + p2(Math.round(s % 60));
  function analyse(workouts, { custom = {}, goal = 3, now = Date.now(), weeks = 8 } = {}) {
    const past = workouts.filter(w => w.start <= now);
    if (past.filter(w => w.start > now - weeks * 7 * DAY).length < 4) return { ready: false, insights: [], lifts: [], muscles: weeklySets(past, custom, now, weeks), weeks };
    const hist = buildHistory(past), muscles = weeklySets(past, custom, now, weeks), M = Object.fromEntries(muscles.map(m => [m.muscle, m])), ins = [];
    const lifts = Object.keys(hist).filter(k => ['kg', 'reps'].includes(info(k, custom).kind)).map(k => trend(k, hist[k], info(k, custom), now)).filter(Boolean).sort((a, b) => b.n - a.n);
    const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
    const cap = s => s[0].toUpperCase() + s.slice(1);

    // Regelmaat: alleen volledig afgelopen weken tellen.
    const wc = weekCounts(past, now, weeks + 1).slice(0, weeks), hit = wc.filter(w => w.count >= goal).length, avg = wc.reduce((a, w) => a + w.count, 0) / weeks;
    ins.push(hit >= weeks * .75
      ? { p: 1, tone: 'goed', title: 'Je regelmaat is sterk', fact: `In ${hit} van de laatste ${weeks} weken haalde je je doel van ${goal} trainingen.`, tip: 'Houd dit vast. Je kunt nu sturen op zwaardere sets in plaats van vaker gaan.' }
      : { p: hit < weeks / 2 ? 10 : 6, tone: 'werk', title: 'Meer regelmaat levert het meeste op', fact: `Je haalde je doel van ${goal} trainingen in ${hit} van de laatste ${weeks} weken, gemiddeld ${nf(Math.round(avg * 10) / 10)} per week.`, tip: 'Plan je trainingen op vaste dagen. Lukt het een keer niet, doe dan een korte training met alleen de eerste twee oefeningen.' });

    const low = muscles.filter(m => m.sets < VOL.low).sort((a, b) => a.sets - b.sets), high = muscles.filter(m => m.sets > VOL.to);
    if (low.length) {
      const l3 = low.slice(0, 3);
      ins.push({ p: 9, tone: 'werk', title: low.length > 6 ? 'Je doet bijna overal weinig sets' : `${cap(list(l3.map(m => m.muscle)))}: weinig sets`, fact: `${low.length > 6 ? low.length + ' van de ' + MUSCLES.length + ' spiergroepen zitten onder ' + VOL.low + ' sets per week. Het laagst' : 'Per week'}: ${l3.map(m => `${m.muscle} ${nf(Math.round(m.sets * 10) / 10)}`).join(', ')}. Een gangbare richtlijn voor spiergroei is ${VOL.from} tot ${VOL.to} sets.`, tip: (hit < weeks / 2 && low.length > 6 ? 'Elke week je volledige schema afmaken lost het grootste deel op. ' : '') + `Voeg daarnaast 2 tot 3 sets per week toe voor ${l3[0].muscle}.` });
    }
    if (high.length) ins.push({ p: 4, tone: 'werk', title: `${cap(list(high.map(m => m.muscle)))}: veel sets`, fact: `Je zit op ${high.map(m => nf(Math.round(m.sets))).join(' en ')} sets per week. Extra sets leveren steeds minder extra op.`, tip: 'Haal hier een paar sets weg en geef die ruimte aan spiergroepen die achterblijven.' });

    const stuck = lifts.filter(l => l.change < .01 && l.change > -.05), down = lifts.filter(l => l.change <= -.05), up = lifts.filter(l => l.change >= .01).sort((a, b) => b.change - a.change);
    if (up.length) ins.push({ p: 3, tone: 'goed', title: `${up.length} ${up.length === 1 ? 'oefening gaat' : 'oefeningen gaan'} vooruit`, fact: up.slice(0, 3).map(l => `${l.name}: ${setTxt(l.prev.b.s)} werd ${setTxt(l.cur.b.s)}`).join('. ') + '.', tip: 'Verander hier niets aan. Blijf het voorstel per training volgen.' });
    if (stuck.length) ins.push({ p: 7, tone: 'werk', title: `${stuck.length} ${stuck.length === 1 ? 'oefening staat' : 'oefeningen staan'} stil`, fact: stuck.slice(0, 3).map(l => `${l.name} blijft rond ${setTxt(l.cur.b.s)}`).join('. ') + '.', tip: 'Kies er één. Doe zes weken eerst twee zwaardere sets met minder herhalingen en daarna je gewone sets.' });
    if (down.length) ins.push({ p: 8, tone: 'werk', title: `${down.length} ${down.length === 1 ? 'oefening zit' : 'oefeningen zitten'} onder je eerdere niveau`, fact: down.slice(0, 3).map(l => `${l.name}: eerder ${setTxt(l.prev.b.s)}, nu ${setTxt(l.cur.b.s)}`).join('. ') + '.', tip: 'Zet deze oefening vooraan in je training, als je nog fris bent. Check ook je slaap en je eten.' });

    // Zwaar werk en terugval tussen sets, alleen bij samengestelde oefeningen.
    let heavy = 0, tot = 0, drop = 0, blocks = 0;
    for (const w of past) if (w.start > now - weeks * 7 * DAY) for (const x of w.exercises) {
      const i = info(x.name, custom); if (!i.compound || i.kind !== 'kg') continue;
      const wk = working(x.sets); tot += wk.length; heavy += wk.filter(s => s.reps <= 6).length;
      const same = wk.filter(s => s.kg === wk[0].kg); if (same.length >= 3) { blocks++; if (same[same.length - 1].reps <= same[0].reps * .75) drop++; }
    }
    if (tot >= 20 && heavy / tot < .15) ins.push({ p: 5, tone: 'werk', title: 'Weinig zware sets voor kracht', fact: `${Math.round(heavy / tot * 100)}% van je werksets bij grote oefeningen heeft 6 herhalingen of minder.`, tip: 'Begin je eerste grote oefening met 2 sets van 4 tot 6 herhalingen. Houd de rest zoals het is voor spiermassa.' });
    if (blocks >= 8 && drop / blocks > .3) ins.push({ p: 5, tone: 'werk', title: 'Je laatste sets zakken sterk in', fact: `In ${drop} van de ${blocks} oefenblokken op gelijk gewicht deed je in de laatste set minstens een kwart minder herhalingen.`, tip: 'Rust bij grote oefeningen 2,5 tot 3 minuten. De timer staat daar al op ingesteld.' });
    const push = M.borst.sets, pull = M.rug.sets;
    if (push && pull && (push / pull > 1.4 || pull / push > 1.4)) ins.push({ p: 5, tone: 'werk', title: push > pull ? 'Je borst krijgt meer werk dan je rug' : 'Je rug krijgt meer werk dan je borst', fact: `Borst ${nf(Math.round(push))} sets per week, rug ${nf(Math.round(pull))}.`, tip: `Voeg een extra set ${push > pull ? 'roeien of pulldown' : 'bankdrukken'} toe in elke training waarin je dat al doet.` });
    ins.sort((a, b) => b.p - a.p);
    return { ready: true, insights: ins, lifts, muscles, weeks, weekCounts: wc, avg, hit };
  }
  /* ---------- schema en oefeningen beoordelen ---------- */
  // Sets per spiergroep per week als je `per` keer per week het schema volgt.
  function planLoad(routines, per, custom) {
    const on = routines.filter(r => !r.paused && r.exercises.length), core = on.filter(r => !r.optional), opt = on.filter(r => r.optional), base = core.length ? core : on;
    const out = {}; MUSCLES.forEach(m => out[m] = { muscle: m, sets: 0, freq: 0 }); if (!base.length) return Object.values(out);
    const extra = core.length && opt.length ? Math.max(0, per - core.length) : 0;
    const add = (r, f) => { const hit = new Set(); for (const x of r.exercises) { const i = info(x.name, custom); if (out[i.muscle]) { out[i.muscle].sets += x.sets * f; hit.add(i.muscle); } i.secondary.forEach(m => { if (out[m]) out[m].sets += x.sets * f / 2; }); } hit.forEach(m => out[m].freq += f); };
    base.forEach(r => add(r, (per - extra) / base.length)); opt.forEach(r => add(r, extra / opt.length));
    return Object.values(out);
  }
  // Per plek de eerste keus en alternatieven; wat jij het vaakst doet wint.
  const PLANS = {
    full: { name: 'Full body', list: [
      ['Full body A', [[['Bench Press (Barbell)', 'Chest Press (Machine)'], 3, [5, 8]], [['Seated Cable Row - V Grip (Cable)', 'Seated Row (Machine)', 'Bent Over Row (Barbell)'], 3], [['Leg Press Horizontal (Machine)', 'Leg Press (Machine)', 'Single Leg Press (Machine)'], 3], [['Lateral Raise (Dumbbell)', 'Lateral Raise (Machine)'], 3, [12, 20]], [['Skullcrusher (Barbell)', 'Triceps Pushdown'], 3], [['Crunch (Machine)', 'Cable Crunch'], 4]]],
      ['Full body B', [[['Squat (Barbell)', 'Hack Squat (Machine)'], 3, [5, 8]], [['Incline Bench Press (Dumbbell)', 'Incline Bench Press (Barbell)'], 3], [['Lat Pulldown (Cable)', 'Pull Up'], 3], [['Seated Leg Curl (Machine)', 'Lying Leg Curl (Machine)'], 3], [['Preacher Curl (Barbell)', 'Bicep Curl (Dumbbell)'], 3], [['Calf Extension (Machine)', 'Calf Press (Machine)', 'Standing Calf Raise (Machine)'], 4]]],
      ['Full body C', [[['Romanian Deadlift (Barbell)'], 3, [6, 10]], [['Shoulder Press (Dumbbell)', 'Overhead Press (Barbell)'], 3, [6, 10]], [['Seated Row (Machine)', 'Iso-Lateral Row (Machine)', 'Lat Pulldown - Close Grip (Cable)'], 3], [['Butterfly (Pec Deck)', 'Chest Fly (Machine)'], 3], [['Leg Extension (Machine)'], 3], [['Rear Delt Reverse Fly (Machine)', 'Face Pull'], 3]]]] },
    upper: { name: 'Upper Lower', list: [
      ['Upper A', [[['Bench Press (Barbell)', 'Chest Press (Machine)'], 4, [5, 8]], [['Seated Cable Row - V Grip (Cable)', 'Seated Row (Machine)'], 4], [['Shoulder Press (Dumbbell)', 'Overhead Press (Barbell)'], 3], [['Lat Pulldown (Cable)', 'Pull Up'], 3], [['Preacher Curl (Barbell)', 'Bicep Curl (Dumbbell)'], 3], [['Skullcrusher (Barbell)', 'Triceps Pushdown'], 3]]],
      ['Lower A', [[['Squat (Barbell)', 'Hack Squat (Machine)'], 4, [5, 8]], [['Romanian Deadlift (Barbell)'], 3, [6, 10]], [['Leg Extension (Machine)'], 3], [['Calf Extension (Machine)', 'Standing Calf Raise (Machine)'], 4], [['Crunch (Machine)', 'Cable Crunch'], 3]]],
      ['Upper B', [[['Incline Bench Press (Dumbbell)', 'Incline Bench Press (Barbell)'], 4], [['Lat Pulldown (Cable)', 'Pull Up'], 4], [['Butterfly (Pec Deck)', 'Chest Fly (Machine)'], 3], [['Lateral Raise (Dumbbell)', 'Lateral Raise (Machine)'], 3, [12, 20]], [['Rear Delt Reverse Fly (Machine)', 'Face Pull'], 3], [['Hammer Curl (Dumbbell)'], 3]]],
      ['Lower B', [[['Leg Press Horizontal (Machine)', 'Leg Press (Machine)', 'Single Leg Press (Machine)'], 4], [['Seated Leg Curl (Machine)', 'Lying Leg Curl (Machine)'], 4], [['Hip Thrust (Machine)', 'Hip Thrust (Barbell)'], 3], [['Calf Extension (Machine)', 'Standing Calf Raise (Machine)'], 3], [['Hanging Leg Raise', 'Decline Crunch'], 3]]]] }
  };
  function buildPlan(key, hist) {
    const used = new Set(); return PLANS[key].list.map(([name, slots]) => { return { id: 'plan-' + name.toLowerCase().replace(/ /g, '-'), plan: key, name, optional: false, exercises: slots.map(([c, sets, range]) => { const free = c.filter(x => !used.has(x)), n = (free.length ? free : [...c]).sort((a, b) => (hist[b]?.length || 0) - (hist[a]?.length || 0))[0]; used.add(n); return range ? { name: n, sets, range } : { name: n, sets }; }) }; });
  }
  // Hoe vaak per week je grote spieren (borst, rug, bovenbenen) aan de beurt komen.
  const bigFreq = l => l.filter(m => ['borst', 'rug', 'quadriceps'].includes(m.muscle)).reduce((a, m) => a + m.freq, 0) / 3;
  function review(workouts, routines, { custom = {}, goal = 3, now = Date.now() } = {}) {
    const a = analyse(workouts, { custom, goal, now }); if (!a.ready) return { ready: false };
    const hist = buildHistory(workouts), on = routines.filter(r => !r.paused && r.exercises.length), f1 = v => nf(Math.round(v * 10) / 10), mid = bigFreq, at = (l, m) => l.find(x => x.muscle === m), avg = a.avg;
    const cur = planLoad(routines, goal, custom), curReal = planLoad(routines, avg, custom), thin = cur.filter(m => m.sets < 4).map(m => m.muscle), fits = !on.length || (mid(cur) >= 1.4 && thin.length < 3);
    const key = goal >= 4 && avg >= 3.3 ? 'upper' : 'full', plan = buildPlan(key, hist), next = planLoad(plan, goal, custom), nextReal = planLoad(plan, avg, custom);
    const per = []; for (const w of workouts.slice(0, 60)) { const n = w.exercises.reduce((s, x) => s + (info(x.name, custom).kind === 'cardio' ? 0 : x.sets.length), 0), m = (w.end - w.start) / 6e4; if (n > 5 && m > 20) per.push(m / n); }
    const mins = r => Math.round(r.exercises.reduce((s, x) => s + x.sets, 0) * (median(per) || 3.3) / 5) * 5;

    // Aanpassingen aan het huidige schema. Alleen wat uit het schema en de cijfers volgt.
    const tips = [], has = (re, core) => on.some(r => !(core && r.optional) && r.exercises.some(x => re.test(x.name))), most = m => [...on].map(r => [r, r.exercises.reduce((s, x) => s + (info(x.name, custom).muscle === m ? x.sets : 0), 0)]).sort((x, y) => (x[0].optional ? 1 : 0) - (y[0].optional ? 1 : 0) || y[1] - x[1]).find(x => x[1] > 0)?.[0];
    const legs = most('quadriceps') || most('hamstrings'), chest = most('borst');
    if (legs && !has(/deadlift|hip thrust|good morning|back extension/i)) tips.push({ id: 'hinge', type: 'add', routine: legs.id, to: 'Romanian Deadlift (Barbell)', sets: 3, range: [6, 10], at: 1, why: `Je schema ${legs.name} mist een oefening waarbij je vanuit je heup tilt. Die traint je hamstrings en billen samen. Je zit nu op ${f1(at(a.muscles, 'hamstrings').sets)} en ${f1(at(a.muscles, 'billen').sets)} sets per week, ruim te weinig.`, care: 'Begin licht en leer eerst de techniek.' });
    const dip = chest && chest.exercises.find(x => x.name === 'Chest Dip');
    if (dip && !has(/bench press \(barbell|incline bench press \((barbell|smith)/i)) { const h = (hist['Chest Dip'] || []).map(x => ({ t: x.t, r: best(x.sets, 'reps')?.s.reps || 0 })), rec = Math.max(0, ...h.filter(x => x.t > now - 42 * DAY).map(x => x.r)), top = Math.max(0, ...h.map(x => x.r)); tips.push({ id: 'bench', type: 'swap', routine: chest.id, from: 'Chest Dip', to: 'Bench Press (Barbell)', sets: 3, range: [5, 8], at: 0, why: `Kracht bouw je vooral op in de oefening die je doet, en bij bankdrukken kun je per 2,5 kg omhoog. ${rec && rec <= top ? `Je dips komen nu tot ${rec} herhalingen, je record is ${top}.` : ''}`.trim(), care: 'Voor spiergroei zijn dips niet slechter. Blijf ze doen als je ze prettiger vindt.' }); }
    if (chest && has(/lateral raise/i) !== has(/lateral raise/i, true) || (chest && !has(/lateral raise/i))) tips.push({ id: 'lateral', type: 'add', routine: chest.id, to: 'Lateral Raise (Dumbbell)', sets: 3, range: [12, 20], why: `De zijkant van je schouders train je nu ${has(/lateral raise/i) ? 'alleen op je optionele schouderdag' : 'niet direct'}. Drukken pakt vooral de voorkant.` });
    if (!on.some(r => r.exercises.some(x => info(x.name, custom).muscle === 'buik'))) { const r = on.find(r => /abs|buik/i.test(r.name)), sh = r && r.exercises.find(x => /shrug/i.test(x.name)), t = r || legs; if (t) tips.push({ id: 'abs', type: sh ? 'swap' : 'add', routine: t.id, from: sh?.name, to: 'Crunch (Machine)', sets: 3, range: [10, 15], why: r ? `Dit schema heet ${r.name}, maar er zit geen buikoefening in.` : 'Geen van je schema’s bevat een buikoefening.' }); }
    const seated = on.flatMap(r => r.exercises.map(x => [r, x])).find(([, x]) => x.name === 'Seated Calf Raise'), recent = (hist['Seated Calf Raise'] || []).some(h => h.t > now - 90 * DAY);
    if (seated || recent) tips.push({ id: 'calf', type: seated ? 'swap' : 'tip', routine: seated?.[0].id, from: 'Seated Calf Raise', to: 'Standing Calf Raise (Machine)', sets: seated?.[1].sets, why: 'Met gestrekte knieën groeit de grote kuitspier veel meer. In een onderzoek van 12 weken was dat 9 tot 12% staand tegenover 1 tot 2% zittend.' });
    const out = new Set(tips.map(t => t.from)), keep = [];
    for (const n of new Set(on.flatMap(r => r.exercises.map(x => x.name)))) { if (out.has(n)) continue; const l = a.lifts.find(x => x.name === n); keep.push({ name: n, why: l && l.change >= .01 ? `Gaat vooruit: ${setTxt(l.prev.b.s)} werd ${setTxt(l.cur.b.s)}.` : n === 'Seated Leg Curl (Machine)' ? 'Goede keuze: zittend geeft meer groei dan liggend.' : l && l.change < .01 ? 'Staat stil. Verander eerst je gewicht of herhalingen, niet de oefening.' : 'Prima oefening, geen reden om te wisselen.' }); }
    return { ready: true, goal, avg, fits, cur, curReal, next, nextReal, freq: [mid(curReal), mid(nextReal)], thin, plan, planName: PLANS[key].name, mins: plan.map(mins), curMins: on.filter(r => !r.optional).map(mins), names: on.map(r => r.name), tips, keep };
  }
  function claudePrompt(workouts, opt) {
    const a = analyse(workouts, opt), now = opt.now || Date.now(), rec = workouts.filter(w => w.start > now - 56 * DAY && w.start <= now).sort((x, y) => x.start - y.start);
    return ['Analyseer mijn krachttraining en geef concrete aanpassingen om kracht en spiermassa te maximaliseren.', `Mijn doel is ${opt.goal} tot ${opt.goal + 1} trainingen per week met Push, Pull, Benen en optioneel Schouders en abs.`, 'Noem eerst de drie veranderingen met het meeste effect en onderbouw ze met mijn cijfers. Geef daarna een aangepast weekschema.', '',
      'Gemiddelde sets per week (laatste 8 weken, hulpspieren tellen half):', ...a.muscles.map(m => `- ${m.muscle}: ${nf(Math.round(m.sets * 10) / 10)} sets, ${nf(Math.round(m.freq * 10) / 10)} trainingen`), '',
      'Verloop per oefening (beste set, eerdere periode en laatste 6 weken):', ...a.lifts.map(l => `- ${l.name}: ${setTxt(l.prev.b.s)} → ${setTxt(l.cur.b.s)}`), '',
      'Trainingen in de laatste 8 weken (w = warming-up):', ...rec.map(w => `${fmtHevy(w.start)} ${w.title}: ` + w.exercises.map(x => x.name + ' ' + x.sets.map(s => (s.type === 'warmup' ? 'w ' : '') + setTxt(s)).join(', ')).join('; '))].join('\n');
  }
  const api = { DAY, MUSCLES, EXTRA, VOL, nf, num, round, parseDate, fmtHevy, weekStart, addDays, parseCSV, importCSV, exportCSV, info, range, restFor, e1rm, score, best, buildHistory, volume, working, suggest, neighbour, deriveRoutines, classify, nextRoutine, weeklySets, weekCounts, trend, analyse, planLoad, buildPlan, review, midFreq: bigFreq, claudePrompt, setTxt, fmtSec };
  root.L = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
