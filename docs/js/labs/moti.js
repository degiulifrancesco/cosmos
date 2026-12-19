// Laboratorio · Moti terrestri (Conoscenza 07)
// Rotazione e rivoluzione con velocità angolari regolabili; precessione dell'asse.
const YEAR = 365.256,
  baseSpin = 1 + 1 / YEAR;
let spinRate = 1,
  orbitRate = 1,
  periodView = 'day',
  fixed = false;
function movementPanel() {
  return `<p>Segui il polo nord e confronta giugno e dicembre.</p>
<div class="card"><label>Rotazione <output id="omega"></output><input id="rotor" type="range" min="0" max="3" value="1" step=".01" oninput="fixed=false;spinRate=+this.value;resetMotion()"></label><label>Rivoluzione <output id="orbitrate"></output><input id="revolve" type="range" min=".25" max="4" value="1" step=".05" oninput="orbitRate=+this.value;resetMotion()"></label><div class="row"><button onclick="fixed=false;spinRate=orbitRate=1;resetMotion()">Oggi</button><button onclick="fixed=true;resetMotion()">Sincrona</button></div></div>
<label id="slowLabel"><input type="checkbox" checked onchange="slow=this.checked;dirty=true"> Rallenta la rotazione nella vista annuale</label><div class="row"><button id="day" onclick="periodView='day';resetMotion()">Un giorno</button><button id="yr" onclick="periodView='yr';resetMotion()">Un anno</button></div><div id="times"></div>
<details open><summary>Prova a raddoppiare la velocità</summary><p>Porta la rotazione a 2×. Il giorno solare dura quasi 12 ore. Poi ripristina i valori e raddoppia la rivoluzione. L’anno si dimezza, il giorno solare cambia di poco.</p></details><details><summary>Il modello e i suoi limiti</summary><p>Orbita circolare e asse inclinato. Il punto indica un osservatore all’equatore. La vista annuale rallentata mostra 5 rotazioni rispetto alle stelle per anno ai valori iniziali. I numeri mantengono le durate calcolate. In modalità sincrona l’asse torna verticale per isolare il fenomeno. Il dì e la notte durano la metà del giorno solare, salvo sincronismo. Per isolare i due effetti puoi variare liberamente le velocità angolari. Con la stessa massa del Sole e la stessa distanza, una velocità orbitale diversa non manterrebbe l’orbita circolare.</p><p>Il giorno solare è l’inverso della differenza assoluta tra giri di rotazione e rivoluzione per unità di tempo. La velocità di lettura in basso cambia solo la durata della riproduzione.</p></details>`;
}
function spanDays(n) {
  if (n < 2) return duration(n * 86400);
  return fmt(n, 2) + ' giorni';
}
function resetMotion() {
  if (fixed) spinRate = orbitRate / YEAR / baseSpin;
  let rel = spinRate * baseSpin - orbitRate / YEAR,
    year = YEAR / orbitRate,
    solarDay = fixed ? Infinity : 1 / Math.abs(rel);
  if (fixed) periodView = 'yr';
  $('slowLabel').hidden = fixed || periodView !== 'yr';
  $('rotor').value = spinRate;
  $('revolve').value = orbitRate;
  $('omega').textContent = fmt(spinRate, 5) + '×';
  $('orbitrate').textContent = fmt(orbitRate, 2) + '×';
  $('times').innerHTML =
    '<article>Giorno solare medio<br><span>' +
    (fixed ? 'Nessun ciclo dì–notte' : spanDays(solarDay)) +
    '</span><sub>' +
    (fixed
      ? 'La stessa faccia resta illuminata'
      : 'All’equatore, in media · ' + spanDays(solarDay / 2) + ' ciascuno') +
    '</sub></article><article>Anno<br><span>' +
    fmt(year, 2) +
    ' giorni da 24 h</span><sub>' +
    fmt(fixed ? 0 : year / solarDay, 2) +
    ' cicli solari per orbita</sub></article><article>Rotazione rispetto alle stelle<br><span>' +
    (spinRate ? spanDays(1 / (spinRate * baseSpin)) : 'Ferma') +
    '</span></article>';
  $('day').disabled = fixed;
  $('day').className = periodView === 'day' ? 'active' : '';
  $('yr').className = periodView === 'yr' ? 'active' : '';
  $('bar').max = periodView === 'yr' ? year : solarDay;
  start();
}
let point = dot('#99ffef'),
  meridian = ring(1.013, '#c7fff0');
