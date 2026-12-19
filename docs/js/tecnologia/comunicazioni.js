// Laboratorio · Comunicazioni (Tecnologia 03)
// Copertura e orizzonte di un satellite, ritardo del segnale fino alla Luna e a Marte, trilaterazione GPS.
const signal = group(labRoot);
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
    `<p>Quanto tempo passa fra un comando e la prima risposta possibile?</p><div class="row"><button onclick="setDistance(35786)">GEO</button><button onclick="setDistance(384400)">Luna</button><button onclick="setDistance(225000000)">Marte</button></div><label>Distanza Terra–Marte, in milioni di km<input id="marsRange" type="range" min="55" max="400" value="225" oninput="setDistance(this.value*1000000)"></label><div class="card" id="outcome"></div><p>Prova a guidare un rover con un ritardo di diversi minuti. Quali decisioni deve prendere da solo?</p><details><summary>Calcolo del ritardo</summary><p>Tempo di andata = distanza divisa per 299.792,458 km/s. La risposta parte immediatamente. Sono trascurati elaborazione, atmosfera e movimento durante il viaggio. Distanza lunare media, valori marziani esemplificativi.</p></details><button class="jump" onclick="apriPercorso(3)">Atterraggio e robotica ↗</button>`,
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
const SCHEDE_RADIO = ['copertura', 'ritardo', 'gps'];
registra({
  id: 'comunicazioni',
  numero: 12,
  famiglia: 'tecnologia',
  scena: 'officina',
  titolo: 'Comunicazioni',
  posto: 3,
  domanda: 'Quanto impiega un segnale a raggiungerci?',
  immagine: 8,
  gruppo: signal,
  texture: ['terra', 'luna', 'marte'],
  pannello: radioPanel,
  apri() {
    linkAlt = altitude;
    stationAngle = 18;
    err = 0;
    gpsN = 2;
    radioTab(0);
  },
  vista: () => (channel === 0 ? { az: 0.81, el: 0.16 } : { az: 0, el: 0 }),
  durata: 6,
  campo: (w, h) =>
    channel === 0
      ? Math.max(1.48, (rangeL * h) / w)
      : channel === 1
        ? Math.max(2.1, (4.6 * h) / w)
        : Math.max(5.5, (4.5 * h) / w),
  parametri: {
    scheda: x => SCHEDE_RADIO.includes(x) && radioTab(SCHEDE_RADIO.indexOf(x))
  },
  stato: () => (channel ? { scheda: SCHEDE_RADIO[channel] } : {}),
  disegna() {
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
  },
  etichette: (w, h, unit) =>
    signalLabels.map(([v, l, dy]) => [v, l, channel === 1 ? -Math.min(1.14 / unit + 15, h * 0.36) : dy])
});
