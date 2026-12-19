// COSMOS · nucleo. Apre laboratori e pagine leggendo il registro, costruisce i menu, imposta la camera,
// disegna a ogni fotogramma solo quando serve (flag dirty) e tiene l'indirizzo allineato a ciò che si vede.
let corrente = null, // laboratorio o pagina aperta
  ultimaConoscenza = LAB.moti; // dove porta il pulsante Conoscenza

// ——— Indirizzi ———
// #/                     home
// #/tecnologia           laboratori di Tecnologia
// #/lab/<id>             un laboratorio, con eventuali parametri: #/lab/stagioni?mese=dicembre
// #/esplorazioni[/tema]  le missioni, tutte o di un percorso, con ?missione=<nome>
// Il parametro t porta il cursore del tempo a un valore preciso.
function indirizzo(lab) {
  if (lab.id === 'home') return '#/';
  if (lab.tipo === 'pagina') return '#/' + lab.id;
  if (lab.id === 'esplorazioni') return '#/esplorazioni' + (tech >= 0 ? '/' + slug(themes[tech][0]) : '');
  return '#/lab/' + lab.id;
}
// L'indirizzo completo dello stato attuale, da copiare in una presentazione o in una pagina di Google Sites.
function indirizzoCompleto() {
  let lab = corrente,
    par = new URLSearchParams(lab.stato ? lab.stato() : {});
  if (lab.tipo !== 'pagina' && lab.tempo !== false && !run && t > 0) par.set('t', +t.toFixed(t < 10 ? 3 : 2));
  let q = par.toString();
  return indirizzo(lab) + (q ? '?' + q : '');
}
function apriIndirizzo(a) {
  let [percorso, query] = (a || '').replace(/^#\/?/, '').split('?'),
    [tipo, nome] = percorso.split('/'),
    par = new URLSearchParams(query || ''),
    lab = LAB.home,
    opzioni;
  if (tipo === 'lab' && LAB[nome] && LAB[nome].tipo === 'laboratorio' && !LAB[nome].inProgetto)
    lab = LAB[nome];
  else if (tipo === 'esplorazioni') {
    lab = LAB.esplorazioni;
    opzioni = themes.findIndex(r => slug(r[0]) === nome);
  } else if (tipo === 'conoscenza') lab = ultimaConoscenza;
  else if (LAB[tipo] && LAB[tipo].tipo === 'pagina') lab = LAB[tipo];
  apri(lab, opzioni);
  for (let [k, x] of par) if (k !== 't' && lab.parametri[k]) lab.parametri[k](x);
  if (par.has('t') && lab.tempo !== false) seek(Math.min(+$('bar').max, Math.max(0, +par.get('t') || 0)));
}
let mostrato = ''; // l'ultimo indirizzo applicato o scritto da COSMOS
function scrivi(a, sostituisci) {
  if (a !== location.hash)
    try {
      history[sostituisci ? 'replaceState' : 'pushState'](null, '', a);
    } catch (e) {
      // alcuni browser non lo consentono con i file aperti dal disco: l'app funziona lo stesso
    }
  mostrato = location.hash;
}
// Cambia vista e aggiunge un passo alla cronologia del browser (il tasto Indietro torna alla vista precedente).
function vai(a) {
  apriIndirizzo(a);
  scrivi(indirizzoCompleto(), false);
}
function segui() {
  if (location.hash === mostrato) return;
  mostrato = location.hash;
  apriIndirizzo(location.hash);
}
addEventListener('popstate', segui);
addEventListener('hashchange', segui);
// Mentre si lavora l'indirizzo si aggiorna senza aggiungere passi alla cronologia.
setInterval(() => {
  if (corrente) scrivi(indirizzoCompleto(), true);
}, 700);
// Compatibilità con la v07 e con i test: apre un laboratorio dal vecchio numero (0–12), con un percorso per 7.
function openLab(i, tema = -1) {
  let lab = PER_NUMERO[i];
  vai(
    lab === LAB.esplorazioni
      ? '#/esplorazioni' + (tema >= 0 ? '/' + slug(themes[tema][0]) : '')
      : indirizzo(lab)
  );
}
function openHome() {
  vai('#/');
}
function apriConoscenza() {
  vai(indirizzo(ultimaConoscenza));
}
function apriLab(id) {
  vai('#/lab/' + id);
}
function apriPercorso(n) {
  vai('#/esplorazioni' + (n >= 0 ? '/' + slug(themes[n][0]) : ''));
}

// ——— Menu ———
function menu(lab) {
  let nav = document.querySelector('nav');
  if (lab.id === 'home') {
    nav.innerHTML =
      '<button onclick="apriConoscenza()">Conoscenza</button><button onclick="vai(\'#/tecnologia\')">Tecnologia</button>';
    return;
  }
  let tecnica = lab.famiglia !== 'conoscenza';
  if (!tecnica) ultimaConoscenza = lab;
  let list = tecnica
    ? '<option value="#/tecnologia">Menu Tecnologia</option><option value="#/mappa">Mappa dei mezzi</option><optgroup label="Laboratori">' +
      laboratoriTecnologia()
        .map(
          l =>
            '<option ' +
            (l.inProgetto ? 'disabled' : '') +
            ' value="' +
            indirizzo(l) +
            '">' +
            l.titolo +
            (l.inProgetto ? ' · in progetto' : '') +
            '</option>'
        )
        .join('') +
      '</optgroup><optgroup label="Storia e percorsi"><option value="#/esplorazioni">Esplorazioni</option>' +
      themes.map(r => '<option value="#/esplorazioni/' + slug(r[0]) + '">' + r[0] + '</option>').join('') +
      '</optgroup>'
    : laboratori('conoscenza')
        .sort((a, b) => a.ordine - b.ordine)
        .map(l => '<option value="' + indirizzo(l) + '">' + l.menu + '</option>')
        .join('');
  nav.innerHTML =
    '<button class="' +
    (tecnica ? '' : 'active') +
    '" onclick="apriConoscenza()">Conoscenza</button><button class="' +
    (tecnica ? 'active' : '') +
    '" onclick="vai(\'#/tecnologia\')">Tecnologia</button><select aria-label="Percorso" id="pathMenu" onchange="vai(this.value)">' +
    list +
    '</select>';
  $('pathMenu').value = indirizzo(lab);
}

// ——— Apertura ———
function apri(lab, opzioni) {
  if (lab.prepara) lab.prepara(opzioni);
  menu(lab);
  corrente = lab;
  let pagina = lab.tipo === 'pagina',
    officina = lab.scena === 'officina';
  document.body.classList.toggle('home', lab.id === 'home');
  document.body.classList.toggle('directory', pagina);
  document.body.classList.toggle('bench', officina);
  $('catalog').hidden = !pagina;
  $('catalog').innerHTML = '';
  $('panel').scrollTop = 0;
  document.querySelector('#tools button:last-child').textContent = officina ? 'Dall’alto' : 'Polo nord';
  richiediTexture(lab.texture);
  lab.dati.forEach(d => DATI[d]());
  if (pagina || officina) {
    document.body.classList.remove('explore');
    $('annotations').hidden = false;
    $('play').disabled = false;
    start();
    home();
    if (pagina) {
      $('catalog').innerHTML = lab.pagina();
      if (lab.apri) lab.apri(opzioni);
      return;
    }
    $('panel').innerHTML =
      '<small>TECNOLOGIA　/　0' + lab.posto + '</small><h1>' + lab.titolo + '</h1>' + lab.pannello();
    labRoot.children.forEach(g => (g.visible = g === lab.gruppo));
    $('bar').max = valore(lab.cursore);
    lab.apri(opzioni);
    return;
  }
  $('panel').innerHTML =
    '<small>LABORATORIO　/　0' + (lab.numero + 1) + '</small><h1>' + lab.titolo + '</h1>' + lab.pannello();
  if (lab.lezioni)
    $('panel').insertAdjacentHTML('afterbegin', '<div class="lessons">' + lab.lezioni + '</div>');
  $('panel').scrollTop = 0;
  $('bar').max = valore(lab.cursore);
  home();
  start();
  document.body.classList.toggle('explore', lab.id === 'esplorazioni');
  $('play').disabled = false;
  if (lab.apri) lab.apri(opzioni);
}

// ——— Camera e tempo ———
function home() {
  let lab = corrente;
  z = 1;
  if (lab.scena === 'officina') ({ az, el } = lab.vista());
  else if (lab.tipo !== 'pagina') {
    if (lab.ripristina) lab.ripristina();
    az = 0;
    el = valore(lab.elevazione);
  }
  dirty = true;
}
function topView() {
  el = pi / 2 - 0.001;
  dirty = true;
}
function zoom(f) {
  z = Math.max(0.6, Math.min(16, z * f));
  dirty = true;
}
function seek(a) {
  t = a;
  dirty = true;
}
function start() {
  run = false;
  $('play').textContent = 'Avvia';
  seek(0);
}
function toggle() {
  if (t >= +$('bar').max) seek(0);
  run = !run;
  $('play').textContent = run ? 'Pausa' : 'Avvia';
}
$('bar').oninput = e => seek(+e.target.value);
cv.onpointerdown = e => {
  drag = e;
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = e => {
  if (!drag) return;
  az -= (e.clientX - drag.clientX) * 0.009;
  el = Math.max(-1.569, Math.min(1.569, el + (e.clientY - drag.clientY) * 0.008));
  drag = e;
  dirty = true;
};
cv.onlostpointercapture = () => (drag = null);
cv.onwheel = e => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.001));
};
// Etichetta HTML che segue un oggetto della scena principale.
function tag(o, str) {
  let w = cv.clientWidth,
    h = cv.clientHeight,
    p = o.position.clone().project(camera),
    x = ((p.x + 1) * w) / 2,
    y = ((1 - p.y) * h) / 2;
  if (x < 0 || x > w || y < 0 || y > h) return;
  Object.assign($('tag').style, { left: Math.min(w - 78, x + 9) + 'px', top: y - 22 + 'px' });
  $('tag').textContent = str;
}

