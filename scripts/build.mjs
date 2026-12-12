import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const file of ['index.html', 'diagnosis.html', 'diagnosis.js', 'stone.js', 'catalog.js', 'resonance.css', 'about.html', 'privacy.html', 'pixel.css', 'pixel.js', 'title-logo-v1.png', 'title-background-v1.png']) {
  cpSync(file, `www/${file}`);
}
cpSync('specimens', 'www/specimens', { recursive: true });
cpSync('icons', 'www/icons', { recursive: true });
cpSync('lp', 'www/lp', { recursive: true });
console.log('Built bundled collection in www/');
