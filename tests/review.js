const {FIX}=require('./helpers');const L=require('../app/js/logic.js'),fs=require('fs'),as=require('assert'),d=FIX+'/';const W=L.importCSV(fs.readFileSync(d+fs.readdirSync(d).find(f=>f.includes('workout')),'utf8')).items,R=L.deriveRoutines(W),now=Date.now();
const r=L.review(W,R,{goal:3,now});const row=l=>l.map(m=>m.muscle+' '+m.sets.toFixed(1)+'/'+m.freq.toFixed(1)).join(', ');
console.log('avg',r.avg,'fits',r.fits,r.freq,r.thin,r.mins,r.curMins);console.log('nu  ',row(r.cur));console.log('plan',row(r.next));r.plan.forEach(p=>console.log(p.name,p.exercises.map(x=>x.name).join(' | ')));r.tips.forEach(t=>console.log(t.type,t.from||'','->',t.to,'|',t.why));r.keep.forEach(k=>console.log('houd',k.name,'|',k.why));
// overnemen: past daarna, oude schema's tellen niet meer mee, volgorde A eerst
const N=[...r.plan,...R.map(x=>({...x,paused:true}))],q=L.review(W,N,{goal:3,now});as(q.fits);as.equal(L.nextRoutine(W,N,{},3,now).routine.name,'Full body A');console.log('na overnemen tips:',q.tips.map(t=>t.id));
const u=L.review(W,R,{goal:4,now});as.equal(u.planName,'Full body');as.equal(L.review(W.filter(w=>w.start>now),R,{now}).ready,false);
// elk oefennaam in de plannen bestaat
const LIB=require('../app/js/exercises.js');for(const k of ['full','upper'])for(const p of L.buildPlan(k,{}))for(const x of p.exercises)as(LIB[x.name],x.name);
