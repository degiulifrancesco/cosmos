// Laboratorio · Caduta e fuga (Conoscenza 02)
// Un corpo lanciato in orizzontale da 400 km: impatto, orbita ellittica, circolare, fuga.
let v = 7, // velocità iniziale, km/s: resta quella dell'ultimo lancio
  track = [],
  impact = false,
  maxR = 1,
  path = line([], colors[0]);
const escapeV = Math.sqrt((2 * M) / 6778);
inScenaTerra(path);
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
registra({
  id: 'caduta',
  numero: 1,
  menu: 'Caduta e fuga',
  ordine: 6,
  titolo: 'Caduta e fuga',
  texture: ['terra'],
  lezioni: `<details><summary>Si può cadere senza toccare terra?</summary><p>Inizia da fermo. Poi prova 7 km/s e infine la velocità circolare. La gravità devia continuamente il moto. Se la velocità è sufficiente la Terra si incurva sotto il satellite tanto quanto il satellite cade.</p><div class="row"><button onclick="launch(7)">7 km/s</button><button onclick="launch(Math.sqrt(M/6778))">7,669 km/s</button></div></details><details><summary>Quando si riesce a fuggire?</summary><p>Confronta due lanci molto vicini alla soglia. A 10,84 km/s il corpo torna, anche se il primo tratto sembra aperto. A 10,85 km/s si allontana senza tornare nel modello ideale.</p><div class="row"><button onclick="launch(10.84)">10,84 km/s</button><button onclick="launch(10.85)">10,85 km/s</button></div><p>Alla stessa quota la velocità di fuga vale √2 volte quella circolare. Alla soglia la traiettoria è parabolica, oltre è iperbolica. La simulazione mostra al massimo nove raggi terrestri e trascura atmosfera, Luna e Sole.</p></details>`,
  pannello: () =>
    '<p>Da 400 km di quota, varia la velocità orizzontale. Quando la traiettoria evita il suolo?</p><div class="card">Velocità iniziale<h1 id="speed"></h1><input type="range" min="0" max="13" step=".01" id="vel" aria-label="Velocità" oninput="launch(+this.value)"><div class="row"><button onclick="launch(0)">Da fermo</button><button onclick="launch(Math.sqrt(M/6778))">Circolare</button><button onclick="launch(escapeV)">Fuga</button></div><article id="fall"></article></div><p>A 400 km la soglia è circa 10,845 km/s. Anche in fuga la gravità continua a rallentare il corpo.</p>',
  apri() {
    launch(v);
  },
  elevazione: 1.46,
  campo: () => maxR * 1.28,
  parametri: {
    v: x => launch(Math.min(13, Math.max(0, +x || 0)))
  },
  stato: () => ({ v: +v.toFixed(4) }),
  disegna(w, h, unit) {
    earth.visible = path.visible = dots[0].visible = true;
    dots.forEach(o => o.scale.setScalar(unit * 4.5));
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
});
