"""Prova degli indirizzi e del caricamento su richiesta.

Apre il sito direttamente su indirizzi di laboratori, percorsi e missioni, con i loro parametri, e controlla
che si apra la vista giusta; verifica che l'indirizzo segua i cambiamenti, che il tasto Indietro funzioni e
che all'avvio non si scarichino texture né il catalogo dei satelliti.

Uso:  python3 strumenti/test/indirizzi.py [--base http://127.0.0.1:8765]
Richiede: pip install playwright; un server locale sulla radice del repository.
"""
import argparse, asyncio, sys
from playwright.async_api import async_playwright

# (indirizzo da aprire, espressione JS da valutare nella pagina, valore atteso)
APERTURE = [
    ('#/', "document.body.classList.contains('home')", True),
    ('#/tecnologia', "corrente.id + ' ' + $('catalog').hidden", 'tecnologia false'),
    ('#/lab/quota?vista=terra', "corrente.id + ' ' + lock", 'quota true'),
    ('#/lab/caduta?v=10.85', "$('speed').textContent", '10,85 km/s'),
    ('#/lab/terra-luna?vista=fasi', 'sync', False),
    ('#/lab/stagioni?mese=dicembre', "$('clock').textContent", '21 dic'),
    ('#/lab/stagioni?inclinazione=0', "$('deg').textContent", '0°'),
    ('#/lab/sistema-solare?pianeta=saturno&scala=distanze', "selected + ' ' + sc", '5 1'),
    ('#/lab/interno?strato=nucleo-interno', 'layer', 3),
    ('#/lab/moti?vista=precessione', 'prec', True),
    ('#/lab/atmosfera?vista=campo', 'spaceMode', 2),
    ('#/lab/razzi?vista=lancio', 'flight', True),
    ('#/lab/satelliti', "corrente.id", 'satelliti'),
    ('#/lab/comunicazioni?scheda=gps', 'channel', 2),
    ('#/esplorazioni?missione=apollo-11', "$('mission').querySelector('h1').textContent", 'Apollo 11'),
    ('#/esplorazioni/atterraggio-e-robotica', "tech + ' ' + subset.length", '3 7'),
    ('#/lab/stagioni?t=100', "Math.round(t)", 100),
    ('#/mappa', "corrente.id + ' ' + document.querySelectorAll('.nodo').length + ' ' + document.querySelectorAll('.ramo').length", 'mappa 8 8'),
    ('#/mappa?mezzo=superficie', "mezzoScelto.id + ' ' + $('mezzo').querySelectorAll('.esempi button').length", 'superficie 7'),
    ('#/mappa?mezzo=lanciatori', "document.querySelector('.labLinks .jump').textContent", 'Razzi e propulsione'),
    ('#/lab/robotica', 'corrente.id', 'home'),  # in progetto: si torna alla home
    ('#/qualcosa/di/sconosciuto', 'corrente.id', 'home'),
]

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8765')
    ap.add_argument('--chrome', default='/usr/bin/google-chrome')
    a = ap.parse_args()
    url = a.base + '/docs/index.html'
    falliti, errori = 0, []

    def esito(ok, testo):
        nonlocal falliti
        falliti += not ok
        print(('ok      ' if ok else 'ERRORE  ') + testo)

    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=a.chrome, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await br.new_page(viewport={'width': 1440, 'height': 900})
        pg.on('pageerror', lambda e: errori.append(str(e)[:200]))
        richieste = []
        pg.on('request', lambda r: richieste.append(r.url))

        # Avvio: nessuna texture e nessun catalogo finché non si apre un laboratorio che li usa.
        await pg.goto(url, wait_until='load')
        await pg.wait_for_timeout(1500)
        pesanti = [u for u in richieste if '/texture/' in u or 'dati/satelliti.js' in u]
        esito(not pesanti, 'avvio senza texture né catalogo dei satelliti' + (f': {pesanti}' if pesanti else ''))
        richieste.clear()
        await pg.evaluate("vai('#/lab/razzi')")
        await pg.wait_for_timeout(800)
        pesanti = [u for u in richieste if '/texture/' in u or 'dati/satelliti.js' in u]
        esito(not pesanti, 'Razzi non scarica texture')
        richieste.clear()
        await pg.evaluate("vai('#/esplorazioni')")
        await pg.wait_for_timeout(1500)
        esito(any('dati/satelliti.js' in u for u in richieste), 'Esplorazioni scarica il catalogo dei satelliti')
        conta = await pg.evaluate("$('count').textContent")
        esito('in orbita' in conta, f'conteggio dei satelliti dopo il caricamento: {conta!r}')

        # Aperture dirette da indirizzo, come da un link in una presentazione.
        for indirizzo, espr, atteso in APERTURE:
            await pg.goto(url + indirizzo, wait_until='load')
            await pg.wait_for_timeout(700)
            valore = await pg.evaluate(espr)
            ok = (atteso in valore) if isinstance(atteso, str) and isinstance(valore, str) else valore == atteso
            esito(ok, f'{indirizzo:<52} {valore!r}')

        # L'indirizzo segue lo stato e il tasto Indietro torna alla vista precedente.
        await pg.goto(url, wait_until='load')
        await pg.wait_for_timeout(500)
        await pg.evaluate("vai('#/tecnologia')")
        await pg.evaluate("vai('#/lab/comunicazioni')")
        await pg.evaluate('radioTab(1)')
        await pg.wait_for_timeout(1000)
        h = await pg.evaluate('location.hash')
        esito(h == '#/lab/comunicazioni?scheda=ritardo', f'indirizzo aggiornato dallo stato: {h}')
        await pg.go_back()
        await pg.wait_for_timeout(600)
        esito(await pg.evaluate('corrente.id') == 'tecnologia', 'Indietro torna a Tecnologia')
        await pg.go_back()
        await pg.wait_for_timeout(600)
        esito(await pg.evaluate('corrente.id') == 'home', 'Indietro torna alla home')
        await pg.go_forward()
        await pg.wait_for_timeout(600)
        esito(await pg.evaluate('corrente.id') == 'tecnologia', 'Avanti torna a Tecnologia')
        # Dalla mappa a una missione e a un laboratorio.
        await pg.evaluate("vai('#/mappa?mezzo=superficie')")
        await pg.wait_for_timeout(500)
        await pg.click('.esempi button:nth-child(6)')
        await pg.wait_for_timeout(800)
        titolo = await pg.evaluate("$('mission').querySelector('h1').textContent")
        esito(titolo == 'Perseverance', f'dalla mappa alla missione: {titolo}')
        await pg.go_back()
        await pg.wait_for_timeout(600)
        esito(await pg.evaluate("mezzoScelto && mezzoScelto.id") == 'superficie', 'Indietro torna alla mappa con la famiglia scelta')
        await pg.evaluate("vai('#/lab/stagioni');jumpSeason(2)")
        await pg.wait_for_timeout(1000)
        h = await pg.evaluate('location.hash')
        esito(h.startswith('#/lab/stagioni?t=183'), f'cursore fermo scritto nell’indirizzo: {h}')
        await br.close()
    esito(not errori, 'nessun errore nella pagina' + (f': {errori[:3]}' if errori else ''))
    print('esito:', 'SUPERATO' if not falliti else f'{falliti} controlli falliti')
    sys.exit(1 if falliti else 0)

asyncio.run(main())