meridian.rotation.x = pi / 2;
let prec = false; // vista della precessione
let pole = new T.Group();
scene.add(pole);
let cone = new T.Mesh(
  new T.ConeGeometry(1.63 * Math.sin(0.4091), 1.63 * Math.cos(0.4091), 80, 1, true),
  new T.MeshBasicMaterial({
    color: 0x79c4fe,
    transparent: true,
    opacity: 0.115,
    side: T.DoubleSide,
    depthWrite: false
  })
);
cone.rotation.z = pi;
cone.position.y = (1.63 * Math.cos(0.4091)) / 2;
pole.add(cone);
let collar = ring(1.63 * Math.sin(0.4091), '#a2dbff');
collar.position.y = 2 * cone.position.y;
pole.add(collar);
pole.add(line([new V(0, -1.7, 0), new V(0, 1.9, 0)], '#a5c4db', 0.55));
let spine = new T.Group();
scene.add(spine);
let rod = new T.Mesh(
  new T.CylinderGeometry(0.006, 0.006, 3.26, 12),
  new T.MeshBasicMaterial({ color: 0xe6ffff })
);
spine.add(rod);
let north = dot('#9effea');
north.position.y = 1.63;
north.scale.setScalar(0.032);
spine.add(north);
function precessView(b) {
  prec = b;
  $('daily').hidden = b;
  $('pre').hidden = !b;
  $('regular').classList.toggle('active', !b);
  $('wobble').classList.toggle('active', b);
  home();
  if (b) {
    start();
    $('bar').max = 25772;
  } else resetMotion();
}
function moveTabs() {
  return `<div class="row"><button id="regular" class="active" onclick="precessView(false)">Rotazione e orbita</button><button id="wobble" onclick="precessView(true)">Precessione</button></div><div id="pre" hidden><p>Osserva il polo nord. La punta dell’asse descrive un cerchio attorno alla perpendicolare al piano dell’orbita.</p><div class="card"><small>CICLO IDEALE</small><h2>25.772 anni</h2><p>Inclinazione mantenuta a 23,44°</p><div class="row"><button onclick="seek(0)">Inizio</button><button onclick="seek(12886)">Mezzo ciclo</button></div></div><details open><summary>Che cosa fa cambiare direzione all’asse?</summary><p>La Terra è leggermente rigonfia all’equatore. L’attrazione della Luna e del Sole sul rigonfiamento esercita una coppia che modifica lentamente la direzione dell’asse, come in una trottola.</p><p>Cambia la stella che indica il nord celeste. Qui isoliamo la precessione assiale e omettiamo rotazione giornaliera, nutazione e variazioni dell’inclinazione.</p></details><a href="https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/" target="_blank" rel="noopener">NASA · Cicli della Terra ↗</a></div><div id="daily"><sub>Sole e Terra ingranditi. L’asse mantiene la direzione durante la rivoluzione.</sub>${movementPanel()}</div>`;
}
worldGroup.add(meridian, point, spine);
const travel = new T.Group();
scene.add(travel);
const annualRing = ring(4.35, '#84bebf');
travel.add(annualRing);
let mainStar = star.clone();
mainStar.scale.setScalar(0.78);
travel.add(mainStar);
let glowCanvas = document.createElement('canvas');
glowCanvas.height = glowCanvas.width = 256;
let gl = glowCanvas.getContext('2d'),
  haloFill = gl.createRadialGradient(128, 128, 20, 128, 128, 128);
