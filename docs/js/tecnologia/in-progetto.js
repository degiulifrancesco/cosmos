// Laboratori di Tecnologia annunciati ma non ancora realizzati: compaiono nel menu e nella pagina Tecnologia
// come «in progetto». Quando uno viene realizzato, la sua voce qui si sostituisce con un file proprio.
for (let [id, titolo, posto, domanda, immagine] of [
  ['energia', 'Energia nello spazio', 4, 'Come si produce elettricità lontano dal Sole?', 14],
  ['materiali', 'Materiali estremi', 5, 'Quali materiali resistono al rientro?', 19],
  ['robotica', 'Robotica spaziale', 6, 'Chi guida il rover quando il segnale è in ritardo?', 20],
  ['architettura', 'Architettura spaziale', 7, 'Come si abita e si costruisce in orbita?', 13],
  ['sostenibilita', 'Sostenibilità orbitale', 8, 'Che fine fanno i satelliti a fine missione?', 11]
])
  registra({
    id,
    titolo,
    posto,
    domanda,
    immagine,
    famiglia: 'tecnologia',
    scena: 'officina',
    inProgetto: true
  });
