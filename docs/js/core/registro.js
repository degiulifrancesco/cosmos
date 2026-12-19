// COSMOS · registro dei laboratori e delle pagine.
// Ogni laboratorio si descrive con un oggetto e chiama registra(). Il nucleo (core/app.js) legge solo il
// registro: per aggiungere un laboratorio basta un nuovo file in labs/ o tecnologia/ e una riga in index.html.
//
// Campi principali (quelli assenti hanno un valore predefinito):
//   id           nome breve, usato nell'indirizzo: #/lab/<id>
//   numero       vecchio numero del laboratorio (0–12), per openLab(n) e per i test di confronto con la v07
//   famiglia     'conoscenza' | 'tecnologia' | 'storia'
//   tipo         'laboratorio' | 'pagina'
//   scena        'terra' (scena principale, camera impostata dal nucleo) | 'officina' (banco di Tecnologia) |
//                'propria' (il laboratorio disegna tutto da sé)
//   menu, titolo, etichetta   nome nel menu, titolo del pannello, testo sopra il titolo
//   texture, dati             gruppi di texture e di dati da caricare all'apertura
//   pannello()                HTML del pannello laterale; lezioni: HTML aggiunto in testa
//   prepara(opzioni)          prima di costruire il pannello; apri(opzioni): dopo
//   cursore                   fine del cursore del tempo (numero o funzione)
//   durata                    secondi di riproduzione a velocità 1× (numero o funzione)
//   elevazione | vista()      inquadratura iniziale; campo(w, h): semiampiezza dell'inquadratura;
//                             azimut(): rotazione aggiuntiva della camera
//   disegna(w, h, unit, ang)  ogni fotogramma; etichette(w, h, unit): testi sulla scena (officina)
//   parametri                 { nome: funzione(valore) } letti dall'indirizzo; stato(): parametri attuali
//   tempo                     false se il cursore non va scritto nell'indirizzo
//   inProgetto                laboratorio annunciato ma non ancora realizzato
const LABS = [],
  LAB = {},
  PER_NUMERO = [];
function registra(lab) {
  lab = Object.assign(
    {
      famiglia: 'conoscenza',
      tipo: 'laboratorio',
      scena: 'terra',
      texture: [],
      dati: [],
      parametri: {},
      durata: 40,
      cursore: 1
    },
    lab
  );
  LABS.push(lab);
  LAB[lab.id] = lab;
  if (lab.numero !== undefined) PER_NUMERO[lab.numero] = lab;
  return lab;
}
// Un valore del registro può essere un numero o una funzione che lo calcola.
const valore = x => (typeof x === 'function' ? x() : x);
// Gruppi di dati caricati su richiesta: { nome: funzione che avvia il caricamento }.
const DATI = {};
// Oggetti della scena principale: il nucleo li nasconde a ogni fotogramma, ogni laboratorio mostra i suoi.
const oggettiTerra = [];
function inScenaTerra(...oggetti) {
  oggettiTerra.push(...oggetti);
}
// Nome per gli indirizzi: minuscole senza accenti, parole unite da trattini.
function slug(s) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
