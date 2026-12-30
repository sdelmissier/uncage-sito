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

// Sul dominio vero il video parte dentro la pagina; nell'anteprima di Claude i player esterni sono bloccati e il link apre Vimeo.
const anteprima = /claude/.test(location.hostname) || self !== top || location.protocol === 'file:';
if (!anteprima) document.querySelectorAll('.schermo[data-player]').forEach(video => {
  const metti = subito => {
    const f = document.createElement('iframe'), box = document.createElement('div'), copertina = video.querySelector('img');
    f.src = subito ? video.dataset.player : video.dataset.player.replace('autoplay=1', 'autoplay=0');
    f.title = video.dataset.titolo; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.className = 'schermo parte'; box.style.cssText = video.style.cssText; box.append(copertina.cloneNode(), f); video.replaceWith(box);
  };
  // telefoni e tablet: il player è già pronto, così il primo tocco fa partire il video con l'audio (iOS non lo permette da una copertina)
  if (matchMedia('(hover:none) and (pointer:coarse)').matches) metti(false);
  else video.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); metti(true); };
});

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
