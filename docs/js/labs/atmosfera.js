// Laboratorio · Terra e spazio (Conoscenza 09)
// Strati dell'atmosfera con i veicoli che li attraversano; campo magnetico, vento solare e raggi cosmici.
let spaceMode = 0; // 0 strati, 2 campo magnetico
const airData = [
  [
    'Troposfera',
    '0–12 km',
    'Qui si concentra la maggior parte della massa atmosferica e del vapore acqueo. Nubi, pioggia e venti cambiano il tempo meteorologico.',
    'Gli aerei di linea viaggiano spesso vicino al limite superiore.'
  ],
  [
    'Stratosfera',
    '12–50 km',
    'L’ozono assorbe parte della radiazione ultravioletta. Salendo, la temperatura tende ad aumentare.',
    'I palloni stratosferici misurano pressione, temperatura e composizione.'
  ],
  [
    'Mesosfera',
    '50–85 km',
    'Salendo la temperatura diminuisce. Qui molti meteoroidi si consumano producendo meteore luminose.',
    'I razzi sonda attraversano una regione troppo alta per gli aerei e troppo densa per orbite durature.'
  ],
  [
    'Termosfera',
    '85–600 km',
    'Le particelle possono raggiungere temperature molto elevate. Sono però così rarefatte da trasferire poco calore per urto. Qui si osservano molte aurore.',
    'A circa 400 km la ISS incontra ancora gas residuo. La resistenza riduce la quota e rende necessarie riaccensioni periodiche.'
  ],
  [
    'Esosfera',
    '600–10.000 km circa',
    'Idrogeno ed elio molto dispersi. Il confine con lo spazio è graduale.',
    'Molti satelliti in orbita bassa attraversano questa regione. La densità varia anche con l’attività solare.'
  ]
];
const dyes = ['#62eee2', '#56baff', '#9895ff', '#e995dc', '#ffc092'];
const vehicles = [
  'Aereo di linea',
  'Pallone stratosferico',
  'Razzo sonda',
  'Stazione spaziale',
  'Satellite in orbita bassa'
];
const shapes = [
  '<path d="M5 23l12 1L37 4h6l-9 20 18 2 7-6h3l-3 10 3 10h-3l-7-6-18 2 9 20h-6L17 36 5 37Q-4 30 5 23Z" transform="rotate(150 32 30) scale(.93)"/>',
  '<path d="M32 4C10 4 9 25 24 39h16C55 25 54 4 32 4Z M24 39l5 11h6l5-11M28 52h8v7h-8Z"/><path d="M32 5q-14 16-3 33M32 5q14 16 3 33"/>',
  '<g transform="rotate(36 32 32)"><path d="M24 43V21Q24 10 32 3Q40 10 40 21V43Z M24 30l-7 11v9l7-7m16-13 7 11v9l-7-7M28 48l4 12 4-12Z"/><circle cx="32" cy="21" r="4"/></g>',
  '<g transform="rotate(-18 32 32)"><path d="M4 29h56v6H4zM27 21h10v22H27zM6 9h6v46H6zM16 9h6v46h-6zM42 9h6v46h-6zM52 9h6v46h-6z"/></g>',
  '<g transform="rotate(32 32 32)"><path d="M3 23h18v18H3zM43 23h18v18H43zM24 21h16v22H24zM3 32h18m22 0h18M12 23v18m40-18v18M32 21v-6m-9-6q9 13 18 0Z"/></g>'
];
function icon(i) {
  return (
    '<svg aria-hidden="true" width="50" height="50" viewBox="0 0 64 64" stroke="' +
    dyes[i] +
    '" stroke-width="2" fill="' +
    dyes[i] +
    '27" stroke-linejoin="round">' +
    shapes[i] +
    '</svg>'
  );
}
let halos = new T.Group(),
  fields = new T.Group(),
  particles = new T.Group();
scene.add(halos, fields, particles);
const shells = dyes.map((c, i) => {
  let l = new T.Mesh(
    new T.RingGeometry(1.02 + i * 0.175, 1.193 + i * 0.175, 180),
    new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: T.DoubleSide
    })
  );
  halos.add(l);
  let edge = ring(1.194 + i * 0.175, c);
  edge.rotation.x = pi / 2;
  halos.add(edge);
  return l;
});
for (let j = 0; j < 10; j++)
  for (let r of [1.32, 1.84, 2.38]) {
    let stop = Math.acos(Math.sqrt(1 / r)),
      pts = [];
    for (let i = 0; i <= 72; i++) {
      let b = stop * ((2 * i) / 72 - 1),
        k = r * Math.cos(b) ** 2;
      pts.push(new V(k * Math.cos(b), k * Math.sin(b), 0).applyAxisAngle(new V(0, 1, 0), (tau * j) / 10));
    }
    fields.add(line(pts, r > 2 ? '#8ab7fa' : '#7ef4dc', 0.38));
  }
