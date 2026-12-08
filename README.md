# manu-website

Personal professional website for **Emanuelle Wisniewski**, Healthcare Assistant in London and Brazilian-qualified nurse (COREN-PR), specialising in paediatric care and infection prevention & control.

Live site: https://emanuellewisniewski.com/

## Stack
Plain HTML, CSS and JavaScript. No build step and no dependencies.

- `index.html`: content and unified experience/education timeline
- `styles.css`: editorial design, calm motion and responsive layout
- `i18n.js`: English / Brazilian Portuguese (PT-BR) toggle, bilingual CV links, locale-specific contact email (`hi@` / `oi@`) and automatic language detection
- `main.js`: scroll progress, reveal animations, timeline filters, and accessible mobile drawer
- `assets/`: portrait (`emanuelle-headshot.webp` + `.jpg`), bilingual PDF CVs (`assets/cv/`), and organisation logos (`assets/logos/`)

## Run locally
```bash
python3 server.py   # http://localhost:8080
```

## Deploy
Hosted on GitHub Pages from the `main` branch (root folder). Every push to `main` updates the site automatically.
