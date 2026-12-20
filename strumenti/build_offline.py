"""Genera dist/cosmos-offline.html: tutto il sito di docs/ in un solo file.

Serve per usare COSMOS senza rete, da chiavetta o dal disco: aprendo docs/index.html
direttamente dal disco il browser blocca le texture, mentre il file unico funziona.

Uso:  python3 strumenti/build_offline.py
"""
import base64, os, re, sys

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITO = os.path.join(RADICE, 'docs')
USCITA = os.path.join(RADICE, 'dist', 'cosmos-offline.html')
TIPI = {'.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp'}

def leggi(percorso, binario=False):
    with open(os.path.join(SITO, percorso), 'rb' if binario else 'r', **({} if binario else {'encoding': 'utf-8'})) as f:
        return f.read()

def data_uri(percorso):
    tipo = TIPI[os.path.splitext(percorso)[1]]
    return f'data:{tipo};base64,' + base64.b64encode(leggi(percorso, True)).decode('ascii')

html = leggi('index.html')
html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
# Icone: nel file unico resta solo quella vettoriale, incorporata; manifest e altre icone servono solo al sito.
html = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>\n?|<link rel="icon" href="[^"]+\.ico"[^>]*>\n?', '', html)
html = html.replace('href="assets/icone/favicon.svg"', 'href="data:image/svg+xml;base64,' + base64.b64encode(leggi('assets/icone/favicon.svg', True)).decode('ascii') + '"')
# Nel sito il catalogo dei satelliti si scarica all'apertura di Esplorazioni; nel file unico è già dentro.
html = html.replace('<script src="js/core/registro.js">', '<script src="dati/satelliti.js"></script>\n<script src="js/core/registro.js">', 1)

def css_in_linea(m):
    css = leggi(m.group(1))
    css = re.sub(r'url\(\.\./([^)]+)\)', lambda u: 'url(' + data_uri(u.group(1)) + ')', css)
    return '<style>\n' + css + '</style>'
html, n = re.subn(r'<link rel="stylesheet" href="([^"]+)">', css_in_linea, html)
if n != 1: sys.exit('foglio di stile non trovato')

def script_in_linea(m):
    codice = leggi(m.group(1))
    codice = re.sub(r"'(assets/[^']+\.(?:jpg|png|webp))'", lambda u: "'" + data_uri(u.group(1)) + "'", codice)
    if '</script' in codice: sys.exit('sequenza </script nel codice di ' + m.group(1))
    return '<script>\n' + codice + '</script>'
html, n = re.subn(r'<script src="([^"]+)"></script>', script_in_linea, html)
if n == 0: sys.exit('nessuno script trovato')

os.makedirs(os.path.dirname(USCITA), exist_ok=True)
with open(USCITA, 'w', encoding='utf-8') as f:
    f.write(html)
print(f'{USCITA}  {os.path.getsize(USCITA)/1e6:.2f} MB, {n} script incorporati')
