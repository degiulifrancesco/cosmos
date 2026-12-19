// Laboratorio · Dentro la Terra (Conoscenza 06)
// Sezione della Terra con crosta, mantello, nucleo esterno e interno a raggi in scala.
let inside = new T.Group(),
  layer = 1,
  wide = false,
  opening = 84;
scene.add(inside);
const layers = [
  [
    'Crosta',
    '#eed1a1',
    '5–70 km di spessore',
    'Roccia solida. La crosta oceanica è in genere più sottile di quella continentale. Nel modello uniforme usiamo 35 km.'
  ],
  [
    'Mantello',
    '#9f3f23',
    'Fino a circa 2.900 km',
    'Rocce in gran parte solide, capaci di deformarsi lentamente. Il trasporto di calore contribuisce al moto delle placche.'
  ],
  [
    'Nucleo esterno',
    '#ff982e',
    'Circa 2.900–5.150 km',
    'Ferro e nichel liquidi. I moti del metallo conduttore alimentano il campo magnetico terrestre.'
  ],
  [
    'Nucleo interno',
    '#fff0ad',
    'Circa 5.150–6.371 km',
    'Ferro prevalentemente solido. La pressione elevatissima lo mantiene solido nonostante l’alta temperatura.'
  ]
];
function innerPanel() {
  return `<label>Apertura della sezione　<output id="opening"></output><input aria-label="Sezione" type="range" min="0" max="180" value="84" oninput="opening=+this.value;cut()"></label><label><input type="checkbox" onchange="wide=this.checked;cut()"> Ingrandisci la crosta</label><div class="layers">${layers.map((l, i) => '<button onclick="layer=' + i + ';cut()"><span style="color:' + l[1] + '">●</span>　' + l[0] + '</button>').join('')}</div><div class="card" id="rock"></div><details><summary>Come conosciamo l’interno?</summary><p>Studiamo come le onde sismiche attraversano il pianeta. Le onde S non si propagano nei liquidi. La loro assenza oltre il nucleo esterno è un indizio del suo stato liquido.</p></details>`;
}
function cut() {
  while (inside.children.length) {
    let o = inside.children[0];
    o.geometry.dispose();
    o.material.dispose();
    inside.remove(o);
  }
  let a = (opening * pi) / 360,
    lo = pi / 2 + a,
    bounds = [1, wide ? 0.945 : 6336 / 6371, 3480 / 6371, 1221 / 6371, 0];
  let shell = new T.SphereGeometry(1, 144, 90, lo, tau - 2 * a);
  let uv = shell.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (1 - a / pi) + lo / tau + 0.25);
  earth.material.map.wrapS = T.RepeatWrapping;
  if (earth.material.map.image) earth.material.map.needsUpdate = true;
  inside.add(new T.Mesh(shell, new T.MeshPhongMaterial({ map: earth.material.map, side: T.DoubleSide })));
  layers.forEach((l, i) => {
    for (let side of [-1, 1]) {
      let g = new T.RingGeometry(bounds[i + 1], bounds[i], 100, 1, -pi / 2, pi);
      let mat = new T.MeshBasicMaterial({ color: l[1], side: T.DoubleSide });
      mat.onBeforeCompile = s => {
        s.vertexShader =
          'varying vec3 rock;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrock=position;');
        s.fragmentShader =
          `varying vec3 rock;
 float hashP(vec2 v){vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float stone(vec2 x){vec2 p=floor(x),u=fract(x);u=u*u*(3.-2.*u);return mix(mix(hashP(p),hashP(p+vec2(1,0)),u.x),mix(hashP(p+vec2(0,1)),hashP(p+vec2(1)),u.x),u.y);}
 float fractal(vec2 p){float h=0.,w=.52;for(int j=0;j<6;j++){h+=stone(p)*w;p=mat2(1.7,1.13,-1.13,1.7)*p+3.;w*=.49;}return h;}
 ` +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
 vec2 p=rock.xy;float r=length(p);float n=fractal(5.*p);float f=fractal(14.*p+vec2(n,fractal(7.*p+23.))*3.);float fine=fractal(91.*p);
 vec3 c;
 if(r<.192)c=mix(vec3(1.,.51,.085),vec3(1.,.98,.67),.4+.55*f-.9*r+.24*fine);
 else if(r<.547)c=mix(vec3(.74,.071,.003),vec3(1.,.58,.04),clamp(1.1*f+.29*fine+.4-1.6*(r-.19),.0,1.));
 else if(r<${bounds[1].toFixed(6)})c=mix(vec3(.038,.008,.006),vec3(.74,.165,.047),clamp(.65*f+.36*fine+1.6*(.81-r),.0,1.));
 else c=mix(vec3(.12,.063,.039),vec3(.74,.53,.27),fine);
 float edge=min(abs(r-.192),abs(r-.547));c+=vec3(.22,.07,.008)*exp(-edge*39.);
 outgoingLight=c*diffuseColor.r;
 #include <opaque_fragment>`
          );
      };
      mat.customProgramCacheKey = () => String(bounds[1]);
      mat.color.set(0xffffff);
      mat.color.multiplyScalar(i === layer ? 1.13 : 0.92);
      mat.color.multiplyScalar(side < 0 ? 0.69 : 1.13);
      let face = new T.Mesh(g, mat);
      face.rotation.y = side * a - pi / 2;
      inside.add(face);
    }
  });
  $('opening').textContent = opening + '°';
  document.querySelectorAll('.layers button').forEach((b, i) => (b.className = i === layer ? 'active' : ''));
  let l = layers[layer];
  $('rock').innerHTML =
    '<small>' +
    l[0].toUpperCase() +
    '</small><article>' +
    l[2] +
    '</article><p>' +
    l[3] +
    '</p>' +
    geo(layer);
  dirty = true;
}
inScenaTerra(inside);
const geology = [
  [
    'Basalti e gabbri dominano la crosta oceanica, più sottile e densa. Quella continentale è più eterogenea e include rocce granitiche.',
    'La crosta e la parte più rigida del mantello formano la litosfera. Le placche comprendono entrambe. Il limite crosta–mantello è detto Moho.',
    'Nelle miniere estraiamo minerali concentrati da processi geologici. Nei pozzi geotermici sfruttiamo il calore delle rocce e dei fluidi.'
  ],
  [
    'Prevalgono silicati di magnesio e ferro. Pressione e temperatura cambiano con la profondità e modificano la struttura dei minerali.',
    'Su tempi brevi il mantello trasmette onde sismiche di taglio. In milioni di anni può scorrere e trasportare calore per convezione. La fusione parziale è localizzata.',
    'La risalita di rocce calde può generare magma per decompressione. Alle dorsali oceaniche il raffreddamento del magma crea nuova crosta.'
  ],
  [
    'Lega di ferro con nichel ed elementi più leggeri. Il materiale è liquido e conduce elettricità.',
    'Il moto convettivo del metallo, organizzato anche dalla rotazione terrestre, sostiene la geodinamo. Le onde sismiche S non attraversano direttamente questo strato.',
    'La bussola rileva il campo magnetico. Le mappe della declinazione servono a correggere la differenza tra nord magnetico e geografico.'
  ],
  [
    'Soprattutto ferro e nichel. Il raggio è di circa 1.220 km e la temperatura è dell’ordine di 5.000–6.000 °C, stimata indirettamente.',
    'La pressione eleva la temperatura di fusione della lega. Il centro resta solido anche se è più caldo del nucleo esterno.',
    'Nel 1936 Inge Lehmann interpretò segnali sismici inattesi proponendo un nucleo interno distinto. La sismologia usa onde e tempi di arrivo per studiare regioni irraggiungibili.'
  ]
];
function geo(i) {
  let d = geology[i];
  return (
    '<p>' +
    d[0] +
    '</p><details open><summary>Come funziona</summary><p>' +
    d[1] +
    '</p></details><details><summary>Dalla geologia alla tecnologia</summary><p>' +
    d[2] +
    '</p></details><a href="https://pubs.usgs.gov/gip/dynamic/inside.html" target="_blank" rel="noopener">USGS · Dentro la Terra ↗</a>'
  );
}
registra({
  id: 'interno',
  numero: 5,
  menu: 'Interno Terra',
  ordine: 4,
  titolo: 'Dentro la Terra',
  texture: ['terra'],
  pannello: innerPanel,
  prepara() {
    wide = false;
    opening = 84;
    layer = 1;
  },
  apri() {
    cut();
  },
  cursore: 360,
  elevazione: 0.19,
  campo: () => 1.22,
  parametri: {
    strato: x => {
      let i = layers.findIndex(l => slug(l[0]) === x);
      if (i >= 0) {
        layer = i;
        cut();
      }
    }
  },
  stato: () => (layer !== 1 ? { strato: slug(layers[layer][0]) } : {}),
  disegna() {
    inside.visible = true;
    ambient.intensity = 0.64;
    inside.rotation.y = (t * pi) / 180 + 0.36;
    $('caption').textContent = wide
      ? 'Crosta ingrandita · Colori convenzionali'
      : 'Raggi in scala · Colori convenzionali';
    $('clock').textContent = fmt(t, 0) + '°';
  }
});
