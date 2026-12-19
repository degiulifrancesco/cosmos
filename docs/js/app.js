const $ = id => document.getElementById(id),
  T = THREE,
  pi = Math.PI,
  tau = 2 * pi,
  D = 86164,
  R = 6378,
  M = 398600,
  rGeo = Math.cbrt(M * (D / tau) ** 2),
  rs = [rGeo, 26578, 6778],
  P = rs.map(r => tau * Math.sqrt(r ** 3 / M)),
  colors = ['#88f2d5', '#8ebdff', '#d7afff'],
  V = T.Vector3,
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500),
  web = new T.WebGLRenderer({ canvas: $('view'), antialias: true, alpha: true }),
  loader = new T.TextureLoader();
const fmt = (n, d = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: d }),
  duration = s =>
    Math.floor(Math.round(s / 60) / 60) + ' h ' + String(Math.round(s / 60) % 60).padStart(2, '0') + ' min';
let dirty = true,
  mode = 0,
  t = 0,
  run = false,
  lock = false,
  scale = false,
  z = 1,
  az = 0,
  el = 0.62,
  tilt = 23.44,
  v = 7,
  track = [],
  impact = false,
  maxR = 1,
  drag,
  near = false;
function tex(src) {
  let x = loader.load(src, () => (dirty = true));
  x.colorSpace = T.SRGBColorSpace;
  return x;
}
function globe(r, map) {
  let o = new T.Mesh(
    new T.SphereGeometry(r, 96, 64),
    new T.MeshPhongMaterial({ map: tex(map), shininess: 7, specular: 0x151515 })
  );
  scene.add(o);
  return o;
}
let earth = globe(1, 'assets/texture/terra.jpg'),
  moon = globe(1737 / R, 'assets/texture/luna.jpg'),
  cloud = globe(1.007, 'assets/texture/nuvole.png');
cloud.material.transparent = true;
cloud.material.opacity = 0.51;
cloud.material.depthWrite = false;
earth.add(cloud);
let glow = new T.Mesh(
  new T.SphereGeometry(1.033, 96, 64),
  new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 n;void main(){gl_FragColor=vec4(.22,.62,1.,.75*pow(abs(n.z),2.));}'
  })
);
earth.add(glow);
let sun = new T.DirectionalLight(0xfff9f0, 3.8),
  ambient = new T.AmbientLight(0xbfdcff, 0.38);
scene.add(sun, ambient);
let stars = [];
let field = document.createElement('canvas');
field.width = 1700;
field.height = 1100;
let bg = field.getContext('2d');
for (let i = 0; i < 1950; i++) {
  let x = Math.random() * 1700,
    y = Math.random() * 1100;
  bg.fillStyle = 'rgba(185,221,255,' + (0.12 + Math.random() * 0.61) + ')';
  bg.beginPath();
  bg.arc(x, y, 0.23 + Math.random() ** 4 * 1.1, 0, tau);
  bg.fill();
}
$('stage').style.background = 'url(' + field.toDataURL() + ') center / cover';
for (let i = 0; i < 4700; i++) stars.push(new V().randomDirection().multiplyScalar(180));
scene.add(
  new T.Points(
    new T.BufferGeometry().setFromPoints(stars),
    new T.PointsMaterial({
      color: 0xbad6ff,
      size: 1.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.65
    })
  )
);
const pos = (a, r) => new V(Math.sin(a) * r, 0, Math.cos(a) * r);
function line(points, c, opacity = 1) {
  let l = new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color: c, transparent: true, opacity })
  );
  scene.add(l);
  return l;
}
function ring(r, c) {
  return line(
    Array.from({ length: 361 }, (_, i) => pos((i * pi) / 180, r)),
    c,
    0.72
  );
}
function dot(c) {
  let o = new T.Mesh(new T.SphereGeometry(1, 20, 16), new T.MeshBasicMaterial({ color: c }));
  scene.add(o);
  return o;
}
let rings = rs.map((r, i) => ring(r / R, colors[i])),
  dots = colors.map(dot),
  anchor = dot('#ffffff'),
  link = line([pos(0, 1), pos(0, rGeo / R)], colors[0]),
  axis = line([new V(0, -1.225, 0), new V(0, 1.225, 0)], '#d9faff'),
  eq = ring(1.008, '#86dddc'),
  path = line([], colors[0]),
  lunar = ring(1, '#93b7d9');
const escapeV = Math.sqrt((2 * M) / 6778),
  lightMap = tex('assets/texture/luci-notturne.png');
let rays = true,
  spin = true,
  offset = 0;
earth.material.onBeforeCompile = shader => {
  shader.uniforms.cities = { value: lightMap };
  shader.fragmentShader =
    'uniform sampler2D cities;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float day=dot(normal,directionalLights[0].direction);
 float edge=pow(1.-max(0.,dot(normal,vec3(0.,0.,1.))),3.);
 vec3 city=texture2D(cities,vMapUv).rgb;
 outgoingLight=outgoingLight*mix(.09,1.,smoothstep(-.09,.12,day))*vec3(1.08,1.14,1.29)+city.r*vec3(4.,2.15,.85)*(1.-smoothstep(-.34,.04,day))+edge*vec3(.06,.32,.88)*smoothstep(-.65,.18,day);
 #include <opaque_fragment>`
    );
};
glow.material.fragmentShader =
  'varying vec3 n;void main(){gl_FragColor=vec4(.19,.57,1.,.88*smoothstep(.04,.26,abs(n.z)));}';
cloud.material.opacity = 0.68;
let beamGroup = new T.Group();
scene.add(beamGroup);
for (let i = -5; i <= 5; i++) {
  let y = i * 0.18,
    end = -Math.sqrt(1 - y * y),
    g = new T.BufferGeometry().setFromPoints([new V(-5, y, 0), new V(end, y, 0)]);
  beamGroup.add(
    new T.Line(
      g,
      new T.LineBasicMaterial({ color: 0xffe6bb, transparent: true, opacity: i === 0 ? 0.98 : 0.78 })
    )
  );
  let head = new T.Mesh(new T.ConeGeometry(0.018, 0.087, 12), new T.MeshBasicMaterial({ color: 0xffefd7 }));
  head.rotation.z = -pi / 2;
  head.position.set(end - 0.16, y, 0);
  beamGroup.add(head);
  let hit = dot('#fff4cd');
  beamGroup.add(hit);
  hit.scale.setScalar(0.009);
  hit.position.set(end, y, 0);
}
let phaseScene = new T.Scene(),
  phaseBody = new T.Mesh(
    moon.geometry,
    new T.MeshPhongMaterial({ map: moon.material.map, shininess: 0, specular: 0x000000 })
  ),
  phaseLight = new T.DirectionalLight(0xfffaf4, 4.2),
  phaseCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
phaseBody.scale.setScalar(R / 1737);
phaseBody.rotation.y = -pi / 2;
phaseCam.position.z = 3;
phaseScene.add(phaseBody, phaseLight, new T.AmbientLight(0x9caecc, 0.18));
function showPhase(s, c) {
  phaseLight.position.set(s, 0, -c);
  let d = Math.min(270, cv.width, cv.height);
  web.setViewport(0, 0, d / web.getPixelRatio(), d / web.getPixelRatio());
  web.render(phaseScene, phaseCam);
  let g = $('phase').getContext('2d');
  g.clearRect(0, 0, 270, 270);
  g.drawImage(cv, 0, cv.height - d, d, d, 0, 0, 270, 270);
  web.setViewport(0, 0, cv.clientWidth, cv.clientHeight);
}

function launch(u) {
  v = u;
  $('vel').value = u;
  $('speed').textContent = fmt(u, 4) + ' km/s';
  let x = 0,
    y = 6778,
    a = u,
    b = 0;
  track = [];
  impact = false;
  maxR = 1;
  for (let k = 0; k < 20000; k++) {
    let r = Math.hypot(x, y);
    track.push(new V(x / R, 0, y / R));
    maxR = Math.max(maxR, r / R);
    if (maxR > 9) break;
    if (r <= R) {
      impact = true;
      break;
    }
    if (k > 2 && x >= 0 && track[k - 1].x < 0) break;
    let f = -M / r ** 3;
    a += f * x;
    b += f * y;
    x += 2 * a;
    y += 2 * b;
    f = -M / Math.hypot(x, y) ** 3;
    a += f * x;
    b += f * y;
  }
  path.geometry.dispose();
  path.geometry = new T.BufferGeometry().setFromPoints(track);
  $('bar').max = (track.length - 1) * 2;
  start();
}
const AU = 149597870.7,
  EE = 0.01671;
function kepler(m, e) {
  let u = m;
  for (let j = 0; j < 7; j++) u -= (u - e * Math.sin(u) - m) / (1 - e * Math.cos(u));
  return u;
}
function earthOrbit(day) {
  let E = kepler(((day - 196) * tau) / 365, EE);
  return {
    angle: Math.atan2(Math.sqrt(1 - EE * EE) * Math.sin(E), Math.cos(E) - EE),
    distance: 149.598 * (1 - EE * Math.cos(E))
  };
}
function season(day) {
  return (earthOrbit(day).angle - earthOrbit(0).angle + tau) % tau;
}
function jumpSeason(n) {
  let low = 0,
    high = 365;
  for (let j = 0; j < 35; j++) {
    let d = (low + high) / 2;
    if (season(d) < (n * pi) / 2) low = d;
    else high = d;
  }
  seek(low);
}
function mapYear(q) {
  let g = $('year').getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 186, 186);
  g.translate(93, 93);
  let big = $('exag').checked,
    e = big ? 0.58 : EE,
    A = 63,
    B = A * Math.sqrt(1 - e * e),
    f = -A * e;
  function disc(x, y, r, color) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = color;
    g.fill();
  }
  g.strokeStyle = '#a1bedb';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(0, 0, A, B, 0, 0, tau);
  g.stroke();
  let a = earthOrbit(t).angle,
    r = (A * (1 - e * e)) / (1 + e * Math.cos(a)),
    x = f - r * Math.cos(a),
    y = r * Math.sin(a);
  g.beginPath();
  g.moveTo(f, 0);
  g.lineTo(x, y);
  g.strokeStyle = '#ffdea2';
  g.stroke();
  g.shadowColor = '#ff9743';
  g.shadowBlur = 23;
  disc(f, 0, 6, '#ffdea2');
  g.shadowBlur = 0;
  disc(x, y, 7, '#93e7ea');
  disc(x + 1, y, 4.7, '#2478c1');
  g.textAlign = 'center';
  g.fillStyle = '#cee4ff';
  g.font = '12px Plex';
  g.fillText(big ? 'Ellisse accentuata' : 'Forma reale', 0, -74);
  g.fillText('Sole', f, 18);
  g.fillText(fmt(earthOrbit(t).distance, 1) + ' mln km', 0, 80);
}
let sync = true,
  locked = true;
