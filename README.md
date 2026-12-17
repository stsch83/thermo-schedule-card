# ThermoSchedule Card

Eine editierbare Wochen- und Zeitplan-Tabelle für Home Assistant: Tage als
Spalten, Uhrzeiten als Zeilen und pro Zelle **Komfort**, **Eco** oder **+**
(keine Änderung). Die Karte speichert ihre Pläne in nativen
`schedule`-Helfern und unterstützt mehrere Pläne pro Karte mit
HA-Sichtbarkeitsbedingungen.

## Screenshots

![ThermoSchedule Card – dark theme](docs/screenshots/dark.png)

![ThermoSchedule Card – light theme](docs/screenshots/light.png)

![Time picker](docs/screenshots/time-picker.png)

## Funktionen

- Tabelle mit Mo–So als Spalten und beliebigen Uhrzeiten als Zeilen
- Zelle anklicken schaltet durch: **Komfort → Eco → +**
- Uhrzeit-Picker (Stunden/Minutenraster) beim Klick auf die Uhrzeit oder
  auf „+ Neue Zeit“
- Komfort- und Ecotemperatur aus zwei `input_number`-Helfern, direkt in der
  Karte per Stepper änderbar
- Mehrere `schedule`-Helfer als benannte Pläne in einer Karte
- Aktiver Plan über `visibility`-Bedingungen im Stil der HA-Karten-
  Sichtbarkeit („Aktiv“-Badge, automatische Auswahl beim Öffnen)
- Automatisches Speichern über die WebSocket-API (`schedule/update`)
- Card-mod-fähig, Sections-View-tauglich, volle Breite
- Optionen zum Ausblenden von Titel und „+ Neue Zeit“-Button
- Automatische Sprachanpassung an `hass.language`: Deutsch, Englisch,
  Französisch, Italienisch, Spanisch (Fallback Englisch)

## Installation

1. `thermo-schedule-card.js` nach `/config/www/thermo-schedule-card.js`
   kopieren.
2. Unter **Einstellungen → Dashboards → Ressourcen** hinzufügen:
   URL `/local/thermo-schedule-card.js?v=1.2.0`, Typ **JavaScript-Modul**.
3. Dashboard neu laden und die Karte hinzufügen.

In YAML-Mode entsprechend unter `lovelace: resources:` eintragen.

## Helfer

Die Karte benötigt keinen eigenen Speicher – sie liest und schreibt
gespeicherte `schedule`-Helfer:

- `schedule.*` je Plan (z. B. `schedule.heizplan` und
  `schedule.heizplan_ferien`)
- `input_number.*` für Komfort- und Ecotemperatur (z. B. 21 °C / 18 °C)

Die Helfer legst du in Home Assistant selbst an (Einstellungen → Geräte &
Dienste → Helfer).

## Konfiguration

### Ein Plan

```yaml
type: custom:thermo-schedule-card
title: Heizplan
entity: schedule.heizplan
comfort_entity: input_number.heizplan_komfort_temperatur
eco_entity: input_number.heizplan_eco_temperatur
```

### Mehrere Pläne mit Sichtbarkeitsbedingungen

```yaml
type: custom:thermo-schedule-card
title: Heizplan Büro
comfort_entity: input_number.heizplan_komfort_temperatur
eco_entity: input_number.heizplan_eco_temperatur
plans:
  - name: Standard
    entity: schedule.heizplan
    visibility:
      - condition: state
        entity: input_select.anwesenheit
        state_not: vacation
  - name: Ferien / Zuhause
    entity: schedule.heizplan_ferien
    visibility:
      - condition: state
        entity: input_select.anwesenheit
        state: vacation
```

### Optionen

Im visuellen Editor sind die Optionen in aufklappbare Gruppen gegliedert:
**Allgemein** (inkl. Zellbeschriftung), **Statuszeile**, **Hervorhebung**,
**Helfer / Entitäten** und **Pläne**.

