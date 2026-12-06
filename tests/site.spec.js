import {test, expect} from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
const shots = path.join(os.tmpdir(),'peezy-demo-review');
fs.mkdirSync(shots,{recursive:true});
async function ready(page) {
  await page.goto('./');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
    await new Promise((resolve,reject) => {
      const image = new Image();image.onload=resolve;image.onerror=reject;image.src='assets/work-hero.jpg';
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
    const smallControls = await page.locator('input:not([type=radio]),textarea').evaluateAll(elements=>elements.filter(element=>getComputedStyle(element).display!=='none' && parseFloat(getComputedStyle(element).fontSize)<16).map(element=>element.id));
    // The readonly preview has intentionally compact body text; primary form inputs stay at 16px.
    expect(smallControls.filter(id=>id!=='message-preview')).toEqual([]);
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
  for(let i=0;i<4;i++) {
    const card=cards.nth(i);
    await card.click();
    await expect(page.locator('#photo-dialog')).toBeVisible();
    await expect(page.locator('#photo-dialog-title')).toHaveText(await card.getAttribute('data-caption'));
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
  const submit=page.getByRole('button',{name:'Preview my message'});
  await submit.click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await expect(page.locator('#client-name')).toBeFocused();
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Tell us about your cut').fill('Keep the length on top and tidy up the sides.');
  await page.getByLabel('Try something new').check();
  await page.getByLabel('Preferred date').fill('2000-01-01');
  await submit.click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await page.getByLabel('Preferred date').fill('');
  await submit.click();
  await expect(page.locator('#message-dialog')).toBeVisible();
  await expect(page.locator('#message-preview')).toHaveValue(/Alex[\s\S]*Try something new[\s\S]*tidy up the sides[\s\S]*Flexible/);
  await page.screenshot({path:path.join(shots,'message-mobile.png')});
  await page.getByRole('button',{name:'Copy message'}).click();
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
  await page.getByRole('button',{name:'Preview my message'}).click();
  await expect(page.locator('#message-dialog')).not.toBeVisible();
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Tell us about your cut').fill('I would like advice about my next cut.');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Denied'))},configurable:true}));
  await page.getByRole('button',{name:'Preview my message'}).click();
  await page.getByRole('button',{name:'Copy message'}).click();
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
});
test('JavaScript-disabled fallback cannot submit personal details', async ({browser}) => {
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4187/Peezy/');
  await expect(page.getByRole('button',{name:'Preview my message'})).toBeDisabled();
  await expect(page.locator('noscript p')).toBeVisible();
  await expect(page.locator('noscript p')).toContainText('Message previews need JavaScript.');
  await context.close();
});
