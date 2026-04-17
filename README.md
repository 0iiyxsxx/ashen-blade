# ASHEN BLADE ⚔️

> *A tale of power, ruin, and what remains.*

A complete 2D pixel RPG built with vanilla JavaScript and HTML5 Canvas. No frameworks. No dependencies. Pure browser game.

---

## 🎮 Game Overview

You are a Knight with no memory. As you fight through 6 dark stages, fragments of your past surface — and what you discover will shatter the idea that you were ever the hero.

**Story Mode** — 7 stages of exploration, combat, and a deeply dark narrative  
**Arcade Mode** — Endless wave survival with increasing difficulty  
**Full Arabic support** — RTL layout, Arabic dialogue, persisted language setting

---

## 🕹️ Controls

| Action | Input |
|--------|-------|
| Move | `W A S D` or Arrow Keys |
| Attack | Left Mouse Click |
| Interact / Exit | `E` key |
| Advance Dialogue | Click or `Space` |

---

## 📁 File Structure

```
ashen-blade/
├── index.html      — Entry point
├── style.css       — Minimal DOM styling (game renders on Canvas)
├── main.js         — Complete game engine (Canvas, entities, AI, audio, UI)
└── data.json       — All game data: story, dialogue, translations, enemy configs, stages
```

---

## 🖥️ Running Locally

### Option 1 — Python HTTP Server (recommended)
```bash
cd ashen-blade/
python3 -m http.server 8000
# Then open: http://localhost:8000
```

### Option 2 — Node.js HTTP Server
```bash
npx serve ashen-blade/
```

### Option 3 — VS Code Live Server
Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**

> ⚠️ Do NOT open `index.html` directly as a file (`file://`) — `fetch('data.json')` requires a web server.

---

## 🚀 GitHub Pages Deployment

### Step 1 — Create a GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Name it `ashen-blade` (or any name)
3. Set visibility to **Public**
4. Click **Create repository**

### Step 2 — Push the files
```bash
cd ashen-blade/
git init
git add .
git commit -m "Initial commit — Ashen Blade v1.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ashen-blade.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages
1. Go to your repository on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source**, select `Deploy from a branch`
4. Choose branch: `main`, folder: `/ (root)`
5. Click **Save**

### Step 4 — Access Your Game
After ~60 seconds, your game will be live at:
```
https://YOUR_USERNAME.github.io/ashen-blade/
```

---

## 🔧 Customization

### Adding a New Stage
In `data.json`, add an entry to the `stages` array:
```json
{
  "id": 7,
  "biome": "city",
  "name": { "en": "Stage VII", "ar": "المرحلة السابعة" },
  "enemies": ["goblin", "guard"],
  "enemyCount": 8,
  "ambientColor": "#1a1a2e",
  "memoryFragment": false,
  "bossStage": false,
  "entryDialogue": "stage7_entry",
  "exitDialogue": null
}
```

### Adding Dialogue
In `data.json` under `dialogue`, add:
```json
"stage7_entry": {
  "en": [
    { "speaker": "NPC", "text": "Your dialogue here." }
  ],
  "ar": [
    { "speaker": "NPC", "text": "نص الحوار هنا." }
  ]
}
```

### Adding Enemy Types
In `data.json` under `enemies`:
```json
"new_enemy": {
  "hp": 60, "speed": 70, "damage": 12, "attackRate": 1300,
  "aggroRange": 180, "xp": 20, "color": "#555", "type": "new_enemy"
}
```
Then define its sprite in `main.js` under the `SPRITE` object.

### Biomes
Available biomes: `city`, `forest`, `swamp`, `elf`, `ruins`, `volcanic`, `dark`  
Each has unique floor, wall, and ambient colors defined in the `BIOMES` constant.

---

## 🏗️ Architecture

| System | Location |
|--------|----------|
| Constants & sprites | `main.js` — sections 1-2 |
| Audio (Web Audio API) | `main.js` — section 3 |
| Input handling | `main.js` — section 4 |
| Entity classes | `main.js` — section 5 |
| Procedural map generation | `main.js` — section 6 |
| Particle system | `main.js` — section 7 |
| Sprite rendering | `main.js` — section 8 |
| Map rendering | `main.js` — section 9 |
| HUD & UI | `main.js` — sections 10-13 |
| Dialogue system | `main.js` — section 17 |
| Combat system | `main.js` — section 18 |
| Game loop | `main.js` — sections 19-21 |

---

## 🌐 Language System

Language is saved to `localStorage` and persists on refresh.

- Switch in **Settings** → Language → `EN` / `AR`
- Arabic triggers RTL layout via `document.documentElement.dir`
- All dialogue, UI text, and notifications support both languages via `data.json`

---

## 📖 Story Summary (spoiler-free)

*You wake with no memories. A knight. A blade. Six stages stand between you and the truth.*

*The world fears you. NPCs flee at the sight of your armor. Memory fragments surface in dark forests and dead ruins. Someone named Sera left letters for you to find.*

*By Stage VI, you will understand why.*

---

## Credits

Built entirely with:
- HTML5 Canvas API
- Web Audio API (synthesized sounds — no audio files needed)
- Vanilla JavaScript (ES6+)
- Google Fonts: Press Start 2P, Noto Naskh Arabic

No frameworks. No build tools. Open and play.
