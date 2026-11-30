# Project Infinity Studio

## v0.6.0 — Workspace and studio tools

Install Node.js and npm, then run `npm install`, `npm run check`, `npm test`, `npm start`.

- Create and manage projects across six categories, multiple files, tabs, find/replace, syntax coloring, line numbers and local autosave. Ctrl+S saves, Ctrl+F finds, Ctrl+N creates. JSON backups from v0.1 migrate on import. Back up important work before upgrading. Projects can be duplicated and exported as standard uncompressed ZIP archives.
- App/Web: edit an HTML file, insert basic HTML components, and preview static HTML in an isolated frame; scripts, forms and remote assets are blocked. Download individual source files or a complete portable ZIP. CSS project files are concatenated for static preview; JavaScript is not executed.
- Game: edit game.json (width, height, speed, player, target and background hex colors); play the collection game with arrows or WASD, or use the configuration form. This is one configurable game mechanic, not a general game engine.
- Computer: run a 32-bit accumulator machine with 256 memory cells. Instructions: SET, ADD, SUB, MUL, STORE, LOAD, JMP, JZ, PRINT, HALT. Labels end with a colon; semicolon begins a comment. Runs are bounded at 10,000 instructions.
- AI: install and start Ollama locally, pull a model, enter its name and a prompt, then click Ask local AI. The editor supplies the system prompt. Requests go only to 127.0.0.1:11434; no cloud keys are required. Explicit cloud names and remote-model metadata are rejected. For guaranteed local-only operation, also set OLLAMA_NO_CLOUD=1 on the Ollama server and restart it.
- Templates: export any project as a declarative JSON manifest or import a manifest with schema 1, name, type, and files (path/text). No executable plugins are loaded.

## Limitations
Projects now save to an atomic JSON file in the application userData/infinity-data directory (32 MiB workspace limit). Export backups regularly. Existing browser storage is imported on first run if the disk workspace does not exist and is never deleted. When moving from an older checkout, export your projects from that checkout first if automatic migration cannot find its origin. The editor does not run arbitrary JavaScript. Syntax highlighting is lightweight rather than language-complete. The visual builder, game mechanic, virtual CPU and template SDK are foundational implementations, not full production engines. The online catalog is read-only. There is no user-submission marketplace server or signed release.

See AGENTS.md and ROADMAP.md. Contributions via GitHub issues and pull requests are welcome.

### Recovery
If saving fails, download the current file, retry saving or explicitly discard unsaved changes. If the stored workspace is corrupt, use Export raw workspace before troubleshooting. Existing storage is not automatically deleted. Static preview uses a separate sandboxed local protocol; JavaScript and network requests are blocked.

### Tests
`npm test` runs Node unit and filesystem tests. `npm run test:smoke` launches the actual Electron app with a temporary userData directory and checks project creation, editing, tabs, disk persistence, preview and reload. Linux CI can use `xvfb-run -a npm run test:smoke` as a non-root user. The smoke test does not modify your regular workspace.

The Previous workspace backup button exports the last valid snapshot, stored separately as workspace.previous.json. It never silently overwrites the active workspace. For manual recovery, exit Infinity and keep a copy of both files first. Directory sync is attempted on non-Windows platforms; Windows retries transient rename failures. This is not a guarantee against hardware failure. The CI audit checks known high-severity dependency issues.

## New studio tools
- App/Web: Visual layout designer supports drag-and-drop ordering and generates layout.json, infinity-layout.html and infinity-layout.js without replacing your existing HTML. Use Test interactive layout for button actions in the designer, or export the generated HTML and JS to a browser. The existing generic preview intentionally stays static.
- Game: Scene editor supports editable objects, walls, collection, and isometric and perspective 3D views with orbit, tilt and zoom. 2D mode retains its original collision; optional 3D mode adds height, gravity, jump and solid cube collision. This remains a primitive-based engine, not a general-purpose 3D engine.
- Computer: CPU debugger supports single stepping, stack, DIV/MOD/JNZ and memory display, with a 10,000-instruction bound.
- AI: Conversation studio discovers Ollama models and sends local multi-turn chat. Save conversation writes conversation.json into the project. Set OLLAMA_NO_CLOUD=1 on the server for local-only operation.
- Code: line navigation, whitespace trimming and JSON formatting.
- All studios: review declarative plugin manifests before applying insert-text, replace-text or add-file actions. No arbitrary plugin code is executed. Offline template library has six starter templates; the Browse online templates button fetches a read-only public catalog from the repository. No project content is uploaded; templates are validated before installation. There is no marketplace account system, payments or submission server.
- Portable build: after npm install and npm start once to fetch Electron, run npm run package:portable on Windows or Linux. Output is a folder under dist/. Windows portable output includes Install.ps1, a user-local installer that copies the packaged app into a versioned folder and adds a Start menu shortcut. Run it from the extracted portable folder if you want to install; you can also run Infinity.exe directly. It does not erase older installations or workspace data. This is unsigned development software, not a signed MSI or setup executable. CI builds portable folders and uploads the Windows folder as a workflow artifact, not a published release.

### Isolated execution
App, Web and Code Studio can run a project in a separate sandboxed window with a unique memory-only session. HTML, CSS and JavaScript files are served from the project, not the disk. Code Studio supports JavaScript modules; output appears in the studio console. Use Stop isolated project to close it. Network requests, native permissions, Node.js, external navigation and downloads are denied. Only text-based project assets are supported. This does not execute native Python, C++ or other host programs.

AI Conversation Studio streams responses from Ollama and offers cancellation and temperature settings. The CPU debugger can run to a source-line breakpoint. Plugin manifests support version 2 with up to 20 reviewed actions, applied together or not saved if any fails. No native arbitrary plugin privileges are provided.

Scene Editor can export a standalone playable 2D or 3D browser game ZIP. Extract it and open index.html; the game includes its own runtime, keyboard and touch controls, pause/restart and coin objectives. No external dependencies are required.

App and Web Studio also export a standalone desktop application source ZIP. Extract, run npm install and npm start, then npm run package:portable to generate an unsigned executable folder. Exported applications run in their own sandbox without Node integration, network access, or native permissions.

Workspace backups can now be exported in full and imported as new copies. If the disk workspace is damaged, explicitly importing a valid backup preserves the damaged data in a separate rescue file before restoration. Code Studio supports project-wide text search. To contribute to the public template catalog, prepare a submission locally and follow CONTRIBUTING.md; GitHub authentication and maintainer review happen outside the app.

Computer Studio emulates a keyboard input FIFO, serial output and a 16×16 indexed-color display. IN 0 reads one UTF-8 byte or -1; OUT 1 writes a serial byte, OUT 2 sets pixel address, OUT 3 writes a color index and advances, OUT 4 clears the screen. AND, OR, XOR, SHL and SHR support bitwise operations. The debugger can edit RAM explicitly. Example: SET 3; OUT 4 (place instructions on separate lines) fills the display green. This is a custom virtual CPU, not an x86 emulator.
