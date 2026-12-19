// Pagine senza scena 3D: la home e l'indice di Tecnologia. Si costruiscono dal registro, così un nuovo
// laboratorio compare da solo nei conteggi, nei menu e nelle schede.
// Posizione di un'illustrazione delle missioni nei quattro fogli di immagini (2 colonne × 3 righe ciascuno).
function foglio(id) {
  return {
    classe: 'set' + Math.floor(id / 6),
    posizione: (id % 2 ? 99.6 : 0.4) + '% ' + [0.35, 50, 99.65][Math.floor((id % 6) / 2)] + '%'
  };
}
const laboratori = famiglia => LABS.filter(l => l.famiglia === famiglia && l.tipo === 'laboratorio');
const laboratoriTecnologia = () => laboratori('tecnologia').sort((a, b) => a.posto - b.posto);
registra({
  id: 'home',
  tipo: 'pagina',
  famiglia: 'pagina',
  pagina() {
    let pronti = laboratoriTecnologia().filter(l => !l.inProgetto).length;
    return `<div class="homeTop"><small>COSMOS　/　DALLA TERRA ALLO SPAZIO</small><h1>Da dove partiamo?</h1></div>
<div class="homeCards">
<button class="tile homeTile" onclick="apriConoscenza()"><div class="photo conoscenza" role="img" aria-label="La Terra e la Luna viste dallo spazio"></div>
<div class="tileText"><small>${laboratori('conoscenza').length} LABORATORI　↗</small><h2>Conoscenza</h2>
<p>Come si muovono la Terra, la Luna e i pianeti, e che cosa c’è intorno a noi.</p>
<p>Le basi per capire quanto è grande la sfida di andare nello spazio.</p></div></button>
<button class="tile homeTile" onclick="vai('#/tecnologia')"><div class="photo set1" role="img" aria-label="Il lancio di uno Space Shuttle" style="background-position:99.6% 50%"></div>
<div class="tileText"><small>${pronti} LABORATORI · ${flights.length} MISSIONI　↗</small><h2>Tecnologia</h2>
<p>Razzi, satelliti e comunicazioni: come funzionano e perché sono fatti così.</p>
<p>Quasi settant’anni di esplorazioni, dal primo Sputnik alle sonde di oggi.</p></div></button>
</div>`;
  }
});
registra({
  id: 'tecnologia',
  numero: 9,
  tipo: 'pagina',
  famiglia: 'tecnologia',
  pagina() {
    return `<div class="catTop"><div><small>COSMOS　 /　 OFFICINA SPAZIALE</small><h1>Tecnologia</h1></div><button onclick="vai('#/esplorazioni')">Esplorazioni　·　${flights.length} missioni　↗</button></div><button class="tile mapTile" onclick="vai('#/mappa')"><div class="tileText"><small>INIZIA DA QUI　↗</small><h2>Mappa dei mezzi</h2><p>Lanciatori, satelliti, sonde, rover: che cosa fanno, dove lavorano e quale problema devono risolvere.</p></div><div class="mapStrip" aria-hidden="true">${MEZZI.map(m => '<span><span ' + sfondo(m.immagine) + '></span><i>' + m.nome + '</i></span>').join('')}</div></button><div class="cards">${laboratoriTecnologia()
      .map(l => {
        let f = foglio(l.immagine);
        return (
          '<button ' +
          (l.inProgetto ? 'disabled' : 'onclick="vai(\'' + indirizzo(l) + '\')"') +
          ' class="tile"><div class="photo ' +
          f.classe +
          '" style="background-position:' +
          f.posizione +
          '"></div><div class="tileText"><small>0' +
          l.posto +
          '　/　' +
          (l.inProgetto ? 'IN PROGETTO' : 'APRI LABORATORIO　↗') +
          '</small><h2>' +
          l.titolo +
          '</h2><p>' +
          l.domanda +
          '</p></div></button>'
        );
      })
      .join(
        ''
      )}</div><h2>Percorsi attraverso le missioni</h2><div class="paths">${themes.map(r => '<button onclick="vai(\'#/esplorazioni/' + slug(r[0]) + '\')">' + r[0] + '　↗</button>').join('')}</div>`;
  }
});
