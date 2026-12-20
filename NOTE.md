# Note di lavoro

Decisioni prese durante lo sviluppo, una per voce, ciascuna reversibile.
Le fasi e le sezioni citate sono quelle di `documenti/revisione-v07.pdf`.

## Stato

| Fase | Stato |
|---|---|
| 0 · Struttura | fatta: file separati, registro dei laboratori, indirizzi, caricamento su richiesta, test. Resta da riunire il CSS per componente (punto 21) |
| 1 · Il ponte | in corso: home, mappa dei mezzi. Restano il «numero della sfida», l’anatomia del razzo, le correzioni della sezione 7 |
| 2 · La classe | da fare |
| 3 · La storia | da fare |
| 4 · Nuovi laboratori | scelti i primi due: Robotica spaziale (rover) ed Energia nello spazio (per i mezzi) |

## Decisioni del docente

- **Destinatari del percorso principale: gruppi misti.** I testi devono reggere dalla prima;
  approfondimenti facoltativi per i più grandi.
- Catalogo CelesTrak aggiornato: rinviato (i link non funzionavano). Per ora si usa la copia della v07.
- **Mappa dei mezzi a raggiera** (decisione aperta n. 3 della revisione).
- **Laboratori da realizzare per primi**, fra i cinque in progetto: **Robotica spaziale**, centrata sul rover,
  ed **Energia nello spazio**, intesa come energia *per i mezzi* nello spazio (pannelli, batterie, generatori
  a radioisotopi), non come produzione di energia dallo spazio per la Terra. Gli altri tre restano in progetto.

## 19 dicembre 2026 · Fase 0, prima parte: separazione dei file

Risultato verificato: in 28 stati, a 1440×900 e 390×844, il sito in `docs/` e il file offline
sono identici pixel per pixel alla v07; nessun errore in console; 15 valori fisici corretti.

1. **Il sito si modifica direttamente in `docs/`**, che GitHub Pages pubblica così com’è.
   La revisione (sezione 8.7) prevedeva sorgenti in `src/` copiate in `docs/` da una build:
   per un progetto senza compilazione è un passaggio in più senza vantaggi. La build serve
   solo per il file offline.
2. **Codice formattato con Prettier** (`.prettierrc.json`): da 780 righe compresse a circa
   3.100 righe leggibili. Nessuna modifica alla logica.
3. **Carattere convertito da TTF a WOFF2**: stesso file IBM Plex Sans Regular 3.201, da 213 a 73 KB.
4. **Una sola riga aggiunta al codice**: ridisegno quando il carattere è caricato. Con il carattere
   incorporato nella v07 non serviva; con il file separato le scritte sui canvas potevano restare
   con il carattere di riserva.
5. **Catalogo dei satelliti in `docs/dati/satelliti.js`**, caricato all’avvio come prima.
   Il caricamento solo all’apertura di Esplorazioni arriva con il registro dei laboratori.
6. **Texture ancora caricate tutte all’avvio**, come nella v07: stesso motivo del punto 5.
7. **Correzioni visibili rinviate alla fase 1** (titolo della pagina, «min», numerazione…),
   per poter confrontare la ristrutturazione pixel per pixel con la v07.
8. **Licenza del progetto non ancora scelta** (decisione aperta n. 5 della revisione).
9. **Messaggio se manca la grafica 3D.** Se il browser non offre WebGL (disattivato, vecchio,
   bloccato dall’amministratore), al posto della pagina vuota compare una spiegazione con cosa provare.
   Con WebGL attivo nulla cambia: il confronto con la v07 resta identico pixel per pixel.

## 19 dicembre 2026 · Home

Richiesta del docente: una home con Conoscenza e Tecnologia come scelte, un’immagine sopra e due righe sotto.

10. **L’app si apre sulla home** (`openHome()` in `docs/js/app.js`): due schede con immagine,
    titolo, numero di laboratori e due righe di descrizione. Il logo COSMOS riporta alla home.
    I laboratori restano identici alla v07 (confronto pixel per pixel superato).
11. **Immagine di Conoscenza** generata con gli stessi materiali 3D dell’app (Terra con luci notturne
    e Luna): `strumenti/immagini/home-conoscenza.html` la rigenera. Per Tecnologia si usa
    l’illustrazione del lancio già presente fra quelle delle missioni.
12. **Conoscenza porta al primo laboratorio del menu** (Moti terrestri), come il pulsante in alto:
    non esiste ancora un indice di Conoscenza.
13. **La mappa dei mezzi** (sezione 6.1 della revisione) non è ancora fatta: resta in fase 1.

## 19 dicembre 2026 · Fase 0, seconda parte: registro e indirizzi

Risultato verificato: confronto con la v07 identico pixel per pixel in tutti i 54 stati (1440×900 e 390×844);
dopo la pulizia del CSS, 125 schermate identiche alla versione precedente a cinque larghezze (390–1440 px);
valori fisici e prova degli indirizzi superati; nessun errore in console.

14. **`app.js` diviso in file** con lo stesso codice: `core/` (registro, base comune, pagine, nucleo),
    `labs/` (Conoscenza ed Esplorazioni), `tecnologia/` (officina e laboratori). Script classici e non moduli
    ES, così il file offline continua a funzionare aprendolo con un doppio clic.
15. **Registro dei laboratori** (`core/registro.js`): ogni laboratorio si descrive con un oggetto (titolo,
    pannello, inquadratura, durata, disegno, parametri dell’indirizzo) e si registra. Il nucleo non contiene
    più rami per numero di laboratorio né elenchi paralleli; menu, indice di Tecnologia e conteggi della home
    si costruiscono dal registro. Un nuovo laboratorio è un file in più e una riga in `index.html`.
