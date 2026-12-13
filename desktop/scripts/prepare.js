// Copia l'app web (només els fitxers que serveix la PWA) a desktop/web i la icona a desktop/build.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..', 'web');
const items = ['index.html', 'manifest.json', 'sw.js', 'css', 'js', 'data', 'icons'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const it of items) fs.cpSync(path.join(root, it), path.join(out, it), { recursive: true });
const b = path.join(__dirname, '..', 'build');
fs.mkdirSync(b, { recursive: true });
fs.copyFileSync(path.join(root, 'icons', 'icon-512.png'), path.join(b, 'icon.png'));
console.log('web preparada:', fs.readdirSync(out).join(', '));
