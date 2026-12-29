const {chromium,devices,BASE,PREVIEW,FIX,OUT,N}=require('./helpers');const as=require('assert');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,timezoneId:'Europe/Amsterdam'}),p=await c.newPage();p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const tab=v=>p.click(`nav [data-v=${v}]`),shot=n=>p.screenshot({path:`${OUT}/${n}.png`}),txt=()=>p.textContent('main'),wide=async()=>as((await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=0);
 const an=async()=>{await tab('profiel');await p.click('.tiles [data-v=analyse]')},hide=()=>p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
 await p.goto(PREVIEW);await an();await shot('v1');await p.click('.banner[data-a=atab]');await wide();await shot('v2');await p.evaluate(()=>scrollTo(0,620));await p.waitForTimeout(80);await shot('v3');await p.evaluate(()=>scrollTo(0,1150));await p.waitForTimeout(80);await shot('v4');
 await p.click('[data-a=atab][data-v=ex]');await wide();await shot('v5');await p.evaluate(()=>scrollTo(0,520));await p.waitForTimeout(80);await shot('v6');
 // aanpassing toepassen en terugdraaien
 await p.click('[data-a=apply][data-id=bench]');as(!await p.isVisible('[data-a=apply][data-id=bench]'));await p.click('#toast [data-a=undo]');as(await p.isVisible('[data-a=apply][data-id=bench]'));
 for(const i of ['hinge','bench','lateral','abs']){await p.click(`[data-a=apply][data-id=${i}]`);await hide()}as.equal(await p.locator('[data-a=apply]').count(),0);
 await tab('workouts');let t=await txt();as(/Bench Press \(Barbell\), Incline/.test(t)&&t.includes('Romanian Deadlift'));as(!t.includes('Shrug'));
 // schema overnemen, terugdraaien, opnieuw, starten
 await an();await p.click('[data-a=atab][data-v=plan]');await p.click('[data-a=adopt]');as(/Full body A/.test(await txt()));await shot('v7');await p.click('#toast [data-a=undo]');as(!/Full body A/.test(await txt()));
 await an();await p.click('[data-a=atab][data-v=plan]');await p.click('[data-a=adopt]');await hide();await tab('home');as((await p.textContent('.banner')).includes('Full body A'));await tab('workouts');await p.click('.card [data-a=start]');as.equal(await p.textContent('.hd h1'),'Full body A');await p.locator('button.ck').nth(1).click();await p.click('[data-a=finish]');await p.click('[data-a=save]');await p.click('dialog [data-a=close]');as((await p.textContent('.banner')).includes('Full body B'));
 await an();await p.click('[data-a=atab][data-v=plan]');as((await txt()).includes('zit goed in elkaar'));await shot('v8');
 await tab('workouts');await p.click('[data-a=rmenu][data-id=push]');await p.click('[data-a=pause]');as((await p.textContent('#toast')).includes('doet weer mee'));
 await p.setViewportSize({width:320,height:640});await an();for(const v of ['tips','plan','ex']){await p.click(`.chips [data-v=${v}]`);await wide()}
 as.deepEqual(errs,[]);console.log('advies ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
