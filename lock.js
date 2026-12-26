/* 合言葉で中身を開く。合言葉そのものはどこにも送らず、この端末に「かぎ」だけを保存する。 */
const Lock = (() => {
  const SALT = '494b75b15f4140d1e2119d4923f55b00', IT = 600000, KEY = 'tabi_key', C = crypto.subtle, enc = new TextEncoder();
  const b2h = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), h2b = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');
  let raw = null, key = null;
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const put = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) { } };
  async function use(hex) { raw = h2b(hex); key = await C.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); }
  async function derive(pw) {
    const k = await C.importKey('raw', enc.encode(clean(pw)), 'PBKDF2', false, ['deriveBits']);
    return b2h(await C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: h2b(SALT), iterations: IT }, k, 256));
  }
  async function open(f) {
    const r = await fetch(f + '?v=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('net');
    const b = new Uint8Array(await r.arrayBuffer());
    let p; try { p = await C.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)); } catch (e) { throw new Error('key'); }
    return new TextDecoder().decode(p);
  }
  // 投稿の受け口に見せる印。かぎから作るので、合言葉を知らない人は作れない
  async function token() { const k = await C.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b2h(await C.sign('HMAC', k, enc.encode('post'))); }
  async function start() {
    const a = JSON.parse(await open('app.enc'));
    document.title = a.title; document.body.innerHTML = a.html;
    a.js.forEach(t => { const s = document.createElement('script'); s.textContent = t; document.body.append(s); });
  }
  const form = document.getElementById('lock'), err = document.getElementById('lock-err');
  const say = e => err.textContent = e.message === 'key' ? '合言葉がちがうようです。もう一度入れてください。' : '読み込めませんでした。電波のよいところで、もう一度押してください。';
  form.addEventListener('submit', async e => {
    e.preventDefault(); const b = form.querySelector('button'); b.disabled = true; b.textContent = '開いています…'; err.textContent = '';
    try { const h = await derive(document.getElementById('pw').value); await use(h); await start(); put(h); } catch (x) { say(x); b.disabled = false; b.textContent = '開く'; }
  });
  (async () => {
    const h = get(); if (!h) { form.hidden = false; return; }
    try { await use(h); await start(); } catch (e) { form.hidden = false; if (e.message === 'key') { put(null); err.textContent = '合言葉が変わりました。新しい合言葉を入れてください。'; } else say(e); }
  })();
  return { open, token };
})();
