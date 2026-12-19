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
  index.html
  css/cosmos.css
  js/app.js                   codice dell’app
  lib/three.min.js            three.js r160 (licenza MIT)
  dati/satelliti.js           catalogo dei carichi utili (CelesTrak SATCAT, copia del 16/12/2026)
  assets/                     texture, immagini delle missioni, carattere IBM Plex Sans
strumenti/
  build_offline.py            genera dist/cosmos-offline.html, il sito in un solo file
  estrai_v07.py               script usato una volta per ricavare docs/ dalla v07
  test/confronta_v07.py       confronto visivo con la v07, stato per stato
  test/valori.py              controllo dei valori calcolati
documenti/                    documenti di progetto
```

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
python3 strumenti/test/confronta_v07.py    # solo finché l’aspetto deve restare identico alla v07
```

Il confronto con la v07 vale per la fase di ristrutturazione. Quando l’aspetto cambierà di proposito,
il riferimento diventerà l’ultima versione approvata.

## Crediti e licenze

- three.js, licenza MIT (testo in fondo a `docs/index.html`)
- IBM Plex Sans, SIL Open Font License 1.1 (testo in fondo a `docs/index.html`)
- Texture illustrative dagli esempi di three.js e da THREEx.Planets; dati dei satelliti da CelesTrak;
  fonti dei contenuti nella Guida dell’app
- Licenza del progetto: da decidere (vedi `NOTE.md`)
