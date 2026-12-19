// Mappa dei mezzi · l'ingresso alla parte Tecnologia.
// Mappa a raggiera: otto famiglie di mezzi raggruppate per compito, a sinistra quelle che lavorano vicino alla
// Terra, a destra quelle che vanno verso altri mondi. Le linee tratteggiate uniscono famiglie che lavorano
// insieme. Le posizioni sono scelte a mano (percentuali della mappa), non calcolate, perché la figura resti
// stabile e leggibile alla LIM. Sotto gli 850 px di larghezza la mappa diventa un elenco.
//
// Ogni famiglia: x, y (centro del nodo, %), immagine (numero della missione nei fogli di illustrazioni),
// esempi [missione, nome, dettaglio], laboratori collegati (id del registro), testi della scheda.
const MEZZI = [
  {
    id: 'lanciatori',
    nome: 'Lanciatori',
    compito: 'Portare in orbita',
    x: 11,
    y: 50,
    immagine: 9,
    definizione:
      'Razzi che portano un carico dalla superficie fino all’orbita o più lontano. Lavorano per pochi minuti: gli stadi esauriti si staccano e ricadono.',
    vincolo:
      'Per restare in orbita a 400 km servono circa 7,7 km/s in orizzontale, come mostra Caduta e fuga, e il razzo deve portare con sé tutto il propellente: circa nove decimi della massa al decollo.',
    energia:
      'La spinta viene dalla combustione dei propellenti. Per l’elettronica bastano le batterie: il volo dura pochi minuti.',
    esempi: [
      [9, 'Space Shuttle', 'Columbia · 1981'],
      [4, 'Saturn V', 'Apollo 11 · 1969'],
      [0, 'Derivato dell’R-7', 'Sputnik 1 · 1957']
    ],
    laboratori: ['razzi']
  },
  {
    id: 'satelliti',
    nome: 'Satelliti',
    compito: 'Lavorare intorno alla Terra',
    x: 26,
    y: 76,
    immagine: 0,
    definizione:
      'Veicoli senza equipaggio che girano intorno alla Terra per anni: osservano, misurano, trasmettono segnali.',
    vincolo:
      'Funzionare per anni senza manutenzione. In orbita bassa passano dalla luce all’ombra a ogni giro, circa ogni ora e mezza: calore ed energia vanno gestiti di continuo.',
    energia:
      'Pannelli solari, con batterie per le fasi in ombra. Sputnik 1 aveva solo batterie e tacque dopo tre settimane.',
    esempi: [[0, 'Sputnik 1', 'primo satellite · 1957']],
    nota: 'Fra le 24 missioni di COSMOS mancano i satelliti che usiamo ogni giorno: meteo, televisione, navigazione (GPS e Galileo).',
    laboratori: ['satelliti', 'comunicazioni', 'sostenibilita']
  },
  {
    id: 'equipaggio',
    nome: 'Veicoli con equipaggio',
    compito: 'Portare e ospitare persone',
    x: 26,
    y: 24,
    immagine: 13,
    definizione:
      'Capsule, spazioplani e stazioni. Devono tenere in vita le persone e, tranne le stazioni, riportarle a terra.',
    vincolo:
      'Aria, acqua, temperatura giusta e protezione dalle radiazioni per tutto il volo. Al rientro l’aria compressa davanti al veicolo arriva a migliaia di gradi: serve uno scudo termico.',
    energia:
      'Le Apollo e lo Space Shuttle avevano celle a combustibile, che producevano anche l’acqua da bere. La Stazione spaziale internazionale usa grandi pannelli solari.',
    esempi: [
      [2, 'Vostok 1', 'capsula · 1961'],
      [4, 'Apollo 11', 'capsula e modulo lunare · 1969'],
      [9, 'Columbia', 'spazioplano · 1981'],
      [13, 'Stazione spaziale internazionale', 'stazione · 1998']
    ],
    laboratori: ['architettura', 'materiali']
  },
  {
    id: 'osservatori',
    nome: 'Osservatori spaziali',
    compito: 'Guardare lontano',
    x: 50,
    y: 13.5,
    immagine: 22,
    definizione:
      'Telescopi portati sopra l’atmosfera, che assorbe parte della luce e fa tremolare le immagini.',
    vincolo:
      'Puntare con una precisione estrema e restare immobili. Per osservare l’infrarosso il telescopio deve essere freddissimo: Webb lavora sotto i −220 °C, all’ombra di uno schermo grande come un campo da tennis.',
    energia: 'Pannelli solari, rivolti al Sole mentre il telescopio guarda dalla parte opposta.',
    esempi: [
      [11, 'Hubble', 'orbita bassa · 1990'],
      [22, 'James Webb', 'a 1,5 milioni di km · 2021']
    ],
    laboratori: ['materiali']
  },
  {
    id: 'sorvolo',
    nome: 'Sonde di sorvolo',
    compito: 'Passare accanto',
    x: 74,
    y: 24,
    immagine: 7,
    definizione:
      'Sonde che passano vicino a uno o più corpi celesti senza fermarsi: hanno poche ore per osservare, poi proseguono.',
    vincolo:
      'Arrivare nel punto giusto dopo anni di viaggio. Ogni passaggio ravvicinato può anche cambiare la rotta della sonda e accelerarla verso la meta successiva.',
    energia:
      'Lontano dal Sole i pannelli solari non bastano: Voyager e New Horizons hanno generatori a radioisotopi.',
    esempi: [
      [1, 'Luna 3', 'Luna · 1959'],
      [3, 'Mariner 2', 'Venere · 1962'],
      [7, 'Voyager 2', 'pianeti esterni · 1977'],
      [8, 'Voyager 1', 'pianeti esterni · 1977'],
      [16, 'New Horizons', 'Plutone · 2006']
    ],
    laboratori: ['energia', 'comunicazioni']
  },
  {
    id: 'orbita',
    nome: 'Sonde in orbita',
    compito: 'Restare attorno a un altro mondo',
    x: 89,
    y: 50,
    immagine: 12,
    definizione:
      'Sonde che all’arrivo frenano e si fanno catturare dalla gravità di un pianeta o di una cometa, per studiarli per anni.',
    vincolo:
      'La frenata avviene lontanissimo dalla Terra e il segnale impiega minuti o ore: la manovra è programmata in anticipo e la sonda la esegue da sola.',
    energia:
      'Galileo e Cassini avevano generatori a radioisotopi; Juno, a Giove, usa grandi pannelli solari.',
    esempi: [
      [10, 'Galileo', 'Giove · 1989'],
      [12, 'Cassini', 'Saturno · 1997'],
      [14, 'Rosetta', 'cometa 67P · 2004'],
      [15, 'MESSENGER', 'Mercurio · 2004'],
      [17, 'Juno', 'Giove · 2011']
    ],
    laboratori: ['energia', 'comunicazioni']
  },
  {
    id: 'superficie',
    nome: 'Lander e rover',
    compito: 'Scendere e muoversi sul suolo',
    x: 74,
    y: 76,
    immagine: 20,
    definizione:
      'Lander che si posano su un altro corpo, sonde che attraversano un’atmosfera, rover che si spostano sul terreno.',
    vincolo:
      'Atterrare senza pista e senza aiuto da Terra, poi decidere da soli: un comando per Marte impiega da circa 3 a 22 minuti ad arrivare.',
    energia:
      'Perseverance ha un generatore a radioisotopi. Philae si fermò in un punto d’ombra e rimase presto senza energia.',
    esempi: [
      [4, 'Eagle', 'Luna · 1969'],
      [5, 'Venera 7', 'Venere · 1970'],
      [6, 'Viking 1 e 2', 'Marte · 1975'],
      [12, 'Huygens', 'Titano · 1997'],
      [14, 'Philae', 'cometa 67P · 2004'],
      [20, 'Perseverance', 'Marte · 2020'],
      [23, 'Vikram e Pragyan', 'Luna · 2023']
    ],
    laboratori: ['robotica', 'energia']
  },
  {
    id: 'speciali',
    nome: 'Campioni, impatti, Sole',
    compito: 'Un’impresa particolare',
    x: 50,
    y: 86,
    immagine: 19,
    definizione:
      'Sonde costruite per un compito unico: riportare a Terra un campione, colpire un asteroide, avvicinarsi al Sole come nessuno prima.',
    vincolo:
      'Ogni impresa è nuova. OSIRIS-REx ha toccato l’asteroide Bennu per pochi secondi; DART ha cambiato l’orbita di un piccolo asteroide colpendolo; Parker sopporta il calore dietro uno scudo di composito di carbonio.',
    energia:
      'Pannelli solari. Vicino al Sole quelli di Parker si ritirano quasi del tutto dietro lo scudo e sono raffreddati ad acqua.',
    esempi: [
      [18, 'OSIRIS-REx', 'asteroide Bennu · 2016'],
      [19, 'Parker Solar Probe', 'Sole · 2018'],
      [21, 'DART', 'asteroide Dimorphos · 2021']
    ],
    laboratori: ['materiali']
  }
];
// Collegamenti fra famiglie: [da, a, etichetta, x, y]. L'etichetta sta nel punto (x, y), in percentuale della
// mappa, scelto a mano in uno spazio libero; la curva passa per quel punto.
const LEGAMI = [
  ['lanciatori', 'equipaggio', 'lo Shuttle era entrambi', 9, 27],
  ['lanciatori', 'satelliti', 'li porta in orbita', 9, 72],
  ['equipaggio', 'osservatori', 'gli astronauti hanno riparato Hubble', 30, 6],
  ['orbita', 'superficie', 'fa da ponte radio', 90, 72]
];
const MEZZO = Object.fromEntries(MEZZI.map(m => [m.id, m]));
let mezzoScelto = null;

