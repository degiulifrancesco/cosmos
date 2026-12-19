// Laboratorio · Quota e periodo (Conoscenza 01)
// Tre orbite circolari: geostazionaria, media (GPS) e bassa (ISS). Vista dallo spazio o solidale con la Terra.
let lock = false, // vista solidale con la Terra
  near = false; // Terra ingrandita
let rings = rs.map((r, i) => ring(r / R, colors[i])),
  dots = colors.map(dot),
  anchor = dot('#ffffff'),
  link = line([pos(0, 1), pos(0, rGeo / R)], colors[0]);
inScenaTerra(...rings, ...dots, anchor, link);
function frameOf(b) {
  az = b ? 0.55 : 0;
  lock = b;
  dirty = true;
}
registra({
  id: 'quota',
  numero: 0,
  menu: 'Orbite',
  ordine: 5,
  titolo: 'Quota e periodo',
  texture: ['terra'],
  lezioni: `<details><summary>Perché il satellite resta fermo?</summary><p>Resta sullo stesso meridiano perché percorre un’orbita circolare nel piano equatoriale, verso est, in un giorno siderale. Se il piano fosse inclinato, lo vedresti spostarsi anche verso nord e sud.</p><button onclick="frameOf(true);seek(D/4)">Osserva dopo 6 ore circa</button><p>Passa alla vista dallo spazio. Anche il satellite verde si è spostato di un quarto di giro.</p></details><details><summary>Più alto significa più veloce?</summary><p>Su orbite circolari più alte il satellite percorre una distanza maggiore a velocità minore. Confronta il numero di giri nel tempo necessario al satellite verde per completarne uno.</p><button onclick="seek(D)">Confronta un giorno siderale</button><p>A 400 km il periodo è circa 93 minuti, a 20.200 km quasi 12 ore. Per il calcolo si usa il raggio dal centro della Terra, sommando la quota al raggio terrestre.</p></details>`,
  pannello: () =>
    '<p>Quale satellite rimane sempre sopra lo stesso punto dell’equatore?</p><div class="row"><button id="space" onclick="frameOf(false)">Dallo spazio</button><button id="ground" onclick="frameOf(true)">Dalla Terra</button></div><div class="card">' +
    rs
      .map(
        (r, j) =>
          '<article><div style="color:' +
          colors[j] +
          '">●　' +
          ['Geostazionaria', 'Orbita media', 'Orbita bassa'][j] +
          '</div><span>' +
          fmt(Math.round(r - R)) +
          ' km · ' +
          duration(P[j]) +
          '</span><sub id="n' +
          j +
          '"></sub></article>'
      )
      .join('') +
    '</div><p>Il punto bianco è a 15° E. Il satellite verde resta sulla sua verticale. Il dettaglio mostra la stessa Terra ingrandita.</p><button id="mag" onclick="near=!near;z=near?3.5:1;dirty=true;this.textContent=near?&quot;Tutte le orbite&quot;:&quot;Ingrandisci la Terra&quot;">Ingrandisci la Terra</button><button onclick="apriLab(\'caduta\')" style="margin-top:8px">Velocità di fuga ↗</button>',
  prepara() {
    lock = false;
  },
  ripristina() {
    near = false;
    if ($('mag')) $('mag').textContent = 'Ingrandisci la Terra';
  },
  cursore: D,
  elevazione: 0.72,
  campo: () => 7.75,
  azimut: () => (lock ? (t * tau) / D : 0),
  parametri: {
    vista: v => frameOf(v === 'terra')
  },
  stato: () => (lock ? { vista: 'terra' } : {}),
  disegna(w, h, unit, ang) {
    earth.visible = anchor.visible = link.visible = true;
    rings.forEach((r, j) => {
      r.visible = dots[j].visible = true;
      dots[j].scale.setScalar(unit * 4.5);
    });
    $('space').className = lock ? '' : 'active';
    $('ground').className = lock ? 'active' : '';
    link.rotation.y = ang;
    anchor.position.copy(pos(ang, 1.01));
    anchor.scale.setScalar(3 * unit);
    dots.forEach((o, j) => {
      o.position.copy(pos([1.15, -0.85, 0.29][j] + (t * tau) / P[j], rs[j] / R));
      $('n' + j).textContent =
        j === 0 ? 'Longitudine fissa · 15° E' : fmt(t / P[j], 2) + ' giri rispetto alle stelle';
    });
    tag(dots[0], 'GEO');
    $('caption').textContent =
      (lock ? 'Vista solidale con la Terra' : 'Vista inerziale') + '　/　Scala reale';
    $('clock').textContent = duration(t);
    $('detail').hidden = z > 1.3;
    if (!$('detail').hidden) {
      let d = $('detail').getContext('2d');
      let c = camera.clone();
      c.left = c.bottom = -1.05;
      c.right = c.top = 1.05;
      c.updateProjectionMatrix();
      rings.forEach(o => (o.visible = false));
      dots.forEach(o => (o.visible = false));
      link.visible = false;
      anchor.scale.setScalar(0.046);
      web.setViewport(0, 0, 280, 280);
      web.render(scene, c);
      d.clearRect(0, 0, 360, 360);
      d.drawImage(
        cv,
        0,
        cv.height - 280 * web.getPixelRatio(),
        280 * web.getPixelRatio(),
        280 * web.getPixelRatio(),
        0,
        0,
        360,
        360
      );
      rings.forEach(o => (o.visible = true));
      dots.forEach(o => (o.visible = true));
      link.visible = true;
      anchor.scale.setScalar(3 * unit);
      web.setViewport(0, 0, w, h);
    }
  }
});