const syncGroup = new T.Group();
scene.add(syncGroup);
const halfBall = new T.Mesh(
  new T.SphereGeometry(0.55, 72, 48),
  new T.MeshPhongMaterial({ map: moon.material.map, shininess: 0, specular: 0x000000 })
);
syncGroup.add(halfBall);
let pin = dot('#b2fff1');
halfBall.add(pin);
pin.position.x = 0.55;
pin.scale.setScalar(0.082);
let guide = line([new V(-1.85, 0, 0), new V(-0.1, 0, 0)], '#fffdf1');
halfBall.add(guide);
guide.geometry.setFromPoints([new V(0.55, 0, 0), new V(1.23, 0, 0)]);
let rim = new T.Mesh(
  new T.SphereGeometry(0.558, 72, 48),
  new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    fragmentShader: 'void main(){gl_FragColor=vec4(.55,.65,.76,.38);}',
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
  })
);
halfBall.add(rim);
let ref = line([new V(), new V(3.35, 0, 0)], '#85a9bc', 0.8);
syncGroup.add(ref);
function lunarTab(b) {
  sync = b;
  start();
  home();
  $('bar').max = b ? 27.3217 : 29.53;
  if (!b) seek(29.53 / 4);
  $('phases').hidden = b;
  $('spinMoon').hidden = !b;
  $('sy').className = b ? 'active' : '';
  $('ph').className = b ? '' : 'active';
}
function syncDraw() {
  let a = (t * tau) / 27.3217;
  earth.rotation.y = t * tau * 1.00274 - 1.6;
  sun.position.set(-Math.cos((a * 27.3217) / YEAR), 0.045, Math.sin((a * 27.3217) / YEAR));
  ambient.intensity = 0.042;
  lunar.scale.setScalar(3.35);
  halfBall.position.copy(pos(pi / 2 + a, 3.35));
  halfBall.rotation.y = pi + (locked ? a : 0);
  ref.rotation.y = a;
  $('yes').className = locked ? 'active' : '';
  $('no').className = locked ? '' : 'active';
  $('rotation').textContent = fmt(locked ? (a * 180) / pi : 0, 0) + '°';
  $('revolution').textContent = fmt((a * 180) / pi, 0) + '°';
  $('seen').textContent = fmt(locked ? 0 : (Math.acos(Math.cos(a)) * 180) / pi, 0) + '°';
  $('clock').textContent = fmt(t, 2) + ' g';
  $('caption').textContent = 'Vista dal nord · Luna ingrandita';
}
const moonIntro = `<div class="row"><button id="sy" onclick="lunarTab(true)">Moto sincrono</button><button id="ph" onclick="lunarTab(false)">Fasi</button></div><div id="spinMoon"><p>Segui il punto chiaro, fissato sulla Luna. La linea indica la direzione verso cui è orientato. Dove punta dopo mezzo giro?</p><div class="row"><button id="yes" onclick="locked=true;dirty=true">Sincrona</button><button id="no" onclick="locked=false;dirty=true">Senza rotazione</button></div><div class="card"><article class="row">Rivoluzione <span id="revolution"></span></article><article class="row">Rotazione <span id="rotation"></span></article><article>Angolo tra riferimento e Terra <span id="seen"></span></article></div><p class="row"><button onclick="seek(0)">Inizio</button><button onclick="seek(27.3217/4)">¼ giro</button><button onclick="seek(27.3217/2)">½ giro</button></p><details open><summary>La stessa faccia</summary><p>Un giro su se stessa e un giro intorno alla Terra durano entrambi circa 27,3 giorni rispetto alle stelle. A metà orbita cambia modalità. Se la Luna non ruotasse vedremmo la faccia opposta.</p><p>La faccia rivolta verso la Terra può essere in ombra. Il riferimento rimane visibile anche al buio. Il modello trascura le piccole oscillazioni apparenti dette librazioni.</p></details></div><div id="phases">`;
let lessons = [
  `<details><summary>Perché il satellite resta fermo?</summary><p>Resta sullo stesso meridiano perché percorre un’orbita circolare nel piano equatoriale, verso est, in un giorno siderale. Se il piano fosse inclinato, lo vedresti spostarsi anche verso nord e sud.</p><button onclick="frameOf(true);seek(D/4)">Osserva dopo 6 ore circa</button><p>Passa alla vista dallo spazio. Anche il satellite verde si è spostato di un quarto di giro.</p></details><details><summary>Più alto significa più veloce?</summary><p>Su orbite circolari più alte il satellite percorre una distanza maggiore a velocità minore. Confronta il numero di giri nel tempo necessario al satellite verde per completarne uno.</p><button onclick="seek(D)">Confronta un giorno siderale</button><p>A 400 km il periodo è circa 93 minuti, a 20.200 km quasi 12 ore. Per il calcolo si usa il raggio dal centro della Terra, sommando la quota al raggio terrestre.</p></details>`,
  `<details><summary>Si può cadere senza toccare terra?</summary><p>Inizia da fermo. Poi prova 7 km/s e infine la velocità circolare. La gravità devia continuamente il moto. Se la velocità è sufficiente la Terra si incurva sotto il satellite tanto quanto il satellite cade.</p><div class="row"><button onclick="launch(7)">7 km/s</button><button onclick="launch(Math.sqrt(M/6778))">7,669 km/s</button></div></details><details><summary>Quando si riesce a fuggire?</summary><p>Confronta due lanci molto vicini alla soglia. A 10,84 km/s il corpo torna, anche se il primo tratto sembra aperto. A 10,85 km/s si allontana senza tornare nel modello ideale.</p><div class="row"><button onclick="launch(10.84)">10,84 km/s</button><button onclick="launch(10.85)">10,85 km/s</button></div><p>Alla stessa quota la velocità di fuga vale √2 volte quella circolare. Alla soglia la traiettoria è parabolica, oltre è iperbolica. La simulazione mostra al massimo nove raggi terrestri e trascura atmosfera, Luna e Sole.</p></details>`
];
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
let star = new T.Mesh(sphere, new T.MeshBasicMaterial({ map: tex('assets/texture/sole.jpg') }));
solar.add(star);
let bulb = new T.PointLight(0xfff8eb, 3.4, 0, 0);
solar.add(bulb);
let paths = [],
  worlds = [],
  marks = [],
  maps = [
    'assets/texture/mercurio.jpg',
    'assets/texture/venere.jpg',
    '',
    'assets/texture/marte.jpg',
    'assets/texture/giove.jpg',
    'assets/texture/saturno.jpg',
    'assets/texture/urano.jpg',
    'assets/texture/nettuno.jpg'
  ];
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
  return `<div class="row"><select id="scaleMode" onchange="sc=+this.value;home();reOrbit()"><option value="0">Scala didattica</option><option value="1">Distanze reali</option><option value="2">Scala reale</option></select><select id="planet" onchange="choose(+this.value)">${bodies.map((b, i) => '<option value="' + i + '">' + b[0] + '</option>').join('')}</select></div><details><summary>Confronta le otto ellissi</summary><p>Se l’asse maggiore fosse lungo 1 m, di quanto sarebbe più corto l’asse minore? Seleziona un pianeta per confrontarlo.</p><div class="ellipses">${bodies.map((b, i) => '<button onclick="choose(' + i + ')"><span>' + b[0] + '</span><span>' + fmt(1000 * (1 - Math.sqrt(1 - b[2] * b[2])), 3) + ' mm</span></button>').join('')}</div><p>Il Sole è in un fuoco. La distanza dal centro al fuoco è pari al semiasse maggiore moltiplicato per l’eccentricità.</p><a target="_blank" rel="noopener" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL · Elementi orbitali ↗</a></details><div id="read" class="card"></div><p><button onclick="closePlanet=!closePlanet;home();this.textContent=closePlanet?'Torna alle orbite':'Avvicinati al pianeta'">Avvicinati al pianeta</button></p><label>Intervallo <select onchange="$('bar').max=this.value;start()"><option value="365.256">1 anno</option><option value="4332.6">Anno di Giove</option><option value="60190">Anno di Nettuno</option></select></label><div id="facts"></div><details><summary>Come leggere le scale</summary><p>Orbite ellittiche sullo stesso piano, senza rotazione assiale, con valori medi e riferimento iniziale J2000. In didattica le distanze sono compresse e i corpi ingranditi. In distanze reali restano ingranditi i corpi. In scala reale anche i diametri sono proporzionali e i pianeti si individuano dalle etichette.</p></details>`.replace(
    'Orb ita',
    'Orbita'
  );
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
let inside = new T.Group(),
  layer = 1,
  wide = false,
  opening = 84;