function sfondo(id) {
  let f = foglio(id);
  return 'class="foto ' + f.classe + '" style="background-position:' + f.posizione + '"';
}
function schedaMezzo(m) {
  if (!m)
    return `<small>COME SI LEGGE</small>
<p>Otto famiglie di mezzi, raggruppate per <b>compito</b>: da quelle che lavorano vicino alla Terra, a sinistra sulla mappa, a quelle che vanno verso altri mondi, a destra.</p>
<p>Ogni ramo parte dal centro. Le linee tratteggiate uniscono famiglie che lavorano insieme.</p>
<div class="card"><small>PRIMA DI APRIRE UNA FAMIGLIA</small><p>Un satellite e un rover su Marte devono entrambi produrre energia e comunicare con la Terra. Quale problema ha il rover che il satellite non ha?</p></div>
<p class="suggerimento">Scegli una famiglia sulla mappa.</p>`;
  let n = MEZZI.indexOf(m) + 1;
  return `<small>FAMIGLIA　/　0${n}</small><h2>${m.nome}</h2><p class="compito">${m.compito}</p><p>${m.definizione}</p>
<article><small>IL PROBLEMA DA RISOLVERE</small><p>${m.vincolo}</p></article>
<article><small>ENERGIA A BORDO</small><p>${m.energia}</p></article>
<small>NELLE MISSIONI DI COSMOS</small><div class="esempi">${m.esempi
    .map(
      ([id, nome, dettaglio]) =>
        `<button onclick="vai('#/esplorazioni?missione=${missione(id)}')"><span ${sfondo(id)}></span><b>${nome}</b><sub>${dettaglio}</sub></button>`
    )
    .join('')}</div>${m.nota ? '<p class="nota">' + m.nota + '</p>' : ''}
<small>LABORATORI</small><div class="labLinks">${m.laboratori
    .map(id => LAB[id])
    .map(l =>
      l.inProgetto
        ? '<button disabled>' + l.titolo + ' · in progetto</button>'
        : '<button class="jump" onclick="apriLab(\'' + l.id + '\')">' + l.titolo + ' ↗</button>'
    )
    .join('')}</div><sub>Gli anni sono quelli di lancio, come in Esplorazioni.</sub>`;
}
function scegliMezzo(id) {
  mezzoScelto = MEZZO[id] || null;
  $('mezzo').innerHTML = schedaMezzo(mezzoScelto);
  $('mezzo').scrollTop = 0;
  document
    .querySelectorAll('.nodo')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === (mezzoScelto && mezzoScelto.id))));
  $('mappa').classList.toggle('scelta', !!mezzoScelto);
  rami();
  // Sugli schermi stretti la scheda sta sopra o sotto la mappa: se non si vede, la si porta in vista.
  let r = $('mezzo').getBoundingClientRect();
  if (mezzoScelto && (r.top < 0 || r.top > innerHeight * 0.6))
    $('mezzo').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// Rami e collegamenti, disegnati in SVG nelle coordinate in pixel della mappa a ogni cambio di dimensione.