16. **Indirizzi propri**, scritti nella barra del browser e aggiornati mentre si lavora:
    `#/lab/stagioni?mese=dicembre`, `#/lab/terra-luna?vista=fasi`, `#/lab/comunicazioni?scheda=gps`,
    `#/esplorazioni/atterraggio-e-robotica`, `#/esplorazioni?missione=apollo-11`, `#/mappa?mezzo=superficie`.
    Il cursore fermo diventa `t=…`. Indietro e Avanti del browser funzionano. Elenco completo in README.
17. **Caricamento su richiesta**: texture per gruppi (Terra, Luna, Sole, pianeti, Marte) e catalogo dei satelliti
    si scaricano all’apertura del laboratorio che li usa. All’avvio si scaricano circa 1,5 MB invece di 6,6:
    utile con 25 portatili sulla stessa rete. Nel file offline tutto resta incorporato.
18. **`openLab(n)` resta** come compatibilità con i vecchi numeri dei laboratori, usata dai test.
19. **Pulizia del JS**: tolte una seconda definizione di `historyPanel` mai usata e una sostituzione di testo
    senza effetto; i numeri «magici» di inquadratura e durata stanno ora nel registro, accanto al laboratorio.
20. **Pulizia del CSS**: tolte 52 dichiarazioni sempre sovrascritte (stesso selettore e stessa proprietà più
    avanti, in una condizione che vale almeno altrettanto) e un intero blocco `@media` diventato inutile.
21. **Rinviato: riunire il CSS per componente.** Un’analisi automatica segnala 96 possibili interferenze se si
    spostano le regole dei blocchi `@media (max-width: 850px)`: va fatto a mano, componente per componente,
    con `confronta_versioni.py`.

## 19 dicembre 2026 · Mappa dei mezzi

22. **Otto famiglie** raggruppate per compito, con un criterio esplicito: Lanciatori, Satelliti, Veicoli con
    equipaggio, Osservatori, Sonde di sorvolo, Sonde in orbita, Lander e rover, Campioni-impatti-Sole.
    Ogni famiglia ha un’illustrazione già presente fra le 24 missioni.
23. **Secondo criterio visivo**: a sinistra le famiglie che lavorano vicino alla Terra, a destra quelle che vanno
    verso altri mondi. Osservatori e «Campioni, impatti, Sole» stanno al centro, in alto e in basso.
24. **Quattro collegamenti etichettati**, tratteggiati: il lanciatore porta in orbita i satelliti; lo Shuttle era
    lanciatore e veicolo con equipaggio; gli astronauti hanno riparato Hubble; la sonda in orbita fa da ponte
    radio per lander e rover (Cassini–Huygens).
25. **Posizioni scelte a mano** in percentuale della mappa; le etichette dei collegamenti stanno in spazi liberi
    e restano dentro la mappa a ogni larghezza. Fra 851 e 1200 px la scheda va sotto la mappa; sotto 850 px la
    mappa diventa un elenco nello stesso ordine, dal vicino al lontano.
26. **La scheda di ogni famiglia** segue lo schema vincolo → soluzione: che cosa sono, il problema da risolvere,
    l’energia a bordo (ponte verso il laboratorio Energia), le missioni di COSMOS (si aprono in Esplorazioni),
    i laboratori collegati. Prima della scelta, una domanda di previsione: che problema ha un rover su Marte che
    un satellite non ha?
27. **Ingresso**: nella pagina Tecnologia un riquadro «Inizia da qui» con le otto famiglie, prima dei laboratori;
    la mappa è anche nel menu di Tecnologia. La home resta invariata.
28. **Testi da validare** dal docente: definizioni, problemi ed energia delle otto famiglie. I numeri usati
    (7,7 km/s a 400 km come in Caduta e fuga, 3–22 minuti di ritardo per Marte, Webb sotto i −220 °C) sono
    coerenti con il resto dell’app.

## 20 dicembre 2026 · Icone

29. **Icona** derivata dal logo dell’intestazione (pianeta con orbita inclinata) con un satellite arancione chiaro
    sull’orbita, su un quadrato blu notte con angoli arrotondati. Due disegni: completo da 48 px in su,
    semplificato con tratti più spessi per 16–32 px e per la scheda del browser.
30. **Sito**: favicon SVG e ICO, icona per iPhone e iPad, manifest con icone da 192 e 512 px (anche «maskable»):
    con «Installa» o «Crea scorciatoia» di Chrome COSMOS si apre in una finestra propria con la sua icona.
    Tolto l’errore 404 della favicon mancante. Titolo della scheda corretto in «COSMOS · Dalla Terra allo spazio»
    (era «Terra e orbite», residuo di una versione precedente).

## Prossimi passi

- Laboratorio **Energia nello spazio** (per i mezzi): potenza dei pannelli che cala con il quadrato della
  distanza dal Sole, ombra e batterie in orbita bassa, generatori a radioisotopi; riusa il bilancio di potenza
  del laboratorio Satelliti e le missioni del percorso «Energia a bordo».
- Laboratorio **Robotica spaziale** (rover): il ritardo del segnale da Comunicazioni diventa un problema di
  guida; autonomia, sospensioni e ruote, energia del rover; missioni del percorso «Atterraggio e robotica».
- Fase 1: il primo «numero della sfida» (Caduta e fuga → Razzi), anatomia del razzo, correzioni della sezione 7.
