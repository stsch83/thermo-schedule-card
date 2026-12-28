/* ThermoSchedule Card – Custom Lovelace Card
 * Bindet einen schedule-Helfer (Komfort = on, Eco = off) sowie optional
 * zwei input_number-Helfer für Komfort- und Ecotemperatur an.
 *
 * Card-Mod: offenes Shadow DOM, stabile Klassen (.ts-table,
 * .time-input, .mode-btn.cell-komfort/.cell-eco, .row-delete, .add-row-btn,
 * .temp-chip.komfort/.eco, .ts-header, .ts-status, .ts-legend, .save-status)
 * und CSS-Variablen:
 *   --thermo-komfort-color, --thermo-eco-color,
 *   --thermo-cell-radius, --thermo-font-size
 */

const TS_DAYS = [
  ["monday", "Mo", "Montag"],
  ["tuesday", "Di", "Dienstag"],
  ["wednesday", "Mi", "Mittwoch"],
  ["thursday", "Do", "Donnerstag"],
  ["friday", "Fr", "Freitag"],
  ["saturday", "Sa", "Samstag"],
  ["sunday", "So", "Sonntag"],
];

const TS_MESSAGES = {
  de: {
    days: {
      monday: ["Mo", "Montag"], tuesday: ["Di", "Dienstag"], wednesday: ["Mi", "Mittwoch"],
      thursday: ["Do", "Donnerstag"], friday: ["Fr", "Freitag"], saturday: ["Sa", "Samstag"], sunday: ["So", "Sonntag"],
    },
    defaultTitle: "Heizzeiten",
    defaultPlan: "Standard",
    loading: "Lade …",
    loadingSchedule: "Lade Zeitplan …",
    saving: "Speichert …",
    saved: "Gespeichert ✓",
    errorPrefix: "Fehler: {err}",
    loadFailed: "Laden fehlgeschlagen: {err}",
    scheduleNotFound: "Zeitplan-Helfer „{entity}“ nicht gefunden. Nur gespeicherte schedule-Helfer werden unterstützt.",
    scheduleRemoved: "Zeitplan-Helfer „{entity}“ wurde entfernt.",
    emptySchedule: "Noch keine Heizzeiten – mit „+ Neue Zeit“ beginnen.",
    noPlan: "Kein Plan konfiguriert.",
    comfort: "Komfort",
    eco: "Eco",
    now: "Jetzt: {mode}",
    nextChange: " · nächste Änderung {time}",
    status: "Status: {state}",
    active: "Aktiv",
    time: "Zeit",
    changeTime: "Uhrzeit ändern",
    changeTimeAria: "Uhrzeit {time} ändern",
    deleteRowTitle: "Zeile löschen (alle Einträge um {time})",
    deleteRowAria: "Zeile {time} löschen",
    cellTitle: "{day} {time} – klicken: {next}",
    cellAria: "{day} {time}: {label}, klicken für {next}",
    addRow: "+ Neue Zeit",
    setupEnable: "Setup-Modus aktivieren",
    setupDisable: "Setup-Modus beenden",
    tempHelperTitle: "{label}temperatur (Helfer)",
    tempDecrease: "{label}temperatur verringern",
    tempIncrease: "{label}temperatur erhöhen",
    tempInputAria: "{label}temperatur",
    hour: "Stunde",
    minute: "Minute",
    newRow: "Neue Zeile",
    selection: "Auswahl: {time}",
    close: "Schließen",
    cancel: "Abbrechen",
    save: "Speichern",
    rowExists: "Zeile {time} existiert bereits.",
    dayHasEntry: "{day} hat um {time} bereits einen Eintrag.",
    editorTitle: "Titel",
    editorCellLabel: "Zellbeschriftung",
    editorTimeAlignment: "Ausrichtung Uhrzeit",
    timeAlignLeft: "Linksbündig",
    timeAlignCenter: "Mittig",
    timeAlignRight: "Rechtsbündig",
    cellLabelModeTemp: "Komfort/Eco + Temperatur",
    cellLabelTemp: "Nur Temperatur",
    cellLabelMode: "Nur Komfort/Eco",
    editorShowTitle: "Titel anzeigen",
    editorStatusAlignment: "Ausrichtung Statuszeile",
    editorShowStatus: "Statuszeile anzeigen",
    editorShowNow: "Jetzt anzeigen",
    editorShowNextChange: "Nächste Änderung anzeigen",
    editorGroupGeneral: "Allgemein",
    editorGroupStatus: "Statuszeile",
    editorGroupHighlight: "Hervorhebung",
    editorGroupEntities: "Helfer / Entitäten",
    editorGroupPlans: "Pläne",
    statusAlignLeft: "Linksbündig",
    statusAlignRight: "Rechtsbündig",
    statusAlignHidden: "Ausgeblendet",
    editorComfortEntity: "Komforttemperatur (input_number)",
    editorEcoEntity: "Ecotemperatur (input_number)",
    editorEntity: "Einzelner Zeitplan-Helfer (schedule, Fallback ohne Pläne)",
    editorPlans: "Pläne (YAML-Liste mit name, entity, optional visibility)",
    editorHighlightDay: "Aktuellen Tag hervorheben",
    editorHighlightTime: "Aktuelle Zeitzeile hervorheben",
    editorHighlightCell: "Aktive Zelle hervorheben",
    editorHighlightInactive: "Nicht aktive Zellen dezent hervorheben",
  },
  en: {
    days: {
      monday: ["Mon", "Monday"], tuesday: ["Tue", "Tuesday"], wednesday: ["Wed", "Wednesday"],
      thursday: ["Thu", "Thursday"], friday: ["Fri", "Friday"], saturday: ["Sat", "Saturday"], sunday: ["Sun", "Sunday"],
    },
    defaultTitle: "Heating schedule",
    defaultPlan: "Standard",
    loading: "Loading …",
    loadingSchedule: "Loading schedule …",
    saving: "Saving …",
    saved: "Saved ✓",
    errorPrefix: "Error: {err}",
    loadFailed: "Loading failed: {err}",
    scheduleNotFound: "Schedule helper “{entity}” not found. Only stored schedule helpers are supported.",
    scheduleRemoved: "Schedule helper “{entity}” was removed.",
    emptySchedule: "No heating times yet – start with “+ New time”.",
    noPlan: "No plan configured.",
    comfort: "Comfort",
    eco: "Eco",
    now: "Now: {mode}",
    nextChange: " · next change {time}",
    status: "Status: {state}",
    active: "Active",
    time: "Time",
    changeTime: "Change time",
    changeTimeAria: "Change time {time}",
    deleteRowTitle: "Delete row (all entries at {time})",
    deleteRowAria: "Delete row {time}",
    cellTitle: "{day} {time} – click: {next}",
    cellAria: "{day} {time}: {label}, click for {next}",
    addRow: "+ New time",
    setupEnable: "Enable setup mode",
    setupDisable: "Exit setup mode",
    tempHelperTitle: "{label} temperature (helper)",
    tempDecrease: "Decrease {label} temperature",
    tempIncrease: "Increase {label} temperature",
    tempInputAria: "{label} temperature",
    hour: "Hour",
    minute: "Minute",
    newRow: "New row",
    selection: "Selection: {time}",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    rowExists: "Row {time} already exists.",
    dayHasEntry: "{day} already has an entry at {time}.",
    editorTitle: "Title",
    editorCellLabel: "Cell label",
    editorTimeAlignment: "Time alignment",
    timeAlignLeft: "Left",
    timeAlignCenter: "Center",
    timeAlignRight: "Right",
    cellLabelModeTemp: "Comfort/Eco + temperature",
    cellLabelTemp: "Temperature only",
    cellLabelMode: "Comfort/Eco only",
    editorShowTitle: "Show title",
    editorStatusAlignment: "Status line alignment",
    editorShowStatus: "Show status line",
    editorShowNow: "Show current status",
    editorShowNextChange: "Show next change",
    editorGroupGeneral: "General",
    editorGroupStatus: "Status line",
    editorGroupHighlight: "Highlighting",
    editorGroupEntities: "Entities",
    editorGroupPlans: "Plans",
    statusAlignLeft: "Left",
    statusAlignRight: "Right",
    statusAlignHidden: "Hidden",
    editorComfortEntity: "Comfort temperature (input_number)",
    editorEcoEntity: "Eco temperature (input_number)",
    editorEntity: "Single schedule helper (schedule, fallback without plans)",
    editorPlans: "Plans (YAML list with name, entity, optional visibility)",
    editorHighlightDay: "Highlight current day",
    editorHighlightTime: "Highlight current time row",
    editorHighlightCell: "Highlight active cell",
    editorHighlightInactive: "Subtly highlight inactive cells",
  },
  fr: {
    days: {
      monday: ["Lun", "Lundi"], tuesday: ["Mar", "Mardi"], wednesday: ["Mer", "Mercredi"],
      thursday: ["Jeu", "Jeudi"], friday: ["Ven", "Vendredi"], saturday: ["Sam", "Samedi"], sunday: ["Dim", "Dimanche"],
    },
    defaultTitle: "Programme de chauffage",
    defaultPlan: "Standard",
    loading: "Chargement …",
    loadingSchedule: "Chargement du planning …",
    saving: "Enregistrement …",
    saved: "Enregistré ✓",
    errorPrefix: "Erreur : {err}",
    loadFailed: "Échec du chargement : {err}",
    scheduleNotFound: "Assistant de planning « {entity} » introuvable. Seuls les assistants schedule enregistrés sont pris en charge.",
    scheduleRemoved: "L’assistant de planning « {entity} » a été supprimé.",
    emptySchedule: "Aucun horaire de chauffage – commencez par « + Nouvelle heure ».",
    noPlan: "Aucun plan configuré.",
    comfort: "Confort",
    eco: "Éco",
    now: "Maintenant : {mode}",
    nextChange: " · prochain changement {time}",
    status: "État : {state}",
    active: "Actif",
    time: "Heure",
    changeTime: "Modifier l’heure",
    changeTimeAria: "Modifier l’heure {time}",
    deleteRowTitle: "Supprimer la ligne (toutes les entrées à {time})",
    deleteRowAria: "Supprimer la ligne {time}",
    cellTitle: "{day} {time} – cliquer : {next}",
    cellAria: "{day} {time} : {label}, cliquer pour {next}",
    addRow: "+ Nouvelle heure",
    setupEnable: "Activer le mode configuration",
    setupDisable: "Quitter le mode configuration",
    tempHelperTitle: "Température {label} (helper)",
    tempDecrease: "Diminuer la température {label}",
    tempIncrease: "Augmenter la température {label}",
    tempInputAria: "Température {label}",
    hour: "Heure",
    minute: "Minute",
    newRow: "Nouvelle ligne",
    selection: "Sélection : {time}",
    close: "Fermer",
    cancel: "Annuler",
    save: "Enregistrer",
    rowExists: "La ligne {time} existe déjà.",
    dayHasEntry: "{day} a déjà une entrée à {time}.",
    editorTitle: "Titre",
    editorCellLabel: "Libellé des cellules",
    editorTimeAlignment: "Alignement de l’heure",
    timeAlignLeft: "Aligné à gauche",
    timeAlignCenter: "Centré",
    timeAlignRight: "Aligné à droite",
    cellLabelModeTemp: "Confort/Eco + température",
    cellLabelTemp: "Température seule",
    cellLabelMode: "Confort/Eco seul",
    editorShowTitle: "Afficher le titre",
    editorStatusAlignment: "Alignement de la ligne d’état",
    editorShowStatus: "Afficher la ligne d’état",
    editorShowNow: "Afficher l’état actuel",
    editorShowNextChange: "Afficher le prochain changement",
    editorGroupGeneral: "Général",
    editorGroupStatus: "Ligne d’état",
    editorGroupHighlight: "Mise en évidence",
    editorGroupEntities: "Entités",
    editorGroupPlans: "Plans",
    statusAlignLeft: "Aligné à gauche",
    statusAlignRight: "Aligné à droite",
    statusAlignHidden: "Masqué",
    editorComfortEntity: "Température de confort (input_number)",
    editorEcoEntity: "Température éco (input_number)",
    editorEntity: "Assistant de planning unique (schedule, secours sans plans)",
    editorPlans: "Plans (liste YAML avec name, entity, visibility facultative)",
    editorHighlightDay: "Mettre en évidence le jour actuel",
    editorHighlightTime: "Mettre en évidence la ligne horaire actuelle",
    editorHighlightCell: "Mettre en évidence la cellule active",
    editorHighlightInactive: "Mettre en évidence subtilement les cellules inactives",
  },
  it: {
    days: {
      monday: ["Lun", "Lunedì"], tuesday: ["Mar", "Martedì"], wednesday: ["Mer", "Mercoledì"],
      thursday: ["Gio", "Giovedì"], friday: ["Ven", "Venerdì"], saturday: ["Sab", "Sabato"], sunday: ["Dom", "Domenica"],
    },
    defaultTitle: "Orario di riscaldamento",
    defaultPlan: "Standard",
    loading: "Caricamento …",
    loadingSchedule: "Caricamento pianificazione …",
    saving: "Salvataggio …",
    saved: "Salvato ✓",
    errorPrefix: "Errore: {err}",
    loadFailed: "Caricamento non riuscito: {err}",
    scheduleNotFound: "Helper di pianificazione «{entity}» non trovato. Sono supportati solo gli helper schedule salvati.",
    scheduleRemoved: "L’helper di pianificazione «{entity}» è stato rimosso.",
    emptySchedule: "Nessun orario di riscaldamento – inizia con «+ Nuovo orario».",
    noPlan: "Nessun piano configurato.",
    comfort: "Comfort",
    eco: "Eco",
    now: "Ora: {mode}",
    nextChange: " · prossimo cambio {time}",
    status: "Stato: {state}",
    active: "Attivo",
    time: "Ora",
    changeTime: "Modifica orario",
    changeTimeAria: "Modifica orario {time}",
    deleteRowTitle: "Elimina riga (tutte le voci alle {time})",
    deleteRowAria: "Elimina riga {time}",
    cellTitle: "{day} {time} – clicca: {next}",
    cellAria: "{day} {time}: {label}, clicca per {next}",
    addRow: "+ Nuovo orario",
    setupEnable: "Attiva modalità setup",
    setupDisable: "Esci dalla modalità setup",
    tempHelperTitle: "Temperatura {label} (helper)",
    tempDecrease: "Diminuisci temperatura {label}",
    tempIncrease: "Aumenta temperatura {label}",
    tempInputAria: "Temperatura {label}",
    hour: "Ora",
    minute: "Minuto",
    newRow: "Nuova riga",
    selection: "Selezione: {time}",
    close: "Chiudi",
    cancel: "Annulla",
    save: "Salva",
    rowExists: "La riga {time} esiste già.",
    dayHasEntry: "{day} ha già una voce alle {time}.",
    editorTitle: "Titolo",
    editorCellLabel: "Etichetta celle",
    editorTimeAlignment: "Allineamento orario",
    timeAlignLeft: "Allineato a sinistra",
    timeAlignCenter: "Centrato",
    timeAlignRight: "Allineato a destra",
    cellLabelModeTemp: "Comfort/Eco + temperatura",
    cellLabelTemp: "Solo temperatura",
    cellLabelMode: "Solo Comfort/Eco",
    editorShowTitle: "Mostra titolo",
    editorStatusAlignment: "Allineamento riga di stato",
    editorShowStatus: "Mostra riga di stato",
    editorShowNow: "Mostra stato attuale",
    editorShowNextChange: "Mostra prossimo cambio",
    editorGroupGeneral: "Generale",
    editorGroupStatus: "Riga di stato",
    editorGroupHighlight: "Evidenziazione",
    editorGroupEntities: "Entità",
    editorGroupPlans: "Piani",
    statusAlignLeft: "Allineato a sinistra",
    statusAlignRight: "Allineato a destra",
    statusAlignHidden: "Nascosto",
    editorComfortEntity: "Temperatura comfort (input_number)",
    editorEcoEntity: "Temperatura eco (input_number)",
    editorEntity: "Singolo helper di pianificazione (schedule, fallback senza piani)",
    editorPlans: "Piani (elenco YAML con name, entity, visibility facoltativa)",
    editorHighlightDay: "Evidenzia giorno corrente",
    editorHighlightTime: "Evidenzia riga oraria corrente",
    editorHighlightCell: "Evidenzia cella attiva",
    editorHighlightInactive: "Evidenzia leggermente le celle inattive",
  },
  es: {
    days: {
      monday: ["Lun", "Lunes"], tuesday: ["Mar", "Martes"], wednesday: ["Mié", "Miércoles"],
      thursday: ["Jue", "Jueves"], friday: ["Vie", "Viernes"], saturday: ["Sáb", "Sábado"], sunday: ["Dom", "Domingo"],
    },
    defaultTitle: "Horario de calefacción",
    defaultPlan: "Estándar",
    loading: "Cargando …",
    loadingSchedule: "Cargando horario …",
    saving: "Guardando …",
    saved: "Guardado ✓",
    errorPrefix: "Error: {err}",
    loadFailed: "Error al cargar: {err}",
    scheduleNotFound: "No se encontró el helper de horario «{entity}». Solo se admiten helpers schedule almacenados.",
    scheduleRemoved: "El helper de horario «{entity}» se eliminó.",
    emptySchedule: "Aún no hay horarios de calefacción: empieza con «+ Nueva hora».",
    noPlan: "No hay ningún plan configurado.",
    comfort: "Confort",
    eco: "Eco",
    now: "Ahora: {mode}",
    nextChange: " · próximo cambio {time}",
    status: "Estado: {state}",
    active: "Activo",
    time: "Hora",
    changeTime: "Cambiar hora",
    changeTimeAria: "Cambiar hora {time}",
    deleteRowTitle: "Eliminar fila (todas las entradas a las {time})",
    deleteRowAria: "Eliminar fila {time}",
    cellTitle: "{day} {time} – clic: {next}",
    cellAria: "{day} {time}: {label}, clic para {next}",
    addRow: "+ Nueva hora",
    setupEnable: "Activar modo configuración",
    setupDisable: "Salir del modo configuración",
    tempHelperTitle: "Temperatura {label} (helper)",
    tempDecrease: "Disminuir temperatura {label}",
    tempIncrease: "Aumentar temperatura {label}",
    tempInputAria: "Temperatura {label}",
    hour: "Hora",
    minute: "Minuto",
    newRow: "Nueva fila",
    selection: "Selección: {time}",
    close: "Cerrar",
    cancel: "Cancelar",
    save: "Guardar",
    rowExists: "La fila {time} ya existe.",
    dayHasEntry: "{day} ya tiene una entrada a las {time}.",
    editorTitle: "Título",
    editorCellLabel: "Etiqueta de celdas",
    editorTimeAlignment: "Alineación de la hora",
    timeAlignLeft: "Alineado a la izquierda",
    timeAlignCenter: "Centrado",
    timeAlignRight: "Alineado a la derecha",
    cellLabelModeTemp: "Confort/Eco + temperatura",
    cellLabelTemp: "Solo temperatura",
    cellLabelMode: "Solo Confort/Eco",
    editorShowTitle: "Mostrar título",
    editorStatusAlignment: "Alineación de la línea de estado",
    editorShowStatus: "Mostrar línea de estado",
    editorShowNow: "Mostrar estado actual",
    editorShowNextChange: "Mostrar próximo cambio",
    editorGroupGeneral: "General",
    editorGroupStatus: "Línea de estado",
    editorGroupHighlight: "Resaltado",
    editorGroupEntities: "Entidades",
    editorGroupPlans: "Planes",
    statusAlignLeft: "Alineado a la izquierda",
    statusAlignRight: "Alineado a la derecha",
    statusAlignHidden: "Oculto",
    editorComfortEntity: "Temperatura de confort (input_number)",
    editorEcoEntity: "Temperatura eco (input_number)",
    editorEntity: "Helper de horario único (schedule, alternativa sin planes)",
    editorPlans: "Planes (lista YAML con name, entity, visibility opcional)",
    editorHighlightDay: "Resaltar día actual",
    editorHighlightTime: "Resaltar fila horaria actual",
    editorHighlightCell: "Resaltar celda activa",
    editorHighlightInactive: "Resaltar sutilmente las celdas inactivas",
  },
};

