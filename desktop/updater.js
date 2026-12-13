// Actualització del contingut de l'app de Windows sense reinstal·lar.
// Amb connexió, baixa la web publicada a `next`; a la propera obertura `adopt` la deixa a `live`.
// Mai no toca res si falla res: l'app segueix amb la còpia desada o la de l'instal·lador.
const fs = require('fs'), path = require('path');

function versionOf(dir) {
  try { const m = /var V = 'compendi-v(\d+)'/.exec(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8')); return m ? +m[1] : 0; } catch (e) { return 0; }
}
function rm(d) { fs.rmSync(d, { recursive: true, force: true }); }

// Escull la carpeta de la web: la desada si és igual o més nova que la inclosa a l'instal·lador.
function adopt(bundled, live, next) {
  try {
    if (fs.existsSync(path.join(next, '.ok'))) {
      if (versionOf(next) > versionOf(live)) { rm(live); fs.renameSync(next, live); fs.rmSync(path.join(live, '.ok'), { force: true }); }
      else rm(next);
    }
  } catch (e) { try { rm(next); } catch (e2) { } }
  return versionOf(live) >= versionOf(bundled) && versionOf(live) > 0 && fs.existsSync(path.join(live, 'index.html')) ? live : bundled;
}

// get(url) -> Promise<{ok, status, text(), arrayBuffer()}>
async function check(base, current, next, get) {
  const sw = await get(base + 'sw.js?_=' + Date.now());
  if (!sw.ok) return 'sense resposta';
  const src = await sw.text();
  const mv = /var V = 'compendi-v(\d+)'/.exec(src), ms = /var SHELL = \[([\s\S]*?)\];/.exec(src);
  if (!mv || !ms) return 'sw.js no reconegut';
  if (+mv[1] <= current) return 'al dia';
  const files = [...new Set(['sw.js', 'index.html'].concat((ms[1].match(/'([^']+)'/g) || []).map(s => s.slice(1, -1)).map(f => f === './' ? 'index.html' : f)))];
  if (files.length < 5 || files.some(f => !/^[A-Za-z0-9_][A-Za-z0-9_.\/-]*$/.test(f) || f.includes('..'))) return 'llista de fitxers sospitosa';
  rm(next); fs.mkdirSync(next, { recursive: true });
  try {
    for (const f of files) {
      const r = f === 'sw.js' ? null : await get(base + f + '?_=' + Date.now());
      if (r && !r.ok) throw new Error(f + ' HTTP ' + r.status);
      const buf = r ? Buffer.from(await r.arrayBuffer()) : Buffer.from(src, 'utf8');
      if (!buf.length) throw new Error(f + ' buit');
      if (f.endsWith('.json')) JSON.parse(buf.toString('utf8'));
      const dst = path.join(next, f); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, buf);
    }
    if (versionOf(next) !== +mv[1]) throw new Error('versió no coincideix');
    fs.writeFileSync(path.join(next, '.ok'), String(Date.now()));
    return 'baixada v' + mv[1];
  } catch (e) { rm(next); return 'error: ' + e.message; }
}

module.exports = { adopt, check, versionOf };
