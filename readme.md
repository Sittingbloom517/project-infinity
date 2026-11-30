# Project Infinity Studio

Create without limits. An experimental modular desktop workspace for building applications, games, websites, virtual computers, AI projects and code.

## v0.1.0 — Foundation
- Dark desktop shell with six studio categories.
- Create, rename, delete, search and edit projects.
- Local project persistence, JSON backup export and import.
- Starter text for each category and a shared plain-text editor.
- Isolated Electron renderer; no execution of project code.

The six studios are project categories today, not complete game engines, compilers or AI tools.

## Start
Install Node.js and npm, then open a terminal in this repository:

```sh
npm install
npm run check
npm test
npm start
```

Project data is stored locally in the application's browser storage. Export important projects as JSON backups. If storage is unavailable or corrupt, the app reports the problem instead of overwriting existing data.

## Development
See [AGENTS.md](AGENTS.md) for the development agreement and [ROADMAP.md](ROADMAP.md) for planned milestones. Contributions are welcome through issues and pull requests.
