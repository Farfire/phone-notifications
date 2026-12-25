# History

## Index
| # | What | Date | Result | Status | Report |
|---|---|---|---|---|---|
| 1 | First version | 2026-12-25 | Live; the logo and title were confirmed on the iPhone | Done | [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9) |
| 2 | One logo per project, replaces Slack | 2026-12-25 | 13 projects plus a bell for the others; all personal alerts switched | Done | [PROJECT.md](PROJECT.md) |

## Log
- **2026-12-25 20:28** | Created the public repository and settled the goal and approach. Next step: build and deploy the first version. [PROJECT.md](PROJECT.md)
- **2026-12-25 20:31** | Built and deployed the first version: the Worker, two original logos, `bin/notify`, README. Live: 401 without a token, 400 for bad input and an unknown project, 503 while no Bark key is set, both logos load. With a fake Bark server, the title, text, logo address and link arrive as sent (7 of 7 tests). Bark shows logos in a circle, so logos keep clear of the corners. Next step: set `BARK_KEY` and send one real notification. [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9)
- **2026-12-25 21:55** | Every personal alert now goes through here instead of Slack. The project name is the default title, texts are cut at 140 characters, and a project without a logo gets a bell. `bin/notify` now takes `<project> <text> [url]`. 9 of 9 tests pass; six test notifications accepted by Bark. [PROJECT.md](PROJECT.md)
- **2026-12-25 22:11** | A tap can now open WhatsApp (`url: "whatsapp://"`), used by the housing alerts. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 22:21** | Texts are now cut at 300 characters instead of 140, so housing alerts can name the person, the groups and what is unclear. The iPhone shows about four lines, the rest after a long press. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 23:17** | Gave every project a clearly different background color (yellow for SIA, green for AnomalyDINO, blue for Beacon, brown for NYC Housing) and added logos for Job Master and Phone Notifications. Changed logos have new file names, because the iPhone keeps old ones. Live; 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 23:56** | New logos: one blue card for SIA and a skyscraper with aligned windows for NYC Housing. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
