"""Confronto visivo fra due versioni del sito, a più larghezze dello schermo.

Serve quando si modifica il codice senza voler cambiare l'aspetto (pulizia, ristrutturazione): si serve
la versione di riferimento su un'altra porta e si confrontano le schermate stato per stato.

Uso:  python3 strumenti/test/confronta_versioni.py --riferimento http://127.0.0.1:8766/docs/index.html
                                                   [--sito http://127.0.0.1:8765/docs/index.html]
                                                   [--larghezze 390,820,1000,1280,1440] [--soglia 0.002]
Per avere la versione di riferimento:  git worktree add /tmp/riferimento <commit>  e un server in /tmp/riferimento.
"""
import argparse, asyncio, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(QUI, 'risultati', 'versioni')
SEME = """(()=>{let a=20261219;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();"""
# Gli stessi stati di confronta_v07.py, più la home e la mappa dei mezzi.
STATI = [
    ('00-home', ''), ('00-catalogo', 'openLab(9)'),
    ('00-mappa', "vai('#/mappa')"), ('00-mappa-rover', "vai('#/mappa?mezzo=superficie')"),
    ('01-orbite', 'openLab(0)'), ('02-caduta', 'openLab(1)'), ('03-terra-luna', 'openLab(2)'),
    ('04-stagioni', 'openLab(3)'), ('05-sistema-solare', 'openLab(4)'), ('06-interno', 'openLab(5)'),
    ('07-moti', 'openLab(6)'), ('08-esplorazioni', 'openLab(7)'), ('09-atmosfera', 'openLab(8)'),
    ('10-razzi', 'openLab(10)'), ('11-satelliti', 'openLab(11)'), ('12-comunicazioni', 'openLab(12)'),
    ('20-orbite-6h', 'openLab(0);seek(D/4)'),
    ('21-fuga', 'openLab(1);launch(10.85);seek(+$("bar").max*.6)'),
    ('22-fasi', 'openLab(2);lunarTab(false);seek(8)'),
    ('24-dicembre', 'openLab(3);jumpSeason(2)'),
    ('25-saturno-vicino', 'openLab(4);choose(5);closePlanet=true;home()'),
    ('27-precessione', 'openLab(6);precessView(true);seek(6000)'),
    ('28-apollo', 'openLab(7);goLaunch(4);seek(4.6)'),
    ('29-satelliti-2026', 'openLab(7);goLaunch(24);switchSat()'),
    ('30-campo-magnetico', 'openLab(8);airTab(2);seek(5)'),
    ('31-lancio', 'openLab(10);rocketView(true);seek(2.6)'),
    ('33-gps', 'openLab(12);radioTab(2);gpsN=3;err=2;refreshSignal();seek(1)'),
]

async def fotografa(browser, url, cartella, w, h, errori):
    os.makedirs(cartella, exist_ok=True)
    pg = await browser.new_page(viewport={'width': w, 'height': h})
    await pg.add_init_script(SEME)
    pg.on('pageerror', lambda e: errori.append(str(e)[:200]))
    await pg.goto(url, wait_until='load', timeout=120000)
    await pg.evaluate('document.fonts.ready')
    await pg.wait_for_timeout(2500)
    for nome, js in STATI:
        if js:
            await pg.evaluate(js)
        await pg.wait_for_timeout(1300)
        await pg.screenshot(path=os.path.join(cartella, nome + '.png'))
    await pg.close()

def differenza(a, b):
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    if A.size != B.size:
        return 1.0, None
    d = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 24 else 0)
    return sum(d.histogram()[255:]) / (A.size[0] * A.size[1]), d

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--riferimento', required=True)
    ap.add_argument('--sito', default='http://127.0.0.1:8765/docs/index.html')
    ap.add_argument('--larghezze', default='390,820,1000,1280,1440')
    ap.add_argument('--soglia', type=float, default=0.002)
    ap.add_argument('--chrome', default='/usr/bin/google-chrome')
    a = ap.parse_args()
    larghezze = [int(x) for x in a.larghezze.split(',')]
    errori = []
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=a.chrome, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for w in larghezze:
            h = 844 if w < 500 else 900 if w >= 1280 else 800
            await fotografa(br, a.riferimento, os.path.join(USCITA, f'rif-{w}'), w, h, [])
            await fotografa(br, a.sito, os.path.join(USCITA, f'sito-{w}'), w, h, errori)
        await br.close()
    falliti = []
    for w in larghezze:
        for nome, _ in STATI:
            q, d = differenza(os.path.join(USCITA, f'rif-{w}', nome + '.png'), os.path.join(USCITA, f'sito-{w}', nome + '.png'))
            if q > a.soglia:
                falliti.append((w, nome, q))
                if d: d.save(os.path.join(USCITA, f'diff-{w}-{nome}.png'))
    print(f'{len(larghezze) * len(STATI)} schermate confrontate, {len(falliti)} diverse')
    for w, nome, q in falliti: print(f'  {w:>5} {nome:<22} {q*100:.3f}%')
    print('errori nella pagina:', len(errori), *errori[:5], sep='\n  ')
    ok = not falliti and not errori
    print('esito:', 'SUPERATO' if ok else 'NON SUPERATO')
    sys.exit(0 if ok else 1)

asyncio.run(main())
