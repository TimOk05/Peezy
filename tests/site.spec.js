import {test, expect} from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
const shots = path.join(os.tmpdir(),'peezy-heading-effects-review');
fs.mkdirSync(shots,{recursive:true});
async function ready(page) {
  await page.goto('./');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
    await new Promise((resolve,reject) => {
      const image = new Image();image.onload=resolve;image.onerror=reject;image.src='assets/client-cut-front.jpg';
    });
  });
}
for (const width of [390,768,1440]) {
  test(`layout, assets and screenshots at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:width===1440?1000:900});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
    page.on('requestfailed',request=>errors.push(request.url()));
    page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
    await ready(page);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await page.screenshot({path:path.join(shots,`hero-${width}.png`),animations:'disabled'});
    await page.screenshot({path:path.join(shots,`full-${width}.png`),fullPage:true,animations:'disabled'});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(()=>[...document.images].every(image=>image.complete && image.naturalWidth>0))).toBe(true);
    const smallControls = await page.locator('input:not([type=radio]):not([type=checkbox]),textarea').evaluateAll(elements=>elements.filter(element=>getComputedStyle(element).display!=='none' && parseFloat(getComputedStyle(element).fontSize)<16).map(element=>element.id));
    expect(smallControls).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test('mobile menu opens, closes with Escape and navigates to visible anchors', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await ready(page);
  const toggle=page.getByRole('button',{name:'Open menu'});
  await toggle.click();
  await expect(page.getByRole('navigation',{name:'Mobile navigation'})).toBeVisible();
  await page.screenshot({path:path.join(shots,'mobile-menu.png')});
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();
  await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'The work'}).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(page.locator('#work')).toBeFocused();
  await expect.poll(()=>page.locator('#work').evaluate(element=>Math.round(element.getBoundingClientRect().top))).toBeGreaterThanOrEqual(73);
});
test('gallery opens each genuine image and restores keyboard focus', async ({page}) => {
  await ready(page);
  const cards=page.locator('.work-card');
  await expect(cards).toHaveCount(3);
  for(let i=0;i<3;i++) {
    const card=cards.nth(i);
    await card.click();
    await expect(page.locator('#photo-dialog')).toBeVisible();
    await expect(page.locator('#photo-dialog-title')).toHaveText(await card.getAttribute('data-caption'));
    await expect(page.locator('#enlarged-photo')).toHaveAttribute('src',await card.getAttribute('data-image'));
    expect(await page.locator('#enlarged-photo').evaluate(image=>image.naturalWidth)).toBe(1080);
    if(i===0)await page.screenshot({path:path.join(shots,'gallery-open.png')});
    await page.keyboard.press('Escape');
    await expect(page.locator('#photo-dialog')).not.toBeVisible();
    await expect(card).toBeFocused();
  }
});
test('enquiry validates, previews and copies without sending anything', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:390,height:844});
  await ready(page);
  const outbound=[];
  page.on('request',request=>{if(request.method()!=='GET')outbound.push(request.url());});
  const submit=page.getByRole('button',{name:'Preview booking & payment'});
  await submit.click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await expect(page.locator('#client-name')).toBeFocused();
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Tell us about your cut').fill('Keep the length on top and tidy up the sides.');
  await page.getByRole('radio',{name:'Line ups £15'}).check();
  await page.getByLabel('Preferred date').fill('2000-01-01');
  await submit.click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await page.getByLabel('Preferred date').fill('');
  await submit.click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await expect(page.locator('#policies-read')).toBeFocused();
  await page.getByLabel('I’ve read the booking policies shown above.').check();
  await submit.click();
  await expect(page.locator('#message-dialog')).toBeVisible();
  await expect(page.locator('#message-preview')).toHaveValue(/Alex[\s\S]*Line ups — £15[\s\S]*Full payment of £15[\s\S]*tidy up the sides[\s\S]*Flexible/);
  await expect(page.locator('#preview-total')).toHaveText('£15');
  await page.screenshot({path:path.join(shots,'message-mobile.png')});
  await page.getByRole('button',{name:'Copy enquiry'}).click();
  await expect(page.getByRole('status')).toContainText('Copied.');
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('Hi Peezy’s Lab! I’m Alex');
  await expect(page.getByRole('link',{name:'Open Instagram'})).toHaveAttribute('href','https://www.instagram.com/peezys_lab/');
  await page.keyboard.press('Escape');
  await expect(submit).toBeFocused();
  expect(outbound).toEqual([]);
});
test('whitespace is rejected and clipboard denial has a manual fallback', async ({page}) => {
  await ready(page);
  await page.getByLabel('Your name').fill('   ');
  await page.getByLabel('Tell us about your cut').fill('      ');
  await page.getByRole('button',{name:'Preview booking & payment'}).click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Tell us about your cut').fill('I would like advice about my next cut.');
  await page.getByLabel('I’ve read the booking policies shown above.').check();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Denied'))},configurable:true}));
  await page.getByRole('button',{name:'Preview booking & payment'}).click();
  await page.getByRole('button',{name:'Copy enquiry'}).click();
  await expect(page.getByRole('status')).toContainText('Select and copy');
  await expect(page.locator('#message-preview')).toBeFocused();
});
test('reduced motion, keyboard skip link and FAQ work', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  expect(await page.locator('html').evaluate(element=>getComputedStyle(element).scrollBehavior)).toBe('auto');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  const question=page.locator('summary').filter({hasText:'Where is Peezy’s Lab based?'});
  await question.click();
  await expect(page.getByText('Leicester, LE3. Ask Peezy’s Lab')).toBeVisible();
  await question.press('Enter');
  await expect(page.getByText('Leicester, LE3. Ask Peezy’s Lab')).not.toBeVisible();
  await page.getByRole('radio',{name:'Line ups £15'}).check();
  expect(await page.evaluate(()=>document.getAnimations().filter(animation=>animation.playState==='running').length)).toBe(0);
});
test('JavaScript-disabled fallback cannot submit personal details', async ({browser}) => {
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4187/Peezy/');
  await expect(page.getByRole('button',{name:'Preview booking & payment'})).toBeDisabled();
  await expect(page.locator('noscript p')).toBeVisible();
  await expect(page.locator('noscript p')).toContainText('Booking previews need JavaScript.');
  await context.close();
});
test('each exact service carries its full price through selection and the demo preview', async ({page}) => {
  await ready(page);
  const unexpectedRequests=[];
  page.on('request',request=>{if(request.method()!=='GET'||!request.url().startsWith('http://127.0.0.1:4187/'))unexpectedRequests.push(request.url());});
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Tell us about your cut').fill('Please keep the texture on top.');
  await page.getByLabel('I’ve read the booking policies shown above.').check();
  for(const [name,price] of [['Shape ups','£10'],['Line ups','£15'],['Shear trim + haircut','£20']]){
    await page.getByRole('link',{name:`Choose ${name} — ${price}`,exact:true}).click();
    await expect(page.getByRole('radio',{name:`${name} ${price}`,exact:true})).toBeChecked();
    await expect(page.locator('#selected-service')).toHaveText(name);
    await expect(page.locator('#booking-total')).toHaveText(price);
    await page.getByRole('button',{name:'Preview booking & payment'}).click();
    await expect(page.locator('#preview-service')).toHaveText(name);
    await expect(page.locator('#preview-total')).toHaveText(price);
    await expect(page.locator('#message-preview')).toHaveValue(new RegExp(`Full payment of ${price} is required at booking`));
    await expect(page.locator('.message-explainer')).toContainText('no payment has been taken');
    await page.keyboard.press('Escape');
  }
  expect(unexpectedRequests).toEqual([]);
});
test('booking policies preserve the client’s amounts, thresholds and unresolved boundaries', async ({page}) => {
  await ready(page);
  const policies=page.locator('#booking-policies');
  await expect(policies).toContainText('Please arrive with clean, combed hair, free from styling products, gels and oils.');
  await expect(page.locator('.late-fees>div').nth(0)).toHaveText('10 minutes late£5 extra');
  await expect(page.locator('.late-fees>div').nth(1)).toHaveText('15 minutes late£10 extra');
  await expect(page.locator('#late-policy')).toContainText('not added together');
  await expect(page.locator('#late-policy')).not.toContainText('£15');
  await expect(page.locator('#cancellation-policy')).toContainText('less than 48 hours');
  await expect(page.locator('#cancellation-policy')).toContainText('will not be refunded');
  await expect(page.locator('#cancellation-policy .policy-clarification')).toContainText('confirm the refund terms');
  await expect(page.locator('#rescheduling-policy')).toContainText('More than 24 hours’ notice: your payment can be carried over');
  await expect(page.locator('#rescheduling-policy')).toContainText('Less than 24 hours’ notice: your payment cannot be carried over. You must make a new booking and pay again.');
  await expect(page.locator('#rescheduling-policy .policy-clarification')).toContainText('exactly 24 hours’ notice, please confirm');
  expect(await policies.locator('details').count()).toBe(0);
  expect(await page.evaluate(()=>document.querySelector('#booking-policies').compareDocumentPosition(document.querySelector('.form-submit')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  await expect(page.locator('body')).not.toContainText(/deposit|16 minutes|£30/);
});
test('price feedback stops when reduced motion is enabled', async ({page}) => {
  await page.setViewportSize({width:1440,height:1000});
  await ready(page);
  await page.getByRole('radio',{name:'Line ups £15'}).check();
  await expect.poll(()=>page.locator('#booking-total').evaluate(element=>element.getAnimations().length)).toBeGreaterThan(0);
  await expect(page.locator('#booking-total')).toHaveText('£15');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>page.locator('#booking-total').evaluate(element=>element.getAnimations().length)).toBe(0);
  await page.locator('.booking-review').screenshot({path:path.join(shots,'booking-policies-desktop.png'),animations:'disabled'});
});

for (const width of [390,1440]) {
  test(`hero entrance is contained, interruptible and never replays on scroll at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:1000});
    await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
      // Freeze the real loading sequence before it ends, independent of screenshot speed.
      document.querySelector('.hero').getAnimations({subtree:true}).forEach(animation=>animation.pause());
    },{once:true}));
    await ready(page);
    const hero=page.locator('.hero');
    expect(await hero.evaluate(element=>element.getAnimations({subtree:true}).length)).toBeGreaterThan(0);
    const initialHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
    const initialBox=await hero.boundingBox();
    expect(await hero.evaluate(element=>Math.max(...element.getAnimations({subtree:true}).map(animation=>animation.effect.getComputedTiming().endTime)))).toBeGreaterThanOrEqual(2000);
    for (const time of [360,840,1440]) {
      await hero.evaluate((element,time)=>element.getAnimations({subtree:true}).forEach(animation=>animation.currentTime=time),time);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(initialHeight);
      expect(await hero.boundingBox()).toEqual(initialBox);
      await page.screenshot({path:path.join(shots,`entrance-${width}-${time}.png`)});
    }
    await page.mouse.wheel(0,160);
    await expect.poll(()=>hero.evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0);
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    expect(await hero.evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0);
    await page.screenshot({path:path.join(shots,`hero-finished-${width}.png`)});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    expect(await hero.evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
  });

  test(`scrolling never displaces visible gallery or section content at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:900});
    await ready(page);
    const samples=await page.evaluate(async()=>{
      const results=[];
      for(const selector of ['.work-card','#work-title','#services-title','#visit-title','#enquiry-title','#faq-title']) {
        const element=document.querySelector(selector);
        scrollTo({top:element.getBoundingClientRect().top+scrollY-innerHeight+220,behavior:'instant'});
        const frames=[];
        for(let i=0;i<45;i++) {
          await new Promise(requestAnimationFrame);
          const box=element.getBoundingClientRect();
          frames.push({top:box.top+scrollY,left:box.left,width:box.width,elementHeight:box.height,scroll:scrollY,height:document.documentElement.scrollHeight,opacity:getComputedStyle(element).opacity});
        }
        results.push({selector,frames});
      }
      return results;
    });
    for(const {frames} of samples) {
      expect(Math.max(...frames.map(f=>f.top))-Math.min(...frames.map(f=>f.top))).toBeLessThan(1);
      expect(new Set(frames.map(f=>f.scroll)).size).toBe(1);
      expect(new Set(frames.map(f=>f.height)).size).toBe(1);
      expect(new Set(frames.map(f=>`${f.left}:${f.width}:${f.elementHeight}`)).size).toBe(1);
      expect(frames.every(f=>f.opacity==='1')).toBe(true);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.locator('.work-grid').screenshot({path:path.join(shots,`stable-gallery-${width}.png`)});
  });

  test(`heading light effects remain legible, stationary and respect reduced motion at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:900});
    await ready(page);
    for(const id of ['work-title','services-title','visit-title','enquiry-title','faq-title']) {
      const heading=page.locator(`#${id}`);
      const label=await heading.innerText();
      await heading.evaluate(element=>element.scrollIntoView({behavior:'instant',block:'center'}));
      await expect.poll(()=>heading.evaluate(element=>element.getAnimations({subtree:true}).length)).toBeGreaterThan(0);
      const box=await heading.boundingBox();
      const documentHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
      await heading.evaluate(element=>element.getAnimations({subtree:true}).forEach(animation=>animation.pause()));
      for(const time of [0,900,1750]) {
        await heading.evaluate((element,time)=>element.getAnimations({subtree:true}).forEach(animation=>animation.currentTime=time),time);
        expect(await heading.boundingBox()).toEqual(box);
        expect(await heading.innerText()).toBe(label);
        expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(documentHeight);
        expect(await heading.evaluate(element=>getComputedStyle(element).transform)).toBe('none');
        if(time===900) await page.screenshot({path:path.join(shots,`heading-${id}-${width}.png`)});
      }
      // Complete the effect naturally, then confirm it does not replay on re-entry.
      await heading.evaluate(element=>element.getAnimations({subtree:true}).forEach(animation=>animation.finish()));
      await expect(heading).not.toHaveClass(/is-shining/);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await heading.evaluate(element=>element.scrollIntoView({behavior:'instant',block:'center'}));
      expect(await heading.evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0);
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('./');
    await page.locator('#work-title').scrollIntoViewIfNeeded();
    expect(await page.locator('#work-title').evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0);
    await expect(page.getByRole('heading',{name:'THE WORK SPEAKS.',exact:true})).toBeVisible();
  });
}
