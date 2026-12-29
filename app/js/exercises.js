// Oefeningen met hun spiergroepen: naam | hoofdspier | hulpspieren | soort | samengesteld
// soort: kg (gewicht × herhalingen), reps (lichaamsgewicht), assist (hulpgewicht), tijd, cardio, dragen
(function (root) {
  const raw = `
Bench Press (Barbell)|borst|triceps,schouders|kg|1
Bench Press (Dumbbell)|borst|triceps,schouders|kg|1
Incline Bench Press (Dumbbell)|borst|schouders,triceps|kg|1
Incline Bench Press (Barbell)|borst|schouders,triceps|kg|1
Incline Bench Press (Smith Machine)|borst|schouders,triceps|kg|1
Chest Press (Machine)|borst|triceps,schouders|kg|1
Butterfly (Pec Deck)|borst||kg|
Chest Fly (Machine)|borst||kg|
Cable Fly Crossovers|borst||kg|
Chest Dip|borst|triceps,schouders|reps|1
Chest Dip (Assisted)|borst|triceps,schouders|assist|1
Push Up|borst|triceps,schouders|reps|1
Diamond Push Up|triceps|borst|reps|1
Seated Dip Machine|triceps|borst|kg|1
Triceps Dip|triceps|borst|reps|1
Skullcrusher (Barbell)|triceps||kg|
Skullcrusher (Dumbbell)|triceps||kg|
Triceps Pushdown|triceps||kg|
Triceps Rope Pushdown|triceps||kg|
Single Arm Triceps Pushdown (Cable)|triceps||kg|
Lat Pulldown (Cable)|rug|biceps|kg|1
Lat Pulldown (Machine)|rug|biceps|kg|1
Lat Pulldown (Band)|rug|biceps|reps|1
Lat Pulldown - Close Grip (Cable)|rug|biceps|kg|1
Single Arm Lat Pulldown|rug|biceps|kg|1
Pull Up|rug|biceps|reps|1
Pull Up (Assisted)|rug|biceps|assist|1
Chin Up|rug|biceps|reps|1
Seated Row (Machine)|rug|biceps|kg|1
Seated Cable Row - V Grip (Cable)|rug|biceps|kg|1
Seated Cable Row - Bar Grip|rug|biceps|kg|1
Seated Cable Row - Bar Wide Grip|rug|biceps|kg|1
Iso-Lateral Row (Machine)|rug|biceps|kg|1
Iso-Lateral Low Row|rug|biceps|kg|1
Single Arm Cable Row|rug|biceps|kg|1
Dumbbell Row|rug|biceps|kg|1
Bent Over Row (Barbell)|rug|biceps|kg|1
Chest Supported Incline Row (Dumbbell)|rug|biceps|kg|1
Pullover (Machine)|rug||kg|
Shrug (Dumbbell)|rug||kg|
Back Extension (Weighted Hyperextension)|rug|billen,hamstrings|kg|
Deadlift (Barbell)|rug|billen,hamstrings|kg|1
Deadlift (Trap bar)|billen|rug,quadriceps|kg|1
Preacher Curl (Barbell)|biceps||kg|
Preacher Curl (Machine)|biceps||kg|
Preacher Curl (Dumbbell)|biceps||kg|
Hammer Curl (Dumbbell)|biceps||kg|
Cross Body Hammer Curl|biceps||kg|
Bicep Curl (Dumbbell)|biceps||kg|
Bicep Curl (Cable)|biceps||kg|
Bicep Curl (Barbell)|biceps||kg|
Seated Incline Curl (Dumbbell)|biceps||kg|
Behind the Back Curl (Cable)|biceps||kg|
Seated Palms Up Wrist Curl|onderarmen||kg|
Shoulder Press (Dumbbell)|schouders|triceps|kg|1
Seated Shoulder Press (Machine)|schouders|triceps|kg|1
Overhead Press (Barbell)|schouders|triceps|kg|1
Overhead Press (Dumbbell)|schouders|triceps|kg|1
Seated Overhead Press (Barbell)|schouders|triceps|kg|1
Lateral Raise (Dumbbell)|schouders||kg|
Lateral Raise (Machine)|schouders||kg|
Lateral Raise (Cable)|schouders||kg|
Rear Delt Reverse Fly (Machine)|schouders|rug|kg|
Rear Delt Reverse Fly (Cable)|schouders|rug|kg|
Face Pull|schouders|rug|kg|
Squat (Barbell)|quadriceps|billen|kg|1
Hack Squat (Machine)|quadriceps|billen|kg|1
Leg Press (Machine)|quadriceps|billen|kg|1
Leg Press Horizontal (Machine)|quadriceps|billen|kg|1
Single Leg Press (Machine)|quadriceps|billen|kg|1
Bulgarian Split Squat|quadriceps|billen|kg|1
Leg Extension (Machine)|quadriceps||kg|
Jump Squat|quadriceps|billen|reps|
Seated Leg Curl (Machine)|hamstrings||kg|
Lying Leg Curl (Machine)|hamstrings||kg|
Romanian Deadlift (Barbell)|hamstrings|billen,rug|kg|1
Romanian Deadlift (Dumbbell)|hamstrings|billen,rug|kg|1
Straight Leg Deadlift|hamstrings|billen,rug|kg|1
Hip Thrust (Machine)|billen|hamstrings|kg|1
Hip Thrust (Barbell)|billen|hamstrings|kg|1
Hip Abduction (Machine)|billen||kg|
Hip Adduction (Machine)|adductoren||kg|
Calf Extension (Machine)|kuiten||kg|
Calf Press (Machine)|kuiten||kg|
Seated Calf Raise|kuiten||kg|
Standing Calf Raise (Machine)|kuiten||kg|
Crunch (Machine)|buik||kg|
Cable Crunch|buik||kg|
Decline Crunch|buik||reps|
Oblique Crunch|buik||reps|
Sit Up (Weighted)|buik||kg|
Hanging Leg Raise|buik||reps|
Flutter Kicks|buik||reps|
Ab Scissors|buik||reps|
Dead Bug|buik||reps|
Heel Taps|buik||reps|
Plank|buik||tijd|
Farmers Walk|onderarmen||dragen|
Spinning|cardio||cardio|
Elliptical Trainer|cardio||cardio|
Treadmill|cardio||cardio|
Running|cardio||cardio|
Walking|cardio||cardio|
Cycling|cardio||cardio|
Rowing Machine|cardio||cardio|
Stair Machine (Floors)|cardio||cardio|
Stair Machine|cardio||cardio|
Jumping Jack|cardio||reps|
Stretching|overig||tijd|`;
  const LIB = {};
  raw.trim().split('\n').forEach(l => {
    const [name, muscle, sec, kind, c] = l.split('|');
    LIB[name] = { name, muscle, secondary: sec ? sec.split(',') : [], kind, compound: !!c };
  });
  root.LIB = LIB;
  if (typeof module !== 'undefined') module.exports = LIB;
})(typeof self !== 'undefined' ? self : globalThis);