| Option | Standard | Beschreibung |
|---|---|---|
| `type` | – | `custom:thermo-schedule-card` |
| `title` | `Heizzeiten` | Kartentitel |
| `cell_label` | `mode_temp` | Inhalt der Zellen: `mode_temp` = Komfort/Eco + Temperatur (z. B. „Komfort 21 °C“), `temp` = nur Temperatur (z. B. „21 °C“), `mode` = nur Komfort/Eco |
| `time_alignment` | `center` | Position der Uhrzeit in der Zeitspalte im Read-only-Modus: `left`, `center` oder `right` |
| `show_title` | `true` | `false` blendet den Titel aus (oder `title: ""`) |
| `show_status` | `true` | `false` blendet die gesamte Statuszeile aus |
| `show_now` | `true` | `false` blendet „Jetzt: …“ in der Statuszeile aus |
| `show_next_change` | `true` | `false` blendet „nächste Änderung …“ in der Statuszeile aus |
| `status_alignment` | `left` | Ausrichtung der Statuszeile unterhalb des Titels: `left` (linksbündig) oder `right` (rechtsbündig); unabhängig vom Titel |
| `highlight_current_day` | `true` | Zeichnet einen Rahmen um die komplette Spalte des heutigen Tages (2 px Abstand zu den Zellen) |
| `highlight_current_time` | `true` | Zeichnet einen Rahmen um die komplette Zeile des zuletzt vergangenen Zeitpunkts |
| `highlight_current_cell` | `true` | Zeichnet einen Rahmen um die aktive Zelle (heute + aktuelle Zeit); für „nur aktive Zelle“ die beiden anderen Optionen auf `false` setzen |
| `highlight_inactive_cells` | `true` | Schwächt nicht aktive Zellen ab: Zellen der aktiven Spalte/Zeile dezent getönt, alle übrigen Zellen außerhalb (Klasse `.ts-muted-cell`) ebenfalls mit reduzierter Deckkraft; `false` = nur Rahmen und aktive Zelle |
| `comfort_entity` | – | `input_number`-Helfer für Komforttemperatur |
| `eco_entity` | – | `input_number`-Helfer für Ecotemperatur |
| `entity` | – | Einzelner `schedule`-Helfer (Alternative zu `plans`) |
| `plans` | – | Liste aus `name`, `entity`, optional `visibility` |

Die Hervorhebungen gelten nur für den aktiven Plan (per `visibility`
ermittelten Scheduler); bei manuell gewähltem inaktivem Plan werden keine
Rahmen gezeichnet. Die aktive Zelle wird zusätzlich mit der jeweiligen
Modusfarbe gefüllt (Textfarbe = Kartenhintergrund) und trägt die Klasse
`.ts-active-cell`.

Die alte Option `hide_title` wird weiter als Rückfall akzeptiert.

### Sichtbarkeitsbedingungen (`visibility`)

Aufbau wie bei der HA-Karten-Sichtbarkeit (Liste, UND-verknüpft). Unterstützt
werden:

- `state` (`entity`, `state` / `state_not`)
- `numeric_state` (`entity`, `above` / `below`)
- `screen` (`media_query`)
- `user` (`users`)
- `time` (`after`, `before`, `weekdays`)
- `template` (`value_template`)
- `and`, `or`, `not` (`conditions`)

Aktiver Plan ist der erste Plan in der Liste, dessen Bedingungen zutreffen.
Pläne ohne `visibility` gelten als Rückfall. Der aktive Plan wird mit einem
„Aktiv“-Badge markiert und beim Öffnen automatisch ausgewählt.

Die Statusanzeige („Jetzt“ / „nächste Änderung“) steht unterhalb des Titels und
ist standardmäßig linksbündig. Sichtbarkeit (`show_status`), die Teile
„Jetzt“ (`show_now`) und „nächste Änderung“ (`show_next_change`) sowie die
Ausrichtung (`status_alignment`) sind getrennt einstellbar und unabhängig vom
Titel; der Titel bleibt immer linksbündig.

Die Temperatur-Einstellungen (Komfort/Eco) stehen rechtsbündig neben den
Plan-Tabs in einer gemeinsamen Werkzeugleiste (`.ts-toolbar`).

## Setup-Modus

Standardmäßig ist die Karte **Read-only**: keine Klicks auf Zellen, keine
Temperatur-Stepper, keine Uhrzeit-/Löschen-Buttons, leere Zellen erscheinen als
leerer gestrichelter Rahmen.