fields.rotation.z = 0.19;
let streams = [],
  layerAir = 0;
function stream(kind, pts, c, count) {
  let curve = new T.CatmullRomCurve3(pts),
    track = line(curve.getPoints(85), c, kind === 0 ? 0.3 : 0.54);
  particles.add(track);
  let beads = Array.from({ length: count }, () => {
    let m = dot(c);
    particles.add(m);
    m.scale.setScalar(kind === 0 ? 0.028 : 0.042);
    return m;
  });
  streams.push({ curve, track, beads, kind });
}
for (let side of [-1, 1])
  for (let i = 0; i < 8; i++) {
    let h = 0.12 + i * 0.32,
      y = side * (2.03 + 0.132 * i);
    stream(
      0,
      [
        new V(-6, side * h, 0),
        new V(-3.85, h * side, 0),
        new V(-2.44, side * (0.66 + h * 0.74), 0),
        new V(-1.3, y * 0.94, 0),
        new V(0.4, y * 1.12, 0),
        new V(3, y * 1.13, 0),
        new V(6, y * 1.15, 0)
      ],
      '#83edff',
      6
    );
  }
for (let i = 0; i < 7; i++) {
  let a = (i * tau) / 7 + 0.21;
  let p = (x, y) => new V(x, y, 0.23).applyAxisAngle(new V(0, 0, 1), a);
  stream(
    1,
    [p(5, -0.4), p(2.6, -0.25), p(1.55, 0.14), p(1.1, 1.15), p(1.75, 2.24), p(3, 3.55)],
    '#ef9dff',
    2
  );
  stream(2, [p(4.9, 0.52), p(3, 0.51), p(1.66, 0.47), p(0.91, 0.42)], '#ffd2a9', 1);
}
function environmentPanel() {
  return `<div class="row"><button id="atmo" onclick="airTab(0)">Strati</button><button id="magnet" onclick="airTab(2)">Campo magnetico</button></div><div id="env"></div>`;
}
function airTab(j) {
  spaceMode = j;
  home();
  start();
  $('atmo').classList.toggle('active', j === 0);
  $('magnet').classList.toggle('active', j === 2);
  $('env').innerHTML =
    j === 0
      ? `<p>Seleziona una corona per scoprire che cosa vola o transita a quella quota.</p><div id="levels">${airData.map((l, i) => '<button style="--dye:' + dyes[i] + '" onclick="showAir(' + i + ')">' + icon(i) + '<span>' + l[0] + '</span><sub>' + l[1] + '</sub></button>').join('')}</div><div id="airInfo" class="card"></div><p>Le quote sono indicative. Le corone hanno lo stesso spessore grafico per renderle leggibili. La ionosfera attraversa più strati.</p><a href="https://www.nasa.gov/image-article/earths-atmospheric-layers-3/" target="_blank">NASA · Atmosfera ↗</a>`
      : `<p>Premi Avvia e confronta le traiettorie. Nella vista iniziale il vento solare arriva da sinistra, i raggi cosmici da più direzioni.</p>
<div class="card switches"><label style="color:#83edff"><input type="checkbox" checked id="wind" onchange="dirty=true"> Vento solare</label><p>Il plasma solare viene in gran parte deviato attorno alla magnetosfera.</p><label style="color:#ef9dff"><input type="checkbox" id="cosmic" checked onchange="dirty=true"> Raggi cosmici</label><p>A parità di carica, le particelle con maggiore quantità di moto deviano meno.</p><label style="color:#ffd2a9"><input type="checkbox" id="strong" checked onchange="dirty=true"> Particelle più penetranti</label><p>Alcune raggiungono l’atmosfera e vi producono particelle secondarie.</p><label><input type="checkbox" checked id="lines" onchange="dirty=true"> Linee del campo vicino alla Terra</label></div>
<details><summary>Da dove nasce il campo?</summary><p>Il movimento dei metalli liquidi nel nucleo esterno genera gran parte del campo terrestre. La linea bianca mostra l’asse di rotazione. Il dipolo è inclinato rispetto a esso.</p><p>Il vento solare comprime il lato diurno e allunga la magnetosfera sul lato opposto. Qui le curve rappresentano esempi di traiettorie e il campo interno ideale. Non sono calcoli delle singole particelle.</p></details>
<details><summary>Come si proteggono le sonde?</summary><p>Le particelle energetiche possono danneggiare sensori e circuiti. Si scelgono orbita, schermature e componenti resistenti alle radiazioni.</p><button onclick="apriPercorso(4)">Materiali e protezione ↗</button></details><a href="https://science.nasa.gov/heliophysics/focus-areas/magnetosphere-ionosphere/" target="_blank">NASA · Magnetosfera ↗</a>`;
  if (!j) showAir(0);
}
function showAir(i) {
  layerAir = i;
  let l = airData[i];
  $('airInfo').innerHTML =
    '<small style="color:' +
    dyes[i] +
    '">' +
    l[0].toUpperCase() +
    '</small><p>' +
    l[2] +
    '</p><div class="vehicle" style="color:' +
    dyes[i] +
    '">' +
    icon(i) +
    vehicles[i] +
    '</div>' +
    l[3];
  shells.forEach((s, j) => {
    s.material.opacity = i === j ? 0.85 : 0.3;
    $('levels').children[j].classList.toggle('active', i === j);
  });
  dirty = true;
}
function drawAir() {
  earth.rotation.y = (t * tau) / 24 - 1.75;
  sun.position.set(-5, 0.6, 3);
  fields.rotation.order = 'YXZ';
  fields.rotation.y = (t * tau) / 24;
  halos.quaternion.copy(camera.quaternion);
  $('clock').textContent = fmt(t, 1) + ' h';
  if (!spaceMode) {
    $('caption').textContent = airData[layerAir].slice(0, 2).join(' · ') + ' · Quote schematiche';
    return;
  }
  fields.visible = $('lines').checked;
  let vis = [$('wind').checked, $('cosmic').checked, $('strong').checked];
  streams.forEach(({ curve, track, beads, kind }, j) => {
    track.visible = vis[kind];
    beads.forEach((m, k) => {
      m.visible = vis[kind];
      if (m.visible)
        m.position.copy(
          curve.getPointAt((j * 0.173 + t * (kind === 0 ? 0.12 : 0.17) + k / beads.length) % 1)
        );
    });
  });
  $('caption').textContent = 'Traiettorie illustrative · Velocità e distanze fuori scala';
}
inScenaTerra(halos, fields, particles);
let hitStart = null;
cvClick();
function cvClick() {
  let el = $('view');
  el.addEventListener('pointerdown', e => (hitStart = [e.clientX, e.clientY]));
  el.addEventListener('pointerup', e => {
    if (
      !hitStart ||
      corrente !== LAB.atmosfera ||
      spaceMode !== 0 ||
      Math.hypot(e.clientX - hitStart[0], e.clientY - hitStart[1]) > 7
    )
      return;
    let r = el.getBoundingClientRect(),
      d =
        (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * camera.top * 2) /
        r.height;
    let i = Math.floor((d - 1.02) / 0.175);
    if (i >= 0 && i < 5) showAir(i);
  });
}
registra({
  id: 'atmosfera',
  numero: 8,
  menu: 'Atmosfera',
  ordine: 3,
  titolo: 'Terra e spazio',
  texture: ['terra'],
  pannello: environmentPanel,
  apri() {
    airTab(0);
  },
  cursore: 24,
  elevazione: 0.06,
  campo: () => [2.16, 2.4, 3.8][spaceMode],
  parametri: {
    vista: x => airTab(x === 'campo' ? 2 : 0),
    strato: x => {
      let i = airData.findIndex(l => slug(l[0]) === x);
      if (i >= 0 && !spaceMode) showAir(i);
    }
  },
  stato: () => (spaceMode ? { vista: 'campo' } : layerAir ? { strato: slug(airData[layerAir][0]) } : {}),
  disegna() {
    earth.visible = true;
    spine.visible = spaceMode === 2;
    spine.rotation.set(0, 0, 0);
    halos.visible = spaceMode === 0;
    fields.visible = particles.visible = spaceMode === 2;
    drawAir();
  }
});
