# Start here

This folder has everything Claude Code needs to begin building Scrollie. These steps are for your Linux computer.

## 1. Unzip the folder

1. Download `scrollie.zip` on your computer.
2. In your file manager, right-click it and choose **Extract Here** (or similar — the exact wording depends on your file manager). If you'd rather use a terminal, open one and run `unzip scrollie.zip`.
3. Move the new `scrollie` folder somewhere you'll keep it, such as your home folder or a Projects folder.

## 2. Open it in Claude Code

**In the Claude desktop app:** open **Code** and start a new session. Open the folder menu by the message box, choose **Open a folder**, and pick `scrollie`. If you see a **Runs on** menu, set it to **Local**.

**In a terminal instead:** open a terminal, run `cd` followed by the path to the `scrollie` folder, then type `claude` and press Enter.

You're in the right folder if you can see `CLAUDE.md` in it. Claude Code reads that file by itself, so you don't need to explain the project again.

## 3. First message to paste

> Read CLAUDE.md and the docs folder. First check that GitHub and Firebase are working here, and help me fix whichever isn't. Then save this folder to a new private GitHub repository called scrollie. Next, build stage 1 from docs/plan.md: the installable website with the sample cards, matching design/preview.html. Ask me which Firebase project to use before you put anything online, then help me open the app on my phone.

## 4. Later messages

Send each one after you've tried the stage before it.

**Accounts**

> Build stage 2 from docs/plan.md: accounts. Tell me exactly what to turn on in Firebase, one step at a time.

**Real content**

> Build stage 3 from docs/plan.md: real content. Test which sources in docs/content-sources.md respond today, check the reuse terms marked "not checked", and show me the list before importing anything.

**Android**

> Build stage 4 from docs/plan.md: the Android app. Tell me the costs and steps before we start.

## Keep safe

- Never paste a password into a chat. If Claude Code needs a secret key, ask it where to store it safely.
- Firebase's free plan doesn't need a payment card. If a screen asks for one, stop and ask Claude Code first.

## What's in the folder

| File | What it is |
| --- | --- |
| `CLAUDE.md` | Instructions Claude Code reads every time |
| `docs/product.md` | Everything you asked for |
| `docs/plan.md` | The build, in four stages |
| `docs/content-sources.md` | Where cards can come from, and the rules |
| `docs/open-questions.md` | What you've decided, and what's left |
| `design/preview.html` | The clickable preview |
| `data/` | Topics, colours and sample cards |
