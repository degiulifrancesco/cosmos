// Laboratorio · Sistema solare (Conoscenza 05)
// Orbite ellittiche medie degli otto pianeti, in scala didattica, con distanze reali o tutto in scala.
// Texture dei pianeti: un gruppo per pianeta (Comunicazioni usa solo Marte) e uno con tutti.
const MAPPE_PIANETI = [
  'assets/texture/mercurio.jpg',
  'assets/texture/venere.jpg',
  '',
  'assets/texture/marte.jpg',
  'assets/texture/giove.jpg',
  'assets/texture/saturno.jpg',
  'assets/texture/urano.jpg',
  'assets/texture/nettuno.jpg'
];
TEXTURE.pianeti = MAPPE_PIANETI.filter(Boolean);
TEXTURE.marte = [MAPPE_PIANETI[3]];
const bodies = [
  [
    'Mercurio',
    0.3871,
    0.20563,
    87.969,
    4879,
    252.25,
    77.46,
    0.13,
    'La sua orbita è la più eccentrica tra quelle degli otto pianeti.'
  ],
  [
    'Venere',
    0.7233,
    0.00677,
    224.7,
    12104,
    181.98,
    131.6,
    0.18,
    'La sua atmosfera densa trattiene molto calore.'
  ],
  ['Terra', 1, EE, 365.256, 12742, 100.46, 102.94, 0.2, 'Confronta il suo anno con quello di Marte.'],
  [
    'Marte',
    1.5237,
    0.0934,
    686.98,
    6779,
    -4.55,
    -23.94,
    0.15,
    'Un anno marziano dura quasi due anni terrestri.'
  ],
  ['Giove', 5.2029, 0.0484, 4332.6, 139820, 34.4, 14.73, 0.47, 'È il pianeta più grande del sistema solare.'],
  [
    'Saturno',
    9.5367,
    0.05386,
    10759,
    116460,
    49.95,
    92.6,
    0.36,
    'I suoi anelli sono composti soprattutto da particelle di ghiaccio.'
  ],
  [
    'Urano',
    19.189,
    0.04726,
    30687,
    50724,
    313.24,
    170.95,
    0.28,
    'Il suo asse di rotazione è quasi nel piano dell’orbita.'
  ],
  [
    'Nettuno',
    30.07,
    0.00859,
    60190,
    49244,
    304.88,
    44.96,
    0.27,
    'Un giro intorno al Sole richiede circa 165 anni terrestri.'
  ]
];
let solar = new T.Group(),
  selected = 2,
  sc = 0,
  closePlanet = false;
scene.add(solar);
let sphere = new T.SphereGeometry(1, 72, 48);
let star = new T.Mesh(sphere, new T.MeshBasicMaterial({ map: tex(TEXTURE.sole[0]) }));
solar.add(star);
let bulb = new T.PointLight(0xfff8eb, 3.4, 0, 0);
solar.add(bulb);
let paths = [],
  worlds = [],
  marks = [],
  maps = MAPPE_PIANETI;
