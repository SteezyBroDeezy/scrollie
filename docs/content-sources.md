# Content sources

Research from 22 and 23 December 2026, for a free app with no ads. Only the services under "Live test results" were test-called, so check the others respond before building on them.

Many topic feeds are marked "not checked" for reuse. Show those as link cards only: title, our own one-line summary, source name and link.

There is enough free content to fill the feed without paying for any of it. Start with six sources: Wikiquote, Project Gutenberg, PoetryDB, two art museums, Wikipedia and NASA. Then add news by topic, from science to Magic to Rocky Mountain weather. Save cards in the app’s own database, and show the credit, licence and a link to the original on every card.

Facts below come from the linked pages. Five services were also tested live on December 23, 2026. This is not legal advice.

Scrollie is free, has no ads, and is for one person and friends. That opens up non-commercial sources such as xkcd and the Hechinger Report. Credit, share-alike and storage rules still apply. If Scrollie ever earns money, those sources need another look.

## Starting mix

The shares are a suggested starting point, to be adjusted by likes and dislikes.

| Source | Cards it gives | Share of feed | Can it be stored and used commercially? | Limits |
| --- | --- | --- | --- | --- |
| Wikiquote | Famous quotes | 25% | Wikimedia text is reusable [with credit and share-alike](https://enterprise.wikimedia.com/wikimedia-api-rate-limits/). Quotes from modern authors can still be copyrighted, so begin with older ones | [200 requests a minute](https://enterprise.wikimedia.com/wikimedia-api-rate-limits/) if the app identifies itself, 10 if not |
| Project Gutenberg | Passages from classic books | 20% | [Yes for most books](https://gutenberg.org/policy/permission.html), which are public domain in the US. A few thousand are not. Selling under the Gutenberg name needs a licence | [No scraping](https://www.gutenberg.org/policy/robot_access). Use the catalogue download |
| Wikipedia | Interesting facts, history, people | 20% | Yes, with credit and share-alike | Same as Wikiquote |
| Art Institute of Chicago and Cleveland Museum of Art | Art with a short story | 15% | Yes for works marked public domain or CC0. Chicago’s descriptions [need credit](https://api.artic.edu/docs) | Chicago: 60 requests a minute. Cleveland: [none stated](https://openaccess-api.clevelandart.org) |
| PoetryDB | Short poems | 10% | Yes, [with credit](https://raw.githubusercontent.com/thundercomb/poetrydb/master/README.md) | None stated |
| NASA | Space pictures with an explanation | 10% | [Generally yes](https://www.nasa.gov/multimedia/guidelines/index.html). Skip pictures that name another copyright holder, and never imply NASA’s endorsement | [1,000 requests an hour](https://api.nasa.gov/assets/html/authentication.html) with a free key |

Cleveland is a good find: its records have a [“did you know” field](https://openaccess-api.clevelandart.org), a ready-made short fact, though it is empty for some works.

## News and topic sources

Every requested topic has at least one usable source, and each one supplies a direct link to the full item. “Not checked” means the feed was read but the publisher’s reuse terms or article access were not.

| Topic | Best sources | Is the full page free to read? | What the card can hold |
| --- | --- | --- | --- |
| Science news | [Phys.org](https://phys.org/feeds/), [Futurity](https://www.futurity.org/about/) | Not checked article by article | Phys.org: feed text unchanged, with credit, commercial use allowed. Futurity: Creative Commons with credit; confirm commercial use |
| Science studies | [arXiv](https://info.arxiv.org/help/api/tou.html), [PLOS](https://journals.plos.org/plosone/s/content-license) | Yes, both are open access | arXiv: title and summary details are CC0, so link to the paper. PLOS: text reusable commercially with credit |
| Animal studies and wildlife | [Mongabay](https://news.mongabay.com/copyright/creative-commons/), plus animal topics from PLOS and Phys.org | Mongabay forbids republishing behind a paywall. Its own pages were not checked | Mongabay: no edits, ads allowed beside it, never sold separately. Photos need separate permission |
| Education studies | [ERIC](https://eric.ed.gov/?q=education), [Hechinger Report](https://hechingerreport.org/use-our-stories/) | ERIC: varies, because many records point to outside publishers | ERIC lists 2026 studies, though its funding [was cut in 2025](https://www.governing.com/policy/major-education-resource-set-to-shut-down-this-week). Hechinger: non-commercial reuse is allowed with credit and almost no edits, but photos need permission |
| Nerdy stuff | [Hacker News](https://github.com/HackerNews/API) | Mixed, because it links to other sites | Title and link. No key and no rate limit |
| Magic: The Gathering cards | [Scryfall](https://scryfall.com/docs/api) | Yes | Card details and unaltered images with the artist’s name. Must be viewable without giving an email address, so show these cards before sign-in. Include [Wizards’ unofficial fan content notice](https://company.wizards.com/en/legal/fancontentpolicy) |
| Magic: The Gathering news | [MTGGoldfish](https://www.mtggoldfish.com/feed), [EDHREC](https://edhrec.com/articles/feed/) | Not checked | Title, link and own one-line summary. Both feeds had posts from the past week |
| Electronic music | [EDM.com](https://edm.com/.rss/full/), [Mixmag](https://mixmag.net/rss-category/news), [ListenBrainz new releases](https://listenbrainz.readthedocs.io/en/latest/users/api/misc.html) | Not checked | Title, link and own one-line summary. Both news feeds had posts from the past few days. ListenBrainz has no genre filter |
| Backpacking and hiking | [The Trek](https://thetrek.co/feed), [National Park Service](https://www.nps.gov/subjects/digital/nps-data-api.htm) | Park Service: yes. The Trek: not checked | Park alerts, articles and news releases with a free key. The Trek: title and link |
| Rocky Mountain weather | [National Weather Service](https://weather.gov/documentation/services-web-api) | Yes | Free for any purpose. Active alerts can be requested by state: CO, WY, MT, ID, UT and NM |

**Weather needs faster updates.** Check alerts every few minutes, remove them when they expire, and always link to the official alert. The feed should not be anyone’s only safety warning.

**ScienceDaily is awkward.** It covers animals and education well, but [its terms](https://www.sciencedaily.com/terms.htm) forbid ads beside the feed, saving it in a database, or keeping more than about 40 items without permission. **EurekAlert** also [needs written permission](https://www.eurekalert.org/terms).

**Avalanche news:** Colorado’s center [does not allow reproduction without permission](https://avalanche.state.co.us/terms-use), so link to it. Utah’s center [offers a forecast feed](https://utahavalanchecenter.org/docs/api/forecast), but its page gives no reuse licence.

## Disc golf, music making, Colorado and travel

These work best as link cards: title, own one-line summary, and a button to the original. All of them link to the full item. Reuse terms were not checked unless noted.

| Topic | Best sources | Newest item seen | Is the full page free to read? |
| --- | --- | --- | --- |
| Disc golf | [PDGA](https://pdga.com/frontpage/feed) | Dec 21, 2026 | Not checked. [Ultiworld Disc Golf](https://discgolf.ultiworld.com/category/news/page/7/) keeps some articles for subscribers |
| Music production | [Bedroom Producers Blog](https://bedroomproducersblog.com/feed/) | Dec 22, 2026 | Not checked. Strong on free plugins and samples |
| Ableton | [Ableton’s own blog](https://www.ableton.com/en/blog/feeds/latest/) | Dec 3, 2026 | Not checked. The feed has titles only, no summaries |
| Vital and VST plugins | [KVR Audio](https://www.kvraudio.com/rss/kvr_news_top.rss), [Synth Anatomy](https://synthanatomy.com/tag/vital) | Dec 22, 2026 | Not checked. News about Vital itself is rare: Synth Anatomy shows one post since 2020. Sound-design tutorials would fill the gap |
| Colorado news and mountains | [The Colorado Sun outdoors](https://coloradosun.com/category/news/outdoors/) | Mar 27, 2026 in an older saved copy | Yes, it [says it has no paywall](https://coloradosun.com/about-us) |
| New Colorado trails and parks | [Colorado Parks and Wildlife](https://cpw.state.co.us/news), [Colorado Outdoors magazine](https://coloradooutdoorsmag.com/2026/08/17/nine-miles-of-new-trails-at-fishers-peak-state-park/) | Dec 17, 2026 | No paywall seen. No feed found, so this needs a custom reader or permission |
| Colorado destinations | [Uncover Colorado](https://www.uncovercolorado.com/feed/) | Nov 24, 2026 | Not checked. Mostly guides, not news |
| US destinations | [Recreation.gov](https://recreation.gov/use-our-data), [Smithsonian magazine travel](https://www.smithsonianmag.com/rss/travel/) | Smithsonian: Dec 2, 2026 | Recreation.gov data is free, with credit requested. Smithsonian magazine: not checked |
| Hidden gems | [Wikivoyage](https://en.wikipedia.org/wiki/Wikivoyage), [Atlas Obscura](https://atlasobscura.com/things-to-do/united-states) | Not dated | Wikivoyage: yes, and its text can be shown with credit and share-alike. Atlas Obscura: link only, because its terms could not be opened |

[COTREX](https://trails.colorado.gov/about), the state trail map, aims to cover every Colorado trail. Its page does not list newly added trails or offer a data download.

## Links to the full article

Every card gets a “Learn more” button that opens the original page.

- **Snippet cards:** quotes, poems, facts and open-licence text show the full snippet, then link to its source page.
- **Link cards:** news shows a title, one line and the site’s name. The full story opens on the publisher’s site.
- **Access label:** each card is marked free, may need a subscription, or unknown, so nobody is surprised by a paywall.

The starting-mix sources all have source pages that are free to read: Wikiquote, Project Gutenberg, Wikipedia, the museums, PoetryDB and NASA.

## Fun sources to add next

| Source | Cards it gives | What to know |
| --- | --- | --- |
| [Open Trivia Database](https://opentdb.com/api_config.php) | Tap-to-reveal quiz cards | Free, no key. Credit and share-alike. 50 questions per request, one request every 5 seconds |
| [Public Domain Review](https://publicdomainreview.org/reusing-material/) | Strange and forgotten history | Most text is share-alike with credit. Check the note on each essay, and never put it behind a paywall |
| [Library of Congress free-to-use set](https://data.labs.loc.gov/free-to-use/) | Vintage posters and photos | 2,610 images cleared for public use, in one download |
| [Smithsonian Open Access](https://www.si.edu/termsofuse) | Objects, animals, inventions | CC0 items can be used commercially. Other items cannot without permission. Needs a free key |
| [Met Museum](https://metmuseum.github.io) | More art | Free, no key, commercial use allowed for its open data. Use the new search address, because the old one was due to end on October 1, 2026 |
| [Our World in Data](https://ourworldindata.org/faqs) | One surprising chart | Its charts are reusable with credit. Data from other providers has its own terms |
| [Global Voices](https://globalvoices.org/about/global-voices-attribution-policy/) | Stories from around the world | Text can be reused commercially with credit. Photos may not be |
| [iNaturalist](https://inaturalist.org/pages/developers) | Animals and plants | Licences vary by photo, so take only CC0 and CC BY ones. Stay under 60 requests a minute |

## Sources to link to, not copy

These cards show a title, one line written for the app, and a button to the original.

- **The Conversation:** expert articles. [Its rules](https://theconversation.com/republishing-guidelines) allow the opening lines with a “read the full article” link, but not editing or republishing everything.
- **SAPIENS:** human stories from anthropology. [Same idea](https://www.sapiens.org/republish/): single stories only, no edits, and images are not included.
- **Podcasts:** use [Podcast Index](https://github.com/Podcastindex-org/legal/blob/main/TermsOfService.md) to find shows. Each show still owns its content. [Listen Notes](https://www.listennotes.com/api/terms) forbids storing most of its data.
- **YouTube:** embed the normal player. [The rules](https://developers.google.com/youtube/terms/developer-policies) forbid background play and blocking ads, and limit how long video data can be stored.
- **Blogs and news feeds:** a public feed is not permission to copy. Check each site’s terms before adding it.

## Sources to skip or handle carefully

- **ZenQuotes:** easy to use, but [its terms](https://docs.zenquotes.io/terms-and-conditions/) limit material to personal, non-commercial use. Sharing with friends may stretch “personal”, so ask them first. Wikiquote covers the same need.
- **xkcd:** [non-commercial only](https://xkcd.com/license.html). It fits Scrollie as a free app, with credit and a link back to the comic.
- **Open Library:** useful for book details, but it asks apps [not to use it as a high-traffic backend](https://openlibrary.org/developers/api). Take its monthly download instead.
- **NASA picture of the day:** it [moved in 2026](https://raw.githubusercontent.com/nasa/apod-api/master/README.md). Use the new address, because older tutorials point to the old one.
- **Deepstash and Goodreads:** do not copy their posts or quote lists. Their terms were not reviewed.

## One card format

Every source is turned into the same card, so the feed, likes and folders work the same way for all of them.

| Field | Example |
| --- | --- |
| Type | quote, passage, poem, fact, art, space, quiz, link |
| Title | On facing the morning |
| Text | Up to about 60 words |
| Image | Optional, with its own credit |
| Creator and work | Marcus Aurelius, Meditations |
| Topics | philosophy, mornings |
| Source name and link | Wikiquote, with the page address for the “Learn more” button |
| Licence | CC BY-SA, CC BY, CC0 or public domain |
| Original ID | Stops the same item appearing twice |

## How it comes together

1. A small job asks each source for new items: once a day for quotes and books, hourly for news, every few minutes for weather.
2. A separate converter for each source turns them into the card format.
3. The job drops duplicates, items with no clear licence, and text that is too long.
4. It adds topics and saves the cards in the app’s database.
5. The app reads only from that database, so one broken source never breaks the feed.
6. Likes and dislikes raise or lower the topics a person sees. Keep about one card in five random, so new ideas still get in.

Begin with a few hundred hand-checked cards from Wikiquote, Gutenberg and one museum. That is enough to test whether the feed is fun before automating the rest.

## Still to confirm

- Whether ZenQuotes accepts use in an app shared with friends, if its quotes are wanted.
- Reuse terms for each news site and blog marked “not checked”, before its feed is switched on.

## Live test results

| Service | Result on December 23, 2026 |
| --- | --- |
| Wikiquote | Working |
| PoetryDB | Working. Some poems run past 1,000 lines, so filter by length |
| ZenQuotes | Working, but ask about its personal-use terms first |
| NASA picture of the day, old address | Failed with an error. Use the new address, which was not tested |
| Quotable | Failed: its security certificate has expired. Do not use it |

Wikiquote’s [own copyright page](https://en.wikiquote.org/wiki/Wikiquote:Copyrights) says much of its content comes from copyrighted works used under US fair use. It warns that commercial use counts against fair use. That is why the starting mix favours older, public domain authors.
