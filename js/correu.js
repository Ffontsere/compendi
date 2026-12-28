/* Compendi d'Enginyeria Tèrmica · lector de correus (.msg de l'Outlook i .eml), sense llibreries.
   CORREU.read(bytes, nom) -> {de, email, data, assumpte, text, adj: [{nom, mime, bytes, inline}]} o null si no és un correu. */
(function () {
  'use strict';
  function ascii(b, i, n) { var s = ''; for (var k = i; k < Math.min(b.length, i + n); k++) s += String.fromCharCode(b[k]); return s; }
  // tipus pel contingut: els fitxers arrossegats des de l'Outlook sovint arriben sense tipus
  function sniff(b) {
    if (ascii(b, 0, 1024).indexOf('%PDF-') >= 0) return 'application/pdf';
    if (b[0] === 0x89 && ascii(b, 1, 3) === 'PNG') return 'image/png';
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
    if (ascii(b, 0, 4) === 'GIF8') return 'image/gif';
    if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return 'image/webp';
    return '';
  }
  function decode(b, cs) {
    try { return new TextDecoder(cs || 'utf-8').decode(b); } catch (e) { return new TextDecoder('windows-1252').decode(b); }
  }
  function tidy(s) { return String(s || '').replace(/\u0000/g, '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); }
  function htmlText(h) {
    // DOMParser no executa scripts ni carrega imatges
    var d = new DOMParser().parseFromString(h, 'text/html');
    d.querySelectorAll('script,style,head,title').forEach(function (e) { e.remove(); });
    // els salts del codi HTML són espais; els de veritat els posen les etiquetes
    var w = d.createTreeWalker(d.body, 4), n; while ((n = w.nextNode())) n.data = n.data.replace(/\s+/g, ' ');
    d.querySelectorAll('br').forEach(function (e) { e.replaceWith('\n'); });
    d.querySelectorAll('td,th').forEach(function (e) { e.append(' \t'); });
    d.querySelectorAll('p,div,tr,li,h1,h2,h3,h4,blockquote').forEach(function (e) { e.append('\n'); });
    return tidy(d.body.textContent.replace(/\n +/g, '\n'));
  }

  // ---------- .msg: contenidor OLE (Compound File Binary) ----------
  function cfb(b) {
    var v = new DataView(b.buffer, b.byteOffset, b.byteLength), ss = 1 << v.getUint16(30, true), ms = 1 << v.getUint16(32, true);
    var END = 0xFFFFFFFA, per = ss / 4, maxS = Math.ceil(b.length / ss);
    function off(s) { return (s + 1) * ss; }
    function u32(o) { return o + 4 <= b.length ? v.getUint32(o, true) : 0xFFFFFFFF; }
    var fatS = [], i, s, g;
    for (i = 0; i < 109; i++) { s = u32(76 + i * 4); if (s < END) fatS.push(s); }
    for (s = u32(68), g = 0; s < END && g++ < maxS; s = u32(off(s) + ss - 4)) for (i = 0; i < per - 1; i++) { var x = u32(off(s) + i * 4); if (x < END) fatS.push(x); }
    function fat(n) { var k = fatS[Math.floor(n / per)]; return k === undefined ? 0xFFFFFFFF : u32(off(k) + (n % per) * 4); }
    function chain(st, size) {
      var out = [], n = 0;
      for (var q = st, c = 0; q < END && c <= maxS && (size == null || n < size); q = fat(q), c++) { var p = b.subarray(off(q), off(q) + ss); if (!p.length) break; out.push(p); n += p.length; }
      return join(out, n, size);
    }
    function join(ps, n, size) { var r = new Uint8Array(n), o = 0; ps.forEach(function (p) { r.set(p, o); o += p.length; }); return size == null ? r : r.subarray(0, size); }
    var dir = chain(u32(48)), dv = new DataView(dir.buffer, dir.byteOffset, dir.byteLength), E = [];
    for (i = 0; i + 128 <= dir.length; i += 128) {
      var nl = Math.min(64, dv.getUint16(i + 64, true));
      E.push({ n: nl > 2 ? decode(dir.subarray(i, i + nl - 2), 'utf-16le') : '', t: dir[i + 66], l: dv.getUint32(i + 68, true), r: dv.getUint32(i + 72, true), c: dv.getUint32(i + 76, true), s: dv.getUint32(i + 116, true), z: dv.getUint32(i + 120, true) });
    }
    if (!E.length) throw new Error('msg');
    var cut = u32(56), mfat = chain(u32(60)), mv = new DataView(mfat.buffer, mfat.byteOffset, mfat.byteLength), mini = chain(E[0].s, E[0].z);
    function data(e) {
      if (e.z >= cut) return chain(e.s, e.z);
      var out = [], n = 0;
      for (var q = e.s, c = 0; q < END && n < e.z && c++ < 1e5; q = q * 4 + 4 <= mfat.length ? mv.getUint32(q * 4, true) : 0xFFFFFFFF) { var p = mini.subarray(q * ms, q * ms + ms); if (!p.length) break; out.push(p); n += p.length; }
      return join(out, n, e.z);
    }
    function kids(e) {
      var out = {}, seen = {}, st = [e.c];
      while (st.length) { var k = st.pop(), x = E[k]; if (!x || seen[k]) continue; seen[k] = 1; if (x.t === 1 || x.t === 2) out[x.n] = x; st.push(x.l, x.r); }
      return out;
    }
    return { root: E[0], kids: kids, data: data };
  }
  function readMsg(b) {
    var f = cfb(b);
    function store(node, head) {
      var K = f.kids(node), P = {}, pk = K['__properties_version1.0'];
      if (pk) {
        var d = f.data(pk), v = new DataView(d.buffer, d.byteOffset, d.byteLength);
        for (var o = head; o + 16 <= d.length; o += 16) P[v.getUint32(o, true)] = [v.getUint32(o + 8, true), v.getUint32(o + 12, true)];
      }
      function num(tag) { return P[tag] ? P[tag][0] : 0; }
      function cp(n) { return n === 65001 ? 'utf-8' : n === 28591 || n === 20127 ? 'windows-1252' : n >= 28592 && n <= 28605 ? 'iso-8859-' + (n - 28590) : n >= 1250 && n <= 1258 ? 'windows-' + n : 'windows-1252'; }
      function raw(id, ty) { var e = K['__substg1.0_' + id + ty]; return e && e.t === 2 ? f.data(e) : null; }
      function str(id) { var u = raw(id, '001F'); if (u) return decode(u, 'utf-16le').replace(/\u0000+$/, ''); var a = raw(id, '001E'); return a ? decode(a, cp(num(0x3FFD0003))).replace(/\u0000+$/, '') : ''; }
      return { K: K, P: P, num: num, cp: cp, raw: raw, str: str };
    }
    function message(node, head, deep) {
      var m = store(node, head), html = m.raw('1013', '0102'), hs = html ? decode(html, m.cp(m.num(0x3FDE0003))) : m.str('1013');
      var t = m.P[0x00390040] || m.P[0x0E060040], smtp = [m.str('5D01'), m.str('5D02'), m.str('0C1F'), m.str('0065')].find(function (x) { return /^[^\s@]+@[^\s@]+$/.test(x); });
      var r = { de: m.str('0C1A') || m.str('0042'), email: smtp || '', data: t ? (t[1] * 4294967296 + t[0]) / 1e4 - 11644473600000 : 0, assumpte: m.str('0037'), text: tidy(m.str('1000')), adj: [] };
      if (!r.text && hs) r.text = htmlText(hs);
      Object.keys(m.K).filter(function (k) { return k.indexOf('__attach_version1.0_') === 0; }).sort().forEach(function (k) {
        var a = store(m.K[k], 8), nom = a.str('3707') || a.str('3704') || a.str('3001') || 'adjunt', cid = a.str('3712'), emb = a.K['__substg1.0_3701000D'];
        if (emb && emb.t === 1) {   // correu adjuntat dins del correu
          if (deep < 3) { var s = message(emb, 24, deep + 1); r.text += '\n\n----- ' + (s.assumpte || nom) + ' -----\n' + header(s) + s.text; r.adj = r.adj.concat(s.adj); }
          return;
        }
        var bytes = a.raw('3701', '0102'); if (!bytes) { r.adj.push({ nom: nom, mime: '', bytes: new Uint8Array(0), inline: false }); return; }
        r.adj.push({ nom: nom, mime: sniff(bytes), bytes: bytes, inline: !!(a.num(0x7FFE000B) & 1) || !!(cid && hs && hs.indexOf('cid:' + cid) >= 0) });
      });
      return r;
    }
    return message(f.root, 32, 0);
  }

  // ---------- .eml: MIME ----------
  function bin(b) { var s = ''; for (var i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return s; }
  function unbin(s) { var r = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) r[i] = s.charCodeAt(i) & 255; return r; }
  function b64(s) { s = s.replace(/[^A-Za-z0-9+/]/g, ''); if (s.length % 4 === 1) s = s.slice(0, -1); try { return unbin(atob(s)); } catch (e) { return new Uint8Array(0); } }
  function qp(s) { return unbin(s.replace(/[ \t]+$/gm, '').replace(/=\r?\n/g, '').replace(/=([0-9A-Fa-f]{2})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })); }
  function word(s) {   // capçaleres codificades (RFC 2047)
    if (/[\x80-\xff]/.test(s)) s = decode(unbin(s));   // capçalera en UTF-8 sense codificar
    s = s.replace(/(\?=)\s+(=\?)/g, '$1$2');
    // trossos seguits del mateix tipus: s'ajunten els bytes abans de descodificar (un caràcter pot quedar partit)
    s = s.replace(/(?:=\?[^?]+\?[BbQq]\?[^?]*\?=)+/g, function (run) {
      var ps = [], re = /=\?([^?*]+)[^?]*\?([BbQq])\?([^?]*)\?=/g, m;
      while ((m = re.exec(run))) { var by = /b/i.test(m[2]) ? bin(b64(m[3])) : bin(qp(m[3].replace(/_/g, ' ').replace(/ $/, '=20'))), l = ps[ps.length - 1]; if (l && l[0] === m[1].toLowerCase()) l[1] += by; else ps.push([m[1].toLowerCase(), by]); }
      return ps.map(function (p) { return decode(unbin(p[1]), p[0]); }).join('');
    });
    return s;
  }
  function param(h, n) {
    var parts = [], re = new RegExp(';\\s*' + n + '(?:\\*(\\d+))?(\\*)?\\s*=\\s*("(?:[^"\\\\]|\\\\.)*"|[^;\\s]*)', 'gi'), m;
    while ((m = re.exec(h))) parts.push([+(m[1] || 0), !!m[2], m[3].replace(/^"|"$/g, '').replace(/\\(.)/g, '$1')]);
    if (!parts.length) return '';
    parts.sort(function (a, b) { return a[0] - b[0]; });
    if (!parts.some(function (p) { return p[1]; })) return word(parts.map(function (p) { return p[2]; }).join(''));
    var cs = 'utf-8', s = parts.map(function (p, i) { var x = p[2]; if (!i && p[1]) { var q = x.split("'"); if (q.length > 2) { cs = q[0] || cs; x = q.slice(2).join("'"); } } return p[1] ? x.replace(/%([0-9A-Fa-f]{2})/g, function (z, h2) { return String.fromCharCode(parseInt(h2, 16)); }) : x; }).join('');
    return decode(unbin(s), cs);
  }
  function part(s) {
    var m = /\r?\n\r?\n/.exec(s), hd = m ? s.slice(0, m.index) : s, H = {};
    if (/^\r?\n/.test(s)) { hd = ''; m = /^\r?\n/.exec(s); }
    hd.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/).forEach(function (l) { var i = l.indexOf(':'); if (i > 0) { var k = l.slice(0, i).trim().toLowerCase(); if (!(k in H)) H[k] = l.slice(i + 1).trim(); } });
    return { H: H, body: m ? s.slice(m.index + m[0].length) : '' };
  }
  function readEml(b) {
    function message(s, deep) {
      var top = part(s), from = word(top.H.from || ''), em = /<([^<>\s]+@[^<>\s]+)>/.exec(from) || /([^\s<>"]+@[^\s<>"]+)/.exec(from), txt = [], htm = [], r = { adj: [] };
      (function walk(p, dep) {
        var ct = p.H['content-type'] || 'text/plain', ty = ct.split(';')[0].trim().toLowerCase(), cd = p.H['content-disposition'] || '', nom = param(cd, 'filename') || param(ct, 'name');
        if (/^multipart\//.test(ty) && dep < 12) {
          var bd = param(ct, 'boundary'); if (!bd) return;
          var q = ('\n' + p.body).split(new RegExp('\\r?\\n--' + bd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:--)?[ \\t]*(?=\\r?\\n|$)'));
          q.slice(1).forEach(function (x) { x = x.replace(/^\r?\n/, ''); if (x.trim()) walk(part(x), dep + 1); });
          return;
        }
        var enc = (p.H['content-transfer-encoding'] || '').toLowerCase(), by = /base64/.test(enc) ? b64(p.body) : /quoted/.test(enc) ? qp(p.body) : unbin(p.body);
        if (ty === 'message/rfc822') { if (deep < 3) { var e = message(bin(by), deep + 1); txt.push('----- ' + (e.assumpte || nom) + ' -----\n' + header(e) + e.text); r.adj = r.adj.concat(e.adj); } return; }
        if (!nom && !/^attachment/i.test(cd) && /^text\/(plain|html)$/.test(ty)) { (ty === 'text/html' ? htm : txt).push(decode(by, param(ct, 'charset') || 'utf-8')); return; }
        r.adj.push({ nom: nom || ty, mime: sniff(by), bytes: by, inline: !!p.H['content-id'] && !/^attachment/i.test(cd) });
      })(top, 0);
      r.de = from.replace(/<[^>]*>/, '').replace(/"/g, '').trim(); r.email = em ? em[1] : ''; r.data = Date.parse(top.H.date || '') || 0; r.assumpte = word(top.H.subject || '');
      r.text = tidy(txt.join('\n\n')); if (!r.text && htm.length) r.text = tidy(htm.map(htmlText).join('\n\n'));
      return r;
    }
    return message(bin(b), 0);
  }
  function header(m) { return (m.de || m.email ? 'De: ' + m.de + (m.email && m.email !== m.de ? ' <' + m.email + '>' : '') + '\n' : '') + (m.data ? 'Data: ' + new Date(m.data).toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short' }) + '\n' : '') + (m.assumpte ? 'Assumpte: ' + m.assumpte + '\n' : '') + '\n'; }

  function read(b, nom) {
    if (b[0] === 0xD0 && b[1] === 0xCF && b[2] === 0x11 && b[3] === 0xE0) return /\.(xls|doc|ppt|msi)$/i.test(nom || '') ? null : readMsg(b);
    var hd = ascii(b, 0, 4000);
    if (/\.eml$/i.test(nom || '') || (!sniff(b) && /^[\w-]+:/.test(hd) && /^(from|received|mime-version|return-path):/im.test(hd))) return readEml(b);
    return null;
  }
  window.CORREU = { read: read, sniff: sniff, header: header, htmlText: htmlText };
})();
