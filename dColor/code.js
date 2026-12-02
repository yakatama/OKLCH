// dColor — plugin Figma privato.
// L'interfaccia (ui.html) è la pagina dColor completa; questo file salva le impostazioni in figma.clientStorage
// e scrive scale e palette dBlank nelle variabili locali del file aperto.

const STORE_KEY = 'dcolor-store';
const SIZE_KEY = 'dcolor-size';
const SCOPES = ['ALL_FILLS', 'STROKE_COLOR', 'EFFECT_COLOR'];
const DBLANK_COLLECTION = 'Scheme';
const DBLANK_DEFAULT_MODE = 'Scheme-default';
const DBLANK_DEFAULT_MODES = ['Scheme-default', 'Palette-default'];   // nomi vecchi accettati

let store = {};
let size = { w: 960, h: 760 };
let saveTimer = null;

function buildHtml() {
  const json = JSON.stringify(store || {}).replace(/</g, '\\u003c');
  return __html__.replace('/*__PRELOAD__*/{}', function () { return json; });
}

function open() {
  figma.showUI(buildHtml(), { width: size.w, height: size.h, title: 'dColor', themeColors: true });
}

async function start() {
  try { store = (await figma.clientStorage.getAsync(STORE_KEY)) || {}; } catch (e) { store = {}; }
  try { const s = await figma.clientStorage.getAsync(SIZE_KEY); if (s && s.w && s.h) size = s; } catch (e) {}
  open();
}

function clamp01(c) { const f = function (v) { return Math.min(1, Math.max(0, +v || 0)); }; return { r: f(c.r), g: f(c.g), b: f(c.b) }; }

function t(lang, it, en) { return lang === 'en' ? en : it; }
function reply(target, text) { figma.ui.postMessage({ type: 'result', target: target, text: text }); }

async function colorVarsOf(collection) {
  const all = await figma.variables.getLocalVariablesAsync('COLOR');
  const map = new Map();
  all.forEach(function (v) { if (v.variableCollectionId === collection.id) map.set(v.name, v); });
  return map;
}

function findMode(collection, name) {
  const m = collection.modes.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
  return m ? m.modeId : null;
}

// ---------- scala → collezione con modi Light / Dark ----------
async function writeScale(msg) {
  const lang = msg.lang;
  const name = (msg.collection || 'dColor').trim();
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  let col = collections.find(function (c) { return c.name === name; });
  let createdCol = false;
  if (!col) {
    col = figma.variables.createVariableCollection(name);
    col.renameMode(col.modes[0].modeId, 'Light');
    createdCol = true;
  }
  const lightId = findMode(col, 'Light') || col.defaultModeId;
  let darkId = findMode(col, 'Dark');
  let warn = '';
  if (msg.dark && !darkId) {
    try { darkId = col.addMode('Dark'); }
    catch (e) { warn = t(lang, ' Modo Dark non aggiunto: il piano Figma limita il numero di modi.', ' Dark mode not added: your Figma plan limits the number of modes.'); }
  }
  const existing = await colorVarsOf(col);
  const darkByName = new Map();
  (msg.dark || []).forEach(function (x) { darkByName.set(x.name, x); });
  const prefix = msg.group ? msg.group + '/' : '';
  let created = 0, updated = 0;
  for (const x of msg.light) {
    const vname = prefix + x.name;
    let v = existing.get(vname);
    const isNew = !v;
    if (isNew) { v = figma.variables.createVariable(vname, col, 'COLOR'); v.scopes = SCOPES; created++; } else updated++;
    v.setValueForMode(lightId, clamp01(x.rgb));
    const d = darkByName.get(x.name);
    if (darkId && darkId !== lightId) {
      if (d) v.setValueForMode(darkId, clamp01(d.rgb));
      else if (isNew) v.setValueForMode(darkId, clamp01(x.rgb));   // nessuna scala dark: il nuovo colore parte uguale al chiaro
    }
    v.description = x.desc + (d && d.desc && darkId ? ' | Dark: ' + d.desc : '');
  }
  const modes = darkId && msg.dark ? 'Light + Dark' : 'Light';
  reply('scale', t(lang,
    `Collezione "${name}"${createdCol ? ' creata' : ''}: ${created} variabili create, ${updated} aggiornate (${modes}).`,
    `Collection "${name}"${createdCol ? ' created' : ''}: ${created} variables created, ${updated} updated (${modes}).`) + warn);
}

