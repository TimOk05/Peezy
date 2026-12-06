import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const url='https://timok05.github.io/Peezy/';
const directory=path.join(os.tmpdir(),'peezy-heading-effects-review');
fs.mkdirSync(directory,{recursive:true});
const browser=await chromium.launch();
const errors=[];
for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:width===390?900:1000}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('requestfailed',request=>errors.push(request.url()));
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  const response=await page.goto(url,{waitUntil:'networkidle'});
  assert.equal(response.status(),200);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode()));});
  assert.match(await page.title(),/Peezy/);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex, nofollow');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await page.locator('.hero-line').count(),3);
  assert.equal(await page.locator('.heading-fx').count(),5);
  await page.screenshot({path:path.join(directory,`live-${width}.png`),animations:'disabled'});
  const displacement=await page.evaluate(async()=>{
    const card=document.querySelector('.work-card');
    scrollTo({top:card.getBoundingClientRect().top+scrollY-innerHeight+220,behavior:'instant'});
    const positions=[];
    for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);positions.push(card.getBoundingClientRect().top+scrollY);}
    return Math.max(...positions)-Math.min(...positions);
  });
  assert(displacement<1,`Gallery moved ${displacement}px after entering the viewport`);
  const headingDisplacement=await page.evaluate(async()=>{
    const heading=document.querySelector('#services-title');
    heading.scrollIntoView({behavior:'instant',block:'center'});
    const positions=[];
    for(let i=0;i<45;i++){await new Promise(requestAnimationFrame);positions.push(heading.getBoundingClientRect().top+scrollY);}
    return Math.max(...positions)-Math.min(...positions);
  });
  assert(headingDisplacement<1,`Heading moved ${headingDisplacement}px during its colour effect`);
  await page.screenshot({path:path.join(directory,`live-headings-${width}.png`)});
  if(width===390){
    await page.locator('.work-card').first().click();
    assert(await page.locator('#photo-dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.getByLabel('Your name').fill('Demo visitor');
    await page.getByLabel('Tell us about your cut').fill('I would like to discuss a new cut.');
    await page.getByRole('radio',{name:'Shear trim + haircut £20'}).check();
    await page.getByLabel('I’ve read the booking policies shown above.').check();
    await page.getByRole('button',{name:'Preview booking & payment'}).click();
    assert(await page.locator('#message-dialog').isVisible());
    assert.match(await page.locator('#message-preview').inputValue(),/Demo visitor/);
    assert.equal(await page.locator('#preview-total').textContent(),'£20');
    await page.screenshot({path:path.join(directory,'live-payment-preview.png'),animations:'disabled'});
    await page.keyboard.press('Escape');
  }
  await page.close();
}
await browser.close();
assert.deepEqual(errors,[]);
console.log(JSON.stringify({url,status:200,widths:[390,1440],gallery:'passed',scrollStability:'passed',enquiryPreview:'passed',errors,screenshots:directory}));