function rami() {
  let fig = $('mappa'),
    svg = $('rami');
  if (!fig || !svg) return;
  let W = fig.clientWidth,
    H = fig.clientHeight,
    c = [W / 2, H / 2],
    punto = m => [(m.x / 100) * W, (m.y / 100) * H],
    curva = (a, b, k) => {
      // punto di controllo: punto medio spostato di k volte la distanza, perpendicolarmente al segmento
      let mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        dx = b[0] - a[0],
        dy = b[1] - a[1];
      return [mx - dy * k, my + dx * k];
    },
    html = '';
  if (getComputedStyle(svg).display === 'none') return;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  for (let m of MEZZI) {
    let p = punto(m),
      q = curva(c, p, 0.08),
      attivo = mezzoScelto === m;
    html += `<path class="ramo${attivo ? ' attivo' : ''}" d="M${c[0]},${c[1]} Q${q[0]},${q[1]} ${p[0]},${p[1]}"/>`;
  }
  // Prima le etichette, per misurarle e tenerle dentro la mappa; poi le curve che passano per il loro centro.
  $('legami').innerHTML = LEGAMI.map(
    ([, , testo]) => '<span class="etichettaLegame">' + testo + '</span>'
  ).join('');
  LEGAMI.forEach(([a, b, , x, y], j) => {
    let el = $('legami').children[j],
      p = punto(MEZZO[a]),
      r = punto(MEZZO[b]),
      e = punto({ x, y }),
      attivo = mezzoScelto && (mezzoScelto.id === a || mezzoScelto.id === b);
    e[0] = Math.min(W - el.offsetWidth / 2 - 8, Math.max(el.offsetWidth / 2 + 8, e[0]));
    e[1] = Math.min(H - el.offsetHeight / 2 - 8, Math.max(el.offsetHeight / 2 + 8, e[1]));
    // punto di controllo della curva quadratica che a metà percorso passa per l'etichetta
    let q = [2 * e[0] - (p[0] + r[0]) / 2, 2 * e[1] - (p[1] + r[1]) / 2];
    html += `<path class="legame${attivo ? ' attivo' : ''}" d="M${p[0]},${p[1]} Q${q[0]},${q[1]} ${r[0]},${r[1]}"/>`;
    el.classList.toggle('attivo', !!attivo);
    Object.assign(el.style, { left: e[0] + 'px', top: e[1] + 'px' });
  });
  svg.innerHTML = html;
}
registra({
  id: 'mappa',
  tipo: 'pagina',
  famiglia: 'tecnologia',
  pagina() {
    return `<div class="catTop"><div><small>COSMOS　/　TECNOLOGIA</small><h1>Mappa dei mezzi</h1></div><button onclick="vai('#/tecnologia')">Laboratori di Tecnologia　↗</button></div>
<div class="mapLayout"><aside id="mezzo" class="mapInfo" aria-live="polite"></aside>
<figure id="mappa" class="mappa" aria-label="Mappa a raggiera dei mezzi spaziali"><svg id="rami" aria-hidden="true"></svg>
<div class="centro"><small>MEZZI SPAZIALI</small><b>Che cosa fanno</b><span>e dove lavorano</span></div>
${MEZZI.map(
  m =>
    `<button class="nodo" data-id="${m.id}" aria-pressed="false" style="left:${m.x}%;top:${m.y}%" onclick="scegliMezzo('${m.id}')"><span ${sfondo(m.immagine)}></span><b>${m.nome}</b><small>${m.compito}</small></button>`
).join('')}
<div id="legami" aria-hidden="true"></div><span class="asse sinistra">← vicino alla Terra</span><span class="asse destra">verso altri mondi →</span></figure></div>`;
  },
  apri() {
    mezzoScelto = null;
    scegliMezzo(null);
    if (!rami.osservatore) {
      rami.osservatore = new ResizeObserver(rami);
    }
    rami.osservatore.disconnect();
    rami.osservatore.observe($('mappa'));
  },
  parametri: {
    mezzo: x => scegliMezzo(x)
  },
  stato: () => (mezzoScelto ? { mezzo: mezzoScelto.id } : {})
});
