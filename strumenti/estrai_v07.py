"""Estrae dalla v07 monofile (archivio/COSMOS-3D-v07.html) il sito a file separati in docs/.

Script usato una sola volta, nella fase 0 della ristrutturazione (dicembre 2026).
Resta nel repository come documentazione di come sono nati i file di docs/:
non va rieseguito dopo che docs/ è stato modificato a mano.

Uso:  python3 strumenti/estrai_v07.py
"""
import base64, os, re, sys

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORGENTE = os.path.join(RADICE, 'archivio', 'COSMOS-3D-v07.html')
SITO = os.path.join(RADICE, 'docs')

def scrivi(percorso, dati, binario=False):
    pieno = os.path.join(SITO, percorso)
    os.makedirs(os.path.dirname(pieno), exist_ok=True)
    with open(pieno, 'wb' if binario else 'w', **({} if binario else {'encoding': 'utf-8'})) as f:
        f.write(dati)
    return pieno

def estensione(dati):
    if dati[:3] == b'\xff\xd8\xff': return 'jpg'
    if dati[:8] == b'\x89PNG\r\n\x1a\n': return 'png'
    sys.exit('formato immagine non riconosciuto')

def sostituisci(testo, vecchio, nuovo, volte=1):
    n = testo.count(vecchio)
    if n != volte:
        sys.exit(f'atteso {volte} volte, trovato {n}: {vecchio[:80]}')
    return testo.replace(vecchio, nuovo)

s = open(SORGENTE, encoding='utf-8').read()

# --- blocchi principali ---------------------------------------------------
css_inizio = s.index('<style>') + len('<style>')
css_fine = s.index('</style>')
css = s[css_inizio:css_fine]
corpo = s[css_fine + len('</style>'):s.index('<script>')]
three_inizio = s.index('<script>') + len('<script>')
three_fine = s.index('</script>', three_inizio)
three = s[three_inizio:three_fine]
app_inizio = s.index('<script>', three_fine) + len('<script>')
app_fine = s.index('</script>', app_inizio)
app = s[app_inizio:app_fine]
licenze = s[app_fine + len('</script>'):s.rindex('</html>')]
testa = s[:s.index('<style>')]

# --- CSS: font e immagini delle missioni ------------------------------------
m = re.search(r'url\(data:font/ttf;base64,([A-Za-z0-9+/=]+)\)', css)
ttf = base64.b64decode(m.group(1))
scrivi('assets/font/IBMPlexSans.ttf', ttf, True)
css = css.replace(m.group(0), 'url(../assets/font/IBMPlexSans.woff2) format("woff2")')
for k in range(4):
    m = re.search(r'\.set%d\{background-image:url\(data:image/jpeg;base64,([A-Za-z0-9+/=]+)\)' % k, css)
    dati = base64.b64decode(m.group(1))
    nome = f'assets/missioni/missioni-{k}.{estensione(dati)}'
    scrivi(nome, dati, True)
    css = css.replace(m.group(0), '.set%d{background-image:url(../%s)' % (k, nome))
assert 'base64' not in css

# --- JS: texture con data URI, nell'ordine in cui compaiono -----------------
nomi = ['terra', 'luna', 'nuvole', 'luci-notturne', 'sole']
for nome in nomi:
    m = re.search(r"'data:image/(?:jpeg|png);base64,([A-Za-z0-9+/=]{1000,})'", app)
    dati = base64.b64decode(m.group(1))
    percorso = f'assets/texture/{nome}.{estensione(dati)}'
    scrivi(percorso, dati, True)
    app = app[:m.start()] + f"'{percorso}'" + app[m.end():]

# --- JS: texture dei pianeti nell'array maps ---------------------------------
pianeti = ['mercurio', 'venere', None, 'marte', 'giove', 'saturno', 'urano', 'nettuno']
m = re.search(r"maps=\[([^\]]*)\]", app)
voci = re.findall(r"'([A-Za-z0-9+/=]*)'", m.group(1))
assert len(voci) == 8, len(voci)
percorsi = []
for nome, b64 in zip(pianeti, voci):
    if nome is None:
        percorsi.append("''"); continue
    dati = base64.b64decode(b64)
    p = f'assets/texture/{nome}.{estensione(dati)}'
    scrivi(p, dati, True)
    percorsi.append(f"'{p}'")
app = app[:m.start()] + 'maps=[' + ','.join(percorsi) + ']' + app[m.end():]
app = sostituisci(app, "tex('data:image/jpeg;base64,'+maps[i])", 'tex(maps[i])')

# --- JS: catalogo dei satelliti in un file a parte ---------------------------
i = app.index('satData=[[')
j = app.index(']],sources=', i) + 2
sat = app[i + len('satData='):j]
scrivi('dati/satelliti.js',
       '// Catalogo dei carichi utili in orbita terrestre, da CelesTrak SATCAT (copia del 16 dicembre 2026).\n'
       '// Ogni voce: [giorno di lancio, giorno di rientro (1000000 = ancora in orbita), quota km, inclinazione gradi, numero NORAD].\n'
       '// I giorni sono contati dal 1 gennaio 1970.\n'
       'const SAT_DATA=' + sat + '\n')
app = app[:i] + 'satData=SAT_DATA' + app[j:]
assert 'base64' not in app

# Le scritte sui canvas usano il carattere Plex: se il font arriva dopo il primo
# disegno, si ridisegna una volta. Con il font incorporato nella v07 non serviva.
app = app.rstrip() + '\ndocument.fonts.ready.then(()=>{dirty=true})\n'

scrivi('lib/three.min.js', three.strip() + '\n')
scrivi('js/app.js', app.strip() + '\n')
scrivi('css/cosmos.css', css.strip() + '\n')

testa = testa.rstrip()
indice = (testa + '\n'
          '<link rel="preload" href="assets/font/IBMPlexSans.woff2" as="font" type="font/woff2" crossorigin>\n'
          '<link rel="stylesheet" href="css/cosmos.css">\n'
          + corpo.strip() + '\n'
          '<script src="lib/three.min.js"></script>\n'
          '<script src="dati/satelliti.js"></script>\n'
          '<script src="js/app.js"></script>\n'
          + licenze.strip() + '\n</html>\n')
scrivi('index.html', indice)
print('estrazione completata')
