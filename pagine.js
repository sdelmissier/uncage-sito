// Pagine interne: filtri dei lavori, player video, modulo contatti.
{
try { sessionStorage.setItem('uncage_dentro', '1'); } catch {}      // tornando alla home non si rivede tutta l'apertura

// Lavori: la griglia resta sempre piena. L'ultimo riquadro (.chiudi) copre le caselle che avanzano, su 3-4, 2 o 1 colonna.
const griglia = document.querySelector('.griglia');
if (griglia) {
  const filtri = [...document.querySelectorAll('.filtri button')], schede = [...griglia.querySelectorAll('a[data-c]')], lati = [...griglia.querySelectorAll('.lato')], chiudi = griglia.querySelector('.chiudi');
  const medio = matchMedia('(max-width:1000px)'), piccolo = matchMedia('(max-width:600px)');
  // si apre su FASHION; "Esplora tutti i lavori" e "Torna ai lavori" arrivano con la categoria dopo il #
  const chiesta = decodeURIComponent(location.hash.slice(1)), daAprire = filtri.find(b => (b.dataset.c || 'tutti') === chiesta) || filtri[0];
  let cat = daAprire.dataset.c; filtri.forEach(x => x.setAttribute('aria-pressed', x === daAprire));
  const disponi = () => {
    const vert = cat === 'Social'; let n = 0;
    schede.forEach(a => {
      a.hidden = !!cat && !a.dataset.c.split('|').includes(cat); if (a.hidden) return; n++;
      const im = a.querySelector('img'), f = vert ? a.dataset.v : a.dataset.o; if (im.getAttribute('src') !== f) im.src = f;
    });
    const lato = vert && n === 2, due = !vert && n === 2;
    lati.forEach(d => d.hidden = !lato);
    const col = piccolo.matches && !vert ? 1 : medio.matches || due ? 2 : vert ? 4 : 3, resto = lato ? 0 : n % col;
    chiudi.hidden = !resto; if (resto) chiudi.style.setProperty('--s', col - resto);
    griglia.className = 'griglia' + (vert ? ' vert' : due ? ' due' : '');
  };
  filtri.forEach(b => b.onclick = () => { cat = b.dataset.c; filtri.forEach(x => x.setAttribute('aria-pressed', x === b)); disponi(); });
  medio.onchange = piccolo.onchange = disponi; disponi();
}

// Sul dominio vero il video parte da solo dentro la pagina, senza audio; nell'anteprima di Claude i player esterni sono bloccati e il link apre Vimeo.
const anteprima = /claude/.test(location.hostname) || self !== top || location.protocol === 'file:';
if (!anteprima) {
  const video = [...document.querySelectorAll('.schermo[data-player]')], calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // modo: 'muto' = parte da solo senza audio; 'tocco' = player pronto ma fermo; 'clic' = parte con l'audio
  const metti = (v, modo) => {
    const f = document.createElement('iframe'), box = document.createElement('div'), yt = /youtube/.test(v.dataset.player);
    let u = v.dataset.player + (yt ? '&enablejsapi=1' : '&autopause=' + (video.length > 1 ? 0 : 1));
    if (modo === 'muto') u += yt ? '&mute=1' : '&muted=1'; else if (modo === 'tocco') u = u.replace('autoplay=1', 'autoplay=0');
    f.src = u; f.title = v.dataset.titolo; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    // la copertina copre l'attesa e sparisce del tutto appena il video si muove: dietro al player non resta niente
    const copertina = v.querySelector('img').cloneNode(), scopri = () => { f.style.opacity = 1; copertina.remove(); };
    f.style.opacity = 0; f.addEventListener('load', () => { setTimeout(() => f.style.opacity = 1, 250); setTimeout(scopri, yt ? 1200 : 5000); }); setTimeout(scopri, 9000);
    // sottotitoli spenti all'avvio; chi li vuole li accende dal pulsante CC del player
    const manda = m => f.contentWindow?.postMessage(m, new URL(u).origin);
    if (yt) f.addEventListener('load', () => [600, 1500, 3000].forEach(t => setTimeout(() => manda(JSON.stringify({event: 'command', func: 'unloadModule', args: ['captions']})), t)));
    else {
      let fatto = 0, largo = 0, alto = 0;
      addEventListener('message', e => {
        if (e.source !== f.contentWindow || e.origin !== 'https://player.vimeo.com') return;
        let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
        if (m.event === 'ready') { ['play', 'timeupdate'].forEach(value => manda({method: 'addEventListener', value})); ['disableTextTrack', 'getVideoWidth', 'getVideoHeight'].forEach(method => manda({method})); }
        if (m.method === 'getVideoWidth') largo = m.value; if (m.method === 'getVideoHeight') alto = m.value;
        // il riquadro prende le proporzioni esatte del video: niente strisce ai lati
        if (largo && alto && /getVideo/.test(m.method)) { const q = largo / alto; box.style.aspectRatio = q; if (/min\(/.test(box.style.width)) box.style.width = `min(100%, calc(86vh * ${q}))`; }
        if (m.event === 'timeupdate' && m.data?.seconds > 0) scopri();
        if (m.event === 'play' && !fatto++) manda({method: 'disableTextTrack'});
      });
    }
    box.className = 'schermo parte'; box.style.cssText = v.style.cssText; box.append(copertina, f); v.replaceWith(box);
  };
  // chi ha chiesto meno animazioni al suo dispositivo non vede partire niente da solo
  video.forEach(v => {
    // YouTube può usare cookie propri: parte da solo solo con il consenso, altrimenti lo carica chi ci clicca
    if (/youtube/.test(v.dataset.player) && !window.cookieYouTube?.()) {
      const n = document.createElement('span'); n.className = 'avviso'; n.textContent = document.documentElement.lang === 'en' ? 'This video is on YouTube: clicking loads its cookies.' : 'Questo video è su YouTube: cliccando si caricano i suoi cookie.'; v.append(n);
      addEventListener('cookie', e => { if (e.detail && v.isConnected) metti(v, calmo ? 'tocco' : 'muto'); });
      v.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); metti(v, 'clic'); };
    }
    else if (!calmo) metti(v, 'muto');
    else if (matchMedia('(hover:none) and (pointer:coarse)').matches) metti(v, 'tocco');
    else v.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); metti(v, 'clic'); };
  });
}

// riquadri colorati: nella stessa riga le frasi partono alla stessa altezza, anche se un titolo va a capo
document.querySelectorAll('.quattro').forEach(q => {
  const t = [...q.querySelectorAll('h3')], o = new ResizeObserver(() => {
    const y = t.map(h => h.closest('article').offsetTop), a = t.map(h => h.getBoundingClientRect().height);
    t.forEach((h, i) => h.closest('article').style.setProperty('--t', Math.ceil(Math.max(...a.filter((_, k) => y[k] === y[i]))) + 'px'));
  });
  t.forEach(h => o.observe(h));
});

const modulo = document.getElementById('modulo');
if (modulo) modulo.onsubmit = e => {
  e.preventDefault();
  const v = n => modulo.elements[n].value.trim(), a = modulo.dataset.email;
  if (a) location.href = `mailto:${a}?subject=${encodeURIComponent('UNCAGE, ' + v('nome'))}&body=${encodeURIComponent(v('progetto') + '\n\n' + v('nome') + '\n' + v('email'))}`;
};
}
