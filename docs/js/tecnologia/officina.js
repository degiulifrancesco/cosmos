// Officina: la scena comune ai laboratori di Tecnologia, con luci, materiali e funzioni per costruire i modelli.
// Ogni laboratorio di Tecnologia aggiunge a labRoot un proprio gruppo e lo dichiara nel registro (campo gruppo):
// all'apertura il nucleo mostra solo quel gruppo.
const stageLab = new T.Scene(),
  labRoot = new T.Group();
stageLab.add(labRoot, new T.HemisphereLight(0xc9e3ff, 0x354260, 1.3));
for (let [x, y, z, c, b] of [
  [4, 7, 5, 0xfff0da, 3.2],
  [-5, 1, -3, 0x70c9ff, 4.7],
  [-2, 3, 4, 0x92beff, 0.65]
]) {
  let lamp = new T.DirectionalLight(c, b);
  lamp.position.set(x, y, z);
  stageLab.add(lamp);
}
const ivory = 0xeeeae0,
  ink = 0x233349,
  steel = 0xaec4d3,
  brass = 0xc18431,
  blue = 0x103675,
  sea = 0x3da699;
function group(p, x = 0, y = 0, z = 0) {
  let obj = new T.Group();
  p.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function piece(parent, geo, color, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color,
      roughness: 0.43,
      metalness: color === brass ? 0.61 : 0.24,
      side: T.DoubleSide
    })
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function drum(p, rt, rb, h, y, c, angle = tau, begin = 0) {
  return piece(p, new T.CylinderGeometry(rt, rb, h, 60, 1, false, begin, angle), c, 0, y, 0);
}
function box(p, w, h, d, x, y, z, c) {
  return piece(p, new T.BoxGeometry(w, h, d), c, x, y, z);
}
function ball3(p, x, y, z, r, c) {
  return piece(p, new T.SphereGeometry(r, 36, 22), c, x, y, z);
}
function strut(p, a, b, r, c) {
  let v = b.clone().sub(a),
    o = drum(p, r, r, v.length(), 0, c);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
  o.position.copy(a).lerp(b, 0.5);
  return o;
}
function labLine(p, pts, c, opacity = 0.8) {
  let m = new T.Line(
    new T.BufferGeometry().setFromPoints(pts),
    new T.LineBasicMaterial({ color: c, transparent: true, opacity })
  );
  p.add(m);
  return m;
}
function clean(p) {
  p.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  p.clear();
}
