// Laboratorio · Satelliti (Tecnologia 02)
// Progetto di un satellite per una commessa: strumento, pannelli, antenna, quota, potenza e costo.
const satCraft = group(labRoot);
let job = 0,
  sensor = 0,
  wings = 1,
  dish = 0,
  altitude = 500;
const orders = [
  [
    'Incendi boschivi',
    1,
    0,
    350,
    850,
    105,
    'Rileva anomalie di temperatura. La commessa richiede un sensore termico e un collegamento dati ordinario o migliore.'
  ],
  [
    'Alluvioni con cielo coperto',
    2,
    1,
    450,
    900,
    150,
    'Osserva anche attraverso le nubi. Occorrono un radar e una trasmissione ad alta capacità.'
  ],
  [
    'Cartografia del territorio',
    0,
    1,
    350,
    650,
    95,
    'Raccogli immagini a colori e trasmetti file di grandi dimensioni con l’antenna ad alta capacità.'
  ]
];
const instruments = [
  ['Fotocamera ottica', 22, 15],
  ['Sensore termico', 43, 32],
  ['Radar', 95, 54]
];
function satPanel() {
  return `<label>Missione<select id="order" onchange="job=+this.value;design() ">${orders.map((a, i) => '<option value="' + i + '">' + a[0] + '</option>').join('')}</select></label><p id="brief"></p><label>Strumento<select id="sensor" onchange="sensor=+this.value;design()">${instruments.map((a, i) => '<option value="' + i + '">' + a[0] + '</option>').join('')}</select></label><label>Ali solari<select id="wings" onchange="wings=+this.value;design()"><option value="1">2 pannelli · 70 W</option><option value="2">4 pannelli · 140 W</option><option value="3">6 pannelli · 210 W</option></select></label><label>Comunicazioni<select id="dish" onchange="dish=+this.value;design()"><option value="0">Antenna compatta</option><option value="1">Parabola ad alta capacità</option></select></label><label>Quota orbitale <output id="altitude"></output><input type="range" min="300" max="1200" step="50" value="500" aria-label="Quota" oninput="altitude=+this.value;design(false)"></label><div class="card" id="results"></div><details><summary>Come si calcola?</summary><p>Modello scolastico di potenza istantanea al Sole e costo in crediti. Piattaforma 28 W e 24 crediti. Ogni coppia di pannelli fornisce 70 W e costa 10 crediti. Antenne da 8 o 26 W, costo 6 o 22 crediti. I sensori consumano rispettivamente 22, 43 e 95 W e costano 15, 32 e 54 crediti.</p><p>Quote richieste e costi sono ipotesi di progetto. Una missione reale richiede anche accumulo, controllo termico, orientamento, disponibilità del collegamento e passaggi sul territorio.</p><a target="_blank" rel="noopener" href="https://science.nasa.gov/learn/basics-of-space-flight/chapter11-1/">NASA · Sistemi di bordo ↗</a></details><button class="jump" onclick="apriLab('comunicazioni')">Verifica la copertura ↗</button>`;
}
function design(rebuild = true) {
  let [name, need, link, lo, hi, budget, task] = orders[job],
    power = 28 + instruments[sensor][1] + (dish ? 26 : 8),
    cost = 24 + instruments[sensor][2] + 10 * wings + (dish ? 22 : 6);
  $('brief').textContent = task + ' Quota richiesta da ' + lo + ' a ' + hi + ' km.';
  $('altitude').textContent = altitude + ' km';
  let tests = [
    [sensor === need, 'Strumento', sensor === need ? 'adatto' : 'da cambiare'],
    [dish >= link, 'Antenna', dish >= link ? 'adatta' : 'capacità insufficiente'],
    [altitude >= lo && altitude <= hi, 'Quota', altitude + ' km'],
    [power <= wings * 70, 'Potenza richiesta', power + ' / ' + wings * 70 + ' W'],
    [cost <= budget, 'Costo', cost + ' / ' + budget + ' cr']
  ];
  let count = tests.filter(x => x[0]).length;
  let advice =
    count === 5
      ? 'Il satellite rispetta la commessa. Puoi ridurre il costo mantenendo tutti i requisiti?'
      : power > wings * 70
        ? 'Mancano ' + (power - wings * 70) + ' W. Aggiungi pannelli o scegli un componente che consumi meno.'
        : cost > budget
          ? 'Superi il budget di ' +
            (cost - budget) +
            ' crediti. Controlla se puoi ridurre pannelli o antenna.'
          : sensor !== need
            ? 'Scegli lo strumento in base a ciò che devi osservare.'
            : dish < link
              ? 'Aumenta la capacità di trasmissione.'
              : 'Verifica la fascia di quota richiesta.';
  $('results').innerHTML =
    '<small>' +
    (count === 5 ? 'MISSIONE COMPATIBILE' : count + ' / 5 REQUISITI RISPETTATI') +
    '</small><p>' +
    advice +
    '</p>' +
    tests
      .map(
        ([ok, key, value]) =>
          '<div class="row metric"><span class="' +
          (ok ? 'good' : 'warn') +
          '">' +
          (ok ? '✓ ' : '× ') +
          key +
          '</span>' +
          value +
          '</div>'
      )
      .join('') +
    '<sub>Periodo orbitale · ' +
    duration(tau * Math.sqrt((R + altitude) ** 3 / M)) +
    '</sub>';
  if (!rebuild) return;
  clean(satCraft);
  box(satCraft, 1.36, 1.22, 1.15, 0, 0, 0, brass);
  for (let k of [-1, 1]) {
    box(satCraft, 1.44, 0.075, 1.21, 0, k * 0.61, 0, steel);
    for (let f of [-1, 1]) box(satCraft, 0.055, 1.22, 0.055, k * 0.68, 0, f * 0.58, ivory);
    box(satCraft, 0.52, 0.085, 0.11, k * 0.88, 0, 0, steel);
    for (let j = 0; j < wings; j++) {
      let x = k * (1.59 + j * 1.07);
      box(satCraft, 1.055, 1.72, 0.055, x, 0, 0, steel);
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 5; c++)
          box(
            satCraft,
            0.186,
            0.194,
            0.024,
            x + (c - 2) * 0.2,
            (r - 3.5) * 0.208,
            0.033,
            (c + r) % 3 ? blue : 0x1d4588
          );
      box(satCraft, 0.023, 1.72, 0.02, x, 0, 0.053, brass);
    }
  }
  for (let i = 0; i < 6; i++) box(satCraft, 0.16, 0.13, 0.06, (i - 2.5) * 0.195, 0.45, 0.6, ink);
  let optics = group(satCraft, 0, -0.08, 0.59);
  optics.rotation.x = pi / 2;
  if (sensor !== 2) {
    drum(optics, 0.38, 0.38, 0.52, 0.26, ink);
    drum(optics, 0.39, 0.39, 0.07, 0.53, sensor ? brass : steel);
    drum(optics, 0.32, 0.32, 0.035, 0.58, sensor ? 0xc66833 : 0x3388c8);
    drum(optics, 0.24, 0.24, 0.025, 0.61, 0x0b2539);
  } else {
    box(optics, 1.25, 0.1, 0.76, 0, 0.26, 0, steel);
    for (let n = 0; n < 12; n++) box(optics, 0.065, 0.03, 0.69, (n - 5.5) * 0.096, 0.33, 0, brass);
  }
  if (dish) {
    let dishRoot = group(satCraft, 0, 0.87, 0);
    dishRoot.rotation.x = 0.72;
    drum(dishRoot, 0.09, 0.09, 0.5, -0.17, steel);
    piece(dishRoot, new T.SphereGeometry(0.83, 64, 26, 0, tau, pi - 0.94, 0.94), ivory, 0, 0.83, 0);
    for (let n = 0; n < 3; n++)
      strut(dishRoot, pos((tau * n) / 3, 0.65).add(new V(0, 0.32, 0)), new V(0, 0.73, 0), 0.014, ink);
    ball3(dishRoot, 0, 0.73, 0, 0.072, brass);
  } else {
    drum(satCraft, 0.035, 0.035, 0.8, 1, steel);
    ball3(satCraft, 0, 1.4, 0, 0.068, ivory);
  }
  dirty = true;
}
registra({
  id: 'satelliti',
  numero: 11,
  famiglia: 'tecnologia',
  scena: 'officina',
  titolo: 'Satelliti',
  posto: 2,
  domanda: 'Progetta un satellite per osservare la Terra.',
  immagine: 17,
  gruppo: satCraft,
  pannello: satPanel,
  apri() {
    job = 0;
    sensor = 0;
    dish = 0;
    wings = 1;
    altitude = 500;
    $('bar').max = 360;
    design();
  },
  vista: () => ({ az: 0.48, el: 0.28 }),
  durata: 16,
  campo: (w, h) => Math.max(2.43, ((1.48 + 1.07 * wings) * h) / w),
  disegna() {
    satCraft.rotation.y = (t * pi) / 180;
    $('clock').textContent = fmt(t, 0) + '°';
    $('caption').textContent = orders[job][0] + ' · ' + instruments[sensor][0];
  }
});
