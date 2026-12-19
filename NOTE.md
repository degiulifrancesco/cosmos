# Note di lavoro

Decisioni prese durante lo sviluppo, una per voce, ciascuna reversibile.
Le fasi e le sezioni citate sono quelle di `documenti/revisione-v07.pdf`.

## Stato

| Fase | Stato |
|---|---|
| 0 · Struttura | in corso: separazione dei file, test e pubblicazione fatti; restano registro dei laboratori, indirizzi propri, pulizia |
| 1 · Il ponte | iniziata: home con Conoscenza e Tecnologia |
| 2 · La classe | da fare |
| 3 · La storia | da fare |
| 4 · Nuovi laboratori | da fare |

## Decisioni del docente

- **Destinatari del percorso principale: gruppi misti.** I testi devono reggere dalla prima;
  approfondimenti facoltativi per i più grandi.
- Catalogo CelesTrak aggiornato: rinviato (i link non funzionavano). Per ora si usa la copia della v07.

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

## Prossimi passi

- Fase 0, seconda parte: registro dei laboratori e dei percorsi, indirizzi propri (`#/lab/…`),
  caricamento differito, pulizia di CSS e JS. Stesso confronto pixel per pixel con la v07.
- Fase 1: il primo «numero della sfida» (Caduta e fuga → Razzi), anatomia del razzo,
  mappa dei mezzi, correzioni della sezione 7.
