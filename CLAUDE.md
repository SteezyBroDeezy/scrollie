# Scrollie

Scrollie is a free, ad-free scrolling feed of quotes, book ideas, facts and topic news, similar in spirit to Deepstash. It starts as an installable website (PWA) and may become an Android app later. It is for the owner and their friends, not a public launch.

No app code exists yet. This folder holds the plan and design.

## Read before you build

- `docs/product.md`: what the owner asked for
- `docs/plan.md`: build stages, proposed tools and data layout
- `docs/content-sources.md`: where content comes from and what each licence allows
- `docs/open-questions.md`: what is decided, and defaults for the rest
- `design/preview.html`: clickable design. Match its look and behaviour, but write the app fresh
- `data/topics.json`: the 19 topics with groups and card colours
- `data/sample-cards.json`: cards for development. Their facts and licences are unchecked

## Working with the owner

- They run Claude Code on a Linux computer, so give Linux commands and steps. They will use the app on an Android phone.
- They seem new to coding and often dictate, so read odd words by sound ("PWA" may arrive as "AP. WA").
- Explain in plain words. Give one setup step at a time, with the exact link and button name.
- Build one stage from `docs/plan.md` at a time, then give them something they can open on their phone.
- When they settle an open question, record it in `docs/open-questions.md`.
- They say GitHub and Firebase are already set up in Claude Code. Check that both work before relying on them, and help fix whichever doesn't.
- This folder may not be a git repository yet. If so, set one up and create a **private** GitHub repository named `scrollie`; the first message in `START-HERE.md` asks for this. If that name is taken, ask.
- Never change or deploy to an existing Firebase project until the owner confirms it is the one for Scrollie.
- Ask before anything that costs money, needs a payment card, makes the app or repository public, or deletes user data.

## Rules for the app

- People can browse without an account. An account syncs likes and folders. Magic: The Gathering cards must stay viewable before sign-in, because Wizards' fan content rules don't allow requiring an email signup to see that content.
- Every card shows its credit and a link to the original. News cards hold a title, a one-line summary in our own words, the source name and a link. Never copy the article.
- Do not import from a source until its terms are in `docs/content-sources.md`. Never copy posts from Deepstash or Goodreads.
- Weather and trail closure cards need a time, an official source and an expiry. Remove them when they expire.
- Never commit passwords or service account keys. Firebase security rules must limit each person's data to that person, and need tests.
- Design for a phone first, with light and dark themes, readable contrast and reduced-motion support.
- Keep to Firebase's free Spark plan unless the owner agrees otherwise. That rules out Cloud Functions.

## Commands

A React + TypeScript + Vite PWA. Node is managed with nvm on this machine —
if a fresh shell says `node: command not found`, run
`export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"` first.

- `npm install` — install dependencies (run once, or after pulling changes to package.json)
- `npm run dev` — local dev server with hot reload
- `npm run build` — typecheck (`tsc -b`) then build to `dist/`
- `npm run preview` — serve the built `dist/` locally, to sanity-check a production build
- `npm run deploy` — build, then deploy `dist/` to Firebase Hosting (project `scrollie-app`)
- `npm run test:rules` — run the Firestore security rules tests
  (`tests/firestore.rules.test.mjs`) against the Firestore emulator. Needs a
  JRE (17+ is enough for the emulator itself, but `firebase-tools` currently
  refuses to launch it below Java 25) — this machine doesn't have `java` on
  PATH by default, so also run
  `export PATH="$HOME/.local/jre/bin:$PATH"` first if it's missing. Always
  re-run this after editing `firestore.rules`, before deploying the rules.
- `npx firebase-tools@latest deploy --only firestore:rules --project scrollie-app`
  — deploy just the security rules (not bundled into `npm run deploy`,
  which only touches Hosting)

Live site: https://scrollie-app.web.app