function tsLang(hass) {
  const raw = String(hass?.language || hass?.locale?.language || "en").toLowerCase();
  const lang = raw.split(/[-_]/)[0];
  return TS_MESSAGES[lang] ? lang : "en";
}

function tsTranslate(hassOrLang, key, vars) {
  const lang = typeof hassOrLang === "string" ? hassOrLang : tsLang(hassOrLang);
  const dict = TS_MESSAGES[lang] || TS_MESSAGES.en;
  let str = dict[key] !== undefined ? dict[key] : TS_MESSAGES.en[key] !== undefined ? TS_MESSAGES.en[key] : key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      str = str.replaceAll("{" + name + "}", String(value));
    }
  }
  return str;
}

function tsMinutes(time) {
  if (!time || typeof time !== "string") return 0;
  const parts = time.split(":");
  return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
}

function tsScheduleMinutes(value) {
  if (!value || typeof value !== "string") return 0;
  const parts = value.split(":");
  return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
}

function tsFormatBoundary(value) {
  const mins = tsScheduleMinutes(value);
  if (mins >= 1440) return null;
  return tsTimeFromMinutes(mins);
}

function tsTimeFromMinutes(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function tsToScheduleTime(time) {
  if (!time) return "00:00:00";
  return time.length === 5 ? time + ":00" : time;
}

function tsEmptyEntries() {
  const entries = {};
  for (const [key] of TS_DAYS) entries[key] = [];
  return entries;
}

function tsScheduleItemToEntries(item) {
  const entries = {};
  for (const [key] of TS_DAYS) {
    const ranges = Array.isArray(item[key]) ? item[key] : [];
    const times = new Set();
    for (const r of ranges) {
      const from = tsFormatBoundary(r.from);
      if (from) times.add(from);
      const to = tsFormatBoundary(r.to);
      if (to) times.add(to);
    }
    const sorted = [...times].sort((a, b) => tsMinutes(a) - tsMinutes(b));
    const list = [];
    let current = "E";
    for (const time of sorted) {
      const m = tsMinutes(time);
      const active = ranges.some(
        (r) => tsScheduleMinutes(r.from) <= m && m < tsScheduleMinutes(r.to)
      );
      const mode = active ? "K" : "E";
      if (mode !== current) {
        list.push({ time, mode });
        current = mode;
      }
    }
    entries[key] = list;
  }
  return entries;
}

function tsNormalizeDayEntries(list) {
  const sorted = [...list].sort((a, b) => tsMinutes(a.time) - tsMinutes(b.time));
  const out = [];
  let current = "E";
  for (const entry of sorted) {
    if (entry.mode !== current) {
      out.push({ time: entry.time, mode: entry.mode });
      current = entry.mode;
    }
  }
  return out;
}

function tsEntriesToSchedule(entries) {
  const out = {};
  for (const [key] of TS_DAYS) {
    const normalized = tsNormalizeDayEntries(entries?.[key] || []);
    const ranges = [];
    let start = null;
    for (const entry of normalized) {
      if (entry.mode === "K" && start === null) {
        start = entry.time;
      } else if (entry.mode === "E" && start !== null) {
        if (tsMinutes(entry.time) > tsMinutes(start)) {
          ranges.push({ from: tsToScheduleTime(start), to: tsToScheduleTime(entry.time) });
        }
        start = null;
      }
    }
    if (start !== null) {
      ranges.push({ from: tsToScheduleTime(start), to: "24:00:00" });
    }
    out[key] = ranges;
  }
  return out;
}

function tsRangesFromItem(item) {
  const out = {};
  for (const [key] of TS_DAYS) {
    const ranges = Array.isArray(item?.[key]) ? item[key] : [];
    out[key] = ranges.map((r) => ({ from: r.from, to: r.to }));
  }
  return out;
}

function tsCloneEntries(entries) {
  const out = {};
  for (const [key] of TS_DAYS) {
    out[key] = (entries?.[key] || []).map((e) => ({ time: e.time, mode: e.mode }));
  }
  return out;
}

function tsEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tsFormatTemp(value) {
  const n = Number(value);
  if (!isFinite(n)) return "";
  return (Math.round(n * 10) / 10).toString().replace(".", ",");
}

const TS_STYLES = `
  :host {
    display: block; width: 100%;
    --thermo-komfort-color: var(--state-climate-heat-color, var(--orange-color, #ff8100));
    --thermo-eco-color: var(--state-climate-eco-color, var(--green-color, #4caf50));
    --thermo-cell-radius: 10px;
    --thermo-font-size: 14px;
    --ts-highlight-color: var(--primary-color);
    --ts-highlight-width: 2px;
    --ts-highlight-offset: 3px;
    --ts-highlight-radius: 10px;
    --ts-today-color: var(--ts-highlight-color);
    --ts-now-row-color: var(--ts-highlight-color);
    --ts-now-cell-color: var(--ts-highlight-color);
    --ts-today-cell-bg: color-mix(in srgb, var(--ts-today-color) 8%, transparent);
    --ts-now-row-cell-bg: color-mix(in srgb, var(--ts-now-row-color) 6%, transparent);
    --ts-inactive-cell-opacity: .55;
  }
  ha-card {
    display: block; width: 100%; box-sizing: border-box;
    overflow: hidden;
    background: var(--ha-card-background, var(--card-background-color));
    color: var(--primary-text-color);
    border-radius: var(--ha-card-border-radius, 16px);
  }
  .ts-card {
    position: relative;
    font-size: var(--thermo-font-size);
  }
  .ts-setup-gear {
    position: absolute;
    top: 14px;
    right: 18px;
    z-index: 6;
    width: 32px;
    height: 32px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 1px solid transparent;
    background: transparent;
    color: var(--secondary-text-color);
    cursor: pointer;
  }
  .ts-setup-gear:hover {
    color: var(--primary-text-color);
    background: var(--secondary-background-color, rgba(127, 127, 127, .12));
  }
  .ts-setup-gear.active {
    color: var(--primary-color);
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .ts-setup-gear svg { width: 20px; height: 20px; }
  .ts-header {
    display: flex; flex-direction: column; align-items: stretch;
    gap: 3px; padding: 18px 60px 6px 20px;
  }
  .ts-header.no-title { padding-top: 12px; padding-bottom: 2px; }
  .ts-title { text-align: left; }
  .ts-status { align-self: flex-start; text-align: left; }
  .ts-status.status-right { align-self: flex-end; text-align: right; }
  .ts-title { font-size: 20px; font-weight: 600; margin: 0; }
  .ts-status { font-size: 13px; color: var(--secondary-text-color); }
  .ts-status strong { color: var(--thermo-komfort-color); font-weight: 600; }
  .ts-status.eco strong { color: var(--thermo-eco-color); }
  .ts-temps { display: flex; gap: 10px; padding: 2px 20px 8px; flex-wrap: wrap; }
  .ts-toolbar {
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px 12px; flex-wrap: wrap; padding: 4px 20px 8px;
  }
  .ts-card.no-header .ts-toolbar { padding-top: 14px; padding-right: 60px; }
  .ts-card.no-header .ts-table-wrap { padding-top: 14px; }
  .ts-card.no-header .ts-toolbar + .ts-table-wrap { padding-top: 8px; }
  .ts-toolbar .ts-plans, .ts-toolbar .ts-temps { padding: 0; }
  .ts-toolbar .ts-temps { margin-left: auto; justify-content: flex-end; }
  .temp-chip {
    display: inline-flex; align-items: center; gap: 6px;
    box-sizing: border-box; height: 32px; padding: 0 12px;
    border-radius: 999px; font-size: 13px; font-weight: 500; line-height: 1;
    background: var(--secondary-background-color, rgba(127, 127, 127, .12));
    border: 1px solid var(--divider-color);
  }
  .temp-chip.komfort {
    color: var(--thermo-komfort-color);
    border-color: color-mix(in srgb, var(--thermo-komfort-color) 35%, transparent);
  }
  .temp-chip.eco {
    color: var(--thermo-eco-color);
    border-color: color-mix(in srgb, var(--thermo-eco-color) 30%, transparent);
  }
  .temp-chip .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; }
  .temp-chip.komfort .dot { background: var(--thermo-komfort-color); }
  .temp-chip.eco .dot { background: var(--thermo-eco-color); }
  .temp-input {
    width: auto; min-width: 2ch; field-sizing: content; padding: 2px 0; text-align: right;
    font: inherit; font-weight: 700; color: inherit;
    background: transparent; border: none; border-bottom: 1px solid transparent;
    appearance: textfield; -moz-appearance: textfield;
  }
  .temp-input::-webkit-outer-spin-button,
  .temp-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .temp-input:hover { border-bottom-color: color-mix(in srgb, currentColor 45%, transparent); }
  .temp-input:focus { outline: none; border-bottom: 2px solid currentColor; }
  .temp-unit { opacity: .8; margin-left: -4px; }
  .temp-step-btn {
    display: inline-flex; align-items: center; justify-content: center;
    width: 22px; height: 22px; padding: 0; border-radius: 50%;
    border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
    background: transparent; color: inherit; cursor: pointer;
    font: inherit; font-size: 15px; font-weight: 700; line-height: 1;
  }
  .temp-step-btn:hover { background: color-mix(in srgb, currentColor 16%, transparent); }
  .temp-step-btn:active { transform: scale(.94); }
  .ts-table-wrap { overflow-x: auto; padding: 8px 20px 4px; }
  .ts-table-frame { position: relative; display: inline-block; min-width: 100%; vertical-align: top; }
  .ts-frame {
    position: absolute;
    display: none;
    pointer-events: none;
    border: var(--ts-highlight-width) solid var(--ts-highlight-color);
    border-radius: var(--ts-highlight-radius);
    box-sizing: border-box;
    z-index: 2;
  }
  .ts-frame.visible { display: block; }
  .ts-frame.ts-today { border-color: var(--ts-today-color); }
  .ts-frame.ts-now-row { border-color: var(--ts-now-row-color); }
  .ts-frame.ts-now-cell { border-color: var(--ts-now-cell-color); }
  td.ts-active-cell .mode-btn.cell-komfort {
    background: var(--thermo-komfort-color);
    border-color: var(--thermo-komfort-color);
    color: var(--ha-card-background, var(--card-background-color));
  }
  td.ts-active-cell .mode-btn.cell-eco {
    background: var(--thermo-eco-color);
    border-color: var(--thermo-eco-color);
    color: var(--ha-card-background, var(--card-background-color));
  }
  td.ts-active-cell .cell-add {
    background: var(--ts-highlight-color);
    border-color: var(--ts-highlight-color);
    color: var(--ha-card-background, var(--card-background-color));
  }
  td.ts-today-cell, td.ts-now-row-cell {
    border-radius: 8px;
    background: var(--ts-today-cell-bg);
  }
  td.ts-now-row-cell {
    background: var(--ts-now-row-cell-bg);
  }
  td.ts-today-cell.ts-now-row-cell {
    background: linear-gradient(0deg, var(--ts-now-row-cell-bg), var(--ts-now-row-cell-bg)), var(--ts-today-cell-bg);
  }
  td.ts-today-cell .mode-btn, td.ts-now-row-cell .mode-btn,
  td.ts-muted-cell .mode-btn, td.ts-muted-cell .cell-add {
    opacity: var(--ts-inactive-cell-opacity);
  }
  table.ts-table {
    width: 100%; min-width: 980px; table-layout: fixed;
    border-collapse: separate; border-spacing: 6px;
  }
  .ts-table th {
    font-size: 12px; font-weight: 600; letter-spacing: .04em;
    color: var(--secondary-text-color); text-transform: uppercase; padding: 2px 4px 6px;
  }
  .ts-table th.time-col { text-align: left; }
  .ts-table th, .ts-table td { box-sizing: border-box; }
  .ts-table td { padding: 0; }
  .ts-time-cell { display: flex; align-items: center; gap: 4px; width: 100%; }
  .time-input {
    font: inherit; font-size: var(--thermo-font-size);
    width: 88px; padding: 7px 8px;
    color: var(--primary-text-color);
    background: var(--secondary-background-color, transparent);
    border: 1px solid var(--divider-color); border-radius: 8px;
  }
  .time-input:focus { outline: 2px solid var(--primary-color); outline-offset: 1px; }
  .time-btn {
    display: inline-flex; align-items: center; justify-content: space-between; gap: 6px;
    flex: 1 1 auto; min-width: 0;
    cursor: pointer; text-align: left; box-sizing: border-box;
  }
  .time-btn:hover { border-color: var(--primary-color); }
  .time-btn svg { width: 16px; height: 16px; flex: 0 0 auto; opacity: .65; }
  .time-label { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: 100%; padding: 7px 12px; }
  .time-label.ts-time-align-left { justify-content: flex-start; }
  .time-label.ts-time-align-center { justify-content: center; }
  .time-label.ts-time-align-right { justify-content: flex-end; }
  .cell-add {
    width: 100%; min-width: 78px; padding: 8px 6px; white-space: nowrap;
    border-radius: var(--thermo-cell-radius);
    border: 1px dashed var(--divider-color); background: transparent;
    color: var(--secondary-text-color); cursor: pointer;
    font: inherit; font-size: var(--thermo-font-size); font-weight: 500;
  }
  .cell-add:hover { border-color: var(--primary-color); color: var(--primary-color); }
  .cell-empty {
    width: 100%; min-width: 78px; min-height: 35px; box-sizing: border-box;
    padding: 8px 6px;
    border: 1px dashed var(--divider-color);
    border-radius: var(--thermo-cell-radius);
  }
  .cell-readonly {
    display: inline-flex; align-items: center; justify-content: center;
    box-sizing: border-box; cursor: default;
  }
  .ts-picker-backdrop {
    position: fixed; inset: 0; z-index: 20;
    display: flex; align-items: center; justify-content: center;
    padding: 16px; box-sizing: border-box;
    background: var(--mdc-dialog-scrim-color, rgba(0, 0, 0, .5));
  }
  .ts-picker {
    background: var(--card-background-color, var(--ha-card-background, #1c1c1e));
    color: var(--primary-text-color);
    border: 1px solid var(--divider-color);
    border-radius: 16px; padding: 18px;
    width: min(520px, 100%); max-height: 85vh; overflow: auto;
    box-sizing: border-box;
    box-shadow: 0 8px 30px rgba(0, 0, 0, .4);
  }
  .ts-picker-head {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; margin-bottom: 12px;
  }
  .ts-picker-title { font-size: 18px; font-weight: 600; }
  .ts-picker-close {
    border: none; background: transparent; color: var(--secondary-text-color);
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer; font-size: 17px;
  }
  .ts-picker-close:hover { color: var(--primary-text-color); background: var(--divider-color); }
  .ts-picker-cols { display: grid; grid-template-columns: 1.6fr 1fr; gap: 16px; }
  .ts-picker-label {
    font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em;
    color: var(--secondary-text-color); margin-bottom: 6px;
  }
  .ts-picker-grid { display: grid; gap: 6px; }
  .ts-picker-grid.hours { grid-template-columns: repeat(6, 1fr); }
  .ts-picker-grid.minutes { grid-template-columns: repeat(4, 1fr); }
  .ts-picker-grid button {
    min-height: 40px; padding: 4px; border-radius: 8px; cursor: pointer;
    border: 1px solid var(--divider-color); background: transparent;
    color: var(--primary-text-color); font: inherit; font-size: 15px; font-weight: 500;
  }
  .ts-picker-grid button:hover { border-color: var(--primary-color); }
  .ts-picker-grid button.selected {
    background: color-mix(in srgb, var(--primary-color) 22%, transparent);
    border-color: var(--primary-color); color: var(--primary-color); font-weight: 700;
  }
  .ts-dialog-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 14px; flex-wrap: wrap; }
  .ts-dialog-btn {
    min-height: 40px; padding: 8px 16px; border-radius: 999px;
    border: 1px solid var(--divider-color); background: transparent;
    color: var(--primary-text-color); cursor: pointer; font: inherit; font-size: 14px; font-weight: 500;
  }
  .ts-dialog-btn.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
  .ts-picker-foot {
    margin-top: 12px; display: flex; align-items: center; justify-content: space-between;
    gap: 10px; font-size: 13px; color: var(--secondary-text-color);
  }
  .ts-picker-error { color: var(--error-color, var(--red-color, #db4437)); }
  .row-delete {
    border: none; background: transparent; color: var(--secondary-text-color);
    width: 26px; height: 26px; border-radius: 50%;
    cursor: pointer; font-size: 13px; line-height: 1;
  }
  .row-delete:hover { color: var(--primary-text-color); background: var(--divider-color); }
  .mode-btn {
    width: 100%; min-width: 78px; padding: 8px 6px; white-space: nowrap;
    border-radius: var(--thermo-cell-radius);
    border: 1px solid transparent; cursor: pointer;
    font: inherit; font-size: var(--thermo-font-size); font-weight: 600;
    transition: transform .05s ease, background .15s ease;
  }
  .mode-btn:active { transform: scale(.97); }
  .mode-btn.cell-komfort {
    color: var(--thermo-komfort-color);
    background: color-mix(in srgb, var(--thermo-komfort-color) 18%, transparent);
    border-color: color-mix(in srgb, var(--thermo-komfort-color) 35%, transparent);
  }
  .mode-btn.cell-eco {
    color: var(--thermo-eco-color);
    background: color-mix(in srgb, var(--thermo-eco-color) 16%, transparent);
    border-color: color-mix(in srgb, var(--thermo-eco-color) 30%, transparent);
  }
  .mode-btn:disabled { opacity: .45; cursor: default; }
  .ts-plans { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; padding: 4px 20px 8px; }
  .ts-plan-tab {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 14px; border-radius: 999px; min-height: 34px; box-sizing: border-box;
    border: 1px solid var(--divider-color); background: transparent;
    color: var(--primary-text-color); cursor: pointer; font: inherit; font-size: 13px; font-weight: 500;
  }
  .ts-plan-tab:hover { border-color: var(--primary-color); }
  .ts-plan-tab.selected {
    background: var(--primary-color); border-color: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .ts-plan-tab.active:not(.selected) { border-color: var(--primary-color); color: var(--primary-color); }
  .ts-plan-badge {
    font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em;
    padding: 2px 6px; border-radius: 999px;
    background: color-mix(in srgb, var(--primary-color) 20%, transparent); color: var(--primary-color);
  }
  .ts-plan-tab.selected .ts-plan-badge {
    background: color-mix(in srgb, var(--text-primary-color, #fff) 25%, transparent);
    color: var(--text-primary-color, #fff);
  }
  .ts-footer-left, .ts-footer-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .ts-footer {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; padding: 10px 20px 18px; flex-wrap: wrap;
  }
  .ts-footer.no-add { justify-content: flex-end; padding-top: 4px; }
  .add-row-btn {
    border: 1px dashed var(--divider-color); background: transparent; color: var(--primary-text-color);
    padding: 8px 14px; border-radius: 999px; cursor: pointer; font: inherit; font-size: 13px;
  }
  .add-row-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }
  .add-row-btn:disabled { opacity: .45; cursor: default; }
  .save-status { font-size: 12px; color: var(--secondary-text-color); }
  .save-status.error { color: var(--error-color, var(--red-color, #db4437)); }
  .ts-message { padding: 6px 20px 16px; color: var(--secondary-text-color); font-size: 14px; }
  .ts-message.error { color: var(--error-color, var(--red-color, #db4437)); }
`;

class ThermoScheduleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._plans = [];
    this._setupMode = false;
    this._selectedPlanIndex = 0;
    this._activePlanIndex = -1;
    this._autoSelectDone = false;
    this._loaded = false;
    this._error = null;
    this._lastSig = null;
    this._dialog = null;
    this._subscribedPlanIds = new Set();
    this._resizeHandler = () => {
      this._triggerVisibilityRefresh();
      this._positionHighlights();
    };
    this._nowTimer = null;
    this._lastNowKey = null;
    this._frameObserver = null;
    this._frameRaf = null;
  }

  static getConfigElement() {
    return document.createElement("thermo-schedule-card-editor");
  }

  static getStubConfig() {
    return {
      entity: "schedule.heizplan",
      comfort_entity: "input_number.heizplan_komfort_temperatur",
      eco_entity: "input_number.heizplan_eco_temperatur",
    };
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
      min_rows: 4,
    };
  }

  setConfig(config) {
    const planConfigs =
      Array.isArray(config?.plans) && config.plans.length
        ? config.plans
        : config?.entity
          ? [{ name: config.plan_name || tsTranslate(this._hass, "defaultPlan"), entity: config.entity }]
          : [];
    if (!planConfigs.length) {
      throw new Error("Bitte 'plans' oder einen schedule-Helfer als 'entity' angeben.");
    }
    const flatConfig = { ...config };
    for (const groupKey of ["group_general", "group_status", "group_highlight", "group_entities", "group_plans"]) {
      const nested = flatConfig[groupKey];
      if (nested && typeof nested === "object" && !Array.isArray(nested)) {
        for (const [key, value] of Object.entries(nested)) {
          if (value !== undefined) flatConfig[key] = value;
        }
        delete flatConfig[groupKey];
      }
    }
    this._config = flatConfig;
    if (this._config.title === undefined) this._config.title = null;
    if (this._config.show_title === undefined) {
      this._config.show_title = this._config.hide_title !== true;
    }
    for (const key of ["highlight_current_day", "highlight_current_time", "highlight_current_cell", "highlight_inactive_cells"]) {
      if (this._config[key] === undefined) this._config[key] = true;
    }
    if (this._config.show_status === undefined) {
      this._config.show_status = this._config.status_alignment !== "hidden";
    }
    for (const key of ["show_now", "show_next_change"]) {
      if (this._config[key] === undefined) this._config[key] = true;
    }
    if (this._config.cell_label === undefined) this._config.cell_label = "mode_temp";
    if (!["left", "center", "right"].includes(this._config.time_alignment)) {
      this._config.time_alignment = "center";
    }
    if (this._config.status_alignment === undefined || this._config.status_alignment === "hidden") {
      this._config.status_alignment = "left";
    }
    this._plans = planConfigs.map((p, i) => ({
      name: p.name || "Plan " + (i + 1),
      entity: p.entity || "",
      visibility: Array.isArray(p.visibility)
        ? p.visibility
        : p.visibility
          ? [p.visibility]
          : [],
      item: null,
      entries: tsEmptyEntries(),
      extraTimes: new Set(),
      error: null,
      dirty: false,
      saving: false,
      queued: false,
      saveTimer: null,
      saveRetries: 0,
      status: "",
      statusError: false,
    }));
    this._setupMode = false;
    try {
      this._setupMode = localStorage.getItem(this._setupKey()) === "1";
    } catch (_) {
      /* localStorage unavailable */
    }
    this._selectedPlanIndex = 0;
    this._activePlanIndex = -1;
    this._autoSelectDone = false;
    this._loaded = false;
    this._error = null;
    this._initializing = false;
    this._lastSig = null;
    this._dialog = null;
    this._subscribedPlanIds = new Set();
    this._hasTemplateConditions = this._plans.some((p) => this._conditionsHaveTemplate(p.visibility));
    if (this._hass) {
      this._init();
      this._render();
    }
    if (this.isConnected) this._startClock();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (!this._initializing && !this._loaded) {
      this._init();
    }
    const sig = this._stateSig();
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this._render();
      if (this._loaded) {
        this._triggerVisibilityRefresh();
        if (this._hasTemplateConditions) {
          const now = Date.now();
          if (!this._lastTemplateCheck || now - this._lastTemplateCheck > 3000) {
            this._lastTemplateCheck = now;
            this._triggerVisibilityRefresh();
          }
        }
      }
    }
  }

  connectedCallback() {
    if (this._config && this._hass && !this._loaded && !this._initializing) {
      this._init();
    }
    this._subscribe();
    window.addEventListener("resize", this._resizeHandler);
    this._startClock();
    this._setupFrameObserver();
    this._schedulePositionHighlights();
  }

  disconnectedCallback() {
    if (this._unsub) {
      try { this._unsub(); } catch (_) { /* ignore */ }
      this._unsub = null;
    }
    window.removeEventListener("resize", this._resizeHandler);
    clearTimeout(this._visTimer);
    this._stopClock();
    if (this._frameRaf) {
      cancelAnimationFrame(this._frameRaf);
      this._frameRaf = null;
    }
    if (this._frameObserver) {
      this._frameObserver.disconnect();
      this._frameObserver = null;
    }
    for (const plan of this._plans) clearTimeout(plan.saveTimer);
  }

  _highlightEnabled() {
    return (
      this._config &&
      (this._config.highlight_current_day !== false ||
        this._config.highlight_current_time !== false ||
        this._config.highlight_current_cell !== false ||
        this._config.highlight_inactive_cells !== false)
    );
  }

  _nowKey() {
    const d = new Date();
    return (
      d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() + "-" +
      d.getHours() + ":" + d.getMinutes()
    );
  }

  _startClock() {
    this._stopClock();
    if (!this._highlightEnabled()) return;
    this._lastNowKey = this._nowKey();
    this._nowTimer = setInterval(() => {
      const key = this._nowKey();
      if (key !== this._lastNowKey) {
        this._lastNowKey = key;
        this._render();
      }
    }, 15000);
  }

  _stopClock() {
    if (this._nowTimer) {
      clearInterval(this._nowTimer);
      this._nowTimer = null;
    }
  }

  _setupFrameObserver() {
    if (this._frameObserver) {
      this._frameObserver.disconnect();
      this._frameObserver = null;
    }
    if (typeof ResizeObserver === "undefined" || !this._contentEl) return;
    const frame = this._contentEl.querySelector(".ts-table-frame");
    if (!frame) return;
    this._frameObserver = new ResizeObserver(() => this._positionHighlights());
    this._frameObserver.observe(frame);
    frame.querySelectorAll("thead th").forEach((th) => this._frameObserver.observe(th));
  }

  _schedulePositionHighlights() {
    if (this._frameRaf) cancelAnimationFrame(this._frameRaf);
    this._frameRaf = requestAnimationFrame(() => {
      this._frameRaf = null;
      this._positionHighlights();
    });
  }

  _positionHighlights() {
    const content = this._contentEl;
    if (!content) return;
    const frame = content.querySelector(".ts-table-frame");
    if (!frame) return;
    const frameRect = frame.getBoundingClientRect();
    const frameStyle = getComputedStyle(frame);
    const layoutWidth = parseFloat(frameStyle.width) || frame.offsetWidth || frameRect.width;
    const layoutHeight = parseFloat(frameStyle.height) || frame.offsetHeight || frameRect.height;
    const scaleX = layoutWidth > 0 ? frameRect.width / layoutWidth : 1;
    const scaleY = layoutHeight > 0 ? frameRect.height / layoutHeight : 1;
    const toLocal = (r) => ({
      left: (r.left - frameRect.left) / scaleX,
      top: (r.top - frameRect.top) / scaleY,
      right: (r.right - frameRect.left) / scaleX,
      bottom: (r.bottom - frameRect.top) / scaleY,
    });
    const state = this._highlightState || {};
    const offset =
      parseFloat(getComputedStyle(this).getPropertyValue("--ts-highlight-offset")) || 3;

    const unionRects = (els) => {
      const rects = els.filter(Boolean).map((el) => toLocal(el.getBoundingClientRect()));
      if (!rects.length) return null;
      const left = Math.min(...rects.map((r) => r.left));
      const top = Math.min(...rects.map((r) => r.top));
      const right = Math.max(...rects.map((r) => r.right));
      const bottom = Math.max(...rects.map((r) => r.bottom));
      return { left, top, width: right - left, height: bottom - top };
    };

    const place = (selector, rect) => {
      const el = frame.querySelector(selector);
      if (!el) return;
      if (!rect) {
        el.classList.remove("visible");
        return;
      }
      el.style.left = rect.left - offset + "px";
      el.style.top = rect.top - offset + "px";
      el.style.width = Math.max(0, rect.width + offset * 2) + "px";
      el.style.height = Math.max(0, rect.height + offset * 2) + "px";
      el.classList.add("visible");
    };

    const dayHeader =
      state.highlightDay && state.todayKey
        ? frame.querySelector('thead th[data-day="' + state.todayKey + '"]')
        : null;
    const dayCells =
      state.highlightDay && state.todayKey
        ? [...frame.querySelectorAll('tbody td[data-day="' + state.todayKey + '"]')]
        : [];
    place(".ts-today", state.highlightDay ? unionRects([dayHeader, ...dayCells]) : null);

    const rowCells =
      state.highlightTime && state.activeTime
        ? [...frame.querySelectorAll('tbody td[data-time="' + state.activeTime + '"]')]
        : [];
    place(".ts-now-row", state.highlightTime ? unionRects(rowCells) : null);

    const nowCell =
      state.highlightCell && state.activeDayKey && state.activeTime
        ? frame.querySelector(
            'tbody td[data-day="' + state.activeDayKey + '"][data-time="' + state.activeTime + '"]'
          )
        : null;
    place(
      ".ts-frame.ts-now-cell",
      state.highlightCell && nowCell ? unionRects([nowCell]) : null
    );
  }

  _currentPlan() {
    return this._plans[this._selectedPlanIndex] || null;
  }

  _activeScheduleCell(plan, nowInfo) {
    const dayOrder = TS_DAYS.map(([key]) => key);
    const nowKey = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][nowInfo.getDay()];
    const nowDayIndex = dayOrder.indexOf(nowKey);
    const nowMinutes = nowInfo.getHours() * 60 + nowInfo.getMinutes();
    const events = [];
    dayOrder.forEach((dayKey, dayIndex) => {
      for (const entry of plan?.entries?.[dayKey] || []) {
        events.push({
          dayKey,
          dayIndex,
          time: entry.time,
          minutes: tsMinutes(entry.time),
        });
      }
    });
    if (!events.length) return { dayKey: null, time: null };
    events.sort((a, b) => a.dayIndex - b.dayIndex || a.minutes - b.minutes);
    let active = null;
    for (const ev of events) {
      if (ev.dayIndex < nowDayIndex || (ev.dayIndex === nowDayIndex && ev.minutes <= nowMinutes)) {
        active = ev;
      }
    }
    if (!active) active = events[events.length - 1];
    return { dayKey: active.dayKey, time: active.time };
  }

  _setupKey() {
    const ids = (this._plans || []).map((p) => p.entity || p.name).join("|");
    return "thermo-schedule-card:setup:" + (ids || (this._config && this._config.title) || "default");
  }

  _toggleSetupMode() {
    this._setupMode = !this._setupMode;
    try {
      localStorage.setItem(this._setupKey(), this._setupMode ? "1" : "0");
    } catch (_) {
      /* localStorage unavailable */
    }
    if (!this._setupMode) this._dialog = null;
    this._render();
  }

  _t(key, vars) {
    return tsTranslate(this._hass, key, vars);
  }

  _days() {
    const lang = tsLang(this._hass);
    const days = (TS_MESSAGES[lang] || TS_MESSAGES.en).days;
    return TS_DAYS.map(([key]) => [key, days[key][0], days[key][1]]);
  }

  _conditionsHaveTemplate(conditions) {
    for (const c of conditions || []) {
      if (!c) continue;
      if (c.condition === "template") return true;
      if (Array.isArray(c.conditions) && this._conditionsHaveTemplate(c.conditions)) return true;
    }
    return false;
  }

  _collectConditionEntities(conditions, out) {
    for (const c of conditions || []) {
      if (!c) continue;
      if (typeof c.entity === "string") out.add(c.entity);
      if (typeof c.entity_id === "string") out.add(c.entity_id);
      if (Array.isArray(c.conditions)) this._collectConditionEntities(c.conditions, out);
    }
  }

  _stateSig() {
    if (!this._hass || !this._config) return "";
    const ids = new Set(
      [this._config.comfort_entity, this._config.eco_entity].filter(Boolean)
    );
    for (const plan of this._plans) {
      if (plan.entity) ids.add(plan.entity);
      this._collectConditionEntities(plan.visibility, ids);
    }
    const parts = [...ids].map((id) => {
      const st = this._hass.states[id];
      return st ? st.state + "|" + (st.attributes?.next_event || "") : "missing";
    });
    if (this._hass.user?.id) parts.push("user:" + this._hass.user.id);
    parts.push("lang:" + tsLang(this._hass));
    return parts.join(";");
  }

  async _init() {
    if (this._initializing || this._loaded) return;
    this._initializing = true;
    for (const plan of this._plans) {
      plan.status = this._t("loading");
      plan.statusError = false;
    }
    this._render();
    try {
      const items = await this._hass.callWS({ type: "schedule/list" });
      this._allItems = Array.isArray(items) ? items : [];
      for (const plan of this._plans) {
        this._resolvePlanItem(plan);
      }
      this._error = null;
      this._loaded = true;
    } catch (err) {
      this._error = this._t("loadFailed", { err: err?.message || err });
      this._loaded = true;
    }
    this._initializing = false;
    this._subscribe();
    this._render();
    this._refreshActivePlan();
  }

  _resolvePlanItem(plan) {
    if (!this._allItems) return;
    const entityId = plan.entity || "";
    const objectId = entityId.includes(".") ? entityId.split(".")[1] : entityId;
    const st = this._hass?.states?.[entityId];
    const name = st?.attributes?.friendly_name;
    const item =
      this._allItems.find((it) => it.id === objectId) ||
      this._allItems.find((it) => it.name === name) ||
      null;
    plan.item = item;
    if (!item) {
      plan.error = this._t("scheduleNotFound", { entity: entityId || "–" });
      plan.entries = tsEmptyEntries();
    } else {
      plan.error = null;
      plan.entries = tsScheduleItemToEntries(item);
    }
    plan.status = "";
    plan.statusError = false;
  }

  _subscribe() {
    if (this._unsub || !this._hass?.connection?.subscribeMessage || !this._config) return;
    this._hass.connection
      .subscribeMessage(
        (event) => this._onScheduleEvent(event),
        { type: "schedule/subscribe" }
      )
      .then((unsub) => {
        this._unsub = unsub;
      })
      .catch(() => {
        /* Abo ist optional; schedule/list bleibt als Quelle */
      });
  }

  _onScheduleEvent(event) {
    if (!Array.isArray(event)) return;
    let changed = false;
    for (const change of event) {
      if (!change || !change.item) continue;
      const item = change.item;
      for (const plan of this._plans) {
        const matches =
          (plan.item && plan.item.id === item.id) ||
          (plan.entity && plan.entity.split(".")[1] === item.id);
        if (!matches) continue;
        if (change.change_type === "removed") {
          plan.item = null;
          plan.entries = tsEmptyEntries();
          plan.error = this._t("scheduleRemoved", { entity: plan.entity });
          changed = true;
        } else {
          plan.item = item;
          plan.error = null;
          this._subscribedPlanIds.add(item.id);
          if (!plan.dirty && !plan.saving) {
            const incoming = tsScheduleItemToEntries(item);
            const same =
              JSON.stringify(tsEntriesToSchedule(incoming)) ===
              JSON.stringify(tsEntriesToSchedule(plan.entries));
            if (!same) {
              plan.entries = incoming;
              changed = true;
            }
          }
        }
      }
    }
    if (changed) this._render();
  }

  _hasTemplate(conditions) {
    return this._conditionsHaveTemplate(conditions);
  }

  async _evalConditions(conditions) {
    if (!Array.isArray(conditions) || !conditions.length) return true;
    for (const cond of conditions) {
      if (!(await this._evalCondition(cond))) return false;
    }
    return true;
  }

  async _evalCondition(cond) {
    if (!cond || typeof cond !== "object") return false;
    switch (cond.condition) {
      case "state": {
        const eid = cond.entity || cond.entity_id;
        const st = this._hass?.states?.[eid];
        if (!st) return false;
        if ("state" in cond) {
          const wanted = Array.isArray(cond.state) ? cond.state : [cond.state];
          return wanted.map(String).includes(st.state);
        }
        if ("state_not" in cond) {
          const unwanted = Array.isArray(cond.state_not) ? cond.state_not : [cond.state_not];
          return !unwanted.map(String).includes(st.state);
        }
        return true;
      }
      case "numeric_state": {
        const eid = cond.entity || cond.entity_id;
        const st = this._hass?.states?.[eid];
        const val = Number(st?.state);
        if (!isFinite(val)) return false;
        if (cond.above !== undefined && !(val > Number(cond.above))) return false;
        if (cond.below !== undefined && !(val < Number(cond.below))) return false;
        return true;
      }
      case "screen":
        return !!cond.media_query && window.matchMedia(cond.media_query).matches;
      case "user":
        return Array.isArray(cond.users) && cond.users.includes(this._hass?.user?.id);
      case "time": {
        const now = new Date();
        const minutes = now.getHours() * 60 + now.getMinutes();
        const parse = (v) => {
          if (!v) return null;
          const [h, m] = String(v).split(":").map(Number);
          return h * 60 + (m || 0);
        };
        const after = parse(cond.after);
        const before = parse(cond.before);
        let ok = true;
        if (after !== null && before !== null) {
          ok = after <= before ? minutes >= after && minutes < before : minutes >= after || minutes < before;
        } else if (after !== null) {
          ok = minutes >= after;
        } else if (before !== null) {
          ok = minutes < before;
        }
        if (ok && Array.isArray(cond.weekdays) && cond.weekdays.length) {
          const shortNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
          const longNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
          const today = now.getDay();
          const wanted = cond.weekdays.map((w) => String(w).toLowerCase());
          ok = wanted.includes(shortNames[today]) || wanted.includes(longNames[today]);
        }
        return ok;
      }
      case "template": {
        const template = cond.value_template || cond.template;
        if (!template || !this._hass?.callWS) return false;
        try {
          const res = await this._hass.callWS({ type: "render_template", template });
          const s = String(res).trim().toLowerCase();
          return s === "true" || s === "1" || s === "on" || s === "yes";
        } catch (_) {
          return false;
        }
      }
      case "and": {
        for (const c of cond.conditions || []) {
          if (!(await this._evalCondition(c))) return false;
        }
        return true;
      }
      case "or": {
        for (const c of cond.conditions || []) {
          if (await this._evalCondition(c)) return true;
        }
        return false;
      }
      case "not": {
        const list = Array.isArray(cond.conditions) ? cond.conditions : [cond.conditions];
        return !(await this._evalConditions(list));
      }
      default:
        return false;
    }
  }

  _triggerVisibilityRefresh() {
    if (this._visTimer) return;
    this._visTimer = setTimeout(() => {
      this._visTimer = null;
      this._refreshActivePlan();
    }, this._hasTemplateConditions ? 200 : 50);
  }

  async _refreshActivePlan() {
    if (!this._loaded || !this._plans.length) return;
    const seq = (this._visSeq = (this._visSeq || 0) + 1);
    let active = -1;
    for (let i = 0; i < this._plans.length; i++) {
      const vis = this._plans[i].visibility;
      if (!vis || !vis.length) continue;
      if (await this._evalConditions(vis)) {
        active = i;
        break;
      }
    }
    if (seq !== this._visSeq) return;
    if (active === -1) {
      const fallback = this._plans.findIndex((p) => !p.visibility || !p.visibility.length);
      if (fallback !== -1) active = fallback;
    }
    const activeChanged = active !== this._activePlanIndex;
    this._activePlanIndex = active;
    let selectedChanged = false;
    if (!this._autoSelectDone) {
      this._autoSelectDone = true;
      if (active !== -1 && active !== this._selectedPlanIndex) {
        this._selectedPlanIndex = active;
        selectedChanged = true;
      }
    }
    if (activeChanged || selectedChanged) this._render();
  }

  _tempValue(entityId) {
    if (!entityId || !this._hass) return null;
    const st = this._hass.states[entityId];
    if (!st) return null;
    const v = Number(st.state);
    return isFinite(v) ? v : null;
  }

  _tempMeta(entityId) {
    const st = entityId ? this._hass?.states?.[entityId] : null;
    const attrs = st?.attributes || {};
    return {
      value: this._tempValue(entityId),
      min: Number.isFinite(Number(attrs.min)) ? Number(attrs.min) : 5,
      max: Number.isFinite(Number(attrs.max)) ? Number(attrs.max) : 35,
      step: Number.isFinite(Number(attrs.step)) && Number(attrs.step) > 0 ? Number(attrs.step) : 0.5,
      unit: attrs.unit_of_measurement || "°C",
    };
  }

  _cellLabel(mode, full) {
    const comfortMeta = this._tempMeta(this._config.comfort_entity);
    const ecoMeta = this._tempMeta(this._config.eco_entity);
    const temp = mode === "K" ? comfortMeta.value : ecoMeta.value;
    const unit = (mode === "K" ? comfortMeta.unit : ecoMeta.unit) || "°C";
    const modeLabel = mode === "K" ? this._t("comfort") : this._t("eco");
    const tempText = temp === null ? "" : tsFormatTemp(temp) + " " + unit;
    const modeTemp = tempText ? modeLabel + " " + tempText : modeLabel;
    if (full) return modeTemp;
    const format = this._config.cell_label || "mode_temp";
    if (format === "temp") return tempText || modeLabel;
    if (format === "mode") return modeLabel;
    return modeTemp;
  }

  _statusInfo(plan) {
    const entityId = plan?.entity;
    const st = this._hass?.states?.[entityId];
    if (!st) return { html: "", eco: false };
    const comfort = this._tempMeta(this._config.comfort_entity).value;
    const eco = this._tempMeta(this._config.eco_entity).value;
    const showNow = this._config.show_now !== false;
    const showNext = this._config.show_next_change !== false;
    if (st.state !== "on" && st.state !== "off") {
      if (!showNow && !showNext) return { html: "", eco: false };
      return { html: tsEscape(this._t("status", { state: st.state })), eco: false };
    }
    const isComfort = st.state === "on";
    const temp = isComfort ? comfort : eco;
    const label = isComfort ? this._t("comfort") : this._t("eco");
    const tempText = temp === null ? "" : " (" + tsFormatTemp(temp) + " °C)";
    let html = "";
    if (showNow) {
      html += "<strong>" + tsEscape(this._t("now", { mode: label })) + tempText + "</strong>";
    }
    const next = st.attributes?.next_event;
    if (showNext && next) {
      const d = new Date(next);
      if (!isNaN(d.getTime())) {
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        let nextText = tsEscape(this._t("nextChange", { time: hh + ":" + mm }));
        if (!showNow) nextText = nextText.replace(/^\s*·\s*/, "");
        html += nextText;
      }
    }
    return { html, eco: !isComfort };
  }

  _rowTimes(plan) {
    const times = new Set();
    if (!plan) return [];
    for (const [key] of TS_DAYS) {
      for (const entry of plan.entries[key] || []) times.add(entry.time);
    }
    for (const t of plan.extraTimes) times.add(t);
    return [...times].sort((a, b) => tsMinutes(a) - tsMinutes(b));
  }

  _entryFor(plan, dayKey, time) {
    if (!plan) return null;
    return (plan.entries[dayKey] || []).find((e) => e.time === time) || null;
  }

  _findFreeTime(plan) {
    const used = new Set(this._rowTimes(plan));
    for (let h = 0; h < 24; h++) {
      for (const m of ["00", "30"]) {
        const t = String(h).padStart(2, "0") + ":" + m;
        if (!used.has(t)) return t;
      }
    }
    return "12:00";
  }

  _markDirty(plan) {
    if (!plan) return;
    plan.dirty = true;
    plan.saveRetries = 0;
    plan.status = this._t("saving");
    plan.statusError = false;
    this._setStatusText(plan);
    clearTimeout(plan.saveTimer);
    plan.saveTimer = setTimeout(() => this._saveNow(plan), 400);
  }

  _setStatusText(plan) {
    if (plan && plan !== this._currentPlan()) return;
    const el = this.shadowRoot?.querySelector(".save-status");
    if (el) {
      el.textContent = plan ? plan.status : "";
      el.classList.toggle("error", !!plan?.statusError);
    }
  }

  async _saveNow(plan) {
    if (!plan) return;
    if (plan.saving) {
      plan.queued = true;
      return;
    }
    if (!plan.item || !this._hass) return;
    clearTimeout(plan.saveTimer);
    plan.saveTimer = null;
    plan.saving = true;
    plan.status = this._t("saving");
    plan.statusError = false;
    this._setStatusText(plan);
    const payload = {
      type: "schedule/update",
      schedule_id: plan.item.id,
      name: plan.item.name,
      ...tsEntriesToSchedule(plan.entries),
    };
    if (plan.item.icon) payload.icon = plan.item.icon;
    try {
      const updated = await this._hass.callWS(payload);
      if (updated) plan.item = updated;
      plan.dirty = false;
      plan.saveRetries = 0;
      plan.status = this._t("saved");
      plan.statusError = false;
    } catch (err) {
      plan.dirty = true;
      plan.saveRetries = (plan.saveRetries || 0) + 1;
      plan.status = this._t("errorPrefix", { err: err?.message || err });
      plan.statusError = true;
      const delay = Math.min(60000, 2000 * Math.pow(2, Math.min(plan.saveRetries - 1, 5)));
      clearTimeout(plan.saveTimer);
      plan.saveTimer = setTimeout(() => {
        if (plan.dirty && !plan.saving) this._saveNow(plan);
      }, delay);
    }
    plan.saving = false;
    if (plan === this._currentPlan()) this._render();
    if (plan.queued) {
      plan.queued = false;
      this._saveNow(plan);
    }
  }

  _dayLabel(dayKey) {
    const d = this._days().find(([k]) => k === dayKey);
    return d ? d[2] : dayKey;
  }

  _cycleCell(dayKey, time) {
    if (!this._setupMode) return;
    const plan = this._currentPlan();
    if (!plan || plan.error) return;
    const list = plan.entries[dayKey] || [];
    const existing = list.find((e) => e.time === time);
    let next;
    if (!existing) {
      next = [...list, { time, mode: "K" }];
    } else if (existing.mode === "K") {
      next = list.map((e) => (e.time === time ? { time, mode: "E" } : e));
    } else {
      next = list.filter((e) => e.time !== time);
    }
    plan.entries[dayKey] = next.sort((a, b) => tsMinutes(a.time) - tsMinutes(b.time));
    this._markDirty(plan);
    this._render();
  }

  _openRowTimeDialog(time) {
    if (!this._setupMode) return;
    const parts = time.split(":");
    this._dialog = {
      kind: "rowtime",
      hour: parts[0],
      minute: parts[1],
      originalTime: time,
      error: "",
    };
    this._render();
  }

  _openNewRowDialog() {
    if (!this._setupMode) return;
    const plan = this._currentPlan();
    if (!plan || plan.error) return;
    const time = this._findFreeTime(plan);
    const parts = time.split(":");
    this._dialog = {
      kind: "newrow",
      hour: parts[0],
      minute: parts[1],
      originalTime: null,
      error: "",
    };
    this._render();
  }

  _closeDialog() {
    this._dialog = null;
    this._render();
  }

  _updateDialog(patch) {
    if (!this._dialog) return;
    Object.assign(this._dialog, patch);
    this._dialog.error = "";
    this._render();
  }

  _saveRowDialog() {
    if (!this._setupMode) return;
    const d = this._dialog;
    const plan = this._currentPlan();
    if (!d || !plan) return;
    const newTime = d.hour + ":" + d.minute;
    if (d.kind === "newrow") {
      if (this._rowTimes(plan).includes(newTime)) {
        d.error = this._t("rowExists", { time: newTime });
        this._render();
        return;
      }
      plan.extraTimes.add(newTime);
      this._dialog = null;
      this._render();
      return;
    }
    const oldTime = d.originalTime;
    if (newTime === oldTime) {
      this._dialog = null;
      this._render();
      return;
    }
    for (const [key] of TS_DAYS) {
      const list = plan.entries[key] || [];
      if (list.some((e) => e.time === oldTime) && list.some((e) => e.time === newTime)) {
        d.error = this._t("dayHasEntry", { day: this._dayLabel(key), time: newTime });
        this._render();
        return;
      }
    }
    let moved = false;
    for (const [key] of TS_DAYS) {
      const list = plan.entries[key] || [];
      if (list.some((e) => e.time === oldTime)) {
        plan.entries[key] = list
          .map((e) => (e.time === oldTime ? { time: newTime, mode: e.mode } : e))
          .sort((a, b) => tsMinutes(a.time) - tsMinutes(b.time));
        moved = true;
      }
    }
    if (plan.extraTimes.has(oldTime)) {
      plan.extraTimes.delete(oldTime);
      plan.extraTimes.add(newTime);
      moved = true;
    }
    this._dialog = null;
    if (moved) this._markDirty(plan);
    this._render();
  }

  _deleteRow(time) {
    if (!this._setupMode) return;
    const plan = this._currentPlan();
    if (!plan) return;
    plan.extraTimes.delete(time);
    for (const [key] of TS_DAYS) {
      const list = plan.entries[key] || [];
      if (list.some((e) => e.time === time)) {
        plan.entries[key] = tsNormalizeDayEntries(list.filter((e) => e.time !== time));
      }
    }
    this._markDirty(plan);
    this._render();
  }

  _setTemp(entityId, meta, value) {
    if (!entityId) return;
    let v = Math.max(meta.min, Math.min(meta.max, Math.round(value / meta.step) * meta.step));
    v = Math.round(v * 100) / 100;
    this._hass.callService("input_number", "set_value", { entity_id: entityId, value: v });
    const plan = this._currentPlan();
    if (plan) {
      plan.status = this._t("saved");
      plan.statusError = false;
      this._setStatusText(plan);
    }
  }

  _changeTemp(entityId, meta, input) {
    if (!entityId) return;
    const v = parseFloat(String(input.value).replace(",", "."));
    if (!isFinite(v)) {
      input.value = meta.value === null ? "" : String(meta.value);
      return;
    }
    input.value = String(v);
    this._setTemp(entityId, meta, v);
  }

  _stepTemp(cls, delta) {
    const isComfort = cls === "komfort";
    const entityId = isComfort ? this._config.comfort_entity : this._config.eco_entity;
    const meta = this._tempMeta(entityId);
    if (meta.value === null) return;
    this._setTemp(entityId, meta, meta.value + delta * meta.step);
  }

  _selectPlan(index) {
    if (index < 0 || index >= this._plans.length) return;
    this._selectedPlanIndex = index;
    this._autoSelectDone = true;
    this._dialog = null;
    this._render();
  }

  _renderDialog() {
    const d = this._dialog;
    if (!d) return "";
    const minuteValue = parseInt(d.minute, 10) || 0;
    const minutes = [];
    for (let m = 0; m < 60; m += 5) minutes.push(m);
    if (!minutes.includes(minuteValue)) minutes.push(minuteValue);
    minutes.sort((a, b) => a - b);
    let hoursHtml = "";
    for (let h = 0; h < 24; h++) {
      const hh = String(h).padStart(2, "0");
      hoursHtml +=
        '<button type="button" data-dialog-hour="' + hh + '"' +
        (hh === d.hour ? ' class="selected"' : "") + ">" + hh + "</button>";
    }
    let minutesHtml = "";
    for (const m of minutes) {
      const mm = String(m).padStart(2, "0");
      minutesHtml +=
        '<button type="button" data-dialog-minute="' + mm + '"' +
        (mm === d.minute ? ' class="selected"' : "") + ">" + mm + "</button>";
    }
    const title = d.kind === "newrow" ? this._t("newRow") : this._t("changeTime");
    const foot = d.error || this._t("selection", { time: d.hour + ":" + d.minute });
    return (
      '<div class="ts-picker-backdrop" data-dialog-close>' +
      '<div class="ts-picker" role="dialog" aria-modal="true" aria-label="' + tsEscape(title) + '">' +
      '<div class="ts-picker-head"><span class="ts-picker-title">' + tsEscape(title) + "</span>" +
      '<button type="button" class="ts-picker-close" data-dialog-close aria-label="' + tsEscape(this._t("close")) + '">✕</button></div>' +
      '<div class="ts-picker-cols">' +
      '<div><div class="ts-picker-label">' + tsEscape(this._t("hour")) + '</div><div class="ts-picker-grid hours">' + hoursHtml + "</div></div>" +
      '<div><div class="ts-picker-label">' + tsEscape(this._t("minute")) + '</div><div class="ts-picker-grid minutes">' + minutesHtml + "</div></div>" +
      "</div>" +
      '<div class="ts-picker-foot"><span class="' + (d.error ? "ts-picker-error" : "") + '">' + tsEscape(foot) + "</span></div>" +
      '<div class="ts-dialog-actions">' +
      '<button type="button" class="ts-dialog-btn" data-dialog-close>' + tsEscape(this._t("cancel")) + "</button>" +
      '<button type="button" class="ts-dialog-btn primary" data-dialog-save>' + tsEscape(this._t("save")) + "</button>" +
      "</div></div></div>"
    );
  }

  _ensureDom() {
    if (this._contentEl && this._contentEl.isConnected) return;
    this.shadowRoot.innerHTML =
      "<style>" + TS_STYLES + "</style>" +
      '<ha-card><div class="ts-card"><div class="ts-content"></div></div></ha-card>';
    this._contentEl = this.shadowRoot.querySelector(".ts-content");
  }

  _render() {
    if (!this._config) return;
    this._ensureDom();
    const content = this._contentEl;

    const showTitle =
      this._config.show_title !== undefined
        ? this._config.show_title !== false
        : this._config.hide_title !== true;
    const hideTitle = !showTitle;
    const titleHtml = hideTitle ? "" : '<h2 class="ts-title">' + tsEscape(this._config.title || this._t("defaultTitle")) + "</h2>";
    const setup = this._setupMode === true;
    const cardEl = this.shadowRoot.querySelector(".ts-card");
    if (cardEl) {
      cardEl.classList.toggle("ts-setup", setup);
      cardEl.classList.toggle("ts-readonly", !setup);
    }
    const gearLabel = setup ? this._t("setupDisable") : this._t("setupEnable");
    const gearHtml =
      '<button type="button" class="ts-setup-gear' + (setup ? " active" : "") +
      '" data-action="toggle-setup" title="' + tsEscape(gearLabel) + '" aria-label="' + tsEscape(gearLabel) +
      '" aria-pressed="' + setup + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z"/></svg></button>';

    if (this._error) {
      content.innerHTML =
        gearHtml +
        (titleHtml ? '<div class="ts-header">' + titleHtml + "</div>" : "") +
        '<div class="ts-message error">' + tsEscape(this._error) + "</div>";
      return;
    }

    const plan = this._currentPlan();
    const comfortMeta = this._tempMeta(this._config.comfort_entity);
    const ecoMeta = this._tempMeta(this._config.eco_entity);
    const statusInfo = this._statusInfo(plan);
    const rows = plan && !plan.error ? this._rowTimes(plan) : [];
    const nowInfo = new Date();
    const todayKey = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][nowInfo.getDay()];
    const isActiveScheduler = this._activePlanIndex === this._selectedPlanIndex;
    const highlightDay = isActiveScheduler && this._config.highlight_current_day !== false;
    const highlightTime = isActiveScheduler && this._config.highlight_current_time !== false;
    const highlightCell = isActiveScheduler && this._config.highlight_current_cell !== false;
    const highlightInactive = isActiveScheduler && this._config.highlight_inactive_cells !== false;
    const activeCell = this._activeScheduleCell(plan, nowInfo);
    const activeDayKey = activeCell.dayKey;
    const activeTime = activeCell.time;
    this._highlightState = { todayKey, activeDayKey, activeTime, highlightDay, highlightTime, highlightCell };

    let plansHtml = "";
    if (this._plans.length > 1) {
      plansHtml =
        '<div class="ts-plans">' +
        this._plans
          .map((p, i) => {
            const active = i === this._activePlanIndex;
            const selected = i === this._selectedPlanIndex;
            return (
              '<button type="button" class="ts-plan-tab' + (selected ? " selected" : "") +
              (active ? " active" : "") + '" data-action="select-plan" data-plan-index="' + i +
              '" aria-pressed="' + selected + '">' + tsEscape(p.name) +
              (active ? '<span class="ts-plan-badge">' + tsEscape(this._t("active")) + "</span>" : "") + "</button>"
            );
          })
          .join("") +
        "</div>";
    }

    let tempChips = "";
    const renderChip = (cls, label, entityId, meta) => {
      if (!entityId || meta.value === null) return "";
      const title = tsEscape(this._t("tempHelperTitle", { label }));
      if (!setup) {
        return (
          '<span class="temp-chip temp-readonly ' + cls + '" title="' + title + '">' +
          '<span class="dot"></span>' + tsEscape(label) + " " +
          tsEscape(tsFormatTemp(meta.value)) + " " + tsEscape(meta.unit) + "</span>"
        );
      }
      return (
        '<span class="temp-chip ' + cls + '" title="' + title + '">' +
        '<span class="dot"></span>' + tsEscape(label) +
        '<button class="temp-step-btn" data-temp-step="-1" data-temp="' + cls +
        '" aria-label="' + tsEscape(this._t("tempDecrease", { label })) + '">−</button>' +
        '<input class="temp-input" type="number" inputmode="decimal" size="' + Math.max(2, String(meta.value).length) + '" step="' + meta.step + '" min="' + meta.min +
        '" max="' + meta.max + '" value="' + String(meta.value) + '" data-temp="' + cls +
        '" aria-label="' + tsEscape(this._t("tempInputAria", { label })) + '">' +
        '<span class="temp-unit">' + tsEscape(meta.unit) + "</span>" +
        '<button class="temp-step-btn" data-temp-step="1" data-temp="' + cls +
        '" aria-label="' + tsEscape(this._t("tempIncrease", { label })) + '">+</button></span>'
      );
    };
    tempChips += renderChip("komfort", this._t("comfort"), this._config.comfort_entity, comfortMeta);
    tempChips += renderChip("eco", this._t("eco"), this._config.eco_entity, ecoMeta);

    let tableHtml;
    if (!plan) {
      tableHtml = '<div class="ts-message error">' + tsEscape(this._t("noPlan")) + "</div>";
    } else if (plan.error) {
      tableHtml = '<div class="ts-message error">' + tsEscape(plan.error) + "</div>";
    } else if (!this._loaded && !rows.length) {
      tableHtml = '<div class="ts-message">' + tsEscape(this._t("loadingSchedule")) + "</div>";
    } else if (!rows.length) {
      tableHtml = '<div class="ts-message">' + tsEscape(this._t("emptySchedule")) + "</div>";
    } else {
      let head = '<tr><th class="time-col">' + tsEscape(this._t("time")) + "</th>";
      for (const [key, short] of this._days()) {
        head += '<th data-day="' + key + '">' + tsEscape(short) + "</th>";
      }
      head += "</tr>";
      let body = "";
      rows.forEach((time) => {
        body += "<tr>";
        const timeAlignment = ["left", "center", "right"].includes(this._config.time_alignment)
          ? this._config.time_alignment
          : "center";
        const timeCell = setup
          ? '<button class="time-input time-btn" type="button" data-action="row-time" data-time="' + tsEscape(time) +
            '" title="' + tsEscape(this._t("changeTime")) + '" aria-label="' + tsEscape(this._t("changeTimeAria", { time })) + '">' +
            "<span>" + tsEscape(time) + "</span>" +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-.75 3v5.31l3.47 2.06.77-1.29-2.74-1.62V7h-1.5z"/></svg>' +
            "</button>" +
            '<button class="row-delete" data-action="delete" data-time="' + tsEscape(time) +
            '" title="' + tsEscape(this._t("deleteRowTitle", { time })) + '" aria-label="' + tsEscape(this._t("deleteRowAria", { time })) + '">✕</button>'
          : '<span class="time-input time-label ts-time-align-' + timeAlignment + '">' + tsEscape(time) + "</span>";
        body +=
          '<td class="ts-time-td" data-time="' + tsEscape(time) + '"><div class="ts-time-cell">' +
          timeCell + "</div></td>";
        for (const [key, , long] of this._days()) {
          const entry = this._entryFor(plan, key, time);
          const isActiveCell =
            highlightCell && key === activeDayKey && time === activeTime;
          const cellClasses = [];
          if (isActiveCell) cellClasses.push("ts-active-cell");
          const inActiveDayCol = highlightInactive && highlightDay && key === todayKey;
          const inActiveTimeRow = highlightInactive && highlightTime && time === activeTime;
          if (!isActiveCell && highlightInactive) {
            if (entry && inActiveDayCol) cellClasses.push("ts-today-cell");
            if (entry && inActiveTimeRow) cellClasses.push("ts-now-row-cell");
            if (!inActiveDayCol && !inActiveTimeRow) cellClasses.push("ts-muted-cell");
          }
          const tdAttrs =
            (cellClasses.length ? ' class="' + cellClasses.join(" ") + '"' : "") +
            ' data-day="' + key + '" data-time="' + tsEscape(time) + '"';
          if (entry) {
            const label = this._cellLabel(entry.mode);
            const fullLabel = this._cellLabel(entry.mode, true);
            const modeClass = entry.mode === "K" ? "cell-komfort" : "cell-eco";
            if (setup) {
              const nextHint = entry.mode === "K" ? this._t("eco") : "+";
              body +=
                "<td" + tdAttrs + "><button class=\"mode-btn " + modeClass +
                '" data-action="cycle" data-day="' + key + '" data-time="' + tsEscape(time) +
                '" title="' + tsEscape(this._t("cellTitle", { day: long, time, next: nextHint })) + '" aria-label="' +
                tsEscape(this._t("cellAria", { day: long, time, label: fullLabel, next: nextHint })) + '">' +
                tsEscape(label) + "</button></td>";
            } else {
              body +=
                "<td" + tdAttrs + '><span class="mode-btn ' + modeClass + ' cell-readonly">' +
                tsEscape(label) + "</span></td>";
            }
          } else if (setup) {
            body +=
              "<td" + tdAttrs + '><button class="cell-add" data-action="cycle" data-day="' + key +
              '" data-time="' + tsEscape(time) + '" title="' + tsEscape(this._t("cellTitle", { day: long, time, next: this._t("comfort") })) +
              '" aria-label="' + tsEscape(this._t("cellAria", { day: long, time, label: "+", next: this._t("comfort") })) +
              '">+</button></td>';
          } else {
            body += "<td" + tdAttrs + '><div class="cell-empty" aria-hidden="true"></div></td>';
          }
        }
        body += "</tr>";
      });
      tableHtml =
        '<div class="ts-table-wrap"><div class="ts-table-frame">' +
        '<div class="ts-frame ts-today"></div>' +
        '<div class="ts-frame ts-now-row"></div>' +
        '<div class="ts-frame ts-now-cell"></div>' +
        '<table class="ts-table"><thead>' + head +
        "</thead><tbody>" + body + "</tbody></table></div></div>";
    }

    const footer = setup
      ? '<div class="ts-footer">' +
        '<div class="ts-footer-left">' +
        '<button class="add-row-btn" data-action="add"' + (plan && plan.item ? "" : " disabled") + ">" + tsEscape(this._t("addRow")) + "</button>" +
        "</div>" +
        '<div class="ts-footer-right">' +
        '<span class="save-status' + (plan && plan.statusError ? " error" : "") + '">' +
        tsEscape(plan ? plan.status : "") +
        "</span>" +
        "</div></div>"
      : "";

    const statusMode =
      this._config.show_status === false ? "hidden" : this._config.status_alignment === "right" ? "right" : "left";
    const statusHtml =
      statusMode !== "hidden" && statusInfo.html
        ? '<div class="ts-status' + (statusInfo.eco ? " eco" : "") +
          (statusMode === "right" ? " status-right" : "") + '">' + statusInfo.html + "</div>"
        : "";
    const headerHtml =
      hideTitle && !statusHtml
        ? ""
        : '<div class="ts-header' + (hideTitle ? " no-title" : "") + '">' +
          titleHtml + statusHtml + "</div>";
    if (cardEl) cardEl.classList.toggle("no-header", !headerHtml);

    const tempsHtml = tempChips ? '<div class="ts-temps">' + tempChips + "</div>" : "";
    const toolbarHtml =
      plansHtml || tempsHtml
        ? '<div class="ts-toolbar">' + plansHtml + tempsHtml + "</div>"
        : "";

    content.innerHTML =
      gearHtml +
      headerHtml +
      toolbarHtml +
      tableHtml + footer + (setup ? this._renderDialog() : "");

    this._attachListeners();
    this._setupFrameObserver();
    this._schedulePositionHighlights();
  }

  _attachListeners() {
    const root = this.shadowRoot;
    root.querySelectorAll('[data-action="toggle-setup"]').forEach((btn) => {
      btn.addEventListener("click", () => this._toggleSetupMode());
    });
    root.querySelectorAll('[data-action="select-plan"]').forEach((btn) => {
      btn.addEventListener("click", () => this._selectPlan(Number(btn.dataset.planIndex)));
    });
    root.querySelectorAll('[data-action="cycle"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this._cycleCell(btn.dataset.day, btn.dataset.time);
      });
    });
    root.querySelectorAll('[data-action="row-time"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this._openRowTimeDialog(btn.dataset.time);
      });
    });
    root.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this._deleteRow(btn.dataset.time);
      });
    });
    root.querySelectorAll('[data-action="add"]').forEach((btn) => {
      btn.addEventListener("click", () => this._openNewRowDialog());
    });
    root.querySelectorAll("[data-dialog-hour]").forEach((btn) => {
      btn.addEventListener("click", () => this._updateDialog({ hour: btn.dataset.dialogHour }));
    });
    root.querySelectorAll("[data-dialog-minute]").forEach((btn) => {
      btn.addEventListener("click", () => this._updateDialog({ minute: btn.dataset.dialogMinute }));
    });
    root.querySelectorAll("[data-dialog-save]").forEach((btn) => {
      btn.addEventListener("click", () => this._saveRowDialog());
    });
    root.querySelectorAll("[data-dialog-close]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target === el) this._closeDialog();
      });
    });
    root.querySelectorAll(".temp-input").forEach((input) => {
      input.addEventListener("change", () => {
        const isComfort = input.dataset.temp === "komfort";
        const entityId = isComfort ? this._config.comfort_entity : this._config.eco_entity;
        const meta = this._tempMeta(entityId);
        this._changeTemp(entityId, meta, input);
      });
    });
    root.querySelectorAll(".temp-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._stepTemp(btn.dataset.temp, Number(btn.dataset.tempStep || 0));
      });
    });
  }
}

class ThermoScheduleCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._form = null;
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    this._render();
  }

  _render() {
    if (!this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (schema) => schema.label || schema.name;
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const value = ev.detail.value;
        const config = { ...this._config, ...value };
        this.dispatchEvent(
          new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true })
        );
      });
      this.shadowRoot.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._config;
    const t = (key) => tsTranslate(this._hass, key);
    this._form.schema = [
      {
        type: "expandable",
        name: "group_general",
        flatten: true,
        title: t("editorGroupGeneral"),
        icon: "mdi:card-text-outline",
        expanded: true,
        schema: [
          { name: "title", label: t("editorTitle"), selector: { text: {} } },
          {
            name: "cell_label",
            label: t("editorCellLabel"),
            selector: {
              select: {
                options: [
                  { value: "mode_temp", label: t("cellLabelModeTemp") },
                  { value: "temp", label: t("cellLabelTemp") },
                  { value: "mode", label: t("cellLabelMode") },
                ],
              },
            },
          },
          {
            name: "time_alignment",
            label: t("editorTimeAlignment"),
            selector: {
              select: {
                options: [
                  { value: "left", label: t("timeAlignLeft") },
                  { value: "center", label: t("timeAlignCenter") },
                  { value: "right", label: t("timeAlignRight") },
                ],
              },
            },
          },
          { name: "show_title", label: t("editorShowTitle"), selector: { boolean: {} } },
        ],
      },
      {
        type: "expandable",
        name: "group_status",
        flatten: true,
        title: t("editorGroupStatus"),
        icon: "mdi:message-text-clock-outline",
        expanded: true,
        schema: [
          { name: "show_status", label: t("editorShowStatus"), selector: { boolean: {} } },
          { name: "show_now", label: t("editorShowNow"), selector: { boolean: {} } },
          { name: "show_next_change", label: t("editorShowNextChange"), selector: { boolean: {} } },
          {
            name: "status_alignment",
            label: t("editorStatusAlignment"),
            selector: {
              select: {
                options: [
                  { value: "left", label: t("statusAlignLeft") },
                  { value: "right", label: t("statusAlignRight") },
                ],
              },
            },
          },
        ],
      },
      {
        type: "expandable",
        name: "group_highlight",
        flatten: true,
        title: t("editorGroupHighlight"),
        icon: "mdi:table-row",
        expanded: true,
        schema: [
          { name: "highlight_current_day", label: t("editorHighlightDay"), selector: { boolean: {} } },
          { name: "highlight_current_time", label: t("editorHighlightTime"), selector: { boolean: {} } },
          { name: "highlight_current_cell", label: t("editorHighlightCell"), selector: { boolean: {} } },
          { name: "highlight_inactive_cells", label: t("editorHighlightInactive"), selector: { boolean: {} } },
        ],
      },
      {
        type: "expandable",
        name: "group_entities",
        flatten: true,
        title: t("editorGroupEntities"),
        icon: "mdi:home-thermometer-outline",
        expanded: true,
        schema: [
          { name: "comfort_entity", label: t("editorComfortEntity"), selector: { entity: { domain: "input_number" } } },
          { name: "eco_entity", label: t("editorEcoEntity"), selector: { entity: { domain: "input_number" } } },
          { name: "entity", label: t("editorEntity"), selector: { entity: { domain: "schedule" } } },
        ],
      },
      {
        type: "expandable",
        name: "group_plans",
        flatten: true,
        title: t("editorGroupPlans"),
        icon: "mdi:calendar-clock",
        expanded: true,
        schema: [
          { name: "plans", label: t("editorPlans"), selector: { object: {} } },
        ],
      },
    ];
  }
}

customElements.define("thermo-schedule-card", ThermoScheduleCard);
customElements.define("thermo-schedule-card-editor", ThermoScheduleCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "thermo-schedule-card",
  name: "ThermoSchedule Card",
  description: "Weekly heating schedule table (Comfort/Eco per day and time) based on native schedule helpers.",
  preview: true,
});