// ---------- scale come primitive → collezione a un modo (es. "Base tokens"), variabili nascoste ----------
// Scrive solo le variabili della scala (nome/nome-05 …); tutte le altre variabili della collezione restano com'erano.
async function writePrim(msg) {
  const lang = msg.lang;
  const name = (msg.collection || 'Base tokens').trim();
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  let col = collections.find(function (c) { return c.name === name; });
  let createdCol = false;
  if (!col) { col = figma.variables.createVariableCollection(name); col.renameMode(col.modes[0].modeId, 'Mode'); createdCol = true; }
  const existing = await colorVarsOf(col);
  const all = await figma.variables.getLocalVariablesAsync();
  const taken = new Set();
  all.forEach(function (v) { if (v.variableCollectionId === col.id && v.resolvedType !== 'COLOR') taken.add(v.name); });
  let created = 0, updated = 0;
  const clash = [], groups = new Set();
  for (const x of msg.items) {
    if (taken.has(x.name)) { clash.push(x.name); continue; }   // stesso nome ma non è un colore: non lo tocco
    let v = existing.get(x.name);
    if (!v) {
      v = figma.variables.createVariable(x.name, col, 'COLOR');
      v.scopes = [];                       // primitive: fuori dai menu di riempimento, si usano tramite alias
      v.hiddenFromPublishing = true;
      // con più modi (insolito per le primitive) il nuovo colore parte uguale in tutti
      col.modes.forEach(function (m) { v.setValueForMode(m.modeId, clamp01(x.rgb)); });
      created++;
    } else {
      v.setValueForMode(col.defaultModeId, clamp01(x.rgb));
      updated++;
    }
    v.description = x.desc || '';
    groups.add(x.name.split('/')[0]);
  }
  const g = Array.from(groups).join(', ');
  let text = t(lang,
    `Collezione "${name}"${createdCol ? ' creata' : ''}: ${created} primitive create, ${updated} aggiornate (${g}). Le altre variabili non sono state toccate.`,
    `Collection "${name}"${createdCol ? ' created' : ''}: ${created} primitives created, ${updated} updated (${g}). Other variables were left untouched.`);
  if (clash.length) text += t(lang, ` Saltate ${clash.length} (nome già usato da una variabile non colore).`, ` Skipped ${clash.length} (name used by a non-color variable).`);
  reply('scale', text);
}

// ---------- palette dBlank → collezione "Scheme", modi Scheme-1 … Scheme-4 (accetta anche i vecchi Palette-N) ----------
async function writeDblank(msg) {
  const lang = msg.lang;
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  let col = collections.find(function (c) { return c.name === DBLANK_COLLECTION; });
  let createdCol = false;
  if (!col) {
    col = figma.variables.createVariableCollection(DBLANK_COLLECTION);
    col.renameMode(col.modes[0].modeId, DBLANK_DEFAULT_MODE);
    createdCol = true;
  }
  const protectedIds = new Set([col.defaultModeId]);   // il modo default non si tocca mai
  DBLANK_DEFAULT_MODES.forEach(function (n) { const id = findMode(col, n); if (id) protectedIds.add(id); });
  const protectedId = col.defaultModeId;
  const existing = await colorVarsOf(col);
  const written = [], skipped = [];
  const newVars = new Set();
  const varsFor = function (vname) {
    let v = existing.get(vname);
    if (!v) { v = figma.variables.createVariable(vname, col, 'COLOR'); v.scopes = SCOPES; existing.set(vname, v); newVars.add(vname); }
    return v;
  };
  for (const p of msg.palettes) {
    const num = String(p.name).replace(/^\D+/, '');
    let modeId = findMode(col, 'Scheme-' + num) || findMode(col, 'Palette-' + num);
    if (!modeId) {
      try { modeId = col.addMode('Scheme-' + num); }
      catch (e) { skipped.push(p.name); continue; }
    }
    if (protectedIds.has(modeId)) { skipped.push(p.name); continue; }
    Object.keys(p.vars).forEach(function (vname) { varsFor(vname).setValueForMode(modeId, clamp01(p.vars[vname])); });
    written.push(p.name);
  }
  // solo per variabili appena create: Palette-default parte uguale alla prima palette scritta, invece del colore vuoto di Figma
  if (newVars.size && msg.palettes.length) {
    const first = msg.palettes.find(function (p) { return written.indexOf(p.name) >= 0; });
    if (first) newVars.forEach(function (vname) { existing.get(vname).setValueForMode(protectedId, clamp01(first.vars[vname])); });
  }
  let text = t(lang,
    `Collezione "${DBLANK_COLLECTION}"${createdCol ? ' creata' : ''}: scritte ${written.join(', ') || 'nessuna palette'}${newVars.size ? ` (${newVars.size} variabili nuove)` : ''}. Il modo default non è stato modificato.`,
    `Collection "${DBLANK_COLLECTION}"${createdCol ? ' created' : ''}: wrote ${written.join(', ') || 'no palettes'}${newVars.size ? ` (${newVars.size} new variables)` : ''}. The default mode was left unchanged.`);
  if (skipped.length) text += t(lang, ` Non scritte: ${skipped.join(', ')} (limite di modi del piano Figma).`, ` Not written: ${skipped.join(', ')} (Figma plan mode limit).`);
  reply('dblank', text);
}