// ——— Disegno ———
function draw() {
  if (!cv.width || !cv.height || !corrente || corrente.tipo === 'pagina') return;
  if (corrente.scena === 'officina') disegnaOfficina(corrente);
  else if (corrente.scena === 'propria') corrente.disegna();
  else disegnaTerra(corrente);
}
// Scena principale (Conoscenza): camera ortografica centrata, poi ogni laboratorio mostra e anima i suoi oggetti.
function disegnaTerra(lab) {
  let w = cv.clientWidth,
    h = cv.clientHeight,
    ang = (t * tau) / D + 1.15,
    L = lab.campo(w, h) / z,
    unit = (2 * L) / Math.min(w, h),
    a = az + (lab.azimut ? lab.azimut() : 0);
  camera.left = (-w * unit) / 2;
  camera.right = -camera.left;
  camera.top = (h * unit) / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.position.copy(pos(a, 110 * Math.cos(el)));
  camera.position.y = 110 * Math.sin(el);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  oggettiTerra.forEach(o => (o.visible = false));
  worldGroup.position.set(0, 0, 0);
  worldGroup.rotation.z = 0;
  sun.target = scene;
  eq.rotation.set(0, 0, 0);
  earth.rotation.set(0, ang - pi / 2 - pi / 12, 0, 'ZXY');
  sun.position.set(-3, 4, 7);
  sun.intensity = 3.8;
  ambient.intensity = 0.14;
  for (let id of ['annotations', 'labels', 'year', 'detail']) $(id).hidden = true;
  $('tag').textContent = '';
  $('bar').value = t;
  lab.disegna(w, h, unit, ang);
  web.render(scene, camera);
}
// Officina (Tecnologia): stessa camera ortografica, inquadratura chiesta dal laboratorio, testi sulla scena.
function disegnaOfficina(lab) {
  let w = cv.clientWidth,
    h = cv.clientHeight,
    unit = (2 * lab.campo(w, h)) / h / z;
  camera.left = (-w * unit) / 2;
  camera.right = -camera.left;
  camera.top = (h * unit) / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.position.copy(pos(az, 100 * Math.cos(el)));
  camera.position.y = 100 * Math.sin(el);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  $('bar').value = t;
  lab.disegna(w, h, unit);
  web.render(stageLab, camera);
  sceneText(lab.etichette ? lab.etichette(w, h, unit) : []);
}
let last = 0;
function loop(ms) {
  if (run) {
    t = Math.min(
      +$('bar').max,
      t +
        (Math.min(0.2, (ms - last) / 1000) * parseFloat($('rate').value) * $('bar').max) /
          valore(corrente.durata)
    );
    dirty = true;
    if (t >= +$('bar').max) toggle();
  }
  last = ms;
  if (dirty) {
    dirty = false;
    draw();
  }
  requestAnimationFrame(loop);
}
new ResizeObserver(() => {
  web.setPixelRatio(Math.min(2, devicePixelRatio));
  web.setSize(cv.clientWidth, cv.clientHeight, false);
  dirty = true;
}).observe(cv);
apriIndirizzo(location.hash);
scrivi(indirizzoCompleto(), true);
requestAnimationFrame(loop);
document.fonts.ready.then(() => {
  dirty = true;
});
