# Scrollie

**Live site: https://scrollie-app.web.app**

A free, ad-free scrolling feed of quotes, book ideas, facts and topic
news — for me and my friends, not a public launch.

This repo is the source code. The actual website runs on Firebase
Hosting (link above), built and deployed from here — GitHub doesn't
serve the site directly, it just holds the code and its history.

## In this repo

| File | What it is |
| --- | --- |
| `CLAUDE.md` | Instructions Claude Code reads every time |
| `docs/product.md` | What was asked for |
| `docs/plan.md` | The build, in four stages |
| `docs/content-sources.md` | Where cards can come from, and the rules |
| `docs/open-questions.md` | Decisions made, and what's still open |
| `design/preview.html` | The original clickable design preview |
| `data/` | Topics, colours and sample cards |
| `src/` | The actual app (React + TypeScript + Vite PWA) |
| `firestore.rules` | Firestore security rules — each person's data stays theirs |
| `tests/` | Automated tests for those rules |

See `CLAUDE.md`'s Commands section for how to run, build, test, and
deploy it.

## Firebase project

`scrollie-app` — Hosting, Authentication (email/password), and
Firestore. Console: https://console.firebase.google.com/project/scrollie-app/overview