function helio(i, E) {
  let b = bodies[i],
    d = sc ? b[1] : [1.22, 1.95, 2.7, 3.62, 5.25, 7.15, 8.75, 10][i],
    a = (b[6] * pi) / 180;
  return new V(d * (Math.cos(E) - b[2]), 0, -d * Math.sqrt(1 - b[2] ** 2) * Math.sin(E)).applyAxisAngle(
    new V(0, 1, 0),
    a
  );
}
bodies.forEach((b, i) => {
  let o = new T.Mesh(
    sphere,
    new T.MeshStandardMaterial({ map: i === 2 ? earth.material.map : tex(maps[i]) })
  );
  solar.add(o);
  worlds.push(o);
  let l = line([], i === 2 ? '#8ce9d5' : '#829cbb', 0.5);
  solar.add(l);
  paths.push(l);
  let label = document.createElement('button');
  label.className = 'planet';
  label.textContent = b[0];
  label.onclick = () => choose(i);
  $('labels').appendChild(label);
  marks.push(label);
});
for (let j = 0; j < 22; j++) {
  let r = 1.23 + j * 0.046;
  let ann = new T.Mesh(
    new T.RingGeometry(r, r + 0.041, 96),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      color: j % 4 ? '#d5bb94' : '#958470',
      transparent: true,
      opacity: j === 13 ? 0.12 : 0.78
    })
  );
  ann.rotation.x = 2.03;
  worlds[5].add(ann);
}
function reOrbit() {
  paths.forEach((l, i) => {
    l.geometry.dispose();
    l.geometry = new T.BufferGeometry().setFromPoints(
      Array.from({ length: 361 }, (_, k) => helio(i, (k * pi) / 180))
    );
  });
  dirty = true;
}
function choose(i) {
  selected = i;
  $('planet').value = i;
  let b = bodies[i];
  $('read').innerHTML =
    '<small>' +
    b[0].toUpperCase() +
    '</small><article>Diametro medio<br><span>' +
    fmt(b[4]) +
    ' km</span></article><article>Periodo orbitale<br><span>' +
    fmt(b[3], 2) +
    ' giorni</span></article><article>Distanza dal Sole<br><span id="au"></span></article><p>' +
    b[8] +
    '</p>';
  $('facts').innerHTML = info(i);
  dirty = true;
}
function systemPanel() {
  return `<div class="row"><select id="scaleMode" onchange="sc=+this.value;home();reOrbit()"><option value="0">Scala didattica</option><option value="1">Distanze reali</option><option value="2">Scala reale</option></select><select id="planet" onchange="choose(+this.value)">${bodies.map((b, i) => '<option value="' + i + '">' + b[0] + '</option>').join('')}</select></div><details><summary>Confronta le otto ellissi</summary><p>Se l’asse maggiore fosse lungo 1 m, di quanto sarebbe più corto l’asse minore? Seleziona un pianeta per confrontarlo.</p><div class="ellipses">${bodies.map((b, i) => '<button onclick="choose(' + i + ')"><span>' + b[0] + '</span><span>' + fmt(1000 * (1 - Math.sqrt(1 - b[2] * b[2])), 3) + ' mm</span></button>').join('')}</div><p>Il Sole è in un fuoco. La distanza dal centro al fuoco è pari al semiasse maggiore moltiplicato per l’eccentricità.</p><a target="_blank" rel="noopener" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL · Elementi orbitali ↗</a></details><div id="read" class="card"></div><p><button onclick="closePlanet=!closePlanet;home();this.textContent=closePlanet?'Torna alle orbite':'Avvicinati al pianeta'">Avvicinati al pianeta</button></p><label>Intervallo <select onchange="$('bar').max=this.value;start()"><option value="365.256">1 anno</option><option value="4332.6">Anno di Giove</option><option value="60190">Anno di Nettuno</option></select></label><div id="facts"></div><details><summary>Come leggere le scale</summary><p>Orbite ellittiche sullo stesso piano, senza rotazione assiale, con valori medi e riferimento iniziale J2000. In didattica le distanze sono compresse e i corpi ingranditi. In distanze reali restano ingranditi i corpi. In scala reale anche i diametri sono proporzionali e i pianeti si individuano dalle etichette.</p></details>`;
}
function drawSolar(w, h) {
  let used = [];
  let leaders = $('leaders');
  leaders.width = w;
  leaders.height = h;
  let pen = leaders.getContext('2d');
  pen.strokeStyle = '#93c4e0a0';
  pen.fillStyle = '#a1e2fc';
  pen.lineWidth = 0.85;
  if (!closePlanet) {
    let halo = pen.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, sc ? 18 : 56);
    halo.addColorStop(0, '#ffb239c9');
    halo.addColorStop(1, '#ff883300');
    pen.fillStyle = halo;
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = '#b8d7e8';
  }
  star.scale.setScalar(sc === 2 ? 0.00465 : sc ? 0.105 : 0.64);
  sun.intensity = closePlanet ? 2.8 : 0;
  ambient.intensity = closePlanet ? 0.65 : 0.92;
  bulb.visible = !closePlanet;
  star.visible = !closePlanet;
  worlds.forEach((o, i) => {
    let b = bodies[i],
      E = kepler(((b[5] - b[6]) * pi) / 180 + (tau * t) / b[3], b[2]);
    let r = closePlanet ? 1 : sc === 2 ? b[4] / (2 * AU) : b[7] * (sc ? 0.24 : 1);
    o.visible = !closePlanet || i === selected;
    o.position.copy(closePlanet ? new V() : helio(i, E));
    o.scale.setScalar(r);
    o.rotation.y = -1.9;
    paths[i].visible = !closePlanet;
    paths[i].material.color.set(i === selected ? '#99ffdf' : '#8baed7');
    paths[i].material.opacity = i === selected ? 0.95 : 0.42;
    if (i === selected) $('au').textContent = fmt(b[1] * (1 - b[2] * Math.cos(E)), 3) + ' UA';
  });
  [selected, ...bodies.map((_, i) => i).filter(i => i !== selected)].forEach(i => {
    let o = worlds[i],
      p = o.position.clone().project(camera),
      a = marks[i],
      x = ((p.x + 1) * w) / 2,
      y = ((1 - p.y) * h) / 2;
    a.hidden = closePlanet || x < 0 || x > w || y < 0 || y > h;
    if (a.hidden) return;
    let left = Math.min(w - 71, Math.max(1, x + (x > w / 2 ? 10 : -69))),
      top = Math.max(2, y + 10 + (o.scale.x * h) / (camera.top * 2));
    for (let k = 0; k < 10 && used.some(([l, u]) => Math.abs(l - left) < 76 && Math.abs(u - top) < 25); k++)
      top += 26;
    if (top > h - 35) top = y - 38;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(left + 29, top + 9);
    pen.stroke();
    if (sc === 2) {
      pen.beginPath();
      pen.arc(x, y, 2, 0, tau);
      pen.fill();
    }
    used.push([left, top]);
    a.style.left = left + 'px';
    a.style.top = top + 'px';
    a.classList.toggle('active', i === selected);
  });
  $('caption').textContent = closePlanet ? bodies[selected][0] : 'Orbite medie · Piano comune';
  $('clock').textContent = fmt(t, 0) + ' g';
}
inScenaTerra(solar);
const planetData = [
  [
    'mercury',
    3.7,
    'Quasi assente. Gli atomi di ossigeno, sodio ed elio nella sua esosfera si urtano raramente. Il calore si redistribuisce poco fra dì e notte.',
    'Roccia e un grande nucleo metallico. Una parte del nucleo è liquida.',
    'Mariner 10 ha fotografato parte della superficie. MESSENGER ha completato la mappa e trovato indizi di ghiaccio nelle ombre polari.'
  ],
  [
    'venus',
    8.87,
    'Anidride carbonica, azoto e nubi di acido solforico. Pressione al suolo circa 90 volte quella terrestre e temperatura media intorno a 465 °C.',
    'Pianeta roccioso con crosta vulcanica, mantello e probabile nucleo di ferro.',
    'Le Venera hanno trasmesso immagini dal suolo. Magellan ha usato il radar per vedere attraverso le nubi.'
  ],
  [
    'earth',
    9.81,
    'Circa 78% azoto e 21% ossigeno nell’aria secca. La quantità di vapore acqueo varia con le condizioni locali.',
    'Crosta, mantello roccioso e nucleo metallico. L’acqua liquida copre circa il 71% della superficie.',
    'I satelliti Landsat seguono da decenni l’evoluzione di ghiacciai, foreste e città confrontando immagini ripetute.'
  ],
  [
    'mars',
    3.71,
    'Atmosfera rarefatta, soprattutto anidride carbonica. La pressione media è inferiore all’1% di quella terrestre.',
    'Pianeta roccioso. Gli ossidi di ferro colorano la polvere, con ghiaccio d’acqua ai poli e nel sottosuolo.',
    'Viking ha analizzato il terreno. Perseverance studia un antico delta e raccoglie campioni nel cratere Jezero.'
  ],
  [
    'jupiter',
    24.79,
    'Idrogeno ed elio. Nubi, venti e grandi vortici come la Grande Macchia Rossa.',
    'In profondità la pressione trasforma l’idrogeno in un fluido metallico. Juno suggerisce un nucleo diffuso.',
    'Galileo ha rilasciato una sonda atmosferica. Juno misura gravità e campo magnetico per ricostruire l’interno.'
  ],
  [
    'saturn',
    10.44,
    'Soprattutto idrogeno ed elio, con bande di nubi e venti intensi.',
    'Idrogeno compresso, anche metallico, e una regione centrale ricca di elementi pesanti. Gli anelli sono in massima parte ghiaccio.',
    'Cassini ha studiato anelli e satelliti. Huygens ha attraversato l’atmosfera di Titano ed è atterrata nel 2005.'
  ],
  [
    'uranus',
    8.69,
    'Idrogeno, elio e metano. Il metano assorbe parte della luce rossa.',
    'Gigante ghiacciato. I modelli prevedono fluidi caldi e densi ricchi di acqua, metano e ammoniaca sotto l’atmosfera.',
    'Voyager 2 lo ha sorvolato nel 1986 e ha misurato un campo magnetico molto inclinato rispetto all’asse.'
  ],
  [
    'neptune',
    11.15,
    'Idrogeno, elio e metano. I venti possono superare i 2.000 km/h.',
    'Probabile interno di fluidi ad alta pressione con acqua, metano e ammoniaca e una regione centrale rocciosa.',
    'Voyager 2 ha sorvolato Nettuno nel 1989 e osservato pennacchi sulla sua luna Tritone.'
  ]
];
function info(i) {
  let [url, g, air, inside, explore] = planetData[i],
    b = bodies[i],
    e = b[2];
  return `<details open><summary>Atmosfera e composizione</summary><p>${air}</p><p>${inside}</p></details><details><summary>Gravità · ${fmt(g, 2)} m/s²</summary><p>Un oggetto di massa 10 kg pesa circa ${fmt(10 * g, 1)} N. La massa resta 10 kg. ${i > 3 ? 'Il pianeta non ha suolo solido accessibile. La gravità indicata è riferita al livello di pressione di 1 bar.' : 'Valore approssimativo presso la superficie.'}</p></details><details><summary>Esplorazione</summary><p>${explore}</p><button onclick="apriPercorso(-1)">Apri la cronologia</button></details><details><summary>Quanto è ellittica l’orbita?</summary><p>Eccentricità ${fmt(e, 5)}. Con un asse maggiore di un metro, l’asse minore è più corto di ${fmt(1000 * (1 - Math.sqrt(1 - e * e)), 3)} mm.</p><p>Perielio · ${fmt(b[1] * (1 - e) * 149.598)} milioni di km<br>Afelio · ${fmt(b[1] * (1 + e) * 149.598)} milioni di km</p><p>Usa «Polo nord» per osservare la forma senza lo schiacciamento della vista obliqua.</p></details><p><a target="_blank" rel="noopener" href="https://science.nasa.gov/${url}/facts/">NASA · ${b[0]} ↗</a></p>`;
}
registra({
  id: 'sistema-solare',
  numero: 4,
  menu: 'Sistema solare',
  ordine: 7,
  titolo: 'Sistema solare',
  texture: ['terra', 'sole', 'pianeti'],
  pannello: systemPanel,
  prepara() {
    sc = 0;
    closePlanet = false;
  },
  apri() {
    reOrbit();
    choose(2);
  },
  cursore: 365.256,
  elevazione: 0.79,
  campo: () => (closePlanet ? (selected === 5 ? 2.55 : 1.27) : sc ? 35 : 11.85),
  parametri: {
    pianeta: x => {
      let i = bodies.findIndex(b => slug(b[0]) === x);
      if (i >= 0) choose(i);
    },
    scala: x => {
      sc = Math.max(0, ['didattica', 'distanze', 'reale'].indexOf(x));
      $('scaleMode').value = sc;
      home();
      reOrbit();
    }
  },
  stato: () =>
    Object.assign(
      selected !== 2 ? { pianeta: slug(bodies[selected][0]) } : {},
      sc ? { scala: ['didattica', 'distanze', 'reale'][sc] } : {}
    ),
  disegna(w, h) {
    solar.visible = true;
    $('labels').hidden = false;
    drawSolar(w, h);
  }
});
