# dColor — plugin Figma privato

## Installazione (una volta sola, Figma desktop)
1. Copia la cartella `figma-plugin` sul tuo computer (servono `manifest.json`, `code.js`, `ui.html`).
2. Apri un file Figma nell'app desktop.
3. Menu **Plugins › Development › Import plugin from manifest…** e scegli `figma-plugin/manifest.json`.
4. Da ora lo trovi in **Plugins › Development › dColor**, in qualsiasi file.
5. Se compare "An error occurred while loading the plugin environment", attiva **Plugins › Development › Use developer VM** e riapri il plugin.

## Cosa fa
- È la pagina dColor completa (It/En, temi, tutte le sezioni), funziona offline.
- **Scrivi scala nelle variabili** (sotto "Esporta"): crea o aggiorna la collezione indicata (default `dColor`)
  con modi Light e Dark, con gli stessi nomi del file .tokens.json. "Gruppo" mette le variabili in una cartella (es. `scale`).
  Le variabili esistenti con lo stesso nome vengono aggiornate, le altre non vengono toccate.
- **Scrivi come › Primitive (un modo, nascoste)**: scrive le scale in una collezione a un modo (default `Base tokens`),
  con nomi come le primitive grigie esistenti: `brand/brand-05 … brand/brand-100`. Per ogni colore scegli il nome della scala
  e se includerlo (grey è escluso di default perché i grigi esistono già). Le variabili nuove sono nascoste dalla
  pubblicazione e dai menu (scope vuoto); le altre variabili della collezione non vengono toccate.
- **Scrivi nella collezione Scheme** (sezione Palette dBlank): scrive le variabili `scheme-*` nei modi Scheme-1…4 (vanno bene anche i vecchi nomi Palette-1…4).
  Il modo default (Scheme-default) non viene mai modificato. Se mancano, collezione, modi o variabili vengono creati.
- Le impostazioni restano salvate nel plugin (figma.clientStorage), anche tra file diversi.
- La finestra si ridimensiona trascinando l'angolo in basso a destra.

## Limiti
- "Copia" usa il metodo compatibile con i plugin; se in un caso non copiasse, usa i pulsanti che scrivono nelle variabili.
- Il cambio lingua riapre la finestra del plugin.
- Piano Figma gratuito: i modi per collezione sono limitati, il plugin avvisa se non riesce ad aggiungerli.

## Aggiornare il plugin dopo modifiche alla pagina
`python3 build/build.py` rigenera `ui.html` da `scala-oklch.html`, poi in Figma basta riaprire il plugin.
