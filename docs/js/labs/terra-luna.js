// Laboratorio · Terra e Luna (Conoscenza 03)
// Moto sincrono della Luna e fasi lunari, con distanza didattica o in scala.
let scale = false, // distanza Terra–Luna in scala reale
  lunar = ring(1, '#93b7d9');
inScenaTerra(lunar);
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
inScenaTerra(syncGroup);
registra({
  id: 'terra-luna',
  numero: 2,
  menu: 'Terra–Luna',
  ordine: 2,
  titolo: 'Terra e Luna',
  texture: ['terra', 'luna'],
  pannello: () =>
    moonIntro +
    '<p>Osserva lo stesso istante dallo spazio e dalla Terra. Il Sole illumina il sistema da destra nella vista iniziale.</p><div class="row"><button id="did" onclick="scale=false;dirty=true">Didattica</button><button id="real" onclick="scale=true;dirty=true">In scala</button></div><div class="card"><small>VISTA DALLA TERRA</small><article class="row"><canvas width="270" height="270" id="phase"></canvas><div id="lit"></div></article><article>Distanza media tra i centri<br><span>384.400 km</span></article></div><p><div class="row"><button onclick="seek(0)">Nuova</button><button onclick="seek(29.53/4)">Quarto</button><button onclick="seek(29.53/2)">Piena</button></div><p>Il ciclo delle fasi dura circa 29,53 giorni. La rivoluzione rispetto alle stelle ne richiede circa 27,3.</p></div>',
  prepara() {
    scale = false;
    sync = locked = true;
  },
  apri() {
    lunarTab(true);
  },
  cursore: 29.53,
  elevazione: () => (sync ? 1.48 : 1.25),
  campo: () => (sync ? 4.7 : (scale ? 384400 / R : 5) * 1.23),
  parametri: {
    vista: x => lunarTab(x !== 'fasi'),
    scala: x => {
      scale = x === 'reale';
      dirty = true;
    }
  },
  stato: () => Object.assign(sync ? {} : { vista: 'fasi' }, scale && !sync ? { scala: 'reale' } : {}),
  disegna(w, h, unit) {
    let dist = scale ? 384400 / R : 5;
    earth.visible = lunar.visible = true;
    syncGroup.visible = sync;
    moon.visible = !sync;
    if (sync) syncDraw();
    else {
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
  }
});