// ---------- scala tipografica fluida → collezione con un modo per breakpoint (variabili numeriche) ----------
async function writeType(msg) {
  const lang = msg.lang;
  const name = (msg.collection || 'Typography').trim();
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  let col = collections.find(function (c) { return c.name === name; });
  let createdCol = false;
  if (!col) { col = figma.variables.createVariableCollection(name); col.renameMode(col.modes[0].modeId, msg.modes[0]); createdCol = true; }
  const modeIds = [], skipped = [];
  for (const m of msg.modes) {
    let id = findMode(col, m);
    if (!id) { try { id = col.addMode(m); } catch (e) { id = null; skipped.push(m); } }
    modeIds.push(id);
  }
  const all = await figma.variables.getLocalVariablesAsync();
  const existing = new Map(), taken = new Set();
  all.forEach(function (v) { if (v.variableCollectionId !== col.id) return; if (v.resolvedType === 'FLOAT') existing.set(v.name, v); else taken.add(v.name); });
  let created = 0, updated = 0; const clash = [];
  for (const x of msg.vars) {
    if (taken.has(x.name)) { clash.push(x.name); continue; }
    let v = existing.get(x.name);
    const isNew = !v;
    if (isNew) { v = figma.variables.createVariable(x.name, col, 'FLOAT'); v.scopes = [x.scope]; created++; } else updated++;
    if (isNew) col.modes.forEach(function (m) { v.setValueForMode(m.modeId, x.values[0]); });   // modi non elencati: partono dal primo breakpoint
    modeIds.forEach(function (id, i) { if (id) v.setValueForMode(id, x.values[i]); });
    v.description = x.desc || '';
  }
  let text = t(lang,
    `Collezione "${name}"${createdCol ? ' creata' : ''}: ${created} variabili create, ${updated} aggiornate, modi ${msg.modes.filter(function (m) { return skipped.indexOf(m) < 0; }).join(', ')}.`,
    `Collection "${name}"${createdCol ? ' created' : ''}: ${created} variables created, ${updated} updated, modes ${msg.modes.filter(function (m) { return skipped.indexOf(m) < 0; }).join(', ')}.`);
  if (skipped.length) text += t(lang, ` Modi non aggiunti: ${skipped.join(', ')} (limite di modi del piano Figma).`, ` Modes not added: ${skipped.join(', ')} (Figma plan mode limit).`);
  if (clash.length) text += t(lang, ` Saltate ${clash.length} (nome già usato da una variabile non numerica).`, ` Skipped ${clash.length} (name used by a non-number variable).`);
  reply('type', text);
}

figma.ui.onmessage = async function (msg) {
  if (!msg || !msg.type) return;
  try {
    if (msg.type === 'store') {
      store = msg.data || {};
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { figma.clientStorage.setAsync(STORE_KEY, store).catch(function () {}); }, 200);
    } else if (msg.type === 'relaunch') {
      await figma.clientStorage.setAsync(STORE_KEY, store);
      try { figma.ui.close(); open(); }
      catch (e) { figma.closePlugin('dColor: riapri il plugin per vedere la nuova lingua / reopen the plugin to see the new language'); }
    } else if (msg.type === 'resize') {
      size = { w: Math.min(2000, msg.w), h: Math.min(1600, msg.h) };
      figma.ui.resize(size.w, size.h);
    } else if (msg.type === 'resize-end') {
      await figma.clientStorage.setAsync(SIZE_KEY, size);
    } else if (msg.type === 'write-scale') {
      await writeScale(msg);
    } else if (msg.type === 'write-prim') {
      await writePrim(msg);
    } else if (msg.type === 'write-dblank') {
      await writeDblank(msg);
    } else if (msg.type === 'write-type') {
      await writeType(msg);
    }
  } catch (e) {
    reply(msg.type === 'write-dblank' ? 'dblank' : msg.type === 'write-type' ? 'type' : 'scale', (msg.lang === 'en' ? 'Error: ' : 'Errore: ') + (e && e.message ? e.message : String(e)));
  }
};

start();
