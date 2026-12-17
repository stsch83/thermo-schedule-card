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
  auf „+ Zeile“
- Komfort- und Ecotemperatur aus zwei `input_number`-Helfern, direkt in der
  Karte per Stepper änderbar
- Mehrere `schedule`-Helfer als benannte Pläne in einer Karte
- Aktiver Plan über `visibility`-Bedingungen im Stil der HA-Karten-
  Sichtbarkeit („Aktiv“-Badge, automatische Auswahl beim Öffnen)
- Automatisches Speichern über die WebSocket-API (`schedule/update`)
- Card-mod-fähig, Sections-View-tauglich, volle Breite
- Optionen zum Ausblenden von Titel und „+ Zeile“-Button
- Automatische Sprachanpassung an `hass.language`: Deutsch, Englisch,
  Französisch, Italienisch, Spanisch (Fallback Englisch)

## Branching

- `develop` – aktive Entwicklung (alle Änderungen und Pull Requests laufen
  hier zusammen)
- `release` – Prerelease-Tests; Änderungen aus `develop` werden für einen
  Prerelease nach `release` übernommen
- `main` – stabile Releases; erst nach sauberem Release-Test wird `release`
  nach `main` gemerged

Bei jedem Push laufen über GitHub Actions automatisch Unit-Tests,
HACS-Validierung und ein Home-Assistant-Smoke-Test im offiziellen
`ghcr.io/home-assistant/home-assistant:stable`-Container.

### Automatische Releases

Pushes auf `release` erzeugen automatisch Prerelease-Tags (`vX.Y.Z-rc.N`)
ohne GitHub-Release-Eintrag; so bleiben Pre-Releases aus der öffentlichen
Release-Übersicht heraus. Pushes auf `main` erzeugen stabile
GitHub-Releases. [semantic-release](https://semantic-release.gitbook.io/)
aktualisiert auf `main` dabei `package.json`, `CHANGELOG.md` und die
Resource-Version in dieser README, erstellt den Git-Tag sowie das
GitHub Release.

Die Version wird aus den Commit-Nachrichten nach **Conventional Commits**
abgeleitet (nicht erzwungen, aber empfohlen):

```text
<typ>(optionaler Bereich): <Beschreibung>
```

| Typ | Beispiel | Version |
|---|---|---|
| `feat` | `feat: add visibility conditions for plans` | Minor |
| `fix` | `fix: save row time correctly` | Patch |
| `perf` | `perf: faster schedule parsing` | Patch |
| `docs`, `chore`, `refactor`, `test`, `ci`, `build`, `style` | `docs: update card-mod examples` | Patch |
| Breaking Change (`feat!: …` oder Footer `BREAKING CHANGE: …`) | `feat!: rename config options` | Major |

Jeder andere Commit wird ebenfalls als Patch behandelt, sodass jeder
Push auf `main` ein neues Release erzeugt.

## Installation

1. `thermo-schedule-card.js` nach `/config/www/thermo-schedule-card.js`
   kopieren.
2. Unter **Einstellungen → Dashboards → Ressourcen** hinzufügen:
   URL `/local/thermo-schedule-card.js?v=1.1.5`, Typ **JavaScript-Modul**.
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

| Option | Standard | Beschreibung |
|---|---|---|
| `type` | – | `custom:thermo-schedule-card` |
| `title` | `Heizzeiten` | Kartentitel |
| `show_title` | `true` | `false` blendet den Titel aus (oder `title: ""`) |
| `show_add_row` | `true` | `false` blendet den „+ Zeile“-Button aus |
| `comfort_entity` | – | `input_number`-Helfer für Komforttemperatur |
| `eco_entity` | – | `input_number`-Helfer für Ecotemperatur |
| `entity` | – | Einzelner `schedule`-Helfer (Alternative zu `plans`) |
| `plans` | – | Liste aus `name`, `entity`, optional `visibility` |

Die alten Optionen `hide_title` / `hide_add_row` werden weiter als
Rückfall akzeptiert.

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

## Bedienung

- **Zelle anklicken**: Komfort → Eco → + (tagesindividuell; `+` = keine
  Änderung, vorheriger Modus gilt weiter).
- **Uhrzeit im Zeilenkopf anklicken**: Uhrzeit-Picker öffnen und alle
  Einträge dieser Zeile auf die neue Uhrzeit verschieben.
- **„+ Zeile“**: neue Zeitzeile über den Picker anlegen.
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
    }
```

Wichtige Klassen:

| Bereich | Klassen |
|---|---|
| Karte / Kopf | `ha-card`, `.ts-card`, `.ts-header`, `.ts-title`, `.ts-status` |
| Temperatur-Chips | `.temp-chip`, `.temp-chip.komfort`, `.temp-chip.eco`, `.temp-input`, `.temp-step-btn` |
| Tabelle | `.ts-table-wrap`, `table.ts-table`, `.time-input`, `.time-btn`, `.row-delete` |
| Zellen | `.mode-btn`, `.cell-komfort`, `.cell-eco`, `.cell-add` |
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
