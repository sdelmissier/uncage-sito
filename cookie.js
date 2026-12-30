// Avviso cookie. Il sito usa solo dati tecnici; l'unica cosa che aspetta il consenso sono i video di YouTube.
{
const en = document.documentElement.lang === 'en', K = 'uncage_cookie', SEI = 1000 * 60 * 60 * 24 * 182;
const T = en ? {t: 'Cookies', p: 'This site only uses technical cookies. A few videos are hosted on YouTube, which may set its own cookies: we load them only if you accept. If you close with the X, they stay blocked.', l: 'Privacy and cookies', no: 'Reject', si: 'Accept', x: 'Close and continue without accepting'}
  : {t: 'Cookie', p: 'Questo sito usa solo cookie tecnici. Alcuni video sono su YouTube, che può usare cookie propri: li carichiamo solo se accetti. Se chiudi con la X, restano bloccati.', l: 'Privacy e cookie', no: 'Rifiuta', si: 'Accetta', x: 'Chiudi e continua senza accettare'};
let scelta = null;
try { const s = JSON.parse(localStorage.getItem(K)); if (s && Date.now() - s.quando < SEI) scelta = s.youtube; } catch {}
window.cookieYouTube = () => scelta === true;
const url = document.querySelector('footer a[data-privacy]')?.href || '#';
let box = null, prima = null;
const chiudi = v => {
  const era = scelta; scelta = v; try { localStorage.setItem(K, JSON.stringify({youtube: v, quando: Date.now()})); } catch {}
  box.remove(); box = null; prima?.focus?.(); dispatchEvent(new CustomEvent('cookie', {detail: v})); if (era === true && !v && document.querySelector('iframe[src*="youtube"]')) location.reload();
};
const apri = (daUtente) => {
  if (box) return; prima = daUtente ? document.activeElement : null;
  box = document.createElement('section'); box.className = 'biscotti'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', T.t);
  box.innerHTML = `<button type="button" class="ics" aria-label="${T.x}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><h2>${T.t}<i>.</i></h2><p>${T.p} <a href="${url}">${T.l}</a></p><div><button type="button" class="no">${T.no}</button><button type="button" class="si">${T.si}</button></div>`;
  box.querySelector('.ics').onclick = box.querySelector('.no').onclick = () => chiudi(false); box.querySelector('.si').onclick = () => chiudi(true);
  document.body.append(box); if (daUtente) box.querySelector('.no').focus();
};
document.querySelectorAll('[data-cookie]').forEach(b => b.onclick = () => apri(true));
// in home aspetta che scendano titolo e menu, per non coprire l'apertura
if (scelta === null) setTimeout(apri, document.getElementById('film') ? 5200 : 700);
}
