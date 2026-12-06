// Export only the relevant photo regions from the user-supplied reference.
// The original screenshot (browser chrome and account UI) must not be published.
// No retouching or generative changes are applied to the haircut photographs.
import {chromium} from '@playwright/test';
import fs from 'node:fs';
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('Provide the user-supplied Instagram screenshot path.');
const source = fs.readFileSync(sourcePath).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({deviceScaleFactor:1});
const photos = [
  ['hero',1236,770,449,540],
  ['detail',779,170,450,546],
  ['front',324,770,448,540],
  ['shape',779,770,450,540],
  ['texture',1692,770,448,540],
];
for (const [name,x,y,width,height] of photos) {
  await page.setViewportSize({width,height});
  await page.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}" style="display:block;overflow:hidden"><image href="data:image/png;base64,${source}" width="2488" height="1440"/></svg></body></html>`);
  await page.evaluate(async () => {
    const source = document.querySelector('image').getAttribute('href');
    await new Promise((resolve,reject) => {const image = new Image();image.onload=resolve;image.onerror=reject;image.src=source;});
  });
  await page.screenshot({path:`assets/work-${name}.jpg`,type:'jpeg',quality:94});
}
await browser.close();
console.log('Exported five photo regions. No full reference screenshot is needed by the site.');
