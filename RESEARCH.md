# Reliability review — 2026-11-30

- Electron security: https://www.electronjs.org/docs/latest/tutorial/security — narrow preload APIs, sandboxing, sender validation, custom schemes.
- Electron version: https://releases.electronjs.org/release/v45.5.0 — 45.5.0 verified stable; retained.
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage — file URL storage behavior is not guaranteed.
- electron-store: https://github.com/sindresorhus/electron-store — main-process persistence, atomic storage and userData conventions; JSON is not a general database. Infinity uses its own bounded JSON store rather than adding dependencies.
- Reddit developer experience: https://www.reddit.com/r/electronjs/comments/1ffzxtt — persistent main-process filesystem storage; https://www.reddit.com/r/electronjs/comments/jcfqta — narrow IPC through preload.
- YouTube descriptions: https://www.youtube.com/watch?v=rYhn2YmmseU — differentiate app data from UI state; https://www.youtube.com/watch?v=Tewl2YdBd6w — asynchronous IPC.
- Open-source reference: https://github.com/electron-react-boilerplate/electron-react-boilerplate — smoke testing; https://github.com/microsoft/vscode/tree/main/test/smoke — full-app smoke coverage.
- Electron testing: https://www.electronjs.org/docs/latest/tutorial/automated-testing
- Node filesystem: https://nodejs.org/api/fs.html — await writes, flush before replacement.

Research informed original implementation; no third-party source code copied. These are engineering references, not reports about Infinity itself.

- Ollama cloud policy and API metadata: https://github.com/ollama/ollama/blob/main/docs/faq.mdx and https://github.com/ollama/ollama/blob/main/api/types.go — a localhost server can proxy remote models; reject remote metadata and recommend server-side no-cloud mode.
