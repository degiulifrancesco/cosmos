// COSMOS · base comune a tutti i laboratori.
// Costanti fisiche, motore 3D, scena principale con Terra, Luna e stelle, funzioni di disegno condivise.
// Le texture si caricano solo quando un laboratorio che le usa viene aperto (vedi richiediTexture).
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
  cv = $('view');
const fmt = (n, d = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: d }),
  duration = s =>
    Math.floor(Math.round(s / 60) / 60) + ' h ' + String(Math.round(s / 60) % 60).padStart(2, '0') + ' min';
// Stato della vista, comune a tutti i laboratori: ridisegno, tempo del cursore, riproduzione, zoom e camera.
let dirty = true,
  t = 0,
  run = false,
  z = 1,
  az = 0,
  el = 0.62,
  drag;

// Texture su richiesta. Ogni gruppo elenca i file che un laboratorio può chiedere con `texture: [...]`
// nel registro; i laboratori possono aggiungere gruppi propri (per esempio i pianeti).
const TEXTURE = {
  terra: ['assets/texture/terra.jpg', 'assets/texture/luci-notturne.png', 'assets/texture/nuvole.png'],
  luna: ['assets/texture/luna.jpg'],
  sole: ['assets/texture/sole.jpg']
};
const texture = {}; // percorso → { mappa, stato: 0 da caricare, 1 in arrivo, 2 pronta }
function tex(src) {
  let x = new T.Texture();
  x.colorSpace = T.SRGBColorSpace;
  texture[src] = { mappa: x, stato: 0 };
  return x;
}
function richiediTexture(gruppi) {
  for (let g of gruppi)
    for (let src of TEXTURE[g]) {
      let voce = texture[src];
      if (!voce || voce.stato) continue;
      voce.stato = 1;
      let img = new Image();
      img.onload = () => {
        voce.mappa.image = img;
        voce.mappa.needsUpdate = true;
        voce.stato = 2;
        dirty = true;
      };
      img.src = src;
    }
}
function globe(r, map) {
  let o = new T.Mesh(
    new T.SphereGeometry(r, 96, 64),
    new T.MeshPhongMaterial({ map: tex(map), shininess: 7, specular: 0x151515 })
  );
  scene.add(o);
  return o;
}
let earth = globe(1, TEXTURE.terra[0]),
  moon = globe(1737 / R, TEXTURE.luna[0]),
  cloud = globe(1.007, TEXTURE.terra[2]);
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
// L'equatore serve a Stagioni e a Moti terrestri.
let eq = ring(1.008, '#86dddc');
const lightMap = tex(TEXTURE.terra[1]);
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
// La Terra è dentro un gruppo che Moti terrestri sposta lungo l'orbita; negli altri laboratori resta al centro.
const worldGroup = new T.Group();
scene.add(worldGroup);
worldGroup.add(earth, eq);
inScenaTerra(earth, moon, eq);

// Etichette di testo sul canvas delle annotazioni, agganciate a punti della scena.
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

// Caricamento di uno script di dati solo quando serve. Nel file offline i dati sono già incorporati.
function caricaScript(src) {
  return new Promise((ok, errore) => {
    let s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = errore;
    document.head.appendChild(s);
  });
}
