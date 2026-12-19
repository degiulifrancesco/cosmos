// Laboratorio · Razzi e propulsione (Tecnologia 01)
// Vettore a due stadi in sezione e in esploso; sequenza di lancio in cinque fasi.
const rocket = group(labRoot);
let hulls = [],
  flames = [],
  flight = false,
  cutaway = true,
  apart = 0.4,
  part = 1;
const stages = [group(rocket), group(rocket), group(rocket), group(rocket)];
function engine(p, x, y, z, sz) {
  let root = group(p, x, y, z);
  root.scale.setScalar(sz);
  drum(root, 0.13, 0.245, 0.35, 0, ink);
  for (let j = 0; j < 6; j++)
    drum(root, 0.132 + j * 0.019, 0.137 + j * 0.019, 0.015, 0.17 - j * 0.057, steel);
  drum(root, 0.103, 0.15, 0.13, 0.23, brass);
  let jet = piece(root, new T.ConeGeometry(0.192, 1.05, 32), 0xffffff, 0, -0.69, 0);
  jet.rotation.z = pi;
  jet.material = new T.MeshBasicMaterial({ color: 0x90dfff, transparent: true, opacity: 0.8 });
  flames.push(jet);
}
function makeStage(p, r, h) {
  let body = group(p);
  hulls.push(body);
  drum(body, r, r, h, 0, ivory, tau * 0.69, 0.31 * pi);
  let cover = drum(body, r, r, h, 0, ivory, 0.62 * pi, -0.31 * pi);
  cover.name = 'cover';
  for (let [j, col] of [
    [-1, brass],
    [1, sea]
  ]) {
    let y = j * h * 0.23;
    drum(body, r * 0.85, r * 0.85, h * 0.285, y, col);
    for (let k of [-1, 1]) ball3(body, 0, y + k * h * 0.1425, 0, r * 0.85, col).scale.y = 0.39;
  }
  for (let k of [-1, 1]) box(body, 0.035, h * 0.95, 0.034, k * r * 0.72, 0, r * 0.56, steel);
  for (let y of [-0.49, -0.43, 0.43, 0.49]) drum(body, r + 0.012, r + 0.012, 0.05, y * h, ink);
  for (let j = 0; j < 12; j++) {
    let a = (j * tau) / 12;
    if (Math.cos(a) < 0.46) box(body, 0.024, h * 0.94, 0.024, Math.sin(a) * r, 0, Math.cos(a) * r, steel);
  }
}
makeStage(stages[0], 0.53, 2.52);
makeStage(stages[1], 0.46, 1.42);
for (let j = 0; j < 4; j++)
  engine(stages[0], 0.268 * Math.cos((j * pi) / 2), -1.47, 0.268 * Math.sin((j * pi) / 2), 0.75);
