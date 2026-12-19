"""Confronto visivo tra la v07 archiviata e il sito in docs/.

Apre le due versioni in Chrome headless, porta entrambe negli stessi stati
(tutti i laboratori e alcuni stati interni), salva le schermate e misura
la quota di pixel diversi. Math.random è fissato con lo stesso seme, così
le stelle di sfondo coincidono.

Uso:  python3 strumenti/test/confronta_v07.py [--sito URL] [--soglia 0.002]
Richiede: pip install playwright pillow; un server locale sulla radice del
repository, per esempio  python3 -m http.server 8765
"""
import argparse, asyncio, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(QUI, 'risultati')

SEME = """(()=>{let a=20261219;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();"""

STATI = [
    # 00-catalogo (indice di Tecnologia) non si confronta più: dalla v09 si apre con la mappa dei mezzi.
    # Anche la home (dalla v08) non esiste nella v07. Per queste pagine usare confronta_versioni.py.
    ('01-orbite', 'openLab(0)'), ('02-caduta', 'openLab(1)'), ('03-terra-luna', 'openLab(2)'),
    ('04-stagioni', 'openLab(3)'), ('05-sistema-solare', 'openLab(4)'), ('06-interno', 'openLab(5)'),
    ('07-moti', 'openLab(6)'), ('08-esplorazioni', 'openLab(7)'), ('09-atmosfera', 'openLab(8)'),
    ('10-razzi', 'openLab(10)'), ('11-satelliti', 'openLab(11)'), ('12-comunicazioni', 'openLab(12)'),
    ('20-orbite-6h', 'openLab(0);seek(D/4)'),
    ('21-fuga', 'openLab(1);launch(10.85);seek(+$("bar").max*.6)'),
    ('22-fasi', 'openLab(2);lunarTab(false);seek(8)'),
    ('23-sincrona-meta', 'openLab(2);lunarTab(true);locked=false;seek(27.3217/2)'),
    ('24-dicembre', 'openLab(3);jumpSeason(2)'),
    ('25-saturno-vicino', 'openLab(4);choose(5);closePlanet=true;home()'),
    ('26-scala-reale', 'openLab(4);sc=2;home();reOrbit()'),
    ('27-precessione', 'openLab(6);precessView(true);seek(6000)'),
    ('28-apollo', 'openLab(7);goLaunch(4);seek(4.6)'),
    ('29-satelliti-2026', 'openLab(7);goLaunch(24);switchSat()'),
    ('30-campo-magnetico', 'openLab(8);airTab(2);seek(5)'),
    ('31-lancio', 'openLab(10);rocketView(true);seek(2.6)'),
    ('32-satellite-radar', 'openLab(11);job=1;sensor=2;wings=3;dish=1;design()'),
    ('33-gps', 'openLab(12);radioTab(2);gpsN=3;err=2;refreshSignal();seek(1)'),
    ('34-ritardo', 'openLab(12);radioTab(1);setDistance(225000000);seek(.3)'),
]

async def fotografa(browser, url, cartella, larghezza, altezza, errori):
    os.makedirs(cartella, exist_ok=True)
    pg = await browser.new_page(viewport={'width': larghezza, 'height': altezza})
    await pg.add_init_script(SEME)
    pg.on('pageerror', lambda e: errori.append('pageerror: ' + str(e)[:300]))
    pg.on('console', lambda m: errori.append('console.error: ' + m.text[:300]) if m.type == 'error' else None)
    await pg.goto(url, wait_until='load', timeout=120000)
    await pg.evaluate('document.fonts.ready')
    await pg.wait_for_timeout(3000)
    for nome, js in STATI:
        if js:
            await pg.evaluate(js)
        await pg.wait_for_timeout(1400)
        await pg.screenshot(path=os.path.join(cartella, nome + '.png'))
    await pg.close()

def differenza(a, b):
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    if A.size != B.size:
        return 1.0, None
    d = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 24 else 0)
    quota = sum(d.histogram()[255:]) / (A.size[0] * A.size[1])
    return quota, d

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8765')
    ap.add_argument('--sito', default='/docs/index.html')
    ap.add_argument('--soglia', type=float, default=0.002)
    ap.add_argument('--chrome', default='/usr/bin/google-chrome')
    a = ap.parse_args()
    errori_v07, errori_sito = [], []
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=a.chrome,
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for (w, h) in [(1440, 900), (390, 844)]:
            await fotografa(br, a.base + '/archivio/COSMOS-3D-v07.html', os.path.join(USCITA, f'v07-{w}'), w, h, errori_v07)
            await fotografa(br, a.base + a.sito, os.path.join(USCITA, f'sito-{w}'), w, h, errori_sito)
        await br.close()
    peggiore, falliti = 0, []
    for w in (1440, 390):
        for nome, _ in STATI:
            q, d = differenza(os.path.join(USCITA, f'v07-{w}', nome + '.png'), os.path.join(USCITA, f'sito-{w}', nome + '.png'))
            peggiore = max(peggiore, q)
            stato = 'ok' if q <= a.soglia else 'DIVERSO'
            print(f'{w:>5} {nome:<22} {q*100:7.3f}%  {stato}')
            if q > a.soglia:
                falliti.append((w, nome))
                if d: d.save(os.path.join(USCITA, f'diff-{w}-{nome}.png'))
    print('errori in console nel sito:', len(errori_sito))
    for e in errori_sito[:20]: print('  ', e)
    print('esito:', 'SUPERATO' if not falliti and not errori_sito else 'NON SUPERATO')
    sys.exit(0 if not falliti and not errori_sito else 1)

asyncio.run(main())
