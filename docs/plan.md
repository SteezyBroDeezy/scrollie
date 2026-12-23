# Build plan

Tools and data layout here are proposals, not owner decisions. Change them if there is a good reason, and say why.

## Stages

Finish and show each stage before starting the next.

### 1. Installable website

- Feed, topic picker, likes, folders and links, using `data/sample-cards.json`
- Everything saved on the device, with no account yet
- Installs from Chrome on Android with its own icon and opens full screen
- Previously loaded cards work offline

**Done when** the owner has opened it on their phone from a web link, installed it, and found their likes and folders still there after closing it.

Before starting, confirm GitHub and Firebase both work in Claude Code. The owner says they are set up. The web link needs a Firebase project they have confirmed.

### 2. Accounts

- Email sign-up, sign-in, sign-out and password reset by email
- Settings for name, email, password and deleting the account and its data
- Likes and folders made before sign-up move into the new account

**Done when** folders appear on a second device after sign-in, a reset email works, and tests show one person cannot read another's data.

### 3. Real content

- One converter per source, each producing the same card format
- Start with a few hundred hand-checked cards from Wikiquote, Project Gutenberg and one museum, then add topic news
- A scheduled job adds new items, removes repeats and drops anything without a clear licence
- Expired weather and closure cards disappear

**Done when** new cards arrive daily without help, and one broken source does not stop the others.

### 4. Android app

Optional. The installed website may be enough for a small group.

- Wrap the same website as a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)
- Google Play costs [US$25 once](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). New personal accounts must run a closed test with [at least 12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) first

## Proposed tools

| Part | Choice | Why |
| --- | --- | --- |
| App | React, TypeScript and Vite, with a PWA plugin | Common, well documented, builds to plain files |
| Sign-in | Firebase Authentication | The owner asked for Firebase |
| Database | Cloud Firestore | Has a free allowance and works offline |
| Web address | Firebase Hosting | Free address, same account |
| Content job | GitHub Actions on a schedule | Avoids Cloud Functions, which need Firebase's paid plan |

## Proposed data layout

- `cards/{cardId}`: type, title, text, image and image credit, creator, topics, source name and link, licence, access (free, may need subscription, unknown), original ID, published time, expiry time. Everyone can read; only the content job can write.
- `users/{uid}`: name, dropped topics, text size
- `users/{uid}/reactions/{cardId}`: like or dislike, and when
- `users/{uid}/folders/{folderId}`: name and order
- `users/{uid}/saves/{cardId}`: folder IDs, plus a copy of the card so it still opens if the original is removed

## How the feed learns

Use simple scoring, with no AI service. A like or save raises that topic and gives a smaller lift to its group. A dislike lowers them. Avoid the same topic twice in a row, and keep about one card in five random. `taste()` and `rank()` in `design/preview.html` show the idea.

## Limits to design around

- Firebase's free plan allows [50,000 database reads and 20,000 writes a day](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans). Load cards in batches and cache them.
- Password reset emails are capped at [150 a day](https://firebase.google.com/docs/auth/limits) on the free plan.
- Scheduled GitHub jobs can run late, and private repositories have a monthly allowance of free minutes. Check the current amount before choosing how often to run.
- Weather needs updating every few minutes, which does not suit that scheduler. Try fetching active alerts in the app straight from the National Weather Service, and confirm the service allows browser requests.
