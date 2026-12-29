// Eigen tekeningen per oefening: een getekend figuur in een houding, met de getrainde spier in kleur.
(function (root) {
  const SK = '#dfe2e6', FAR = '#b4b9c0', LN = '#24272b', HOT = '#f0643a', EQ = '#2b2f34', EQ2 = '#8d949c';
  const cap = (x1, y1, r1, x2, y2, r2, fill, sw = 1.3) => {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, f = n => n.toFixed(1);
    return `<path d="M${f(x1 + nx * r1)} ${f(y1 + ny * r1)}L${f(x2 + nx * r2)} ${f(y2 + ny * r2)}A${r2} ${r2} 0 0 0 ${f(x2 - nx * r2)} ${f(y2 - ny * r2)}L${f(x1 - nx * r1)} ${f(y1 - ny * r1)}A${r1} ${r1} 0 0 0 ${f(x1 + nx * r1)} ${f(y1 + ny * r1)}Z" fill="${fill}" stroke="${LN}" stroke-width="${sw}"/>`;
  };
  const ln = (x1, y1, x2, y2, w = 3, c = EQ) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const box = (x, y, w, h, c = EQ, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const plate = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${EQ}"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#6b727a" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1.6" fill="#cfd3d8"/>`;
  const bell = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-8" y="-1.4" width="16" height="2.8" fill="${EQ2}"/><rect x="-9" y="-4.5" width="5" height="9" rx="1.5" fill="${EQ}"/><rect x="4" y="-4.5" width="5" height="9" rx="1.5" fill="${EQ}"/></g>`;
  const stack = (x, y = 18, h = 64) => box(x, y, 13, h, '#c3c8ce') + [0, 1, 2, 3, 4].map(i => box(x + 2, y + h - 30 + i * 5.6, 9, 4.4, EQ, 1)).join('');

  /* Houding. h hoofd, s schouder, p heup, a armen [elleboog, hand], l benen [knie, voet]; eerste is dichtbij.
     f = kijkrichting (1 rechts, -1 links). v = vooraanzicht. b = toestel erachter, t = ervoor. */
  const P = {
    bench: { h: [22, 53], s: [33, 57], p: [60, 58], f: 'up', a: [[37, 42, 36, 27]], l: [[76, 48, 78, 74], [73, 50, 72, 75]], b: box(16, 64, 52, 5) + ln(24, 69, 24, 82) + ln(60, 69, 60, 82), t: plate(36, 26, 11) },
    benchdb: { h: [22, 53], s: [33, 57], p: [60, 58], f: 'up', a: [[37, 42, 36, 28], [32, 43, 29, 30]], l: [[76, 48, 78, 74], [73, 50, 72, 75]], b: box(16, 64, 52, 5) + ln(24, 69, 24, 82) + ln(60, 69, 60, 82), t: bell(36, 26, 20) },
    incline: { h: [29, 32], s: [36, 43], p: [54, 63], f: 'up', a: [[48, 32, 46, 18], [43, 31, 39, 18]], l: [[72, 57, 75, 80], [69, 59, 67, 81]], b: `<path d="M24 36L48 70L72 70" fill="none" stroke="${EQ}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + ln(44, 70, 38, 86) + ln(64, 70, 66, 86), t: bell(46, 17, 15) },
    press: { h: [36, 28], s: [37, 42], p: [38, 66], f: 1, a: [[50, 50, 66, 44]], l: [[58, 65, 59, 85], [57, 67, 54, 86]], b: ln(29, 30, 30, 70, 5) + box(26, 70, 26, 5) + ln(38, 75, 38, 88) + stack(80) + ln(67, 30, 67, 56, 4, EQ2) + ln(67, 32, 84, 24, 3, EQ2) },
    pec: { v: 1, h: [50, 26], s: [50, 40], p: [50, 64], a: [[31, 46, 40, 34], [69, 46, 60, 34]], l: [[40, 72, 38, 88], [60, 72, 62, 88]], b: box(38, 14, 24, 60, '#c3c8ce', 4) + ln(28, 16, 72, 16, 4) + ln(28, 16, 28, 40, 3, EQ2) + ln(72, 16, 72, 40, 3, EQ2), t: box(38, 28, 4, 14) + box(58, 28, 4, 14) },
    rear: { v: 1, h: [50, 26], s: [50, 40], p: [50, 64], a: [[30, 40, 14, 38], [70, 40, 86, 38]], l: [[40, 72, 38, 88], [60, 72, 62, 88]], b: box(40, 12, 20, 14, '#c3c8ce', 3) + ln(50, 12, 14, 26, 3, EQ2) + ln(50, 12, 86, 26, 3, EQ2) + ln(14, 26, 14, 44, 4) + ln(86, 26, 86, 44, 4) },
    fly: { v: 1, h: [50, 26], s: [50, 40], p: [50, 62], a: [[32, 48, 40, 58], [68, 48, 60, 58]], l: [[43, 76, 41, 91], [57, 76, 59, 91]], b: ln(10, 12, 40, 58, 1.5, EQ2) + ln(90, 12, 60, 58, 1.5, EQ2) + ln(10, 10, 10, 90, 4) + ln(90, 10, 90, 90, 4) },
    dip: { h: [51, 20], s: [47, 34], p: [44, 58], f: 1, a: [[35, 42, 48, 54]], l: [[50, 74, 36, 84], [47, 74, 33, 82]], b: ln(26, 56, 72, 56, 4) + ln(30, 56, 30, 92, 3) + ln(68, 56, 68, 92, 3) },
    push: { h: [80, 47], s: [70, 53], p: [44, 61], f: 'down', a: [[63, 64, 70, 76]], l: [[29, 67, 13, 75]], b: ln(8, 81, 92, 81, 2, EQ2) },
    skull: { h: [22, 53], s: [33, 57], p: [60, 58], f: 'up', a: [[33, 39, 18, 35]], l: [[76, 48, 78, 74], [73, 50, 72, 75]], b: box(16, 64, 52, 5) + ln(24, 69, 24, 82) + ln(60, 69, 60, 82), t: plate(16, 34, 9) },
    down: { h: [42, 20], s: [40, 34], p: [38, 58], f: 1, a: [[43, 47, 56, 55]], l: [[42, 74, 38, 90], [38, 74, 33, 90]], b: stack(80, 20) + ln(58, 8, 86, 8, 4) + ln(58, 8, 58, 56, 1.5, EQ2), t: ln(53, 56, 63, 56, 4) },
    pulldown: { h: [44, 34], s: [42, 47], p: [40, 68], f: 1, a: [[54, 36, 56, 20], [50, 35, 50, 20]], l: [[60, 66, 60, 87], [58, 67, 55, 88]], b: stack(80, 14, 72) + ln(52, 6, 86, 6, 4) + ln(54, 6, 54, 18, 1.5, EQ2) + box(28, 74, 26, 5) + ln(42, 79, 42, 90) + box(56, 55, 12, 5), t: ln(44, 18, 64, 18, 4) },
    pullup: { v: 1, h: [50, 30], s: [50, 42], p: [50, 65], a: [[32, 32, 34, 14], [68, 32, 66, 14]], l: [[46, 80, 45, 93], [54, 80, 55, 93]], b: ln(12, 12, 88, 12, 4) },
    row: { h: [34, 30], s: [33, 44], p: [34, 67], f: 1, a: [[32, 58, 48, 56]], l: [[55, 62, 72, 74], [54, 65, 70, 77]], b: box(20, 73, 30, 5) + ln(34, 78, 34, 90) + stack(82, 26, 60) + ln(50, 56, 84, 56, 1.5, EQ2) + ln(75, 64, 75, 84, 4), t: ln(49, 51, 49, 61, 4) },
    bent: { h: [70, 34], s: [61, 41], p: [38, 52], f: 'down', a: [[54, 50, 60, 62]], l: [[45, 69, 38, 88], [41, 69, 34, 87]], t: plate(60, 64, 10) },
    dbrow: { h: [70, 34], s: [61, 41], p: [38, 50], f: 'down', a: [[50, 44, 55, 58], [66, 52, 68, 62]], l: [[44, 68, 38, 88], [42, 66, 32, 86]], b: box(56, 64, 32, 5) + ln(64, 69, 64, 88) + ln(82, 69, 82, 88), t: bell(55, 60) },
    curl: { h: [46, 18], s: [44, 32], p: [43, 57], f: 1, a: [[45, 47, 58, 39]], l: [[45, 74, 43, 91], [41, 74, 37, 91]], t: bell(60, 38, -50) },
    curlbar: { h: [46, 18], s: [44, 32], p: [43, 57], f: 1, a: [[45, 47, 58, 39]], l: [[45, 74, 43, 91], [41, 74, 37, 91]], t: plate(60, 38, 9) },
    preacher: { h: [38, 28], s: [37, 42], p: [31, 65], f: 1, a: [[56, 54, 64, 38]], l: [[51, 68, 50, 88], [49, 69, 45, 88]], b: `<path d="M45 46L64 62L60 88" fill="none" stroke="${EQ}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` + box(18, 71, 24, 5) + ln(30, 76, 30, 90), t: plate(65, 36, 9) },
    ohp: { v: 1, h: [50, 34], s: [50, 48], p: [50, 69], a: [[30, 42, 34, 24], [70, 42, 66, 24]], l: [[39, 76, 37, 91], [61, 76, 63, 91]], b: box(40, 40, 20, 36, '#c3c8ce', 4), t: bell(33, 22) + bell(67, 22) },
    ohpbar: { v: 1, h: [50, 34], s: [50, 48], p: [50, 69], a: [[30, 42, 34, 22], [70, 42, 66, 22]], l: [[43, 80, 42, 93], [57, 80, 58, 93]], t: ln(14, 20, 86, 20, 2.5, EQ2) + box(12, 10, 6, 20) + box(82, 10, 6, 20) },
    lateral: { v: 1, h: [50, 20], s: [50, 35], p: [50, 58], a: [[31, 37, 15, 38], [69, 37, 85, 38]], l: [[44, 74, 43, 91], [56, 74, 57, 91]], t: bell(13, 39, 90) + bell(87, 39, 90) },
    face: { h: [36, 20], s: [35, 34], p: [35, 58], f: 1, a: [[24, 27, 42, 25], [48, 32, 46, 24]], l: [[39, 74, 35, 91], [34, 74, 28, 91]], b: stack(80, 14, 72) + ln(46, 25, 82, 25, 1.5, EQ2) },
    shrug: { v: 1, h: [50, 19], s: [50, 32], p: [50, 57], a: [[34, 46, 32, 60], [66, 46, 68, 60]], l: [[44, 74, 43, 91], [56, 74, 57, 91]], t: bell(31, 63, 90) + bell(69, 63, 90) },
    squat: { h: [54, 24], s: [46, 36], p: [32, 58], f: 1, a: [[52, 46, 43, 37]], l: [[56, 62, 45, 86], [54, 64, 40, 87]], t: plate(42, 32, 11) },
    legpress: { h: [23, 38], s: [30, 48], p: [43, 68], f: 1, a: [[40, 58, 45, 68]], l: [[57, 48, 74, 40], [54, 51, 72, 47]], b: `<path d="M17 42L38 76L56 76" fill="none" stroke="${EQ}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + ln(74, 24, 84, 56, 5) + ln(56, 82, 92, 62, 3, EQ2) + plate(88, 38, 8) },
    legext: { h: [34, 24], s: [34, 38], p: [36, 62], f: 1, a: [[31, 51, 40, 61]], l: [[56, 60, 76, 52]], b: ln(26, 28, 28, 66, 5) + box(26, 67, 28, 5) + ln(38, 72, 38, 88) + ln(56, 68, 78, 58, 3, EQ2), t: `<circle cx="77" cy="46" r="4" fill="${EQ}"/>` },
    legcurl: { h: [34, 24], s: [34, 38], p: [36, 62], f: 1, a: [[31, 51, 40, 61]], l: [[56, 60, 50, 80]], b: ln(26, 28, 28, 66, 5) + box(26, 67, 28, 5) + ln(34, 72, 34, 90) + box(52, 48, 10, 5), t: `<circle cx="44" cy="82" r="4" fill="${EQ}"/>` },
    calf: { h: [44, 26], s: [42, 40], p: [40, 63], f: 1, a: [[48, 51, 57, 53]], l: [[60, 62, 58, 82], [58, 64, 54, 83]], b: box(26, 69, 26, 5) + ln(38, 74, 38, 90) + box(52, 86, 16, 4) + ln(62, 53, 84, 58, 3, EQ2), t: box(54, 51, 13, 6) + plate(82, 60, 9) },
    thrust: { h: [20, 47], s: [30, 52], p: [54, 53], f: 'up', a: [[40, 46, 51, 44]], l: [[73, 52, 74, 78], [70, 54, 69, 79]], b: box(14, 58, 22, 6) + ln(18, 64, 18, 82) + ln(32, 64, 32, 82), t: plate(54, 42, 10) },
    abd: { v: 1, h: [50, 22], s: [50, 36], p: [50, 60], a: [[36, 48, 39, 60], [64, 48, 61, 60]], l: [[28, 66, 26, 86], [72, 66, 74, 86]], b: box(38, 26, 24, 44, '#c3c8ce', 4), t: box(18, 58, 6, 18) + box(76, 58, 6, 18) },
    crunch: { h: [38, 44], s: [34, 56], p: [48, 74], f: 'up', a: [[46, 50, 40, 44]], l: [[66, 58, 72, 79], [63, 60, 67, 80]], b: ln(14, 83, 88, 83, 2, EQ2) },
    crunchm: { h: [52, 32], s: [46, 43], p: [38, 65], f: 1, a: [[56, 48, 50, 34]], l: [[58, 65, 58, 85], [56, 67, 53, 86]], b: ln(27, 32, 28, 70, 5) + box(26, 71, 26, 5) + ln(38, 76, 38, 90) + stack(80) + ln(50, 34, 84, 20, 1.5, EQ2) },
    hang: { h: [44, 30], s: [43, 42], p: [44, 64], f: 1, a: [[45, 28, 44, 14]], l: [[62, 58, 78, 60], [61, 61, 76, 64]], b: ln(20, 12, 70, 12, 4) },
    plank: { h: [80, 50], s: [69, 55], p: [44, 60], f: 'down', a: [[69, 73, 81, 75]], l: [[28, 66, 13, 73]], b: ln(8, 80, 92, 80, 2, EQ2) },
    dead: { h: [64, 30], s: [55, 39], p: [35, 53], f: 1, a: [[56, 52, 56, 66]], l: [[47, 66, 41, 87], [44, 67, 37, 88]], t: plate(56, 72, 13) },
    backext: { h: [74, 40], s: [64, 46], p: [44, 58], f: 'down', a: [[66, 57, 58, 52]], l: [[30, 71, 18, 84]], b: box(38, 64, 16, 6) + ln(46, 70, 46, 90) + ln(16, 90, 60, 90, 4) },
    farmer: { h: [50, 18], s: [48, 32], p: [47, 57], f: 1, a: [[47, 46, 48, 60]], l: [[56, 73, 56, 91], [44, 74, 32, 88]], t: bell(48, 63) },
    bike: { h: [54, 22], s: [48, 34], p: [34, 54], f: 1, a: [[56, 46, 66, 46]], l: [[52, 60, 46, 78], [48, 66, 38, 74]], b: plate(68, 74, 14) + ln(34, 60, 40, 82, 4) + ln(40, 82, 68, 74, 4) + ln(68, 74, 66, 46, 3) + ln(28, 60, 40, 60, 4) + ln(24, 90, 82, 90, 4) },
    run: { h: [50, 18], s: [47, 31], p: [43, 54], f: 1, a: [[37, 42, 47, 48], [58, 40, 64, 32]], l: [[58, 65, 50, 80], [40, 70, 24, 76]], b: ln(14, 88, 78, 84, 6) + ln(76, 84, 82, 42, 4) + ln(72, 44, 84, 42, 4) },
    rower: { h: [36, 34], s: [34, 47], p: [38, 68], f: 1, a: [[42, 57, 57, 53]], l: [[58, 56, 72, 72]], b: ln(14, 78, 86, 78, 4) + box(29, 73, 18, 4) + plate(82, 62, 12) + ln(58, 53, 82, 56, 1.5, EQ2) },
    stairs: { h: [48, 14], s: [45, 27], p: [42, 49], f: 1, a: [[52, 39, 63, 40]], l: [[58, 55, 54, 70], [42, 66, 34, 80]], b: `<path d="M22 90L22 82L40 82L40 72L62 72L62 62L80 62L80 90Z" fill="${EQ}"/>` + ln(64, 40, 76, 62, 3, EQ2) },
    elliptical: { h: [48, 16], s: [46, 29], p: [44, 52], f: 1, a: [[56, 38, 64, 32], [50, 42, 60, 44]], l: [[54, 66, 50, 82], [42, 69, 30, 80]], b: plate(76, 74, 12) + ln(24, 84, 76, 80, 4) + ln(66, 26, 72, 72, 3, EQ2) },
    stretch: { h: [64, 46], s: [54, 54], p: [34, 68], f: 1, a: [[66, 62, 76, 70]], l: [[56, 72, 80, 76]], b: ln(10, 80, 92, 80, 2, EQ2) },
    jump: { v: 1, h: [50, 18], s: [50, 32], p: [50, 54], a: [[32, 24, 26, 10], [68, 24, 74, 10]], l: [[38, 68, 30, 84], [62, 68, 70, 84]] }
  };
  // Eerste regel die past bepaalt de houding.
  const R = [[/face pull/i, 'face'], [/rear delt/i, 'rear'], [/pec deck|chest fly/i, 'pec'], [/cable fly/i, 'fly'], [/dip/i, 'dip'], [/skull/i, 'skull'], [/push ?down/i, 'down'], [/push up/i, 'push'], [/incline (bench|chest) press/i, 'incline'], [/bench press \(dumb/i, 'benchdb'], [/bench press/i, 'bench'], [/chest press/i, 'press'],
  [/supported|dumbbell row/i, 'dbrow'], [/bent over/i, 'bent'], [/rowing/i, 'rower'], [/row/i, 'row'], [/pull ?up|\bchin\b/i, 'pullup'], [/pulldown|pullover/i, 'pulldown'], [/preacher/i, 'preacher'], [/leg curl/i, 'legcurl'], [/curl \((barbell|cable)\)/i, 'curlbar'], [/curl/i, 'curl'], [/lateral raise/i, 'lateral'], [/(overhead|shoulder) press \(barbell/i, 'ohpbar'], [/(overhead|shoulder) press/i, 'ohp'], [/shrug/i, 'shrug'],
  [/calf press|leg press/i, 'legpress'], [/standing calf/i, 'shrug'], [/calf/i, 'calf'], [/squat/i, 'squat'], [/leg extension/i, 'legext'], [/thrust/i, 'thrust'], [/abduction|adduction/i, 'abd'], [/back extension/i, 'backext'], [/deadlift/i, 'dead'], [/crunch \(machine|cable crunch/i, 'crunchm'], [/hanging/i, 'hang'], [/plank/i, 'plank'], [/crunch|sit up|kicks|scissors|bug|taps/i, 'crunch'], [/farmer/i, 'farmer'], [/spin|cycl|bike/i, 'bike'], [/elliptical/i, 'elliptical'], [/stair/i, 'stairs'], [/jump|jack/i, 'jump'], [/run|walk|treadmill/i, 'run'], [/stretch/i, 'stretch']];
  const BY = { borst: 'bench', rug: 'row', schouders: 'lateral', biceps: 'curl', triceps: 'down', quadriceps: 'squat', hamstrings: 'legcurl', billen: 'thrust', kuiten: 'calf', buik: 'crunch', adductoren: 'abd', onderarmen: 'curl', cardio: 'run', overig: 'stretch' };
  function draw(p, m) {
    let o = p.b || ''; const up = m === 'biceps' || m === 'triceps', leg = ['quadriceps', 'hamstrings', 'adductoren'].includes(m) || m === 'cardio', c = (on, far) => on ? HOT : far ? FAR : SK, [sx, sy] = p.s, [px, py] = p.p;
    const arm = (a, x, y, far) => cap(x, y, 5.2, a[0], a[1], 4, c(up, far)) + cap(a[0], a[1], 3.9, a[2], a[3], 2.7, c(m === 'onderarmen', far)), lg = (l, x, y, far) => cap(l[0], l[1], 4.6, l[2], l[3], 2.9, c(m === 'kuiten' || m === 'cardio', far)) + cap(x, y, 6.8, l[0], l[1], 4.8, c(leg, far)) + `<ellipse cx="${l[2] + (p.v ? 0 : 2.5)}" cy="${l[3] + 2.4}" rx="4.6" ry="2.3" fill="${LN}"/>`;
    const head = `<circle cx="${p.h[0]}" cy="${p.h[1]}" r="6.8" fill="${SK}" stroke="${LN}" stroke-width="1.3"/><path d="M${p.h[0] - 6.8} ${p.h[1] - .6}a6.8 6.8 0 0 1 13.6 0q-6.8-4.6-13.6 0z" fill="${LN}"/>`;
    if (p.v) {
      const w = 11.5; o += lg(p.l[0], px - 5, py, 0) + lg(p.l[1], px + 5, py, 0);
      o += cap(sx, sy - 9, 3.6, sx, sy, 4, SK) + `<path d="M${sx - w} ${sy - 4}Q${sx} ${sy - 8} ${sx + w} ${sy - 4}L${px + 8.5} ${py + 3}Q${px} ${py + 7} ${px - 8.5} ${py + 3}Z" fill="${m === 'rug' ? HOT : SK}" stroke="${LN}" stroke-width="1.3"/>`;
      if (m === 'borst') o += `<path d="M${sx - .6} ${sy - 3}h-8q-3 9 3 10q5 .5 5-3zM${sx + .6} ${sy - 3}h8q3 9-3 10q-5 .5-5-3z" fill="${HOT}"/>`; else if (m !== 'rug') o += `<path d="M${sx} ${sy + 1}V${py - 2}M${sx - 8} ${sy + 5}q4 3 8 0q4 3 8 0" fill="none" stroke="#9aa0a7"/>`;
      if (m === 'buik') o += box(sx - 5, sy + 9, 10, 13, HOT, 4); if (m === 'billen') o += `<ellipse cx="${px}" cy="${py + 1}" rx="9" ry="5" fill="${HOT}"/>`;
      o += arm(p.a[0], sx - w + .5, sy, 0) + arm(p.a[1], sx + w - .5, sy, 0);
      if (m === 'schouders') o += [-1, 1].map(k => `<circle cx="${sx + k * (w - .5)}" cy="${sy}" r="5.4" fill="${HOT}" stroke="${LN}" stroke-width="1.1"/>`).join('');
      return o + head + (p.t || '');
    }
    if (p.a[1]) o += arm(p.a[1], sx, sy, 1); if (p.l[1]) o += lg(p.l[1], px, py, 1);
    o += lg(p.l[0], px, py, 0) + cap(p.h[0], p.h[1], 3.4, sx, sy, 3.8, SK) + cap(sx, sy, 8.4, px, py, 7.2, SK);
    // Voorkant van de romp: loodrecht op de lijn schouder-heup.
    const dx = px - sx, dy = py - sy, l = Math.hypot(dx, dy); let nx = -dy / l, ny = dx / l; const front = p.f === 'up' ? ny < 0 : p.f === 'down' ? ny > 0 : nx * p.f > 0; if (!front) { nx = -nx; ny = -ny; }
    const at = (t, off) => [sx + dx * t + nx * off, sy + dy * t + ny * off], blob = (t1, t2, off, r1, r2) => { const a = at(t1, off), b = at(t2, off); return cap(a[0], a[1], r1, b[0], b[1], r2, HOT, .8); };
    if (m === 'borst') o += blob(.08, .38, 3.6, 4.6, 3.6); if (m === 'rug') o += blob(.05, .6, -3.4, 4.8, 3); if (m === 'buik') o += blob(.5, .92, 3, 3.8, 3.4);
    if (m === 'billen') { const q = at(1, -2.5); o += `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${HOT}" stroke="${LN}" stroke-width=".8"/>`; }
    o += arm(p.a[0], sx, sy, 0); if (m === 'schouders') o += `<circle cx="${sx}" cy="${sy}" r="5.8" fill="${HOT}" stroke="${LN}" stroke-width="1.1"/>`;
    return o + head + (p.t || '');
  }
  const cache = {};
  root.figure = (name, muscle) => cache[name + muscle] ||= `<svg class="fig" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><g transform="translate(9 9) scale(.82)">${draw(P[(R.find(r => r[0].test(name)) || [0, BY[muscle] || 'stretch'])[1]], muscle)}</g></svg>`;
  if (typeof module !== 'undefined') module.exports = root.figure;
})(typeof self !== 'undefined' ? self : globalThis);
