# COSMOS

Laboratorio interattivo sulle tecnologie aerospaziali, per la scuola secondaria di primo grado.
Parte da basi di conoscenza astronomica per far capire la dimensione della sfida tecnologica,
poi racconta la storia delle esplorazioni e del progresso tecnico.

- **Sito**: https://degiulifrancesco.github.io/cosmos/ (dopo l’attivazione di GitHub Pages)
- **Direzione del progetto**: `documenti/revisione-v07.pdf`
- **Decisioni prese e stato dei lavori**: `NOTE.md`

## Struttura

```
archivio/COSMOS-3D-v07.html   versione 07 in un solo file: riferimento per i confronti, non si modifica
docs/                         il sito pubblicato da GitHub Pages; si modifica qui
  index.html                  pagina unica; carica gli script nell’ordine qui sotto
  css/cosmos.css
  js/core/registro.js         registro dei laboratori: ogni laboratorio si descrive e si registra qui
  js/core/base.js             costanti, motore 3D, scena con Terra e Luna, texture caricate su richiesta
  js/labs/                    laboratori di Conoscenza (quota, caduta, terra-luna, stagioni, sistema-solare,
                              interno, moti, atmosfera) ed Esplorazioni
  js/tecnologia/              officina (scena comune), razzi, satelliti, comunicazioni, laboratori in progetto,
                              mappa dei mezzi
  js/core/pagine.js           home e indice di Tecnologia, costruiti dal registro
  js/core/app.js              nucleo: apertura, menu, camera, ciclo di disegno, indirizzi
  lib/three.min.js            three.js r160 (licenza MIT)
  dati/satelliti.js           catalogo dei carichi utili (CelesTrak SATCAT, copia del 16/12/2026), scaricato
                              all’apertura di Esplorazioni
  assets/                     texture, immagini delle missioni, carattere IBM Plex Sans
  assets/icone/               icone: favicon (SVG e ICO), icone per il manifest; i tre SVG sono i sorgenti
  manifest.webmanifest        nome e icone per «Installa» / «Crea scorciatoia» di Chrome
strumenti/
  build_offline.py            genera dist/cosmos-offline.html, il sito in un solo file
  estrai_v07.py               script usato una volta per ricavare docs/ dalla v07 (storico)
  test/                       prove automatiche (vedi sotto)
documenti/                    documenti di progetto
```

## Indirizzi

Ogni vista ha un indirizzo, che si può copiare dalla barra del browser e mettere in una presentazione
o in una pagina di Google Sites. L’indirizzo segue le scelte fatte nel pannello e, a cursore fermo,
la posizione del cursore (`t`).

| Indirizzo | Apre |
|---|---|
| `#/` | la home |
| `#/tecnologia` | i laboratori di Tecnologia |
| `#/mappa`, `#/mappa?mezzo=superficie` | la mappa dei mezzi, con una famiglia già aperta |
| `#/lab/<nome>` | un laboratorio: `quota`, `caduta`, `terra-luna`, `stagioni`, `sistema-solare`, `interno`, `moti`, `atmosfera`, `razzi`, `satelliti`, `comunicazioni` |
| `#/esplorazioni`, `#/esplorazioni/<percorso>` | le missioni, tutte o di un percorso (`energia-a-bordo`, `atterraggio-e-robotica`…) |
| `…?missione=apollo-11` | in Esplorazioni, una missione precisa |

Parametri dei laboratori: `quota?vista=terra` · `caduta?v=10.85` · `terra-luna?vista=fasi&scala=reale` ·
`stagioni?mese=dicembre` (giugno, settembre, dicembre, marzo) e `inclinazione=0` · `sistema-solare?pianeta=saturno&scala=distanze` ·
`interno?strato=nucleo-interno` · `moti?vista=precessione` o `periodo=giorno` · `atmosfera?vista=campo` o `strato=mesosfera` ·
`razzi?vista=lancio` o `parte=ogiva` · `comunicazioni?scheda=ritardo` (copertura, ritardo, gps).

## Aggiungere un laboratorio

Un nuovo file in `docs/js/labs/` (Conoscenza) o `docs/js/tecnologia/` (Tecnologia), che costruisce i propri
oggetti 3D e chiama `registra({...})`; poi una riga `<script>` in `index.html`, prima di `core/pagine.js`.
I campi sono descritti in testa a `core/registro.js`; `tecnologia/satelliti.js` è un esempio breve.
Menu, indice di Tecnologia, conteggi della home e indirizzo si aggiornano da soli.

## Provarlo sul proprio computer

Il sito va servito da un piccolo server locale: aprendo `docs/index.html` con un doppio clic
il browser blocca le texture. Dalla cartella del repository:

```
python3 -m http.server 8765
```

poi aprire http://localhost:8765/docs/

Per l’uso senza rete (chiavetta, aula senza connessione) c’è il file unico:

```
python3 strumenti/build_offline.py      # crea dist/cosmos-offline.html, si apre con un doppio clic
```

## Test, da eseguire prima di ogni pubblicazione

Servono Python 3, `pip install playwright pillow` e Google Chrome, con il server locale avviato.

```
python3 strumenti/test/valori.py           # valori fisici e risultati dei laboratori
python3 strumenti/test/indirizzi.py        # indirizzi, parametri, Indietro/Avanti, caricamento su richiesta
python3 strumenti/test/confronta_v07.py    # i laboratori identici alla v07, finché l’aspetto non cambia
python3 strumenti/test/confronta_versioni.py --riferimento URL   # due versioni a cinque larghezze
```

Per `confronta_versioni.py` la versione di riferimento si prende da git e si serve su un’altra porta:
`git worktree add /tmp/riferimento <commit>`, poi `python3 -m http.server 8766` in quella cartella e
`--riferimento http://127.0.0.1:8766/docs/index.html`. Serve quando si pulisce o si ristruttura il codice
senza voler cambiare l’aspetto.

## Crediti e licenze

- three.js, licenza MIT (testo in fondo a `docs/index.html`)
- IBM Plex Sans, SIL Open Font License 1.1 (testo in fondo a `docs/index.html`)
- Texture illustrative dagli esempi di three.js e da THREEx.Planets; dati dei satelliti da CelesTrak;
  fonti dei contenuti nella Guida dell’app
- Licenza del progetto: da decidere (vedi `NOTE.md`)
