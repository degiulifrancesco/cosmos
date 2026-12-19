// Laboratorio · Le stagioni (Conoscenza 04)
// Inclinazione dell'asse, ore di luce e altezza del Sole a Villadossola, orbita ellittica.
let tilt = 23.44,
  axis = line([new V(0, -1.225, 0), new V(0, 1.225, 0)], '#d9faff');
let rays = true,
  spin = true,
  offset = 0;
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
inScenaTerra(axis, beamGroup);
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
function angle(a) {
  tilt = a;
  $('tilt').value = a;
  dirty = true;
}
// Mesi delle tappe nel pannello: solstizi ed equinozi.
const MESI_STAGIONI = { giugno: 0, settembre: 1, dicembre: 2, marzo: 3 };
registra({
  id: 'stagioni',
  numero: 3,
  menu: 'Stagioni',
  ordine: 1,
  titolo: 'Le stagioni',
  texture: ['terra'],
  pannello: () =>
    '<p>Come cambia il giorno a Villadossola se modifichi l’inclinazione dell’asse?</p><div class="card">Inclinazione dell’asse <output id="deg"></output><input id="tilt" aria-label="Inclinazione" type="range" min="0" max="60" step=".01" value="' +
    tilt +
    '" oninput="angle(+this.value)"><div class="row"><button onclick="angle(0)">0°</button><button onclick="angle(23.44)">23,44°</button></div><article>Ore di luce · 46,07° N<br><span id="light"></span></article><article>Altezza del Sole a mezzogiorno<br><span id="alt"></span></article></div><p><label><input type="checkbox" checked onchange="rays=this.checked;dirty=true"> Raggi solari</label> <label><input type="checkbox" checked onchange="offset+=(spin?1:-1)*t*tau/365;spin=this.checked;dirty=true"> Rotazione lenta</label></p><div class="row"><button onclick="seek(0)">Giugno</button><button onclick="jumpSeason(2)">Dicembre</button></div><div class="row"><button onclick="jumpSeason(3)">Marzo</button><button onclick="jumpSeason(1)">Settembre</button></div><label><input id="exag" type="checkbox" onchange="dirty=true"> Accentua ellisse nella mappa</label><details><summary>Perché sembra un cerchio?</summary><p>L’eccentricità è circa 0,0167. Il Sole è in un fuoco. Tra gennaio e luglio la distanza varia da circa 147 a 152 milioni di km. Il disegno amplificato usa 0,58 e lascia invariati i dati.</p><div class="row"><button onclick="seek(196)">Perielio</button><button onclick="seek(13.5)">Afelio</button></div><p>A gennaio la Terra è più vicina al Sole e in Italia è inverno. Confronta la durata del giorno a inclinazioni diverse.</p></details>',
  prepara() {
    offset = 0;
    rays = spin = true;
  },
  cursore: 365,
  elevazione: 0.075,
  campo: w => (w < 500 ? 1.39 : 1.235),
  azimut: () => season(t) - 0.39,
  parametri: {
    mese: x => (x in MESI_STAGIONI ? (MESI_STAGIONI[x] ? jumpSeason(MESI_STAGIONI[x]) : seek(0)) : 0),
    inclinazione: x => angle(Math.min(60, Math.max(0, +x || 0)))
  },
  stato: () => (tilt !== 23.44 ? { inclinazione: +tilt.toFixed(2) } : {}),
  disegna() {
    earth.visible = axis.visible = eq.visible = true;
    beamGroup.visible = rays;
    $('year').hidden = false;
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
});
