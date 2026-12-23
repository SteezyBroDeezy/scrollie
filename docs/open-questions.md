# Decisions

## Settled by the owner, 22 December 2026

| Question | Answer |
| --- | --- |
| Name | Scrollie |
| Who it's for | The owner and their friends |
| Money | Free, no ads |
| GitHub and Firebase | The owner says Claude Code already has both. Confirm on the computer before relying on it |

## Settled by the owner, 22 December 2026 (corrected same day)

| Question | Answer |
| --- | --- |
| Where Claude Code runs | Their Linux computer (CLAUDE.md and START-HERE.md originally assumed Windows; both corrected) |

## Settled by the owner, 22 December 2026 (Firebase setup)

| Question | Answer |
| --- | --- |
| Which Firebase project? | A new one. The owner's Google account (joecarlhoward@gmail.com) already had 4 unrelated Firebase projects (Colorado-trails, KeyboardRiffs, mtg-card-search, MTG-Decklist-App) — none of those were touched. Project ID `scrollie` was already taken globally, so the new project is `scrollie-app` (display name "Scrollie"). Console: https://console.firebase.google.com/project/scrollie-app/overview |

## Settled by the owner, 23 December 2026 (stage 2, accounts)

| Question | Answer |
| --- | --- |
| users/{uid}/saves/{cardId} collection from docs/plan.md's proposed data layout | Skipped. Whether a card is "saved" is already fully answered by whether any folder's `items` array contains its id — a separate `saves` collection would just duplicate that with no present benefit. Folders live at `users/{uid}/folders/{folderId}` as planned; reactions at `users/{uid}/reactions/{cardId}`; name/mutedTopics/textSize directly on the `users/{uid}` doc |

## Still open

Use the default until the owner decides, then record the answer and date.

| Question | Default | Why it matters |
| --- | --- | --- |
| Can people browse before signing up? | Yes (implemented this way in stage 2: no tab or card is gated behind sign-in) | Magic: The Gathering cards can't sit behind an email signup under [Wizards' fan content policy](https://company.wizards.com/en/legal/fancontentpolicy). If the owner chooses sign-in first, leave Magic cards out or show them before sign-in |
| How are friends kept in and strangers out? | An unlisted link, which anyone who has it can open | Invite-only access is safer but takes more work, and it conflicts with the Magic rule above. This was supposed to be asked before stage 2 and wasn't — asking now. It doesn't block anything already built: the Hosting URL is unlisted either way, this only affects whether to add a real access gate later |
