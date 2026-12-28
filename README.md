# HARI — Repo Archive & Command Center

A bold, editorial **React + TypeScript + Vite** showcase for managing public and private GitHub repositories — styled with tactile paper dossiers, jagged SVG frames, tilted desk plates, right-edge chapter waypoints, kinetic marquee tape, and interactive telemetry.

- **Live Free URL:** https://30012005hari.github.io/repo-archive/

## Features
- **3 Interactive Archive Views:** Tilted **Desk Plates**, sortable **Ledger**, and chronological **Timeline**
- **Shipped Dossiers Showcase:** Cycling release dossier cards with direct binary links
- **Private Vault Lock (SHA-256 PIN):** Client-side 4–6 digit PIN keypad (`V` shortcut) that visually locks/blurs private cards for screen-sharing *(note: client-side only — actual private repo code/releases remain protected by GitHub authentication)*
- **Command Palette (`Ctrl+K` / `⌘K`):** Search repos, copy `git clone`, lock/unlock vault, or add repos
- **Slide-Over Dossier Drawer:** Local field notes, per-repo checklist todos, and editable status (`localStorage`)
- **Interactive Telemetry:** Clickable counter plates and Recharts stack distribution bar chart
- **Optional Live Sync & JSON Backup:** Connect a read-only GitHub PAT locally in browser `localStorage`

## Run Locally
```bash
npm install
npm run dev
```

## Build & Deploy
Push to `main` — GitHub Actions automatically builds and deploys to **GitHub Pages** via `.github/workflows/deploy.yml`.