scene.add(inside);
const layers = [
  [
    'Crosta',
    '#eed1a1',
    '5–70 km di spessore',
    'Roccia solida. La crosta oceanica è in genere più sottile di quella continentale. Nel modello uniforme usiamo 35 km.'
  ],
  [
    'Mantello',
    '#9f3f23',
    'Fino a circa 2.900 km',
    'Rocce in gran parte solide, capaci di deformarsi lentamente. Il trasporto di calore contribuisce al moto delle placche.'
  ],
  [
    'Nucleo esterno',
    '#ff982e',
    'Circa 2.900–5.150 km',
    'Ferro e nichel liquidi. I moti del metallo conduttore alimentano il campo magnetico terrestre.'
  ],
  [
    'Nucleo interno',
    '#fff0ad',
    'Circa 5.150–6.371 km',
    'Ferro prevalentemente solido. La pressione elevatissima lo mantiene solido nonostante l’alta temperatura.'
  ]
];
function innerPanel() {
  return `<label>Apertura della sezione　<output id="opening"></output><input aria-label="Sezione" type="range" min="0" max="180" value="84" oninput="opening=+this.value;cut()"></label><label><input type="checkbox" onchange="wide=this.checked;cut()"> Ingrandisci la crosta</label><div class="layers">${layers.map((l, i) => '<button onclick="layer=' + i + ';cut()"><span style="color:' + l[1] + '">●</span>　' + l[0] + '</button>').join('')}</div><div class="card" id="rock"></div><details><summary>Come conosciamo l’interno?</summary><p>Studiamo come le onde sismiche attraversano il pianeta. Le onde S non si propagano nei liquidi. La loro assenza oltre il nucleo esterno è un indizio del suo stato liquido.</p></details>`;
}
function cut() {
  while (inside.children.length) {
    let o = inside.children[0];
    o.geometry.dispose();
    o.material.dispose();
    inside.remove(o);
  }
  let a = (opening * pi) / 360,
    lo = pi / 2 + a,
    bounds = [1, wide ? 0.945 : 6336 / 6371, 3480 / 6371, 1221 / 6371, 0];
  let shell = new T.SphereGeometry(1, 144, 90, lo, tau - 2 * a);
  let uv = shell.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (1 - a / pi) + lo / tau + 0.25);
  earth.material.map.wrapS = T.RepeatWrapping;
  earth.material.map.needsUpdate = true;
  inside.add(new T.Mesh(shell, new T.MeshPhongMaterial({ map: earth.material.map, side: T.DoubleSide })));
  layers.forEach((l, i) => {
    for (let side of [-1, 1]) {
      let g = new T.RingGeometry(bounds[i + 1], bounds[i], 100, 1, -pi / 2, pi);
      let mat = new T.MeshBasicMaterial({ color: l[1], side: T.DoubleSide });
      mat.onBeforeCompile = s => {
        s.vertexShader =
          'varying vec3 rock;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrock=position;');
        s.fragmentShader =
          `varying vec3 rock;
 float hashP(vec2 v){vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float stone(vec2 x){vec2 p=floor(x),u=fract(x);u=u*u*(3.-2.*u);return mix(mix(hashP(p),hashP(p+vec2(1,0)),u.x),mix(hashP(p+vec2(0,1)),hashP(p+vec2(1)),u.x),u.y);}
 float fractal(vec2 p){float h=0.,w=.52;for(int j=0;j<6;j++){h+=stone(p)*w;p=mat2(1.7,1.13,-1.13,1.7)*p+3.;w*=.49;}return h;}
 ` +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
 vec2 p=rock.xy;float r=length(p);float n=fractal(5.*p);float f=fractal(14.*p+vec2(n,fractal(7.*p+23.))*3.);float fine=fractal(91.*p);
 vec3 c;
 if(r<.192)c=mix(vec3(1.,.51,.085),vec3(1.,.98,.67),.4+.55*f-.9*r+.24*fine);
 else if(r<.547)c=mix(vec3(.74,.071,.003),vec3(1.,.58,.04),clamp(1.1*f+.29*fine+.4-1.6*(r-.19),.0,1.));
 else if(r<${bounds[1].toFixed(6)})c=mix(vec3(.038,.008,.006),vec3(.74,.165,.047),clamp(.65*f+.36*fine+1.6*(.81-r),.0,1.));
 else c=mix(vec3(.12,.063,.039),vec3(.74,.53,.27),fine);
 float edge=min(abs(r-.192),abs(r-.547));c+=vec3(.22,.07,.008)*exp(-edge*39.);
 outgoingLight=c*diffuseColor.r;
 #include <opaque_fragment>`
          );
      };
      mat.customProgramCacheKey = () => String(bounds[1]);
      mat.color.set(0xffffff);
      mat.color.multiplyScalar(i === layer ? 1.13 : 0.92);
      mat.color.multiplyScalar(side < 0 ? 0.69 : 1.13);
      let face = new T.Mesh(g, mat);
      face.rotation.y = side * a - pi / 2;
      inside.add(face);
    }
  });
  $('opening').textContent = opening + '°';
  document.querySelectorAll('.layers button').forEach((b, i) => (b.className = i === layer ? 'active' : ''));
  let l = layers[layer];
  $('rock').innerHTML =
    '<small>' +
    l[0].toUpperCase() +
    '</small><article>' +
    l[2] +
    '</article><p>' +
    l[3] +
    '</p>' +
    geo(layer);
  dirty = true;
}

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
  return `<details open><summary>Atmosfera e composizione</summary><p>${air}</p><p>${inside}</p></details><details><summary>Gravità · ${fmt(g, 2)} m/s²</summary><p>Un oggetto di massa 10 kg pesa circa ${fmt(10 * g, 1)} N. La massa resta 10 kg. ${i > 3 ? 'Il pianeta non ha suolo solido accessibile. La gravità indicata è riferita al livello di pressione di 1 bar.' : 'Valore approssimativo presso la superficie.'}</p></details><details><summary>Esplorazione</summary><p>${explore}</p><button onclick="openLab(7)">Apri la cronologia</button></details><details><summary>Quanto è ellittica l’orbita?</summary><p>Eccentricità ${fmt(e, 5)}. Con un asse maggiore di un metro, l’asse minore è più corto di ${fmt(1000 * (1 - Math.sqrt(1 - e * e)), 3)} mm.</p><p>Perielio · ${fmt(b[1] * (1 - e) * 149.598)} milioni di km<br>Afelio · ${fmt(b[1] * (1 + e) * 149.598)} milioni di km</p><p>Usa «Polo nord» per osservare la forma senza lo schiacciamento della vista obliqua.</p></details><p><a target="_blank" rel="noopener" href="https://science.nasa.gov/${url}/facts/">NASA · ${b[0]} ↗</a></p>`;
}
const geology = [
  [
    'Basalti e gabbri dominano la crosta oceanica, più sottile e densa. Quella continentale è più eterogenea e include rocce granitiche.',
    'La crosta e la parte più rigida del mantello formano la litosfera. Le placche comprendono entrambe. Il limite crosta–mantello è detto Moho.',
    'Nelle miniere estraiamo minerali concentrati da processi geologici. Nei pozzi geotermici sfruttiamo il calore delle rocce e dei fluidi.'
  ],
  [
    'Prevalgono silicati di magnesio e ferro. Pressione e temperatura cambiano con la profondità e modificano la struttura dei minerali.',
    'Su tempi brevi il mantello trasmette onde sismiche di taglio. In milioni di anni può scorrere e trasportare calore per convezione. La fusione parziale è localizzata.',
    'La risalita di rocce calde può generare magma per decompressione. Alle dorsali oceaniche il raffreddamento del magma crea nuova crosta.'
  ],
  [
    'Lega di ferro con nichel ed elementi più leggeri. Il materiale è liquido e conduce elettricità.',
    'Il moto convettivo del metallo, organizzato anche dalla rotazione terrestre, sostiene la geodinamo. Le onde sismiche S non attraversano direttamente questo strato.',
    'La bussola rileva il campo magnetico. Le mappe della declinazione servono a correggere la differenza tra nord magnetico e geografico.'
  ],
  [
    'Soprattutto ferro e nichel. Il raggio è di circa 1.220 km e la temperatura è dell’ordine di 5.000–6.000 °C, stimata indirettamente.',
    'La pressione eleva la temperatura di fusione della lega. Il centro resta solido anche se è più caldo del nucleo esterno.',
    'Nel 1936 Inge Lehmann interpretò segnali sismici inattesi proponendo un nucleo interno distinto. La sismologia usa onde e tempi di arrivo per studiare regioni irraggiungibili.'
  ]
];
function geo(i) {
  let d = geology[i];
  return (
    '<p>' +
    d[0] +
    '</p><details open><summary>Come funziona</summary><p>' +
    d[1] +
    '</p></details><details><summary>Dalla geologia alla tecnologia</summary><p>' +
    d[2] +
    '</p></details><a href="https://pubs.usgs.gov/gip/dynamic/inside.html" target="_blank" rel="noopener">USGS · Dentro la Terra ↗</a>'
  );
}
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
const chronicle = 'https://science.nasa.gov/resource/beyond-earth-a-chronicle-of-deep-space-exploration/';
const flights = [
  [
    1957,
    'Sputnik 1',
    'URSS',
    'Terra',
    'Come verificare da terra che un oggetto abbia raggiunto l’orbita?',
    'Mettere in orbita il primo satellite artificiale.',
    'Raggiungere una velocità orizzontale sufficiente e ricevere un segnale a centinaia di chilometri.',
    'Un razzo derivato dall’R-7 portò in orbita una sfera con batterie, quattro antenne e due trasmettitori. I segnali permisero di seguirne i passaggi.',
    'Perché serve anche velocità orizzontale?',
    'https://history.nasa.gov/sputnik.html'
  ],
  [
    1959,
    'Luna 3',
    'URSS',
    'Luna',
    'La rotazione sincrona ci nasconde quasi metà della superficie lunare.',
    'Fotografare il lato lontano.',
    'La sonda doveva orientare la macchina fotografica e inviare le immagini senza riportare la pellicola.',
    'Sviluppò il film a bordo, lo scansionò e trasmise i dati via radio. Le immagini mostrarono pochi grandi mari sul lato lontano.',
    'Una faccia nascosta è anche sempre buia?',
    'https://science.nasa.gov/resource/first-photo-of-the-lunar-far-side/'
  ],
  [
    1961,
    'Vostok 1',
    'URSS',
    'Terra',
    'È possibile sopravvivere al lancio, all’assenza di peso e al rientro?',
    'Portare Jurij Gagarin in orbita e riportarlo vivo.',
    'Mantenere condizioni respirabili e dissipare l’energia del rientro.',
    'Cabina pressurizzata, scudo termico e frenata a razzo. Gagarin si eiettò e terminò la discesa con un paracadute personale.',
    'Perché il rientro riscalda la capsula?',
    'https://science.nasa.gov/image-article/apod-1996-april-12-man-enters-space/'
  ],
  [
    1962,
    'Mariner 2',
    'USA',
    'Venere',
    'Le alte temperature dedotte da Terra riguardavano le nubi o gli strati inferiori?',
    'Misurare la radiazione di Venere durante un sorvolo.',
    'Puntare gli strumenti nel breve intervallo utile e comunicare da milioni di chilometri.',
    'Radiometri a microonde e infrarossi raccolsero indizi di temperature elevatissime sotto le nubi. Primo sorvolo planetario riuscito.',
    'Quali informazioni si ottengono senza atterrare?',
    chronicle
  ],
  [
    1969,
    'Apollo 11',
    'USA',
    'Luna',
    'Come scendere sulla Luna e ripartire con una massa di propellente limitata?',
    'Far camminare due astronauti sulla Luna e riportare l’equipaggio sulla Terra.',
    'Senza un’atmosfera significativa i paracadute non frenano la discesa. Occorre anche ritrovare il veicolo in orbita.',
    'Il modulo lunare Eagle scese a motore. Solo lo stadio superiore risalì per agganciarsi a Columbia. L’equipaggio riportò campioni di roccia.',
    'Quali componenti conviene lasciare sulla Luna?',
    'https://www.nasa.gov/mission/apollo-11/'
  ],
  [
    1970,
    'Venera 7',
    'URSS',
    'Venere',
    'Quanto sono estreme le condizioni al suolo?',
    'Trasmettere misure dopo l’atterraggio.',
    'Calore e pressione potevano distruggere elettronica e involucro.',
    'Una capsula resistente e preraffreddata inviò deboli dati di temperatura dalla superficie. La trasmissione al suolo durò circa 23 minuti.',
    'Come proteggeresti un sensore per pochi minuti?',
    chronicle
  ],
  [
    1975,
    'Viking 1 e 2',
    'USA',
    'Marte',
    'Come studiare il terreno senza un operatore sul posto?',
    'Atterrare e analizzare campioni di suolo.',
    'Aria troppo rarefatta per affidarsi al solo paracadute e ritardo radio incompatibile con il pilotaggio diretto.',
    'Scudo, paracadute e retrorazzi permisero gli atterraggi del 1976. Un braccio alimentò i laboratori. Gli esperimenti non dimostrarono la presenza di vita.',
    'Un risultato inatteso basta a confermare un’ipotesi?',
    'viking'
  ],
  [
    1977,
    'Voyager 2',
    'USA',
    'Pianeti esterni',
    'Come raggiungere quattro giganti con un solo lancio?',
    'Esplorare Giove, Saturno, Urano e Nettuno.',
    'Limitare il propellente e produrre elettricità lontano dal Sole.',
    'Gli incontri gravitazionali cambiarono la traiettoria. Generatori a radioisotopi alimentarono la sonda fino a Nettuno nel 1989 e oltre.',
    'Perché la data di partenza vincola le destinazioni?',
    'voyager'
  ],
  [
    1977,
    'Voyager 1',
    'USA',
    'Pianeti esterni',
    'Si può studiare Titano da vicino senza entrare in orbita?',
    'Esaminare Giove, Saturno e la grande luna di Saturno.',
    'Un passaggio vicino a Titano avrebbe cambiato la direzione del viaggio successivo.',
    'Partita dopo Voyager 2, raggiunse prima Giove. Il passaggio nel sistema di Saturno nel 1980 la portò fuori dal piano dei pianeti. Nel 2012 attraversò l’eliopausa.',
    'Perché le due sonde hanno seguito percorsi diversi?',
    'voyager'
  ],
  [
    1981,
    'Columbia · STS-1',
    'USA',
    'Terra',
    'Quali parti di un veicolo orbitale possono volare più volte?',
    'Provare in volo lo Space Shuttle e il ritorno su pista.',
    'Resistere al riscaldamento e atterrare in planata senza poter ripetere l’avvicinamento.',
    'Piastrelle isolanti e strutture resistenti al calore protessero il veicolo. Columbia tornò a terra, mentre il serbatoio esterno andò perduto.',
    'Riutilizzabile significa sempre economico?',
    'https://www.nasa.gov/history/sts1/'
  ],
  [
    1989,
    'Galileo',
    'USA',
    'Giove',
    'Come studiare ciò che si trova sotto le nubi?',
    'Abbinare osservazioni dall’orbita e misure in atmosfera.',
    'Una sonda atmosferica deve sopportare l’ingresso e trasmettere prima di essere distrutta.',
    'Nel 1995 una capsula con scudo e paracadute trasmise all’orbiter per quasi un’ora. Galileo raccolse anche indizi di un oceano sotto il ghiaccio di Europa.',
    'Perché una sola discesa non descrive tutta l’atmosfera?',
    'galileo'
  ],
  [
    1990,
    'Hubble',
    'NASA · ESA',
    'Osservatori',
    'Come evitare la turbolenza atmosferica nelle immagini?',
    'Portare un telescopio sopra l’atmosfera.',
    'Un errore nella forma dello specchio primario rendeva le immagini sfocate.',
    'Nel 1993 una missione con astronauti installò ottiche correttive e una nuova fotocamera. Il progetto predisposto per la manutenzione consentì la riparazione.',
    'Quali oggetti conviene progettare per essere riparati?',
    'hubble'
  ],
  [
    1997,
    'Cassini–Huygens',
    'NASA · ESA · ASI',
    'Pianeti esterni',
    'Come guardare attraverso la foschia di Titano?',
    'Studiare Saturno e scendere sulla superficie della sua luna.',
    'Separare due veicoli e trasmettere dati durante una discesa lontanissima dalla Terra.',
    'Cassini usò il radar. Nel 2005 Huygens scese con paracadute e inviò misure e immagini tramite Cassini.',
    'Perché usare un ponte radio orbitale?',
    'cassini'
  ],
  [
    1998,
    'Stazione spaziale internazionale',
    'Cooperazione internazionale',
    'Terra',
    'Come costruire una struttura più grande del lanciatore?',
    'Creare un laboratorio abitabile in orbita bassa.',
    'Collegare moduli realizzati da Paesi diversi e mantenere aria, acqua ed energia.',
    'Assemblaggio orbitale, bracci robotici, attività extraveicolari e interfacce comuni. La presenza continuativa di equipaggi iniziò nel 2000.',
    'Quali interfacce devono essere standardizzate?',
    'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'
  ],
  [
    2004,
    'Rosetta e Philae',
    'ESA',
    'Piccoli corpi',
    'Come toccare una cometa senza rimbalzare?',
    'Accompagnare la cometa 67P e analizzarne la superficie.',
    'La gravità debolissima rende difficile ancorarsi.',
    'Nel 2014 gli arpioni di Philae non si attivarono. Il lander rimbalzò e finì in ombra. Raccolse comunque dati prima di esaurire la batteria primaria.',
    'Come cambieresti il sistema di fissaggio?',
    'https://esoc.esa.int/index.php/content/rosetta'
  ],
  [
    2004,
    'MESSENGER',
    'USA',
    'Mercurio',
    'Come frenare una sonda che cade verso il Sole?',
    'Entrare in orbita attorno a Mercurio.',
    'Ridurre la velocità relativa e proteggere gli strumenti dal calore.',
    'Sorvoli di Terra, Venere e Mercurio ridussero il fabbisogno di propellente. Uno schermo proteggeva la sonda. Inserimento orbitale nel 2011.',
    'Perché avvicinarsi al Sole richiede frenate?',
    'messenger'
  ],
  [
    2006,
    'New Horizons',
    'USA',
    'Pianeti esterni',
    'Come esplorare un mondo remoto passando a grande velocità?',
    'Fotografare Plutone e le sue lune.',
    'La luce impiega ore per arrivare. Le osservazioni ravvicinate vanno programmate prima.',
    'Nel 2015 la sonda eseguì autonomamente la sequenza di osservazioni, memorizzò i dati e li trasmise nei mesi successivi.',
    'Perché non inviare subito tutte le fotografie?',
    'new-horizons'
  ],
  [
    2011,
    'Juno',
    'USA',
    'Giove',
    'Come dedurre la struttura interna di un gigante gassoso?',
    'Misurare gravità e magnetismo vicino a Giove.',
    'Radiazioni intense e poca luce solare.',
    'Un involucro di titanio protegge l’elettronica. Grandi pannelli alimentano la sonda. L’orbita polare allungata limita l’esposizione nelle regioni più ostili.',
    'Come ridurre un rischio modificando l’orbita?',
    'juno'
  ],
  [
    2016,
    'OSIRIS-REx',
    'USA',
    'Piccoli corpi',
    'Come raccogliere materiale in gravità debolissima?',
    'Riportare sulla Terra campioni dell’asteroide Bennu.',
    'Il suolo era roccioso e le zone sicure piccole.',
    'Nel 2020 il braccio toccò brevemente la superficie e un getto di azoto sollevò particelle nel collettore. La capsula tornò nel 2023.',
    'Perché scegliere un contatto breve?',
    'osiris-rex'
  ],
  [
    2018,
    'Parker Solar Probe',
    'USA',
    'Sole',
    'Come misurare la corona senza surriscaldare gli strumenti?',
    'Attraversare regioni esterne dell’atmosfera solare.',
    'Mantenere la parte delicata in ombra pur cambiando orientamento.',
    'Sorvoli di Venere modificarono l’orbita. Uno scudo in composito di carbonio e sensori autonomi proteggono la sonda. Primo attraversamento della corona nel 2021.',
    'Temperatura e calore trasferito sono la stessa cosa?',
    'parker-solar-probe'
  ],
  [
    2020,
    'Perseverance',
    'USA',
    'Marte',
    'Come atterrare vicino a un antico delta evitando i massi?',
    'Cercare tracce di ambienti abitabili e raccogliere campioni.',
    'Durante la discesa la Terra è troppo lontana per guidare il rover in tempo reale.',
    'Nel 2021 il sistema confrontò le immagini con mappe a bordo. Uno stadio a razzi calò il rover con cavi e poi si allontanò.',
    'Quale decisione affideresti al computer?',
    'mars-2020-perseverance'
  ],
  [
    2021,
    'DART',
    'USA',
    'Piccoli corpi',
    'Possiamo modificare in modo misurabile il moto di un asteroide?',
    'Cambiare il periodo di Dimorphos attorno a Didymos.',
    'Distinguere e raggiungere il componente più piccolo del sistema binario.',
    'Nel 2022 la navigazione automatica guidò la sonda all’impatto. Le successive osservazioni mostrarono un periodo più breve di circa 33 minuti.',
    'Perché misurare il periodo invece dello spostamento istantaneo?',
    'dart'
  ],
  [
    2021,
    'James Webb',
    'NASA · ESA · CSA',
    'Osservatori',
    'Come osservare deboli segnali infrarossi senza coprirli con il calore dello strumento?',
    'Studiare galassie lontane, stelle e atmosfere planetarie.',
    'Specchio e schermo solare erano troppo grandi per il razzo una volta aperti.',
    'Viaggiarono ripiegati. Lo schermo a cinque strati separa il lato caldo da quello freddo. Il telescopio orbita attorno alla regione di L2 del sistema Sole–Terra.',
    'Perché osservare nell’infrarosso richiede raffreddamento?',
    'webb'
  ],
  [
    2023,
    'Chandrayaan-3',
    'ISRO · India',
    'Luna',
    'Come atterrare dolcemente ad alta latitudine lunare?',
    'Dimostrare discesa controllata, mobilità e misure sul suolo.',
    'Stimare quota e velocità e riconoscere ostacoli durante una frenata autonoma.',
    'Il lander Vikram atterrò nella regione polare meridionale. Il rover Pragyan analizzò la composizione del suolo e il lander misurò il profilo termico superficiale.',
    'Quali sensori useresti per scegliere un punto sicuro?',
    'https://www.isro.gov.in/ISRO_EN/Release_of_Chandrayaan-3_science_data_to_the_Scientific_Community.html'
  ]
];
function historyPanel() {
  return `<p>Anno di lancio o di avvio · ${flights.length} casi scelti</p><select aria-label="Filtra destinazioni" id="destination" onchange="filterHistory()"><option value="">Tutte le destinazioni</option>${[...new Set(flights.map(f => f[3]))].map(x => '<option>' + x + '</option>').join('')}</select><div id="missions"></div>`;
}
const dates = [
  '1957-10-04',
  '1959-10-04',
  '1961-04-12',
  '1962-08-27',
  '1969-07-16',
  '1970-08-17',
  '1975-08-20',
  '1977-08-20',
  '1977-09-05',
  '1981-04-12',
  '1989-10-18',
  '1990-04-24',
  '1997-10-15',
  '1998-11-20',
  '2004-03-02',
  '2004-08-03',
  '2006-01-19',
  '2011-08-05',
  '2016-09-08',
  '2018-08-12',
  '2020-07-30',
  '2021-11-24',
  '2021-12-25',
  '2023-07-14',
  '2026-12-16'
];
const dayList = dates.map(s => Date.parse(s) / 86400000),
  satData = SAT_DATA,
  sources = [
    'https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%B2%D1%8B%D0%B9_%D0%B2_%D0%BC%D0%B8%D1%80%D0%B5_%D0%B8%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%81%D0%BF%D1%83%D1%82%D0%BD%D0%B8%D0%BA_%D0%97%D0%B5%D0%BC%D0%BB%D0%B8.jpg',
    'https://commons.wikimedia.org/wiki/File:%D0%9B%D1%83%D0%BD%D0%B0-3_%2814562265547%29.jpg',
    'https://commons.wikimedia.org/wiki/File:Vostok_spacecraft.jpg',
    'https://commons.wikimedia.org/wiki/File:Mariner_2_Engineering_Model.jpg',
    'https://commons.wikimedia.org/wiki/File:A_Man_on_the_Moon%2C_AS11-40-5903_%28cropped%29.jpg',
    'https://commons.wikimedia.org/wiki/File:Venera-7_spuskaemiy_apparat.jpg',
    'https://commons.wikimedia.org/wiki/File:Viking_spacecraft.jpg',
    'https://commons.wikimedia.org/wiki/File:Voyager_spacecraft_model.png',
    'https://commons.wikimedia.org/wiki/File:Voyager_spacecraft_model.png',
    'https://commons.wikimedia.org/wiki/File:Space_Shuttle_Columbia_launching.jpg',
    'https://commons.wikimedia.org/wiki/File:Artwork_Galileo-Io-Jupiter.JPG',
    'https://commons.wikimedia.org/wiki/File:Hubble_2009_close-up_2.jpg',
    'https://commons.wikimedia.org/wiki/File:Cassini_Saturn_Orbit_Insertion.jpg',
    'https://commons.wikimedia.org/wiki/File:The_station_pictured_from_the_SpaceX_Crew_Dragon_5.jpg',
    'https://commons.wikimedia.org/wiki/File:Rosetta_spacecraft_model.png',
    'https://commons.wikimedia.org/wiki/File:MESSENGER_-_spacecraft_at_mercury_-_atmercury_lg.jpg',
    'https://commons.wikimedia.org/wiki/File:Encounter_01_lg.jpg',
    'https://commons.wikimedia.org/wiki/File:Juno_spacecraft_model_1.png',
    'https://commons.wikimedia.org/wiki/File:OSIRIS-REx_spacecraft_model.png',
    'https://commons.wikimedia.org/wiki/File:Parker_Solar_Probe.jpg',
    'https://commons.wikimedia.org/wiki/File:PIA23499-Mars2020Rover-FirstTestDrive-20191217a.jpg',
    'https://commons.wikimedia.org/wiki/File:Dart-poster3.jpg',
    'https://commons.wikimedia.org/wiki/File:JWST_spacecraft_model_3.png',
    'https://commons.wikimedia.org/wiki/File:Chandrayaan-3_%E2%80%93_Image_of_Vikram_lander_on_lunar_surface_taken_by_Pragyan_rover_navcam_at_1104_IST%2C_30_August_2023_from_15_meters_away_%28with_text%29.webp'
  ];
