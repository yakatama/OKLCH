#!/usr/bin/env python3
"""Rigenera figma-plugin/ui.html a partire dalla pagina dColor (OKLCH/scala-oklch.html).
Uso:  python3 build.py   (dalla cartella build/). La pagina originale non viene modificata."""
import pathlib, re, sys

here = pathlib.Path(__file__).resolve().parent
src = (here.parent.parent / 'scala-oklch.html').read_text(encoding='utf-8')
shim = (here / 'shim-head.html').read_text(encoding='utf-8')
plugin_js = (here / 'plugin-ui.html').read_text(encoding='utf-8')

def sub(text, old, new, count=1):
    n = text.count(old)
    if n != count:
        sys.exit(f'build: atteso {count}x, trovato {n}x: {old[:70]!r}')
    return text.replace(old, new)

html = src
# 1. localStorage -> dStore (figma.clientStorage tramite code.js)
html = re.sub(r'\blocalStorage\b', 'dStore', html)
# 2. adattamenti iniettati in testa
html = sub(html, '<meta charset="utf-8">', '<meta charset="utf-8">\n' + shim)
# 3. palette dBlank leggibili dal plugin
html = sub(html, 'const P = build(); if (!P) return; last = P;', 'const P = build(); if (!P) return; last = P; window.dBlankPalettes = P;')
# 4. cambio lingua senza ricaricare l'iframe
html = sub(html, 'location.reload();      // lo stato', '(window.__dcolorRelaunch ? window.__dcolorRelaunch() : location.reload());      // lo stato')
# 5. pannello Figma sotto le esportazioni della scala
html = sub(html, '<span id="extraActions"></span>\n    </div>',
  '<span id="extraActions"></span>\n    </div>\n'
  '  <div class="actions" id="figmaBar">\n'
  '    <span class="glabel">Figma</span>\n'
  '    <label class="fg">Scrivi come <select id="fgKind"><option value="scale">Scala (Light e Dark)</option><option value="prim">Primitive (un modo, nascoste)</option></select></label>\n'
  '    <label class="fg">Collezione <input type="text" id="fgCol" spellcheck="false"></label>\n'
  '    <label class="fg">Gruppo <input type="text" id="fgGroup" placeholder="nessuno" spellcheck="false"></label>\n'
  '    <div id="fgMap" hidden></div>\n'
  '    <span class="info" id="fgInfo" style="margin:0">Crea o aggiorna le variabili colore (modi Light e Dark) nel file aperto: stessi nomi del file .tokens.json.</span>\n'
  '  </div>')
# 6. pulsante dBlank -> collezione Scheme
html = sub(html, '<button type="button" id="dbCss">Copia CSS</button>',
  '<button type="button" class="primary" id="dbFigma">Scrivi nella collezione Scheme</button>\n      <button type="button" id="dbCss">Copia CSS</button>')
# 7. traduzioni dei nuovi testi
html = sub(html, '  const D = {\n', '  const D = {\n'
  '    // Plugin Figma\n'
  '    "Collezione": "Collection", "Gruppo": "Group", "nessuno": "none",\n'
  '    "Scrivi scala nelle variabili": "Write scale to variables", "Scrivi nella collezione Scheme": "Write to the Scheme collection",\n'
  '    "Crea o aggiorna le variabili colore (modi Light e Dark) nel file aperto: stessi nomi del file .tokens.json.": "Creates or updates the color variables (Light and Dark modes) in the open file: same names as the .tokens.json file.",\n'
  '    "Scrittura in corso…": "Writing…", "Scrivi come": "Write as", "Scala (Light e Dark)": "Scale (Light and Dark)", "Primitive (un modo, nascoste)": "Primitives (one mode, hidden)",\n'
  '    "Nome della scala in Figma per ogni colore. Esempio: brand diventa brand/brand-05 … brand/brand-100.": "Scale name in Figma for each color. Example: brand becomes brand/brand-05 … brand/brand-100.",\n'
  '    "Crea o aggiorna le primitive (un solo modo, nascoste dalla pubblicazione e dai menu) con il nome scelto per ogni colore. Le altre variabili della collezione non vengono toccate.": "Creates or updates the primitives (one mode, hidden from publishing and pickers) with the name chosen for each color. Other variables in the collection are left untouched.",\n')
# 8. azioni del plugin in fondo
html = sub(html, '</body>', plugin_js + '</body>')

out = here.parent / 'ui.html'
out.write_text(html, encoding='utf-8')
print('ui.html', len(html.encode('utf-8')), 'byte')
