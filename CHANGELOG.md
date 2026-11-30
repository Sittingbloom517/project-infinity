# Changelog

## 0.6.0
- Add virtual keyboard, serial console, 16×16 framebuffer, bitwise CPU instructions and debugger RAM editing.
- Add complete workspace backup import/export, explicit corrupt-file recovery, project-wide text search and reviewable GitHub marketplace submission manifests.
- Export app and web projects as independent sandboxed Electron applications with a portable packaging command.
- Export independently playable 2D and 3D browser games with built-in runtime, touch controls and pause/restart.
- Add cancellable streaming Ollama chat with incremental display, temperature setting, CPU source-line breakpoints and transactional multi-action declarative plugins.
- Add isolated multi-file HTML/CSS/JavaScript execution and JavaScript module runner, console output and stop control, with dedicated in-memory sessions and network/permission isolation.


## 0.5.0
- Add a read-only public GitHub template marketplace with bounded downloads, strict validation and explicit installation.
- Add visual component designer and generated HTML, editable collection scenes with wall collision and isometric projection, stepwise CPU debugger with stack and new instructions, Ollama model discovery and multi-turn chat, editor tools, reviewed declarative plugins and offline template library.
- Add interactive count/toggle buttons and generated app runtime, plus optional 3D gravity/jump and cube collision.
- Add software-rendered perspective 3D cubes with orbit, tilt, zoom, depth sorting and near-plane clipping, plus visual layout drag-and-drop ordering.
- Add portable Windows/Linux packaging command and a user-local Windows installation script and new model/API tests; expand desktop smoke coverage across all six studios.

## 0.4.1
- Preserve a previous valid workspace snapshot and sync file/directory writes; retry transient Windows rename errors without deleting the original.
- Flush pending drafts before navigation, avoid synchronous confirm dialogs, and clarify blocked window closes.
- Reject Windows reserved file names with whitespace before extensions; avoid oversized backup duplication and limit project count.
- Explicitly disable additional Electron privileges and restrict downloads to app-created blobs.
- Add dependency audit and weekly Dependabot configuration; extend regression coverage. Configure the Linux Chromium sandbox before GUI tests and inspect sandboxed preview DOM through DevTools instead of injecting page JavaScript.

## 0.4.0
- Replace browser-only persistence with validated, serialized atomic disk writes and non-destructive legacy migration.
- Debounce typing saves without blocking keystrokes while a draft is being written; protect new edits with follow-up saves and prevent concurrent mutations; prevent multiple application instances from writing the same workspace.
- Add actual Electron smoke test and filesystem regression tests.
- Harden webview denial, renderer failure reporting, network request interception and local-model validation.

## 0.3.1
- Fix startup crash by deferring scripts until dialogs and controls exist.
- Fix stale file-tab closures overwriting newer edits; normalize persisted project data.
- Provide explicit unsaved-change discard and raw-workspace recovery export; recheck dirty state after asynchronous imports.
- Serve static preview from an isolated custom protocol with a separate restrictive CSP; validate IPC sender against the exact application URL.
- Limit replacement expansion and use intended studio entry files.

## 0.3.0
- Portable project ZIP export, duplicate projects and studio home navigation.
- Static HTML preview with project CSS and blocked renderer network requests.
- Game configuration form, stricter CPU memory addressing and integer game dimensions.
- Plain-text fallback for very large documents.

## 0.2.0
- Multi-file projects, portable path validation, file tabs, syntax coloring, line numbers and find/replace.
- Schema 2 backups and backward-compatible migration from schema 1.
- Static HTML preview and component insertion for App/Web Studio.
- Configurable 2D collection game, bounded assembly virtual machine and local Ollama integration.
- Declarative project template import/export and unsaved-text protection.

## 0.1.0
- Introduce six project categories, searchable workspace, editing and local storage.
- Add validated JSON project import/export and isolated Electron shell.
- Add automated model validation tests and developer documentation.