Oben rechts befindet sich ein **Zahnrad** (`.ts-setup-gear`). Ein Klick
schaltet den Setup-Modus um; der Zustand wird lokal im Browser (`localStorage`)
gespeichert und übersteht Reload sowie HA-Neustart. Im Setup-Modus ist die
Karte voll editierbar und der Button „+ Neue Zeit“ immer sichtbar. Die Karte trägt
dann die Klasse `.ts-setup`, sonst `.ts-readonly`.

## Bedienung

- **Zelle anklicken**: Komfort → Eco → + (tagesindividuell; `+` = keine
  Änderung, vorheriger Modus gilt weiter).
- **Uhrzeit im Zeilenkopf anklicken**: Uhrzeit-Picker öffnen und alle
  Einträge dieser Zeile auf die neue Uhrzeit verschieben.
- **„+ Neue Zeit“**: neue Zeitzeile über den Picker anlegen.
- **✕ in der Zeile**: alle Einträge dieser Uhrzeit entfernen.
- **Plan-Tabs**: zwischen Plänen wechseln.
- **Temperatur-Chips**: `−`/`+` oder direkte Eingabe.

## Card-Mod

Die Karte nutzt ein offenes Shadow DOM mit stabilen Klassen. Farben und
Größen lassen sich direkt über CSS-Variablen setzen:

```yaml
card_mod:
  style: |
    ha-card {
      --thermo-komfort-color: #ff5722;
      --thermo-eco-color: #607d8b;
      --thermo-cell-radius: 12px;
      --thermo-font-size: 16px;
      --ts-highlight-color: #3b82f6;
      --ts-highlight-width: 2px;
      --ts-highlight-offset: 3px;
      --ts-highlight-radius: 10px;
      --ts-today-color: #3b82f6;
      --ts-now-row-color: #3b82f6;
      --ts-now-cell-color: #ff9800;
      --ts-today-cell-bg: rgba(59, 130, 246, .08);
      --ts-now-row-cell-bg: rgba(59, 130, 246, .06);
      --ts-inactive-cell-opacity: .55;
    }
```

Wichtige Klassen:

| Bereich | Klassen |
|---|---|
| Karte / Kopf | `ha-card`, `.ts-card`, `.ts-header`, `.ts-title`, `.ts-status` |
| Temperatur-Chips | `.temp-chip`, `.temp-chip.komfort`, `.temp-chip.eco`, `.temp-input`, `.temp-step-btn` |
| Tabelle | `.ts-table-wrap`, `table.ts-table`, `.time-input`, `.time-btn`, `.row-delete` |
| Zellen | `.mode-btn`, `.cell-komfort`, `.cell-eco`, `.cell-add` |
| Hervorhebung | `.ts-frame`, `.ts-today` (Rahmen Tagesspalte), `.ts-now-row` (Rahmen Zeitzeile), `.ts-now-cell` (Rahmen aktive Zelle), `.ts-active-cell` (aktive Zelle gefüllt), `.ts-today-cell` / `.ts-now-row-cell` (dezent getönte Zellen in aktiver Spalte/Zeile), `.ts-muted-cell` (abgeschwächte übrige Zellen) |
| Pläne | `.ts-plans`, `.ts-plan-tab`, `.ts-plan-tab.selected`, `.ts-plan-tab.active`, `.ts-plan-badge` |
| Dialoge | `.ts-picker-backdrop`, `.ts-picker`, `.ts-picker-grid button`, `.ts-dialog-actions`, `.ts-dialog-btn` |
| Fuß | `.ts-footer`, `.add-row-btn`, `.save-status` |

## Grenzen

- Zeitplan-Wechsel sind minutengenau (`HH:MM`).
- Blöcke über Mitternacht werden als getrennte Tagesblöcke gespeichert.
- Nur gespeicherte `schedule`-Helfer werden unterstützt (keine YAML-Helfer).
- Redundante Einträge werden beim Schreiben zusammengefasst und erscheinen
  nach dem Neuladen ggf. als `+`.


## Lizenz

MIT – siehe [LICENSE](LICENSE).
