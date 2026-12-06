import fs from 'node:fs';
fs.mkdirSync('dist', {recursive:true});
for (const file of ['index.html','styles.css','app.js']) fs.copyFileSync(file, `dist/${file}`);
fs.cpSync('assets', 'dist/assets', {recursive:true});
fs.writeFileSync('dist/.nojekyll', '');
console.log('Built static demo in dist/ (GitHub Pages base path: /Peezy/).');