engine(stages[1], 0, -0.92, 0, 0.92);
drum(stages[0], 0.47, 0.53, 0.27, 1.36, ink);
drum(stages[2], 0.44, 0.44, 0.12, -0.32, steel);
box(stages[2], 0.49, 0.51, 0.5, 0, 0, 0, brass);
drum(stages[2], 0.16, 0.19, 0.15, 0.32, ink);
for (let k of [-1, 1]) box(stages[2], 0.035, 0.52, 0.45, 0.28 * k, 0, 0, blue);
let shellsR = [];
for (let j = 0; j < 2; j++) {
  let half = group(stages[3]);
  shellsR.push(half);
  drum(half, 0.5, 0.5, 0.86, 0, ivory, pi, j * pi);
  drum(half, 0.22, 0.5, 0.52, 0.69, ivory, pi, j * pi);
  drum(half, 0.024, 0.22, 0.24, 1.07, ivory, pi, j * pi);
  drum(half, 0.51, 0.51, 0.055, -0.35, sea, pi, j * pi);
}
const rocketInfo = [
  [
    'Primo stadio',
    'Fornisce la spinta iniziale e solleva anche gli stadi superiori. Esaurito il propellente, separarlo evita di accelerare una struttura ormai inutile.'
  ],
  [
    'Secondo stadio',
    'Prosegue il volo dopo la separazione. Per inserire il satellite in orbita deve contribuire soprattutto alla velocità orizzontale.'
  ],
  [
    'Carico utile',
    'È l’oggetto che vogliamo trasportare. Il satellite viaggia con i pannelli ripiegati e si separa dal vettore prima di aprirli.'
  ],
  [
    'Ogiva',
    'Protegge il carico durante il passaggio nell’atmosfera. Quando l’aria è sufficientemente rarefatta, le due metà possono essere sganciate.'
  ]
];
function rocketPanel() {
  return `<div class="row"><button id="anatomy" onclick="rocketView(false)">Sezione</button><button id="launchDemo" onclick="rocketView(true)">Lancio</button></div><div id="parts"><p>Quale massa conviene abbandonare durante la salita?</p><label><input id="cut" type="checkbox" checked onchange="cutaway=this.checked;dirty=true"> Apri il rivestimento</label><label>Esploso <input id="gap" type="range" min="0" max="1" step=".01" value=".4" oninput="apart=+this.value;dirty=true"></label><div class="partsList">${rocketInfo.map((r, j) => '<button onclick="examine(' + j + ')">' + (j + 1) + ' · ' + r[0] + '</button>').join('')}</div><div class="card" id="partInfo"></div><p><span style="color:#e8ae60">● Combustibile</span>　<span style="color:#69dacc">● Ossidante</span></p></div><div id="launchSteps" hidden></div><details><summary>Perché funziona nel vuoto?</summary><p>Nel modello i due serbatoi sono separati. Il motore espelle gas in una direzione e il razzo riceve una spinta in quella opposta. Porta a bordo anche l’ossidante, quindi non deve prelevare ossigeno dall’aria.</p><a target="_blank" rel="noopener" href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-parts/">NASA Glenn · Parti di un razzo ↗</a></details><button class="jump" onclick="apriPercorso(2)">Missioni · Propulsione ↗</button>`;
}
const sequence = [
  ['Decollo', 'Il primo stadio si accende. Per sollevare il veicolo la spinta deve superarne il peso.'],
  [
    'Separazione',
    'Il primo stadio si spegne e si stacca. Lo stadio superiore prosegue con una massa minore.'
  ],
  [
    'Apertura dell’ogiva',
    'In questo esempio le due metà si aprono quando il carico non richiede più protezione aerodinamica.'
  ],
  [
    'Inserimento in orbita',
    'Il secondo stadio accelera il carico lungo la direzione dell’orbita. Raggiungere la quota da solo non basta.'
  ],
  ['Rilascio', 'Il satellite si separa, si orienta e può iniziare la sequenza di attivazione.']
];
function examine(j) {
  part = j;
  document.querySelectorAll('.partsList button').forEach((b, k) => b.classList.toggle('active', k === j));
  $('partInfo').innerHTML =
    '<small>' + rocketInfo[j][0].toUpperCase() + '</small><p>' + rocketInfo[j][1] + '</p>';
  if (j > 1) {
    apart = Math.max(apart, 0.58);
    $('gap').value = apart;
  }
  dirty = true;
}
function rocketView(b) {
  flight = b;
  start();
  home();
  $('parts').hidden = b;
  $('launchSteps').hidden = !b;
  $('launchDemo').classList.toggle('active', b);
  $('anatomy').classList.toggle('active', !b);
  $('bar').max = b ? 5 : 360;
  $('launchSteps').innerHTML =
    '<p>Segui il vettore durante le cinque fasi. Puoi trascinare il cursore o scegliere una tappa.</p>' +
    sequence
      .map(
        (v, j) => '<button onclick="start();seek(' + (j + 0.55) + ')">' + (j + 1) + ' · ' + v[0] + '</button>'
      )
      .join('') +
    '<div class="card" id="phaseInfo"></div><sub>Sequenza schematica con tempi compressi. Il veicolo è seguito dalla camera. Le distanze e le inclinazioni non rappresentano una traiettoria calcolata.</sub><button class="jump" onclick="apriLab(\'satelliti\')">Configura il satellite ↗</button>';
  if (!b) examine(part);
}
const bound = n => Math.min(1, Math.max(0, n));
function rocketFrame() {
  let q = flight ? 0 : apart,
    fall = flight ? bound(t - 1) : 0,
    split = flight ? bound(t - 2) : q,
    drop = flight ? bound(t - 4) : 0;
  rocket.rotation.set(
    0,
    flight ? 0.19 : (t * pi) / 180,
    flight ? -0.86 * bound((t - 0.35) / 3.45) : 0,
    'ZXY'
  );
  rocket.position.set(flight ? -0.85 * bound(t / 2) : 0, flight ? -1.38 * bound(t / 2) : -0.26, 0);
  stages[0].position.y = -1.24 - q * 0.95 - fall * 6;
  stages[0].rotation.z = -fall * 0.32;
  stages[0].visible = fall < 0.91;
  stages[1].position.y = 1.38 + q * 0.17 - drop * 4;
  stages[1].visible = drop < 0.94;
  stages[2].position.y = 2.49 + q * 0.82 + drop * 0.5;
  stages[3].position.y = 2.51 + q * 1.04;
  shellsR.forEach((g, j) => {
    let k = j ? -1 : 1;
    g.position.set(split * k * (flight ? 4.6 : 1.55), flight ? -split * 2 : 0, 0);
    g.rotation.z = -k * split * 0.55;
    g.visible = split < 0.99 || !flight;
  });
  hulls.forEach(o => (o.getObjectByName('cover').visible = flight || !cutaway));
  flames.forEach((o, j) => {
    o.visible = flight && (j < 4 ? t < 1 : t > 1.17 && t < 4);
    o.scale.y = 0.94 + 0.15 * Math.sin(52 * t);
  });
  if (flight) {
    let j = Math.min(4, Math.floor(t));
    document
      .querySelectorAll('#launchSteps>button:not(.jump)')
      .forEach((b, n) => b.classList.toggle('active', j === n));
    $('phaseInfo').textContent = sequence[j][1];
    $('clock').textContent = 'Fase ' + (j + 1) + '/5';
    $('caption').textContent = sequence[j][0];
  } else {
    $('clock').textContent = fmt(t, 0) + '°';
    $('caption').textContent = 'Vettore a due stadi · Modello didattico';
  }
}
registra({
  id: 'razzi',
  numero: 10,
  famiglia: 'tecnologia',
  scena: 'officina',
  titolo: 'Razzi e propulsione',
  posto: 1,
  domanda: 'Perché un razzo si separa in più parti?',
  immagine: 9,
  gruppo: rocket,
  pannello: rocketPanel,
  apri() {
    cutaway = true;
    apart = 0.4;
    part = 1;
    rocketView(false);
  },
  vista: () => ({ az: 0.24, el: 0.065 }),
  durata: () => (flight ? 20 : 16),
  campo: (w, h) => Math.max(flight ? 4.7 : 4.15 + apart * 1.1, (3.8 * h) / w),
  parametri: {
    vista: x => rocketView(x === 'lancio'),
    parte: x => {
      let j = rocketInfo.findIndex(r => slug(r[0]) === x);
      if (j >= 0 && !flight) examine(j);
    }
  },
  stato: () => (flight ? { vista: 'lancio' } : part !== 1 ? { parte: slug(rocketInfo[part][0]) } : {}),
  disegna() {
    rocketFrame();
    stages.forEach((g, j) =>
      g.traverse(o => {
        if (o.material && o.material.emissive)
          o.material.emissive.setHex(!flight && part === j ? 0x103631 : 0x000000);
      })
    );
  },
  etichette(w, h, unit) {
    if (flight) return [];
    let labels;
    let o = stages[part].getWorldPosition(new V());
    if (part === 3) o = shellsR[0].getWorldPosition(new V());
    let end = o.clone().project(camera);
    let dx = part === 3 ? -1 : 1;
    end.x = Math.max(-0.64, Math.min(0.64, end.x + (dx * 2 * Math.min(128, w * 0.29)) / w));
    end.y = Math.max(-0.78, Math.min(0.74, end.y));
    end.unproject(camera);
    labels = [[end, rocketInfo[part][0], -6, '#acfff0']];
    return labels;
  }
});