let previous = -1,
  subset = [],
  zoomSat = false,
  allPaths = true,
  shownDay = -1;
function historyPanel() {
  return `${tech < 0 ? '' : '<small>' + themes[tech][0].toUpperCase() + '</small><p>' + themes[tech][2] + '</p><details open><summary>Confronta le missioni</summary><p>' + themes[tech][3] + '</p></details>'}<div class="row"><select id="destination" ${tech < 0 ? '' : 'hidden'} aria-label="Destinazione" onchange="filterHistory()"><option value="">Tutte le missioni</option>${[...new Set(flights.map(f => f[3]))].map(x => '<option>' + x + '</option>').join('')}</select><button onclick="allPaths=!allPaths;dirty=true;this.textContent=allPaths?'Tutte le rotte':'Solo questa'">Tutte le rotte</button></div><div id="mission"></div>`;
}
function humanDate(d) {
  return new Date(Math.floor(d) * 86400000).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
  });
}
function filterHistory() {
  start();
  previous = -1;
  shownDay = -1;
  subset =
    tech >= 0
      ? [...themes[tech][1]].sort((a, b) => a - b)
      : flights
          .map((_, i) => i)
          .filter(i => !$('destination').value || $('destination').value === flights[i][3]);
  $('bar').max = subset.length;
  $('ticks').innerHTML =
    subset
      .map(
        (id, n) =>
          '<button title="' +
          flights[id][1] +
          '" onclick="goLaunch(' +
          n +
          ')">' +
          humanDate(dayList[id]) +
          '</button>'
      )
      .join('') +
    '<button onclick="goLaunch(' +
    subset.length +
    ')">16/12/2026</button>';
  goLaunch(0);
}
function goLaunch(n) {
  start();
  seek(Math.max(0, Math.min(n, subset.length)));
}
function switchSat() {
  zoomSat = !zoomSat;
  $('satellite').classList.toggle('large', zoomSat);
  dirty = true;
}
const mapScene = new T.Scene(),
  atlas = new T.Group();
mapScene.add(atlas, new T.AmbientLight(0xcae0ff, 1.35));
let flood = new T.DirectionalLight(0xfff5dc, 2.1);
flood.position.set(-5, 6, 6);
mapScene.add(flood);
const pins = [],
  charts = [],
  planNames = bodies.map(b => b[0]).concat(['Luna', 'Plutone', '67P', 'Bennu', 'Dimorphos', 'L2', 'Sole']);
let sunBall = star.clone();
sunBall.scale.setScalar(0.51);
atlas.add(sunBall);
let mapPos = [
  [-1.03, 0, -0.52],
  [0.26, 0, 1.76],
  [-2.65, 0, 1.28],
  [2.12, 0, -3.18],
  [4.86, 0, 2.32],
  [-5.65, 0, -4.05],
  [0.3, 0, -8.25],
  [9.05, 0, -4.26],
  [-3.72, 0, 0.49],
  [10.6, 0, 4],
  [-3.75, 0, 4.1],
  [0.22, 0, -3.41],
  [2.47, 0, 2.65],
  [-3.43, 0, 2.19],
  [0, 0, 0]
].map(p => new V(...p));
mapPos.forEach((p, i) => {
  if (i < 8) {
    let m = worlds[i].clone();
    m.position.copy(p);
    m.scale.setScalar([0.12, 0.16, 0.29, 0.17, 0.48, 0.36, 0.25, 0.24][i]);
    m.rotation.y = -1.85;
    atlas.add(m);
    let l = ring(p.length(), '#87aecd');
    l.material.opacity = 0.32;
    atlas.add(l);
  } else if (i < 14) {
    let m = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: moon.material.map }));
    m.scale.setScalar(i === 8 ? 0.106 : 0.09);
    m.position.copy(p);
    atlas.add(m);
    pins.push(m);
  }
});
let routes = [
  [2],
  [8],
  [2],
  [1],
  [8, 2],
  [1],
  [3],
  [4, 5, 6, 7],
  [4, 5],
  [2],
  [1, 2, 4],
  [2],
  [1, 2, 4, 5],
  [2],
  [3, 10],
  [1, 0],
  [4, 9],
  [4],
  [11, 2],
  [1, 14],
  [3],
  [12],
  [13],
  [8]
];
routes.forEach((ids, i) => {
  let points = [mapPos[2]],
    last = mapPos[2];
  if (ids.length === 1 && ids[0] === 2) {
    for (let j = 1; j <= 48; j++) {
      let a = (tau * j) / 48;
      points.push(last.clone().add(new V(0.57 * (Math.cos(a) - 1), 0.31 * Math.sin(a), 0.58 * Math.sin(a))));
    }
  } else
    ids.forEach((id, j) => {
      let dest = mapPos[id],
        p = last.clone().lerp(dest, 0.5);
      p.z += ((i + j) % 2 ? 1 : -1) * last.distanceTo(dest) * 0.24;
      p.y += 0.4;
      points.push(p, dest);
      last = dest;
    });
  let curve = new T.CatmullRomCurve3(points),
    pts = curve.getPoints(180),
    l = line(pts, '#99ffe6'),
    o = dot('#ffffff');
  atlas.add(l, o);
  let preview = line(pts, '#9bfff1', 0.33);
  atlas.add(preview);
  charts.push({ l, o, pts, preview });
});
const globeScene = new T.Scene(),
  globeCam = new T.OrthographicCamera(-3, 3, 3, -3, 0.01, 20),
  littleEarth = new T.Mesh(sphere, new T.MeshPhongMaterial({ map: earth.material.map })),
  localLight = new T.DirectionalLight(0xffffff, 3.8);
globeCam.position.z = 7;
localLight.position.set(-4, 3, 3);
globeScene.add(littleEarth, localLight, new T.AmbientLight(0xd0e1ff, 0.48));
let vertices = new Float32Array(satData.length * 3),
  geometry = new T.BufferGeometry();
