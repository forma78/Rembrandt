// LIB-F1 (the owner, 2026-12-02: "the pictures for GEN-V are big and all go into LIB-V. We will have LIB-F1"): F1's cars as LIB-V's cards — this Mac's alone,
// GEN-F1's 🐾 APPROVE first, newest first (app/f1/cars/local.json; a team's livery, others' photos: out of git). A click opens F1, where a car is dragged from
// THE LIBRARY onto the track (his word: "just drag and drop"); × moves one into app/f1/cars/.deleted/ after asking. Told by GEN-F1 (BroadcastChannel
// rembrandt.genf1) when one comes; nothing on the machine.
import './lamp.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when = iso => { const d = new Date(iso); return Number.isFinite(+d) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''; };
const CARS = {};
async function car(id) {
  if (!CARS[id]) try { const r = await fetch(`f1/cars/${encodeURIComponent(id)}.json`, { cache: 'no-store' }); CARS[id] = r.ok ? await r.json() : null; } catch { CARS[id] = null; }
  return CARS[id];
}
export async function load() {
  let lib = null;
  try { const r = await fetch('/f1/library', { cache: 'no-store' }); lib = r.ok ? await r.json() : null; } catch { }
  const ids = lib?.local ?? [], cards = (await Promise.all(ids.map(async id => ({ id, p: await car(id) })))).filter(q => q.p);
  $('#grid').innerHTML = cards.length ? cards.map(carCard).join('') : `<p class="none">${lib ? 'No car yet: GEN-F1, 🐾 APPROVE.' : 'No server, or a rembrandt.py of before LIB-F1: restart it (not during a run).'}</p>`;
  $('#count').textContent = lib ? `${cards.length} car${cards.length === 1 ? '' : 's'}` : 'no server: start rembrandt.py';
}
function carCard({ id, p }) {
  const dabs = p.jars.reduce((a, j) => a + j.cells.reduce((b, c) => b + c.legs.length, 0), 0), [x0, y0, x1, y1] = p.box ?? [0, 0, p.w, p.h];
  const name = p.approved ? when(p.approved) : p.title, sub = [p.approved ? p.title : '', `${Math.round(x1 - x0) / 10} × ${Math.round(y1 - y0) / 10} cm`, `nib ${p.pitch} mm`, `${new Set(p.jars.map(j => j.of ?? j.id)).size} jars`, `${dabs} dabs`].filter(Boolean).join(' · ');
  return `<article class="card" data-pic="${esc(id)}" title="Open F1: drag it from THE LIBRARY onto the track">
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
    if (!confirm(`Delete «${name}» from LIB-F1?\n\nIt goes to app/f1/cars/.deleted/ on this Mac.`)) return;
    const r = await fetch(`/f1/pic/${encodeURIComponent(el.dataset.pic)}`, { method: 'DELETE' }).catch(() => null);
    if (!r || !r.ok) alert(r ? await r.text() : 'No server: start rembrandt.py.');
    return load();
  }
  location.href = 'f1.html';
});
const BC = typeof BroadcastChannel === 'function' ? new BroadcastChannel('rembrandt.genf1') : null;
if (BC) BC.onmessage = () => load();   // 🐾 APPROVE on GEN-F1
addEventListener('focus', load);
load();