[
  [0, '#fffae5'],
  [0.24, '#ffac4fbb'],
  [0.44, '#ff812337'],
  [1, '#ff700000']
].forEach(([p, c]) => haloFill.addColorStop(p, c));
gl.fillStyle = haloFill;
gl.fillRect(0, 0, 256, 256);
let aura = new T.Sprite(
  new T.SpriteMaterial({
    map: new T.CanvasTexture(glowCanvas),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending
  })
);
aura.scale.setScalar(4.6);
travel.add(aura);
let orbitMarkers = [];
for (let j = 0; j < 4; j++) {
  let o = dot('#a3e6dc');
  o.position.copy(pos(pi / 2 + (j * pi) / 2, 4.35));
  o.scale.setScalar(0.048);
  orbitMarkers.push(o);
  travel.add(o);
}
let movingLine = line([new V(0.85, 0, 0), new V(3.32, 0, 0)], '#fff0c8', 0.52);
travel.add(movingLine);
let slow = true;
inScenaTerra(point, meridian, pole, spine, travel);
function motionDraw() {
  let a = (t * tau * orbitRate) / YEAR,
    annual = periodView === 'yr',
    reduced = annual && slow && !fixed,
    r = reduced ? (a * 5 * spinRate) / orbitRate : t * tau * spinRate * baseSpin;
  let b = fixed ? 0 : (23.44 * pi) / 180;
  worldGroup.position.copy(pos(pi / 2 + a, 4.35));
  worldGroup.rotation.z = b;
  sun.target = worldGroup;
  sun.position.set(0, 0, 0);
  movingLine.rotation.y = a;
  earth.rotation.y = r + pi - pi / 12;
  point.position.copy(pos(r - pi / 2, 1.016));
  point.scale.setScalar(0.042);
  meridian.rotation.order = 'YXZ';
  meridian.rotation.y = r;
  eq.visible = true;
  let n = new V(0, 1.63, 0).applyAxisAngle(new V(0, 0, 1), b).add(worldGroup.position);
  let labels = [
    [n, 'N', -7, '#a9ffed'],
    [new V(0, -1.03, 0), 'Sole', 14]
  ];
  orbitMarkers.forEach((m, j) => {
    if (m.position.distanceTo(worldGroup.position) > 1.65)
      labels.push([m.position, ['Giugno', 'Settembre', 'Dicembre', 'Marzo'][j], j === 1 ? -9 : 16]);
  });
  sceneText(labels);
  $('clock').textContent = t < 2 ? duration(t * 86400) : fmt(t, 2) + ' g';
  $('caption').textContent =
    (fixed ? 'Asse verticale · Sincronismo' : 'Asse inclinato di 23,44°') +
    ' · ' +
    (reduced ? 'Rotazione rallentata' : 'Tempi proporzionali');
}
registra({
  id: 'moti',
  numero: 6,
  menu: 'Moti terrestri',
  ordine: 0,
  titolo: 'Moti terrestri',
  texture: ['terra', 'sole'],
  pannello: moveTabs,
  prepara() {
    prec = false;
  },
  apri() {
    fixed = false;
    spinRate = orbitRate = 1;
    periodView = 'yr';
    slow = true;
    resetMotion();
  },
  elevazione: () => (prec ? 0.32 : 0.48),
  campo: (w, h) => (prec ? 2.08 : Math.max(4.05, (6.37 * h) / w)),
  azimut: () => (prec ? 0 : -0.21),
  parametri: {
    vista: x => precessView(x === 'precessione'),
    periodo: x => {
      if (prec || fixed) return;
      periodView = x === 'giorno' ? 'day' : 'yr';
      resetMotion();
    }
  },
  stato: () => (prec ? { vista: 'precessione' } : periodView === 'day' ? { periodo: 'giorno' } : {}),
  disegna() {
    earth.visible = spine.visible = true;
    spine.rotation.set(0, 0, 0);
    if (prec) {
      pole.visible = true;
      let a = (-tau * t) / 25772;
      earth.rotation.set(0, -1.84, 0);
      let q = new T.Quaternion()
        .setFromAxisAngle(new V(0, 1, 0), a)
        .multiply(new T.Quaternion().setFromAxisAngle(new V(0, 0, 1), -0.4091))
        .multiply(new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), -a));
      earth.quaternion.premultiply(q);
      spine.quaternion.copy(q);
      eq.quaternion.copy(q);
      eq.visible = true;
      $('clock').textContent = fmt(t, 0) + ' anni';
      $('caption').textContent = 'Precessione assiale · Tempo accelerato';
    } else {
      travel.visible = point.visible = meridian.visible = true;
      $('annotations').hidden = false;
      motionDraw();
    }
  }
});