geometry.setAttribute('position', new T.BufferAttribute(vertices, 3));
let swarm = new T.Points(
  geometry,
  new T.PointsMaterial({ color: 0xbce8ff, transparent: true, opacity: 0.68, sizeAttenuation: false })
);
swarm.frustumCulled = false;
globeScene.add(swarm);
function satView(day) {
  let d = Math.floor(day),
    c = $('orbitals'),
    g = c.getContext('2d');
  if (shownDay !== d) {
    shownDay = d;
    let k = 0;
    for (let j = 0; j < satData.length; j++) {
      let [launch, decay, alt, inc, id] = satData[j];
      if (d < launch || d >= decay) continue;
      let rad = 1.11 + 0.32 * Math.log1p(Math.max(0, alt) / 300),
        a = ((id * 0.381966) % 1) * tau,
        b = ((id * 0.75487766) % 1) * tau,
        incRad = (inc * pi) / 180;
      rad = Math.min(2.84, rad);
      vertices[k++] = rad * (Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.cos(incRad) * Math.sin(b));
      vertices[k++] = rad * Math.sin(a) * Math.sin(incRad);
      vertices[k++] = rad * (Math.cos(a) * Math.sin(b) + Math.sin(a) * Math.cos(incRad) * Math.cos(b));
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.setDrawRange(0, k / 3);
    swarm.material.size = (k < 300 ? 5 : k < 3000 ? 2.45 : 1.55) / web.getPixelRatio();
    $('count').textContent = fmt(k / 3, 0) + ' in orbita';
    $('iss').hidden = d < dayList[13];
  }
  let angle = (day - dayList[0]) * 0.00048;
  swarm.rotation.y = angle;
  littleEarth.rotation.y = -1.7 + angle;
  let size = Math.min(620, cv.width, cv.height);
  web.setViewport(0, 0, size / web.getPixelRatio(), size / web.getPixelRatio());
  web.render(globeScene, globeCam);
  g.clearRect(0, 0, 600, 600);
  g.drawImage(cv, 0, cv.height - size, size, size, 0, 0, 600, 600);
  web.setViewport(0, 0, cv.clientWidth, cv.clientHeight);
  if (day >= dayList[13]) {
    g.save();
    g.translate(395, 213);
    g.rotate(-0.43);
    g.fillStyle = '#f6ffff';
    g.fillRect(-32, -3, 64, 6);
    g.fillRect(-3, -14, 6, 28);
    for (let x of [-31, -18, 8, 21]) {
      g.fillStyle = '#76f4d0';
      g.fillRect(x, -21, 10, 42);
      g.fillStyle = '#184477';
      g.fillRect(x + 2, -19, 6, 38);
    }
    g.restore();
    g.strokeStyle = '#8bf8db';
    g.beginPath();
    g.moveTo(410, 197);
    g.lineTo(457, 144);
    g.stroke();
    g.font = 'bold 34px Plex';
    g.fillStyle = 'white';
    g.fillText('ISS', 464, 145);
  }
}
function drawHistory() {
  let n = Math.min(Math.floor(t), subset.length - 1),
    id = subset[n],
    p = t - n,
    day = dayList[id] + p * (dayList[subset[n + 1] ?? 24] - dayList[id]);
  if (previous !== id) {
    previous = id;
    let [y, title, team, goal, problem, aim, hard, answer, ask, url] = flights[id];
    $('mission').innerHTML =
      `<div class="hero set${Math.floor(id / 6)}" style="background-position:${id % 2 ? 99.6 : 0.4}% ${[0.35, 50, 99.65][Math.floor((id % 6) / 2)]}%"></div><small>${humanDate(dayList[id])}　·　${goal}</small><h1>${title}</h1><sub>${team} · Illustrazione ricostruita</sub>${[problem, aim, hard, answer].map((s, i) => '<article><small>' + ['IL PROBLEMA', 'OBIETTIVO', 'DIFFICOLTÀ TECNICA', 'SOLUZIONE ED ESITO'][i] + '</small><p>' + s + '</p></article>').join('')}<h3>${ask}</h3><div class="row"><a target="_blank" rel="noopener" href="${url.startsWith('http') ? url : 'https://science.nasa.gov/mission/' + url + '/'}">Fonte storica ↗</a><a target="_blank" rel="noopener" href="${sources[id]}">Riferimento visivo ↗</a></div>`;
    $('panel').scrollTop = 0;
    let ticks = $('ticks');
    Array.from(ticks.children).forEach((b, j) => b.classList.toggle('active', j === n));
    ticks.scrollLeft = ticks.children[n].offsetLeft - ticks.clientWidth / 2 + 57;
  }
  $('clock').textContent = humanDate(day);
  $('bar').value = t;
  let w = cv.clientWidth,
    h = cv.clientHeight,
    L = 12.4 / z,
    unit = (2 * L) / Math.min(w * (w > 600 && !$('satellite').hidden ? 0.79 : 1), h * 1.52);
  camera.left = (-w * unit) / 2;
  camera.right = -camera.left;
  camera.top = (h * unit) / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.position.copy(pos(az, 100 * Math.cos(el)));
  camera.position.y = 100 * Math.sin(el);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  let shift = w > 600 && !$('satellite').hidden ? w * unit * 0.112 : 0;
  camera.left += shift;
  camera.right += shift;
  if (w <= 600) {
    camera.top -= h * unit * 0.07;
    camera.bottom -= h * unit * 0.07;
  }
  camera.updateProjectionMatrix();
  charts.forEach(({ l, o, pts, preview }, i) => {
    let active = id === i;
    preview.visible = active;
    l.visible = i <= id && (active || (allPaths && subset.includes(i)));
    o.visible = active;
    let k = active ? Math.min(180, Math.floor(p * 240)) : 180;
    l.geometry.setDrawRange(0, k + 1);
    l.material.opacity = active ? 1 : 0.24;
    l.material.color.set(active ? '#9dffe2' : '#82b9ff');
    o.position.copy(pts[k]);
    o.scale.setScalar(5 * unit);
  });
  pins.forEach((o, j) => (o.visible = j === 0 || routes[id].includes(j + 8)));
  satView(day);
  web.render(mapScene, camera);
  let a = $('mapText');
  a.width = w * 2;
  a.height = h * 2;
  let g = a.getContext('2d');
  g.scale(2, 2);
  g.font = (w < 520 ? '10' : '13') + 'px Plex';
  g.textAlign = 'center';
  g.shadowColor = '#000';
  g.shadowBlur = 5;
  mapPos.forEach((v, j) => {
    if (
      (j > 8 && !routes[id].includes(j)) ||
      (w < 520 && j !== 2 && !routes[id].includes(j) && ![4, 5, 7].includes(j))
    )
      return;
    let b = v.clone().project(camera);
    g.fillStyle = j === 2 || routes[id].includes(j) ? '#a8ffdf' : '#ccdeef';
    g.fillText(planNames[j], ((b.x + 1) * w) / 2, ((1 - b.y) * h) / 2 + 19 + (j === 4 || j === 5 ? 12 : 0));
  });
}
let prec = false,
  spaceMode = 0;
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
const themes = [
  [
    'Energia a bordo',
    [7, 14, 17],
    'Come alimentare una sonda lontano dal Sole?',
    'Confronta i generatori a radioisotopi di Voyager 2 con i grandi pannelli solari di Juno. Per Philae fu decisivo anche il punto in cui si fermò.'
  ],
  [
    'Comunicazioni',
    [0, 1, 12, 16],
    'Come arrivano i dati fino a noi?',
    'Dal segnale radio dello Sputnik al ponte fra Huygens e Cassini. Cerca un caso in cui memorizzare le immagini è importante quanto trasmetterle.'
  ],
  [
    'Propulsione e traiettorie',
    [4, 7, 8, 15, 19],
    'Come si cambia velocità senza consumare troppo propellente?',
    'Confronta il motore del modulo lunare con i sorvoli di Voyager e MESSENGER. Un incontro gravitazionale può anche rallentare una sonda rispetto al Sole.'
  ],
  [
    'Atterraggio e robotica',
    [4, 5, 6, 14, 18, 20, 23],
    'Come adattare la discesa al luogo di arrivo?',
    'Cerca dove servono paracadute, razzi, cavi o un sistema di ancoraggio. Confronta la gravità e la presenza di atmosfera.'
  ],
  [
    'Materiali e protezione',
    [2, 5, 9, 10, 17, 19, 22],
    'Da che cosa proteggere il veicolo?',
    'Confronta gli scudi termici di rientro, il titanio di Juno e lo schermo solare di Webb. Cambiano sia il rischio sia il materiale.'
  ],
  [
    'Vivere e lavorare in orbita',
    [2, 9, 11, 13],
    'Come si costruisce e si ripara in orbita?',
    'Da una cabina per un astronauta ai moduli della ISS. Individua che cosa occorre per sostituire un componente di Hubble in orbita.'
  ]
];
let tech = -1,
  lastKnow = 6;
const labTitles = [
  'Razzi e propulsione',
  'Satelliti',
  'Comunicazioni',
  'Energia nello spazio',
  'Materiali estremi',
  'Robotica spaziale',
  'Architettura spaziale',
  'Sostenibilità orbitale'
];
const prompts = [
  'Perché un razzo si separa in più parti?',
  'Progetta un satellite per osservare la Terra.',
  'Quanto impiega un segnale a raggiungerci?',
  'Come si produce elettricità lontano dal Sole?',
  'Quali materiali resistono al rientro?',
  'Chi guida il rover quando il segnale è in ritardo?',
  'Come si abita e si costruisce in orbita?',
  'Che fine fanno i satelliti a fine missione?'
];
function techMenu(i) {
  let isTech = i === 7 || i >= 9;
  if (!isTech) lastKnow = i;
  let list = isTech
    ? '<option value="9">Menu Tecnologia</option><optgroup label="Laboratori">' +
      labTitles
        .map(
          (n, j) =>
            '<option ' +
            (j > 2 ? 'disabled' : '') +
            ' value="' +
            (10 + j) +
            '">' +
            n +
            (j > 2 ? ' · in progetto' : '') +
            '</option>'
        )
        .join('') +
      '</optgroup><optgroup label="Storia e percorsi"><option value="h-1">Esplorazioni</option>' +
      themes.map((r, j) => '<option value="h' + j + '">' + r[0] + '</option>').join('') +
      '</optgroup>'
    : [6, 3, 2, 8, 5, 0, 1, 4].map(j => '<option value="' + j + '">' + names[j] + '</option>').join('');
  document.querySelector('nav').innerHTML =
    '<button class="' +
    (isTech ? '' : 'active') +
    '" onclick="openLab(lastKnow)">Conoscenza</button><button class="' +
    (isTech ? 'active' : '') +
    '" onclick="openLab(9)">Tecnologia</button><select aria-label="Percorso" id="pathMenu" onchange="pickPath(this.value)">' +
    list +
    '</select>';
  $('pathMenu').value = i === 7 ? 'h' + tech : i;
}
function pickPath(value) {
  if (value[0] === 'h') openLab(7, +value.slice(1));
  else openLab(+value);
}
// Home: le due porte d'ingresso, Conoscenza e Tecnologia.
function homePage() {
  return `<div class="homeTop"><small>COSMOS　/　DALLA TERRA ALLO SPAZIO</small><h1>Da dove partiamo?</h1></div>
<div class="homeCards">
<button class="tile homeTile" onclick="openLab(lastKnow)"><div class="photo conoscenza" role="img" aria-label="La Terra e la Luna viste dallo spazio"></div>
<div class="tileText"><small>8 LABORATORI　↗</small><h2>Conoscenza</h2>
<p>Come si muovono la Terra, la Luna e i pianeti, e che cosa c’è intorno a noi.</p>
<p>Le basi per capire quanto è grande la sfida di andare nello spazio.</p></div></button>
<button class="tile homeTile" onclick="openLab(9)"><div class="photo set1" role="img" aria-label="Il lancio di uno Space Shuttle" style="background-position:99.6% 50%"></div>
<div class="tileText"><small>3 LABORATORI · 24 MISSIONI　↗</small><h2>Tecnologia</h2>
<p>Razzi, satelliti e comunicazioni: come funzionano e perché sono fatti così.</p>
<p>Quasi settant’anni di esplorazioni, dal primo Sputnik alle sonde di oggi.</p></div></button>
</div>`;
}
function openHome() {
  openLab(9);
  document.body.classList.add('home');
  document.querySelector('nav').innerHTML =
    '<button onclick="openLab(lastKnow)">Conoscenza</button><button onclick="openLab(9)">Tecnologia</button>';
  $('catalog').innerHTML = homePage();
}
function indexPage() {
  $('catalog').innerHTML =
    `<div class="catTop"><div><small>COSMOS　 /　 OFFICINA SPAZIALE</small><h1>Tecnologia</h1></div><button onclick="openLab(7)">Esplorazioni　·　24 missioni　↗</button></div><div class="cards">${labTitles
      .map((name, j) => {
        let id = [9, 17, 8, 14, 19, 20, 13, 11][j],
          action = j < 3 ? 'onclick="openLab(' + (10 + j) + ')"' : 'disabled';
        return (
          '<button ' +
          action +
          ' class="tile"><div class="photo set' +
          Math.floor(id / 6) +
          '" style="background-position:' +
          (id % 2 ? 99.6 : 0.4) +
          '% ' +
          [0.35, 50, 99.65][Math.floor((id % 6) / 2)] +
          '%"></div><div class="tileText"><small>0' +
          (j + 1) +
          '　/　' +
          (j < 3 ? 'APRI LABORATORIO　↗' : 'IN PROGETTO') +
          '</small><h2>' +
          name +
          '</h2><p>' +
          prompts[j] +
          '</p></div></button>'
        );
      })
      .join(
        ''
      )}</div><h2>Percorsi attraverso le missioni</h2><div class="paths">${themes.map((r, j) => '<button onclick="openLab(7,' + j + ')">' + r[0] + '　↗</button>').join('')}</div>`;
}
const stageLab = new T.Scene(),
  labRoot = new T.Group();
stageLab.add(labRoot, new T.HemisphereLight(0xc9e3ff, 0x354260, 1.3));
for (let [x, y, z, c, b] of [
  [4, 7, 5, 0xfff0da, 3.2],
  [-5, 1, -3, 0x70c9ff, 4.7],
  [-2, 3, 4, 0x92beff, 0.65]
]) {
  let lamp = new T.DirectionalLight(c, b);
  lamp.position.set(x, y, z);
  stageLab.add(lamp);
}
const ivory = 0xeeeae0,
  ink = 0x233349,
  steel = 0xaec4d3,
  brass = 0xc18431,
  blue = 0x103675,
  sea = 0x3da699;
function group(p, x = 0, y = 0, z = 0) {
  let obj = new T.Group();
  p.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function piece(parent, geo, color, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color,
      roughness: 0.43,
      metalness: color === brass ? 0.61 : 0.24,
      side: T.DoubleSide
    })
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function drum(p, rt, rb, h, y, c, angle = tau, begin = 0) {
  return piece(p, new T.CylinderGeometry(rt, rb, h, 60, 1, false, begin, angle), c, 0, y, 0);
}
function box(p, w, h, d, x, y, z, c) {
  return piece(p, new T.BoxGeometry(w, h, d), c, x, y, z);
}
function ball3(p, x, y, z, r, c) {
  return piece(p, new T.SphereGeometry(r, 36, 22), c, x, y, z);
}
function strut(p, a, b, r, c) {
  let v = b.clone().sub(a),
    o = drum(p, r, r, v.length(), 0, c);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
  o.position.copy(a).lerp(b, 0.5);
  return o;
}
function labLine(p, pts, c, opacity = 0.8) {
  let m = new T.Line(
    new T.BufferGeometry().setFromPoints(pts),
    new T.LineBasicMaterial({ color: c, transparent: true, opacity })
  );
  p.add(m);
  return m;
}
function clean(p) {
  p.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  p.clear();
}
const rocket = group(labRoot),
  satCraft = group(labRoot),
  signal = group(labRoot);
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
  return `<div class="row"><button id="anatomy" onclick="rocketView(false)">Sezione</button><button id="launchDemo" onclick="rocketView(true)">Lancio</button></div><div id="parts"><p>Quale massa conviene abbandonare durante la salita?</p><label><input id="cut" type="checkbox" checked onchange="cutaway=this.checked;dirty=true"> Apri il rivestimento</label><label>Esploso <input id="gap" type="range" min="0" max="1" step=".01" value=".4" oninput="apart=+this.value;dirty=true"></label><div class="partsList">${rocketInfo.map((r, j) => '<button onclick="examine(' + j + ')">' + (j + 1) + ' · ' + r[0] + '</button>').join('')}</div><div class="card" id="partInfo"></div><p><span style="color:#e8ae60">● Combustibile</span>　<span style="color:#69dacc">● Ossidante</span></p></div><div id="launchSteps" hidden></div><details><summary>Perché funziona nel vuoto?</summary><p>Nel modello i due serbatoi sono separati. Il motore espelle gas in una direzione e il razzo riceve una spinta in quella opposta. Porta a bordo anche l’ossidante, quindi non deve prelevare ossigeno dall’aria.</p><a target="_blank" rel="noopener" href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-parts/">NASA Glenn · Parti di un razzo ↗</a></details><button class="jump" onclick="openLab(7,2)">Missioni · Propulsione ↗</button>`;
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
    '<div class="card" id="phaseInfo"></div><sub>Sequenza schematica con tempi compressi. Il veicolo è seguito dalla camera. Le distanze e le inclinazioni non rappresentano una traiettoria calcolata.</sub><button class="jump" onclick="openLab(11)">Configura il satellite ↗</button>';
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
  return `<label>Missione<select id="order" onchange="job=+this.value;design() ">${orders.map((a, i) => '<option value="' + i + '">' + a[0] + '</option>').join('')}</select></label><p id="brief"></p><label>Strumento<select id="sensor" onchange="sensor=+this.value;design()">${instruments.map((a, i) => '<option value="' + i + '">' + a[0] + '</option>').join('')}</select></label><label>Ali solari<select id="wings" onchange="wings=+this.value;design()"><option value="1">2 pannelli · 70 W</option><option value="2">4 pannelli · 140 W</option><option value="3">6 pannelli · 210 W</option></select></label><label>Comunicazioni<select id="dish" onchange="dish=+this.value;design()"><option value="0">Antenna compatta</option><option value="1">Parabola ad alta capacità</option></select></label><label>Quota orbitale <output id="altitude"></output><input type="range" min="300" max="1200" step="50" value="500" aria-label="Quota" oninput="altitude=+this.value;design(false)"></label><div class="card" id="results"></div><details><summary>Come si calcola?</summary><p>Modello scolastico di potenza istantanea al Sole e costo in crediti. Piattaforma 28 W e 24 crediti. Ogni coppia di pannelli fornisce 70 W e costa 10 crediti. Antenne da 8 o 26 W, costo 6 o 22 crediti. I sensori consumano rispettivamente 22, 43 e 95 W e costano 15, 32 e 54 crediti.</p><p>Quote richieste e costi sono ipotesi di progetto. Una missione reale richiede anche accumulo, controllo termico, orientamento, disponibilità del collegamento e passaggi sul territorio.</p><a target="_blank" rel="noopener" href="https://science.nasa.gov/learn/basics-of-space-flight/chapter11-1/">NASA · Sistemi di bordo ↗</a></details><button class="jump" onclick="openLab(12)">Verifica la copertura ↗</button>`;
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
let channel = 0,
  linkAlt = 500,
  stationAngle = 18,
  km = 384400,
  gpsN = 2,
  err = 0;
const radioSpeed = 299792.458;
function radioPanel() {
  return (
    '<div class="row" id="tabs">' +
    ['Copertura', 'Ritardo', 'GPS']
      .map((l, i) => '<button onclick="radioTab(' + i + ')">' + l + '</button>')
      .join('') +
    '</div><div id="radio"></div>'
  );
}
function radioTab(j) {
  channel = j;
  home();
  start();
  $('bar').max = 1;
  document.querySelectorAll('#tabs button').forEach((b, k) => b.classList.toggle('active', k === j));
  $('radio').innerHTML = [
    `<p>La stazione riceve il segnale? Guarda come cambia l’orizzonte aumentando la quota.</p><label>Quota <output id="height"></output><input aria-label="Altezza" id="hs" type="range" min="200" max="35786" value="${linkAlt}" oninput="setH(+this.value)"></label><div class="row"><button onclick="setH(400)">400 km</button><button onclick="setH(20200)">GPS</button><button onclick="setH(35786)">GEO</button></div><label>Angolo dal punto sotto il satellite <output id="sep"></output><input type="range" min="0" max="90" value="${stationAngle}" oninput="stationAngle=+this.value;refreshSignal()"></label><div class="card" id="outcome"></div><details open><summary>Leggi il modello</summary><p>Il disco verde delimita la calotta visibile fino all’orizzonte. La copertura reale dipende anche da antenne, ostacoli e potenza. Il satellite è ingrandito. Premi Avvia per seguire un impulso rallentato.</p></details>`,
    `<p>Quanto tempo passa fra un comando e la prima risposta possibile?</p><div class="row"><button onclick="setDistance(35786)">GEO</button><button onclick="setDistance(384400)">Luna</button><button onclick="setDistance(225000000)">Marte</button></div><label>Distanza Terra–Marte, in milioni di km<input id="marsRange" type="range" min="55" max="400" value="225" oninput="setDistance(this.value*1000000)"></label><div class="card" id="outcome"></div><p>Prova a guidare un rover con un ritardo di diversi minuti. Quali decisioni deve prendere da solo?</p><details><summary>Calcolo del ritardo</summary><p>Tempo di andata = distanza divisa per 299.792,458 km/s. La risposta parte immediatamente. Sono trascurati elaborazione, atmosfera e movimento durante il viaggio. Distanza lunare media, valori marziani esemplificativi.</p></details><button class="jump" onclick="openLab(7,3)">Atterraggio e robotica ↗</button>`,
    `<p>Trova il ricevitore con le distanze da tre emettitori. Aggiungi un segnale alla volta.</p><div class="row">${[1, 2, 3].map(n => '<button onclick="gpsN=' + n + ';refreshSignal()">' + n + (n === 1 ? ' segnale' : ' segnali') + '</button>').join('')}</div><label>Errore sul terzo segnale <output id="errorTime"></output><input aria-label="Errore" type="range" min="0" max="5" step="1" value="${err}" oninput="gpsN=3;err=+this.value;refreshSignal()"></label><div class="card" id="outcome"></div><details open><summary>Perché il GPS ne usa quattro?</summary><p>Qui lavoriamo in due dimensioni con orologi sincronizzati. Ogni distanza definisce una circonferenza. Nello spazio si usano sfere e serve in genere un quarto satellite per stimare anche l’errore dell’orologio del ricevitore.</p><p>Questa tecnica usa distanze, perciò si chiama trilaterazione. Il GPS reale corregge anche gli effetti dell’atmosfera.</p><a target="_blank" rel="noopener" href="https://www.gps.gov/sites/default/files/2025-08/Educational_Poster.pdf">GPS.gov · Come funziona ↗</a></details>`
  ][j];
  refreshSignal();
}
function setH(x) {
  linkAlt = x;
  $('hs').value = x;
  refreshSignal();
}
function setDistance(x) {
  km = x;
  if (x > 1e6) $('marsRange').value = x / 1e6;
  refreshSignal();
}
function latency(k) {
  let s = k / radioSpeed;
  return s < 1 ? fmt(s * 1000, 2) + ' ms' : s < 60 ? fmt(s, 3) + ' s' : fmt(s / 60, 2) + ' min';
}
let from,
  to,
  pulse,
  signals = [],
  rangeL,
  visibleLink,
  blockAt,
  hitPoint,
  signalLabels = [];
function wire(a, b, c) {
  return labLine(signal, [a, b], c, 1);
}
function refreshSignal() {
  start();
  clean(signal);
  signalLabels = [];
  signals = [];
  let result = '';
  if (!channel) {
    let a = (stationAngle * pi) / 180,
      d = 1 + linkAlt / R,
      b = Math.acos(1 / d);
    visibleLink = a <= b;
    let center = new V((1 - d) / 2, 0, 0),
      r = 1.002;
    rangeL = (1 + d) * 0.61;
    let earthRadio = piece(signal, new T.SphereGeometry(1, 96, 60), ivory, center.x);
    earthRadio.material.map = earth.material.map;
    earthRadio.rotation.y = -1.85;
    let cap = piece(signal, new T.SphereGeometry(r, 90, 44, 0, tau, 0, b), sea, center.x);
    cap.rotation.z = -pi / 2;
    cap.material.transparent = true;
    cap.material.opacity = 0.52;
    let rim = Array.from({ length: 121 }, (_, j) =>
      new V(
        r * Math.cos(b),
        r * Math.sin(b) * Math.cos((j * tau) / 120),
        r * Math.sin(b) * Math.sin((j * tau) / 120)
      ).add(center)
    );
    labLine(signal, rim, 0x85ffdc, 1);
    from = new V(d, 0, 0).add(center);
    to = new V(Math.cos(a), Math.sin(a), 0).add(center);
    for (let j of [0, 30, 60, 90]) wire(from, rim[j], 0x508793);
    let relay = group(signal, from.x);
    relay.scale.setScalar(Math.min(0.11, (linkAlt / R) * 0.56));
    box(relay, 1, 1, 1, 0, 0, 0, brass);
    for (let k of [-1, 1]) box(relay, 0.2, 2, 1.35, 0, 1.62 * k, 0, blue);
    ball3(signal, to.x, to.y, 0, 0.034, 0xffeee0);
    blockAt = visibleLink ? 1 : (d * d - 1) / from.distanceToSquared(to);
    hitPoint = from.clone().lerp(to, blockAt);
    wire(from, hitPoint, visibleLink ? 0xf9eedf : 0xff9a88);
    signalLabels = [
      [from, 'Satellite', 32],
      [to, 'Stazione', -17]
    ];
    $('height').textContent = fmt(linkAlt, 0) + ' km';
    $('sep').textContent = stationAngle + '°';
    result =
      '<small>' +
      (visibleLink ? 'IN VISTA' : 'TERRA INTERPOSTA') +
      '</small><article>Copertura teorica · ' +
      fmt(50 * (1 - 1 / d), 2) +
      '%</article><article>Angolo limite · ' +
      fmt((b * 180) / pi, 1) +
      '°</article><p>' +
      (visibleLink
        ? 'Ritardo in andata · ' + latency(from.distanceTo(to) * R)
        : 'La linea di vista è interrotta. Aumenta la quota o riduci l’angolo.') +
      '</p>';
  } else if (channel === 1) {
    rangeL = 5.1;
    from = new V(-2.87, 0, 0);
    to = new V(2.87, 0, 0);
    let a = piece(signal, new T.SphereGeometry(0.93, 72, 48), ivory, from.x);
    a.material.map = earth.material.map;
    a.rotation.y = -1.9;
    if (km > 1e5) {
      let b = piece(signal, new T.SphereGeometry(km > 1e6 ? 0.58 : 0.34, 64, 42), ivory, to.x);
      b.material.map = km > 1e6 ? worlds[3].material.map : moon.material.map;
    } else {
      box(signal, 0.42, 0.45, 0.45, to.x, 0, 0, brass);
      for (let k of [-1, 1]) box(signal, 0.93, 0.35, 0.08, to.x + 0.69 * k, 0, 0, blue);
    }
    signalLabels = [
      [from, 'Terra', -96],
      [to, km > 1e6 ? 'Marte' : km > 1e5 ? 'Luna' : 'GEO', -74]
    ];
    from.x += 0.93;
    to.x -= km > 1e6 ? 0.58 : km > 1e5 ? 0.34 : 1.16;
    wire(from, to, 0x6ab8bf);
    result =
      '<small>' +
      fmt(km, 0) +
      ' KM</small><article>Andata<br><span>' +
      latency(km) +
      '</span></article><article>Domanda e risposta<br><span>' +
      latency(2 * km) +
      '</span></article>';
  } else {
    rangeL = 5.1;
    let p = new V(0.4, 0.1, 0),
      nodes = [new V(-1.6, -0.9, 0), new V(1.7, -0.9, 0), new V(0.4, 1.9, 0)],
      dist = [];
    for (let j = -4; j <= 4; j++) {
      wire(new V(j, -4, 0), new V(j, 4, 0), 0x162a3e);
      wire(new V(-4, j, 0), new V(4, j, 0), 0x162a3e);
    }
    nodes.slice(0, gpsN).forEach((o, j) => {
      let r = o.distanceTo(p) + (j === 2 ? err * 0.299792458 : 0);
      dist.push(fmt(r, 3));
      ball3(signal, o.x, o.y, 0, 0.085, colors[j]);
      signalLabels.push([o, String.fromCharCode(65 + j), -16]);
      let l = labLine(
        signal,
        Array.from({ length: 181 }, (_, k) =>
          o.clone().add(new V(Math.cos((k * tau) / 180) * r, Math.sin((k * tau) / 180) * r, 0.01))
        ),
        colors[j],
        1
      );
      signals.push(l);
    });
    if (gpsN >= 2) {
      ball3(signal, 0.4, 0.1, 0, 0.07, ivory);
      if (gpsN === 2) ball3(signal, 0.4, -1.9, 0, 0.07, ivory);
    }
    $('errorTime').textContent = err + ' µs';
    result =
      '<small>DISTANZE IN KM</small><p>' +
      dist.join('　·　') +
      '</p>' +
      [
        null,
        'Una circonferenza di posizioni possibili.',
        'Due intersezioni possibili.',
        err
          ? 'Il terzo cerchio manca la posizione di ' + fmt(err * 299.792458, 0) + ' m.'
          : 'Una sola intersezione comune.'
      ][gpsN];
  }
  pulse = ball3(signal, 0, 0, 0, rangeL * 0.018, 0xffffff);
  pulse.material = new T.MeshBasicMaterial({ color: 0xafffee });
  pulse.visible = channel !== 2;
  $('outcome').innerHTML = result;
  dirty = true;
}
function workshopPage(i) {
  if (i === 9) {
    indexPage();
    return;
  }
  $('panel').innerHTML =
    '<small>TECNOLOGIA　/　0' +
    (i - 9) +
    '</small><h1>' +
    labTitles[i - 10] +
    '</h1>' +
    [rocketPanel, satPanel, radioPanel][i - 10]();
  rocket.visible = i === 10;
  satCraft.visible = i === 11;
  signal.visible = i === 12;
  if (i === 10) {
    cutaway = true;
    apart = 0.4;
    part = 1;
    rocketView(false);
  }
  if (i === 11) {
    job = 0;
    sensor = 0;
    dish = 0;
    wings = 1;
    altitude = 500;
    $('bar').max = 360;
    design();
  }
  if (i === 12) {
    linkAlt = altitude;
    stationAngle = 18;
    err = 0;
    gpsN = 2;
    radioTab(0);
  }
}
function drawWorkshop() {
  if (mode === 9) return;
  let w = cv.clientWidth,
    h = cv.clientHeight,
    dim =
      mode === 10
        ? Math.max(flight ? 4.7 : 4.15 + apart * 1.1, (3.8 * h) / w)
        : mode === 11
          ? Math.max(2.43, ((1.48 + 1.07 * wings) * h) / w)
          : channel === 0
            ? Math.max(1.48, (rangeL * h) / w)
            : channel === 1
              ? Math.max(2.1, (4.6 * h) / w)
              : Math.max(5.5, (4.5 * h) / w);
  let unit = (2 * dim) / h / z;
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
  if (mode === 10) {
    rocketFrame();
    stages.forEach((g, j) =>
      g.traverse(o => {
        if (o.material && o.material.emissive)
          o.material.emissive.setHex(!flight && part === j ? 0x103631 : 0x000000);
      })
    );
  }
  if (mode === 11) {
    satCraft.rotation.y = (t * pi) / 180;
    $('clock').textContent = fmt(t, 0) + '°';
    $('caption').textContent = orders[job][0] + ' · ' + instruments[sensor][0];
  }
  if (mode === 12) {
    if (channel === 0) {
      pulse.position.copy(from).lerp(hitPoint, t);
      $('caption').textContent = visibleLink ? 'Collegamento diretto' : 'Segnale bloccato dalla Terra';
      $('clock').textContent = fmt(t * 100, 0) + '%';
    }
    if (channel === 1) {
      pulse.position.copy(from).lerp(to, 1 - Math.abs(2 * t - 1));
      $('clock').textContent = latency(2 * t * km);
      $('caption').textContent =
        (t < 0.5 ? 'Andata' : t < 1 ? 'Risposta' : 'Ricevuto') + ' · Distanze fuori scala';
    }
    if (channel === 2) {
      signals.forEach(l => l.geometry.setDrawRange(0, Math.round(181 * (t || 1))));
      $('caption').textContent = 'Trilaterazione 2D · Griglia da 1 km';
      $('clock').textContent = gpsN + ' / 3';
    }
  }
  web.render(stageLab, camera);
  let labels = [];
  if (mode === 12) {
    labels = signalLabels.map(([v, l, dy]) => [
      v,
      l,
      channel === 1 ? -Math.min(1.14 / unit + 15, h * 0.36) : dy
    ]);
  }
  if (mode === 10 && !flight) {
    let o = stages[part].getWorldPosition(new V());
    if (part === 3) o = shellsR[0].getWorldPosition(new V());
    let end = o.clone().project(camera);
    let dx = part === 3 ? -1 : 1;
    end.x = Math.max(-0.64, Math.min(0.64, end.x + (dx * 2 * Math.min(128, w * 0.29)) / w));
    end.y = Math.max(-0.78, Math.min(0.74, end.y));
    end.unproject(camera);
    labels = [[end, rocketInfo[part][0], -6, '#acfff0']];
  }
  sceneText(labels);
}
const worldGroup = new T.Group();
scene.add(worldGroup);
worldGroup.add(earth, meridian, point, spine, eq);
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
function sceneText(items) {
  let board = $('annotations'),
    w = cv.clientWidth,
    h = cv.clientHeight;
  board.width = w * 2;
  board.height = h * 2;
  let g = board.getContext('2d');
  g.scale(2, 2);
  g.font = (w < 500 ? 11 : 14) + 'px Plex';
  g.textAlign = 'center';
  g.shadowColor = '#030812';
  g.shadowBlur = 5;
  for (let [p, l, dy, c] of items) {
    let v = p.clone().project(camera),
      x = ((1 + v.x) * w) / 2,
      y = ((1 - v.y) * h) / 2;
    if (x >= 0 && x <= w && y >= 0 && y <= h) {
      g.fillStyle = c || '#dceaff';
      g.fillText(l, Math.max(28, Math.min(w - 28, x)), y + dy);
    }
  }
}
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
<details><summary>Come si proteggono le sonde?</summary><p>Le particelle energetiche possono danneggiare sensori e circuiti. Si scelgono orbita, schermature e componenti resistenti alle radiazioni.</p><button onclick="openLab(7,4)">Materiali e protezione ↗</button></details><a href="https://science.nasa.gov/heliophysics/focus-areas/magnetosphere-ionosphere/" target="_blank">NASA · Magnetosfera ↗</a>`;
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

let hitStart = null;
cvClick();
function cvClick() {
  let el = $('view');
  el.addEventListener('pointerdown', e => (hitStart = [e.clientX, e.clientY]));
  el.addEventListener('pointerup', e => {
    if (
      !hitStart ||
      mode !== 8 ||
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
function drawNature() {
  pole.visible = mode === 6 && prec;
  spine.visible = mode === 6 || (mode === 8 && spaceMode === 2);
  spine.rotation.set(0, 0, 0);
  halos.visible = mode === 8 && spaceMode === 0;
  fields.visible = mode === 8 && spaceMode === 2;
  particles.visible = mode === 8 && spaceMode === 2;
  if (mode === 6 && prec) {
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
  }
  if (mode === 8) drawAir();
}

const names = [
  'Orbite',
  'Caduta e fuga',
  'Terra–Luna',
  'Stagioni',
  'Sistema solare',
  'Interno Terra',
  'Moti terrestri',
  'Esplorazioni',
  'Atmosfera'
];

function openLab(i, topic = -1) {
  document.body.classList.remove('home');
  tech = topic;
  techMenu(i);
  mode = i;
  document.body.classList.toggle('directory', i === 9);
  document.body.classList.toggle('bench', i >= 10);
  $('catalog').hidden = i !== 9;
  $('catalog').innerHTML = '';
  $('panel').scrollTop = 0;
  document.querySelector('#tools button:last-child').textContent = i >= 10 ? 'Dall’alto' : 'Polo nord';
  if (i >= 9) {
    document.body.classList.remove('explore');
    $('annotations').hidden = false;
    $('play').disabled = false;
    start();
    home();
    workshopPage(i);
    return;
  }
  prec = false;
  offset = 0;
  rays = spin = true;
  lock = false;
  near = false;
  scale = false;
  $('panel').innerHTML =
    '<small>LABORATORIO　/　0' +
    (i + 1) +
    '</small><h1>' +
    [
      'Quota e periodo',
      'Caduta e fuga',
      'Terra e Luna',
      'Le stagioni',
      'Sistema solare',
      'Dentro la Terra',
      'Moti terrestri',
      'Esplorazioni',
      'Terra e spazio'
    ][i] +
    '</h1>' +
    [
      '<p>Quale satellite rimane sempre sopra lo stesso punto dell’equatore?</p><div class="row"><button id="space" onclick="frameOf(false)">Dallo spazio</button><button id="ground" onclick="frameOf(true)">Dalla Terra</button></div><div class="card">' +
        rs
          .map(
            (r, j) =>
              '<article><div style="color:' +
              colors[j] +
              '">●　' +
              ['Geostazionaria', 'Orbita media', 'Orbita bassa'][j] +
              '</div><span>' +
              fmt(Math.round(r - R)) +
              ' km · ' +
              duration(P[j]) +
              '</span><sub id="n' +
              j +
              '"></sub></article>'
          )
          .join('') +
        '</div><p>Il punto bianco è a 15° E. Il satellite verde resta sulla sua verticale. Il dettaglio mostra la stessa Terra ingrandita.</p><button id="mag" onclick="near=!near;z=near?3.5:1;dirty=true;this.textContent=near?&quot;Tutte le orbite&quot;:&quot;Ingrandisci la Terra&quot;">Ingrandisci la Terra</button><button onclick="openLab(1)" style="margin-top:8px">Velocità di fuga ↗</button>',
      '<p>Da 400 km di quota, varia la velocità orizzontale. Quando la traiettoria evita il suolo?</p><div class="card">Velocità iniziale<h1 id="speed"></h1><input type="range" min="0" max="13" step=".01" id="vel" aria-label="Velocità" oninput="launch(+this.value)"><div class="row"><button onclick="launch(0)">Da fermo</button><button onclick="launch(Math.sqrt(M/6778))">Circolare</button><button onclick="launch(escapeV)">Fuga</button></div><article id="fall"></article></div><p>A 400 km la soglia è circa 10,845 km/s. Anche in fuga la gravità continua a rallentare il corpo.</p>',
      moonIntro +
        '<p>Osserva lo stesso istante dallo spazio e dalla Terra. Il Sole illumina il sistema da destra nella vista iniziale.</p><div class="row"><button id="did" onclick="scale=false;dirty=true">Didattica</button><button id="real" onclick="scale=true;dirty=true">In scala</button></div><div class="card"><small>VISTA DALLA TERRA</small><article class="row"><canvas width="270" height="270" id="phase"></canvas><div id="lit"></div></article><article>Distanza media tra i centri<br><span>384.400 km</span></article></div><p><div class="row"><button onclick="seek(0)">Nuova</button><button onclick="seek(29.53/4)">Quarto</button><button onclick="seek(29.53/2)">Piena</button></div><p>Il ciclo delle fasi dura circa 29,53 giorni. La rivoluzione rispetto alle stelle ne richiede circa 27,3.</p></div>',
      '<p>Come cambia il giorno a Villadossola se modifichi l’inclinazione dell’asse?</p><div class="card">Inclinazione dell’asse <output id="deg"></output><input id="tilt" aria-label="Inclinazione" type="range" min="0" max="60" step=".01" value="' +
        tilt +
        '" oninput="angle(+this.value)"><div class="row"><button onclick="angle(0)">0°</button><button onclick="angle(23.44)">23,44°</button></div><article>Ore di luce · 46,07° N<br><span id="light"></span></article><article>Altezza del Sole a mezzogiorno<br><span id="alt"></span></article></div><p><label><input type="checkbox" checked onchange="rays=this.checked;dirty=true"> Raggi solari</label> <label><input type="checkbox" checked onchange="offset+=(spin?1:-1)*t*tau/365;spin=this.checked;dirty=true"> Rotazione lenta</label></p><div class="row"><button onclick="seek(0)">Giugno</button><button onclick="jumpSeason(2)">Dicembre</button></div><div class="row"><button onclick="jumpSeason(3)">Marzo</button><button onclick="jumpSeason(1)">Settembre</button></div><label><input id="exag" type="checkbox" onchange="dirty=true"> Accentua ellisse nella mappa</label><details><summary>Perché sembra un cerchio?</summary><p>L’eccentricità è circa 0,0167. Il Sole è in un fuoco. Tra gennaio e luglio la distanza varia da circa 147 a 152 milioni di km. Il disegno amplificato usa 0,58 e lascia invariati i dati.</p><div class="row"><button onclick="seek(196)">Perielio</button><button onclick="seek(13.5)">Afelio</button></div><p>A gennaio la Terra è più vicina al Sole e in Italia è inverno. Confronta la durata del giorno a inclinazioni diverse.</p></details>',
      systemPanel(),
      innerPanel(),
      moveTabs(),
      historyPanel(),
      environmentPanel()
    ][i];
  if (i < 2) $('panel').insertAdjacentHTML('afterbegin', '<div class="lessons">' + lessons[i] + '</div>');
  $('panel').scrollTop = 0;
  sync = locked = true;
  sc = 0;
  closePlanet = false;
  wide = false;
  opening = 84;
  layer = 1;
  if (i === 4) {
    reOrbit();
    choose(2);
  }
  if (i === 5) cut();
  $('bar').max = [D, 1, 29.53, 365, 365.256, 360, 1, 1, 24][i];
  home();
  start();
  if (i === 1) launch(v);
  if (i === 2) lunarTab(true);
  document.body.classList.toggle('explore', i === 7);
  $('play').disabled = false;
  if (i === 6) {
    fixed = false;
    spinRate = orbitRate = 1;
    periodView = 'yr';
    slow = true;
    resetMotion();
  }
  if (i === 8) airTab(0);
  if (i === 7) {
    allPaths = true;
    zoomSat = false;
    $('satellite').classList.remove('large');
    filterHistory();
  }
}
function angle(a) {
  tilt = a;
  $('tilt').value = a;
  dirty = true;
}
function frameOf(b) {
  az = b ? 0.55 : 0;
  lock = b;
  dirty = true;
}
function home() {
  if (mode >= 9) {
    z = 1;
    az = mode === 10 ? 0.24 : mode === 11 ? 0.48 : channel === 0 ? 0.81 : 0;
    el = mode === 10 ? 0.065 : mode === 11 ? 0.28 : channel === 0 ? 0.16 : 0;
    dirty = true;
    return;
  }
  near = false;
  if ($('mag')) $('mag').textContent = 'Ingrandisci la Terra';
  z = 1;
  az = 0;
  el = [0.72, 1.46, sync ? 1.48 : 1.25, 0.075, 0.79, 0.19, prec ? 0.32 : 0.48, 0.715, 0.06][mode];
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
let cv = $('view');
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
function draw() {
  if (!cv.width || !cv.height) return;
  if (mode >= 9) {
    drawWorkshop();
    return;
  }
  if (mode === 7) {
    drawHistory();
    return;
  }
  let w = cv.clientWidth,
    h = cv.clientHeight,
    rot = (t * tau) / D,
    ang = rot + 1.15,
    dist = scale ? 384400 / R : 5,
    L =
      [
        7.75,
        maxR * 1.28,
        sync ? 4.7 : dist * 1.23,
        w < 500 ? 1.39 : 1.235,
        closePlanet ? (selected === 5 ? 2.55 : 1.27) : sc ? 35 : 11.85,
        1.22,
        prec ? 2.08 : Math.max(4.05, (6.37 * h) / w),
        1,
        [2.16, 2.4, 3.8][spaceMode]
      ][mode] / z,
    unit = (2 * L) / Math.min(w, h),
    a = az + (lock ? rot : 0) + (mode === 3 ? season(t) - 0.39 : mode === 6 && !prec ? -0.21 : 0);
  camera.left = (-w * unit) / 2;
  camera.right = -camera.left;
  camera.top = (h * unit) / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.position.copy(pos(a, 110 * Math.cos(el)));
  camera.position.y = 110 * Math.sin(el);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  worldGroup.position.set(0, 0, 0);
  worldGroup.rotation.z = 0;
  travel.visible = mode === 6 && !prec;
  $('annotations').hidden = !travel.visible;
  sun.target = scene;
  eq.rotation.set(0, 0, 0);
  earth.rotation.set(0, ang - pi / 2 - pi / 12, 0, 'ZXY');
  sun.position.set(-3, 4, 7);
  ambient.intensity = 0.14;
  rings.forEach((r, j) => {
    r.visible = mode === 0;
    dots[j].visible = !mode || (mode === 1 && !j);
    dots[j].scale.setScalar(unit * 4.5);
  });
  anchor.visible = link.visible = !mode;
  axis.visible = eq.visible = mode === 3;
  path.visible = mode === 1;
  lunar.visible = moon.visible = mode === 2;
  $('tag').textContent = '';
  $('bar').value = t;
  function tag(o, str) {
    let p = o.position.clone().project(camera),
      x = ((p.x + 1) * w) / 2,
      y = ((1 - p.y) * h) / 2;
    if (x < 0 || x > w || y < 0 || y > h) return;
    Object.assign($('tag').style, { left: Math.min(w - 78, x + 9) + 'px', top: y - 22 + 'px' });
    $('tag').textContent = str;
  }
  if (!mode) {
    $('space').className = lock ? '' : 'active';
    $('ground').className = lock ? 'active' : '';
    link.rotation.y = ang;
    anchor.position.copy(pos(ang, 1.01));
    anchor.scale.setScalar(3 * unit);
    dots.forEach((o, j) => {
      o.position.copy(pos([1.15, -0.85, 0.29][j] + (t * tau) / P[j], rs[j] / R));
      $('n' + j).textContent =
        j === 0 ? 'Longitudine fissa · 15° E' : fmt(t / P[j], 2) + ' giri rispetto alle stelle';
    });
    tag(dots[0], 'GEO');
    $('caption').textContent =
      (lock ? 'Vista solidale con la Terra' : 'Vista inerziale') + '　/　Scala reale';
    $('clock').textContent = duration(t);
  }
  if (mode === 1) {
    let cut = maxR > 9;
    let result = impact
      ? 'Impatto'
      : Math.abs(v - escapeV) < 1e-8
        ? 'Fuga · parabola'
        : v > escapeV
          ? 'Fuga · iperbole'
          : Math.abs(v - Math.sqrt(M / 6778)) < 0.00001
            ? 'Orbita circolare'
            : 'Orbita ellittica';
    dots[0].position.copy(track[Math.floor(t / 2)]);
    $('fall').innerHTML =
      'Quota attuale<br><span>' +
      fmt(Math.max(0, R * (dots[0].position.length() - 1))) +
      ' km</span><sub>' +
      result +
      ' · ' +
      (cut ? 'tratto iniziale' : (impact ? 'dopo ' : 'giro in ') + duration(+$('bar').max)) +
      '</sub>';
    $('caption').textContent = 'Traiettoria prevista · Senza atmosfera';
    $('clock').textContent = Math.floor(t / 60) + ' m ' + Math.floor(t % 60) + ' s';
  }
  earth.visible = mode < 4 || mode === 6 || mode === 8;
  inside.visible = mode === 5;
  solar.visible = mode === 4;
  $('labels').hidden = mode !== 4;
  syncGroup.visible = mode === 2 && sync;
  moon.visible = mode === 2 && !sync;
  sun.intensity = 3.8;
  if (mode === 5) ambient.intensity = 0.64;
  if (mode === 5) {
    inside.rotation.y = (t * pi) / 180 + 0.36;
    $('caption').textContent = wide
      ? 'Crosta ingrandita · Colori convenzionali'
      : 'Raggi in scala · Colori convenzionali';
    $('clock').textContent = fmt(t, 0) + '°';
  }
  if (mode === 4) drawSolar(w, h);
  if (mode === 2 && sync) syncDraw();
  if (mode === 2 && !sync) {
    let q = (t * tau) / 29.53,
      c = Math.cos(q),
      s = Math.sin(q);
    sun.position.set(1, 0, 0);
    ambient.intensity = 0.042;
    earth.rotation.y = t * tau;
    moon.position.copy(pos(pi / 2 + q, dist));
    moon.rotation.y = q + pi;
    lunar.scale.setScalar(dist);
    tag(moon, 'Luna');
    $('real').className = scale ? 'active' : '';
    $('did').className = scale ? '' : 'active';
    $('caption').textContent = scale ? 'Scala reale' : 'Distanza compressa';
    $('clock').textContent = fmt(t, 2) + ' g';
    $('lit').innerHTML =
      [
        'Luna nuova',
        'Falce crescente',
        'Primo quarto',
        'Gibbosa crescente',
        'Luna piena',
        'Gibbosa calante',
        'Ultimo quarto',
        'Falce calante'
      ][Math.round((q * 8) / tau) % 8] +
      '<sub>' +
      fmt((1 - c) * 50) +
      '% illuminato</sub>';
    showPhase(s, c);
  }
  beamGroup.visible = mode === 3 && rays;
  point.visible = meridian.visible = mode === 6 && !prec;
  $('year').hidden = mode !== 3;
  drawNature();
  if (mode === 6 && !prec) motionDraw();
  if (mode === 3) {
    let q = season(t),
      b = (tilt * pi) / 180,
      dec = Math.asin(Math.sin(b) * Math.cos(q)),
      lat = (46.07 * pi) / 180;
    earth.rotation.z = axis.rotation.z = eq.rotation.z = b;
    earth.rotation.y = -2.16 + q + offset + (spin ? q : 0);
    beamGroup.rotation.y = q;
    mapYear(q);
    sun.position.set(-Math.cos(q), 0, Math.sin(q));
    $('deg').textContent = fmt(tilt, 2) + '°';
    $('light').textContent = duration(
      (86400 * Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat) * Math.tan(dec))))) / pi
    );
    $('alt').textContent = fmt(90 - (Math.abs(lat - dec) * 180) / pi) + '°';
    $('caption').textContent = 'Vista solidale con la direzione del Sole';
    $('clock').textContent = new Date(Date.UTC(2026, 5, 21) + t * 86400000).toLocaleDateString('it-IT', {
      month: 'short',
      day: 'numeric'
    });
  }
  $('detail').hidden = mode !== 0 || z > 1.3;
  if (!$('detail').hidden) {
    let d = $('detail').getContext('2d');
    let c = camera.clone();
    c.left = c.bottom = -1.05;
    c.right = c.top = 1.05;
    c.updateProjectionMatrix();
    rings.forEach(o => (o.visible = false));
    dots.forEach(o => (o.visible = false));
    link.visible = false;
    anchor.scale.setScalar(0.046);
    web.setViewport(0, 0, 280, 280);
    web.render(scene, c);
    d.clearRect(0, 0, 360, 360);
    d.drawImage(
      cv,
      0,
      cv.height - 280 * web.getPixelRatio(),
      280 * web.getPixelRatio(),
      280 * web.getPixelRatio(),
      0,
      0,
      360,
      360
    );
    rings.forEach(o => (o.visible = true));
    dots.forEach(o => (o.visible = true));
    link.visible = true;
    anchor.scale.setScalar(3 * unit);
    web.setViewport(0, 0, w, h);
  }
  web.render(scene, camera);
}
let last = 0;
function loop(ms) {
  if (run) {
    t = Math.min(
      +$('bar').max,
      t +
        (Math.min(0.2, (ms - last) / 1000) * parseFloat($('rate').value) * $('bar').max) /
          (mode === 7
            ? subset.length * 12
            : mode === 12
              ? 6
              : mode === 10 && flight
                ? 20
                : mode === 11 || mode === 10
                  ? 16
                  : 40)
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
openHome();
requestAnimationFrame(loop);
document.fonts.ready.then(() => {
  dirty = true;
});
