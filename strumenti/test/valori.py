"""Regressione numerica: i valori dell'Appendice A della revisione, letti dall'app.

Ogni controllo esegue un'espressione nella pagina e confronta il risultato
con il valore atteso (numero con tolleranza relativa, oppure testo da trovare).

Uso:  python3 strumenti/test/valori.py [--url http://localhost:8765/docs/index.html]
"""
import argparse, asyncio, sys
from playwright.async_api import async_playwright

# (descrizione, preparazione JS, espressione JS, atteso, tolleranza relativa o None per testo)
CONTROLLI = [
    ('Raggio orbita geostazionaria, km', '', 'rGeo', 42164.2, 0.0005),
    ('Periodo GEO, s (23 h 56 min)', '', 'P[0]', 86164, 0.0005),
    ('Periodo a 20.200 km, s', '', 'P[1]', 43122, 0.0005),
    ('Periodo a 400 km, s', '', 'P[2]', 5553.4, 0.0005),
    ('Velocità circolare a 400 km, km/s', '', 'Math.sqrt(M/6778)', 7.6686, 0.0005),
    ('Velocità di fuga a 400 km, km/s', '', 'escapeV', 10.845, 0.0005),
    ('Ore di luce a Villadossola il 21 giugno', 'openLab(3);seek(0)', "$('light').textContent", '15 h 34 min', None),
    ('Altezza del Sole a mezzogiorno il 21 giugno', 'openLab(3);seek(0)', "$('alt').textContent", '67,4°', None),
    ('Copertura a 500 km', 'openLab(12);radioTab(0);setH(500);stationAngle=18;refreshSignal()', "$('outcome').textContent", '3,63%', None),
    ('Angolo limite a 500 km', '', "$('outcome').textContent", '22°', None),
    ('Ritardo verso stazione a 18°', '', "$('outcome').textContent", '7,11 ms', None),
    ('Ritardo di andata con Marte a 225 milioni di km', 'openLab(12);radioTab(1);setDistance(225000000)', "$('outcome').textContent", '12,51 min', None),
    ('GPS: errore di 2 µs', 'openLab(12);radioTab(2);gpsN=3;err=2;refreshSignal()', "$('outcome').textContent", '600 m', None),
    ('Satellite «Incendi»: potenza', 'openLab(11)', "$('results').textContent", '58 / 70 W', None),
    ('Distanza Terra–Sole al solstizio, milioni di km', '', 'earthOrbit(0).distance', 152.0, 0.003),
]

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='http://localhost:8765/docs/index.html')
    ap.add_argument('--chrome', default='/usr/bin/google-chrome')
    a = ap.parse_args()
    falliti = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=a.chrome, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await br.new_page(viewport={'width': 1440, 'height': 900})
        await pg.goto(a.url, wait_until='load', timeout=120000)
        await pg.wait_for_timeout(1500)
        for desc, prep, espr, atteso, tol in CONTROLLI:
            if prep:
                await pg.evaluate(prep)
                await pg.wait_for_timeout(400)  # i pannelli si aggiornano al fotogramma successivo
            valore = await pg.evaluate(espr)
            if tol is None:
                ok = atteso in valore
                mostra = repr(atteso) + (' trovato' if ok else ' non trovato in ' + repr(valore[:120]))
            else:
                ok = abs(valore - atteso) <= abs(atteso) * tol
                mostra = f'{valore:.4f} (atteso {atteso})'
            falliti += not ok
            print(('ok      ' if ok else 'ERRORE  ') + desc + ': ' + mostra)
        await br.close()
    print('esito:', 'SUPERATO' if not falliti else f'{falliti} controlli falliti')
    sys.exit(1 if falliti else 0)

asyncio.run(main())
