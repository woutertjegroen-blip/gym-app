// Maakt verzonnen trainingsdata in het formaat van een Hevy-export. Er staan geen echte gegevens in.
const L = require('../app/js/logic.js'), fs = require('fs');
const S = (n, sets) => ({ name: n, note: '', superset: '', sets });
const set = (kg, reps, type = 'normal') => ({ type, kg, reps, km: null, sec: null });
module.exports = function (dir) {
  const W = [], now = new Date(); now.setHours(18, 0, 0, 0);
  // Ruim een jaar, elke 3 à 4 dagen: gemiddeld twee keer per week.
  for (let i = 0; i < 120; i++) {
    const start = L.addDays(now.getTime(), -Math.round(i * 3.5) - 1), up = Math.floor((119 - i) / 20), k = i % 6;
    const ex = k % 3 === 0 && k < 6 && i % 12 !== 9
      ? [S('Incline Bench Press (Dumbbell)', [set(24, 12, 'warmup'), set(32, 10, 'warmup'), set(40 + up * 2, 10), set(40 + up * 2, 9), set(40 + up * 2, 8)]), i > 60 ? S('Bench Press (Barbell)', [set(20, 10, 'warmup'), set(50, 10), set(50, 9), set(50, 8)]) : S('Chest Dip', [set(null, 10), set(null, 10), set(null, 9)]), S('Butterfly (Pec Deck)', [set(50, 12), set(50, 11), set(50, 10)]), S('Skullcrusher (Barbell)', [set(25, 12), set(25, 11), set(25, 10)])]
      : k % 3 === 1 ? [S('Seated Cable Row - V Grip (Cable)', [set(50, 10), set(50, 9), set(50, 9)]), S('Lat Pulldown (Cable)', [set(50, 10), set(50, 9), set(50, 8)]), S('Preacher Curl (Barbell)', [set(25, 12), set(25, 10), set(25, 10)]), S('Rear Delt Reverse Fly (Machine)', [set(35, 15), set(35, 14), set(35, 12)])]
        : k % 3 === 2 ? [S('Farmers Walk', [{ type: 'normal', kg: 40, reps: null, km: 0.06, sec: null }]), S('Single Leg Press (Machine)', [set(50, 10), set(50, 10), set(50, 9)]), S('Leg Extension (Machine)', [set(60, 12), set(60, 11), set(60, 10)]), S('Seated Leg Curl (Machine)', [set(50, 12), set(50, 11), set(50, 10)]), S('Spinning', [{ type: 'normal', kg: null, reps: null, km: null, sec: 600 }])]
          : [S('Shoulder Press (Dumbbell)', [set(32, 10), set(32, 9), set(32, 8)]), S('Lateral Raise (Dumbbell)', [set(12, 15), set(12, 13), set(12, 12)]), S('Shrug (Dumbbell)', [set(40, 15), set(40, 15), set(40, 14)])];
    const title = i % 12 === 9 ? 'Schouders en abs' : ['Push', 'Pull', 'Benen'][k % 3];
    W.push({ title, start, end: start + 50 * 6e4, note: '', exercises: ex });
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + '/workout_data.csv', L.exportCSV(W));
  fs.writeFileSync(dir + '/measurement_data.csv', '"date","weight_kg"\n"1 Jan 2025, 00:00",80\n"1 Jun 2025, 00:00",82');
  const items = f => L.importCSV(fs.readFileSync(dir + '/' + f, 'utf8')).items;
  return { name: 'voorbeeld', workouts: items('workout_data.csv'), weights: items('measurement_data.csv') };
};
