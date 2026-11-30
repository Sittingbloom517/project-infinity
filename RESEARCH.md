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

## Second reliability and security review
- Stack Overflow: https://stackoverflow.com/questions/45827709/confirm-beforeunload-in-electron — Electron's close handling differs from browser prompts.
- GitHub Issues: https://github.com/electron/electron/issues/50647 — avoid synchronous dialogs in unload path on Windows.
- GitHub security advisories: https://github.com/electron/electron/security/advisories/GHSA-jr5w-w6x2-84p9 — certificate mitigation already fixed in installed major; https://github.com/electron/electron/security/advisories/GHSA-p2rr-rvmm-c5fp — sandboxed external handlers; retain denied permissions.
- NVD: https://nvd.nist.gov/vuln/detail/CVE-2026-102677 — older sandboxed preload cache issue; pinned Electron 45 is outside listed affected versions.
- Chromium issue: https://issues.chromium.org/41477953 — historical textarea scroll anchoring issue; disable anchoring for editor and test alignment.
- DEV: https://dev.to/bme/building-a-secure-local-video-player-in-electron-3ki9 — narrow bridge and custom protocols.
- Hacker News: https://news.ycombinator.com/item?id=32550267 — community discussion about narrow IPC and sandboxing; corroborated with official docs.
- npm: https://www.npmjs.com/package/electron?activeTab=versions and https://releases.electronjs.org/release/v45.5.0 — stable 45.5.0 retained on 2026-11-30.
- OWASP: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html — allowlist input and bound sizes.
- Microsoft Learn: https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file — reserved names including names followed by extensions.
- Crash consistency paper (abstract): https://www.microsoft.com/en-us/research/publication/finding-crash-consistency-bugs-with-bounded-black-box-crash-testing/ — test persistence failure paths; previous snapshot and directory sync are defense in depth, not a proof of crash safety.
- Playwright: https://playwright.dev/docs/api/class-electron — automated Electron interaction; native dialog limitations. Keep dependency-free Electron smoke runner for now.
- Electron community: https://www.electronjs.org/community — public community resources consulted; private Discord messages were not accessible.
- YouTube: https://www.youtube.com/watch?v=iXDkQPcYnso — public description only; full transcript not accessible.
- CodeProject: search attempted; no relevant reliable result was retrieved. No findings attributed to it.

- Actual GitHub Actions run 46447488847: Windows and Linux unit tests and audit passed; Linux smoke failed on Chromium SUID sandbox setup; Windows preview DOM assertion failed. https://www.electronjs.org/docs/latest/tutorial/installation explains lazy binary download. Configure the sandbox in CI rather than disabling it. Use Chromium DevTools DOM inspection for sandboxed frames; a failed assertion remains a failure, not a skipped test.
