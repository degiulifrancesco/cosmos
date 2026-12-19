// Esplorazioni · 24 missioni dal 1957 a oggi, in ordine di lancio o per percorso tematico.
// Mappa schematica delle rotte e globo con i satelliti in orbita (catalogo CelesTrak, caricato all'apertura).
let tech = -1, // percorso tematico scelto, -1 per tutte le missioni
  satData = [],
  satPronti = false;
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
    $('count').textContent = satPronti ? fmt(k / 3, 0) + ' in orbita' : '…';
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
// Catalogo dei satelliti: circa 880 KB, scaricato solo alla prima apertura di Esplorazioni.
DATI.satelliti = function () {
  if (satPronti || DATI.satelliti.avviato) return;
  DATI.satelliti.avviato = true;
  (typeof SAT_DATA !== 'undefined' ? Promise.resolve() : caricaScript('dati/satelliti.js')).then(() => {
    satData = SAT_DATA;
    vertices = new Float32Array(satData.length * 3);
    geometry.setAttribute('position', new T.BufferAttribute(vertices, 3));
    satPronti = true;
    shownDay = -1;
    dirty = true;
  });
};
// Indirizzo di una missione: #/esplorazioni?missione=apollo-11
const missione = i => slug(flights[i][1]);
registra({
  id: 'esplorazioni',
  numero: 7,
  famiglia: 'storia',
  scena: 'propria',
  menu: 'Esplorazioni',
  titolo: 'Esplorazioni',
  texture: ['terra', 'luna', 'sole', 'pianeti'],
  dati: ['satelliti'],
  pannello: historyPanel,
  prepara(tema = -1) {
    tech = tema;
  },
  apri() {
    allPaths = true;
    zoomSat = false;
    $('satellite').classList.remove('large');
    filterHistory();
  },
  elevazione: 0.715,
  durata: () => subset.length * 12,
  tempo: false,
  parametri: {
    missione: x => {
      let n = x === 'oggi' ? subset.length : subset.findIndex(i => missione(i) === x);
      if (n >= 0) goLaunch(n);
    }
  },
  stato() {
    let n = Math.floor(t);
    if (!n) return {};
    return { missione: n >= subset.length ? 'oggi' : missione(subset[n]) };
  },
  disegna: () => drawHistory()
});
