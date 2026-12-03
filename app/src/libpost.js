// LIB-POST (the owner, 2026-12-02, the night: "in POST the finished pictures from LIB-POST … by the way, we have no LIB-POST at all yet"): POST's pictures as LIB-F1's
// cards — this Mac's, GEN-POST's 🐾 APPROVE first, newest first (app/post/local.json; out of git: a stock photo in them). A click opens POST on it; × moves one
// into app/post/.deleted/ after asking. Told by GEN-POST (BroadcastChannel rembrandt.genpost) when one comes; nothing on the machine.
import './lamp.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when = iso => { const d = new Date(iso); return Number.isFinite(+d) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''; };
const PICS = {};
async function pic(id) {
  if (!PICS[id]) try { const r = await fetch(`post/${encodeURIComponent(id)}.json`, { cache: 'no-store' }); PICS[id] = r.ok ? await r.json() : null; } catch { PICS[id] = null; }
  return PICS[id];
}
export async function load() {
  let lib = null;
  try { const r = await fetch('/post/library', { cache: 'no-store' }); lib = r.ok ? await r.json() : null; } catch { }
  const ids = lib?.local ?? [], cards = (await Promise.all(ids.map(async id => ({ id, p: await pic(id) })))).filter(q => q.p);
  $('#grid').innerHTML = cards.length ? cards.map(picCard).join('') : `<p class="none">${lib ? 'No picture yet: GEN-POST, 🐾 APPROVE.' : 'No server, or a rembrandt.py of before LIB-POST: restart it (not during a run).'}</p>`;
  $('#count').textContent = lib ? `${cards.length} picture${cards.length === 1 ? '' : 's'}` : 'no server: start rembrandt.py';
}
function picCard({ id, p }) {
  const dabs = p.jars.filter(j => !j.postage).reduce((a, j) => a + j.cells.reduce((b, c) => b + c.legs.length, 0), 0), st = p.post?.stamp;
  const name = p.approved ? when(p.approved) : p.title, sub = [p.approved ? p.title : '', `${p.w / 10} × ${p.h / 10} cm`, st ? `a stamp ${st.nx} × ${st.ny}` : 'no stamp', `${new Set(p.jars.filter(j => !j.postage).map(j => j.of ?? j.id)).size} jars`, `${dabs} dabs`].filter(Boolean).join(' · ');
  return `<article class="card" data-pic="${esc(id)}" title="Open it on POST">
      <div class="thumb"><img src="${esc(p.image)}" alt="" loading="lazy"></div>
      <div class="meta"><span class="name">${esc(name)}</span><span class="sub">${esc(sub)}</span></div>
      <button class="del" data-del="pic" title="Delete" aria-label="Delete ${esc(name)}">×</button>
    </article>`;
}
$('#grid').addEventListener('click', async e => {
  const el = e.target.closest('.card');
  if (!el) return;
  if (e.target.closest('[data-del]')) {
    const name = el.querySelector('.name')?.textContent ?? el.dataset.pic;
    if (!confirm(`Delete «${name}» from LIB-POST?\n\nIt goes to app/post/.deleted/ on this Mac.`)) return;
    const r = await fetch(`/post/pic/${encodeURIComponent(el.dataset.pic)}`, { method: 'DELETE' }).catch(() => null);
    if (!r || !r.ok) alert(r ? await r.text() : 'No server: start rembrandt.py.');
    return load();
  }
  location.href = `post.html#pic=${encodeURIComponent(el.dataset.pic)}`;
});
const BC = typeof BroadcastChannel === 'function' ? new BroadcastChannel('rembrandt.genpost') : null;
if (BC) BC.onmessage = () => load();   // 🐾 APPROVE on GEN-POST
addEventListener('focus', load);
load();
