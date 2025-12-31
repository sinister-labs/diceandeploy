# Dice & Deploy

Eine Webanwendung für das "Dice & Deploy" Event, die mithilfe von Würfeltabellen einzigartige Projektideen generiert.

## Features

- 🎲 Interaktives Wizard-Interface durch 4 Würfeltabellen
- 🔄 Re-roll Funktion für jedes Würfelergebnis
- 📝 Notizfeld für eigene Ideen und Gedanken
- ✨ KI-gestützte Projektideen via OpenAI API
- 💾 Speicherung der Session-Historie im Browser (localStorage)
- 🎨 Modernes UI mit Shadcn UI und Tailwind CSS

## Tech Stack

- **Runtime**: Bun
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **UI**: Shadcn UI + Tailwind CSS
- **Icons**: Lucide React
- **AI**: OpenAI API (GPT-4o-mini)

## Setup

### 1. Installiere Dependencies

```bash
bun install
```

### 2. OpenAI API Key konfigurieren

Erstelle eine `.env` Datei im Projekt-Root:

```bash
cp .env.example .env
```

Füge deinen OpenAI API Key hinzu:

```
VITE_OPENAI_API_KEY=sk-...
```

Du kannst einen API Key hier erstellen: https://platform.openai.com/api-keys

**Wichtig**: Die `.env` Datei ist bereits in `.gitignore` und wird nicht ins Repository committed.

### 3. Development Server starten

```bash
bun run dev
```

Die App läuft dann unter: http://localhost:5173/

## Verwendung

1. Klicke auf "Start Rolling"
2. Würfle durch alle 5 Schritte (4 Tabellen, wobei Tabelle D zweimal gewürfelt wird)
3. Jedes Ergebnis kann vor dem nächsten Schritt neu gewürfelt werden
4. Nach allen Würfen siehst du die Zusammenfassung
5. Füge optionale Notizen hinzu
6. Klicke auf "Projektidee generieren" um eine KI-gestützte Ausarbeitung zu erhalten
7. Speichere die Session in deiner Historie oder starte neu

## Build für Production

```bash
bun run build
```

Die Build-Artefakte werden im `dist` Ordner erstellt.

## Würfeltabellen

### Standard Table Groups

Die App unterstützt mehrere Table Groups. Die Tabellen befinden sich im Ordner `public/table-groups/`:

**Default Tables** (`default.json`):
- **Table A**: Produktkategorie (W12)
- **Table B**: Domain/Thema (W20)
- **Table D**: Kernfunktionen (1) (W20) - Erster Wurf
- **Table D2**: Kernfunktionen (2) (W20) - Zweiter Wurf (garantiert unterschiedlich)
- **Table X**: Spice Malus (W20)

**Example Tables** (`example.json`):
- Vereinfachte Version mit weniger Optionen für schnellere Ergebnisse
- Nutzt W6, W8, W10 statt W12, W20 für kürzere Sessions

### Eigene Table Groups erstellen

Du kannst eigene Table Groups hinzufügen:

1. Erstelle eine neue JSON-Datei in `public/table-groups/`
   - Beispiel: `my-tables.json`
   - Nutze die Struktur von `default.json` als Vorlage

2. Füge die neue Table Group zu `public/table-groups/index.json` hinzu:
   ```json
   {
     "tableGroups": [
       {
         "id": "my-tables",
         "name": "Meine Custom Tabellen",
         "description": "Beschreibung deiner Tabellen-Gruppe",
         "file": "my-tables.json"
       }
     ]
   }
   ```

3. Die neue Table Group erscheint automatisch im Welcome Screen zur Auswahl

### Table Group Struktur

Jede Table Group JSON-Datei muss folgende Struktur haben:

```json
{
  "name": "Name der Table Group",
  "tables": [
    {
      "id": "A",
      "name": "Tabellenname",
      "die": "W12",
      "entries": [
        {
          "roll": 1,
          "label": "Eintrag Label",
          "description": "Beschreibung des Eintrags"
        }
      ]
    }
  ]
}
```

**Wichtig**:
- Die Table IDs (A, B, D, D2, X) werden im Code referenziert. Behalte diese bei, wenn du die Standard-Tabellen ersetzt.
- **D** und **D2** sind separate Tabellen für Kernfunktionen, um garantiert unterschiedliche Ergebnisse zu erhalten
- Wenn du nur einen Kernfunktionen-Wurf möchtest, kannst du D2 weglassen und den Wizard-Flow in `App.tsx` anpassen

## Lizenz

Erstellt für das SynrLabs Dice & Deploy Event.
