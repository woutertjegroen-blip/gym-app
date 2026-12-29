const {chromium,devices,BASE,PREVIEW,FIX,OUT,N}=require('./helpers');const as=require('assert');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}),p=await c.newPage();p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const tab=v=>p.click(`nav [data-v=${v}]`),bar=()=>p.textContent('#bar'),start=id=>p.click(`.card [data-a=start][data-id=${id}]`),title=()=>p.textContent('.hd h1'),shot=n=>p.screenshot({path:`${OUT}/${n}.png`});
 await p.goto(PREVIEW);await tab('workouts');as(!await p.isVisible('#bar'));await start('push');as(!await p.isVisible('#bar'));
 // niets afgevinkt: afronden biedt sluiten aan
 await p.click('[data-a=finish]');await p.click('dialog [data-a=discard2]');as(!await p.isVisible('#bar'));
 await start('push');await p.locator('button.ck').nth(0).click();await p.locator('button.ck').nth(1).click();await p.click('.hd [data-a=back]');
 await tab('home');as(/Push is bezig/.test(await bar())&&/2 sets/.test(await bar())&&/rust/.test(await bar()));as(!await p.isVisible('#rest'));await shot('b1');
 for(const v of ['profiel','workouts']){await tab(v);as(await p.isVisible('#bar'))}
 // wisselen: verder gaan met de huidige
 await start('pull');await shot('b2');await p.click('dialog [data-a=resume]');as.equal(await title(),'Push');as.equal(await p.locator('.tr.done').count(),2);
 // wisselen: afronden en meteen door
 await p.click('.hd [data-a=back]');await start('pull');await p.click('[data-a=finish2]');await p.click('[data-a=save]');await p.waitForFunction(()=>document.querySelector('.hd h1').textContent==='Pull');as.equal(await p.locator('.tr.done').count(),0);
 await p.click('.hd [data-a=back]');await tab('profiel');as((await p.textContent('.me')).includes(String(N+1)));
 // wisselen: weggooien en meteen door
 await tab('workouts');await start('benen');as(!await p.isVisible('[data-a=finish2]'));await p.click('dialog [data-a=discard2]');as.equal(await title(),'Benen');
 // geannuleerde wissel start later niets
 await p.locator('button.ck').first().click();await p.click('.hd [data-a=back]');await tab('workouts');await start('push');await p.keyboard.press('Escape');await tab('home');await p.click('#bar [data-a=finish]');await p.click('[data-a=save]');await p.waitForSelector('text=Training opgeslagen');await p.click('dialog [data-a=close]');as(!await p.isVisible('#bar'));as.equal(await title(),'Home');
 // eerdere training aanpassen tijdens lopende training, menu in de balk
 await tab('workouts');await start('push');await p.click('.hd [data-a=back]');await tab('home');await p.locator('[data-a=postmenu]').first().click();await p.click('[data-a=edit]');as((await p.textContent('dialog')).includes('Push is nog bezig'));await p.click('dialog [data-a=discard2]');as((await p.textContent('main')).includes('Wijzigingen weggooien'));
 await p.click('.hd [data-a=back]');as(/aanpassen/.test(await bar()));await p.click('[data-a=barmenu]');await p.click('dialog [data-a=discard]');await p.click('dialog [data-a=discard2]');as(!await p.isVisible('#bar'));
 await tab('workouts');await start('push');await p.locator('button.ck').first().click();await p.click('.hd [data-a=back]');await p.setViewportSize({width:320,height:640});await tab('home');as((await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=0);await shot('b3');
 as.deepEqual(errs,[]);console.log('wissel ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
