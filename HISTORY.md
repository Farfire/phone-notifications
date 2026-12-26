# History

## Index
| # | What | Date | Result | Status | Report |
|---|---|---|---|---|---|
| 1 | First version | 2026-12-25 | Live; the logo and title were confirmed on the iPhone | Done | [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9) |
| 2 | One logo per project, replaces Slack | 2026-12-25 | 13 projects plus a bell for the others; all personal alerts switched | Done | [PROJECT.md](PROJECT.md) |
| 3 | Remove a notification after sending it | 2026-12-26 | The iPhone did not remove it (likely a known Bark and iOS bug); it now first turns into a quiet closing text | Done, closing text confirmed on the iPhone | [PROJECT.md](PROJECT.md) |
| 4 | A clearly different background for every logo | 2026-12-26 | 6 logos changed; closest pair went from 3.9 to 13.1, checked by a test | Done | [Test](worker.test.js) |

## Log
- **2026-12-25 20:28** | Created the public repository and settled the goal and approach. Next step: build and deploy the first version. [PROJECT.md](PROJECT.md)
- **2026-12-25 20:31** | Built and deployed the first version: the Worker, two original logos, `bin/notify`, README. Live: 401 without a token, 400 for bad input and an unknown project, 503 while no Bark key is set, both logos load. With a fake Bark server, the title, text, logo address and link arrive as sent (7 of 7 tests). Bark shows logos in a circle, so logos keep clear of the corners. Next step: set `BARK_KEY` and send one real notification. [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9)
- **2026-12-25 21:55** | Every personal alert now goes through here instead of Slack. The project name is the default title, texts are cut at 140 characters, and a project without a logo gets a bell. `bin/notify` now takes `<project> <text> [url]`. 9 of 9 tests pass; six test notifications accepted by Bark. [PROJECT.md](PROJECT.md)
- **2026-12-25 22:11** | A tap can now open WhatsApp (`url: "whatsapp://"`), used by the housing alerts. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 22:21** | Texts are now cut at 300 characters instead of 140, so housing alerts can name the person, the groups and what is unclear. The iPhone shows about four lines, the rest after a long press. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 23:17** | Gave every project a clearly different background color (yellow for SIA, green for AnomalyDINO, blue for Beacon, brown for NYC Housing) and added logos for Job Master and Phone Notifications. Changed logos have new file names, because the iPhone keeps old ones. Live; 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-25 23:56** | New logos: one blue card for SIA and a skyscraper with aligned windows for NYC Housing. 10 of 10 tests pass. [PROJECT.md](PROJECT.md)
- **2026-12-26 01:28** | Notifications can carry an `id` and be removed with it (`bin/notify --delete <id>`). The phone-alert skill's `ask.sh` now removes a question once it is answered. 11 of 11 tests pass, deployed, Bark accepted a real send and removal. Next step: confirm on the iPhone that it disappears (needs Background App Refresh for Bark). [PROJECT.md](PROJECT.md)
- **2026-12-26 09:40** | Six logos got a new background (bell, phone, MacBook, HubIA, Job Master, Birthdays), because the bell had the blue of the Beacon moon. A test now refuses two backgrounds closer than 13 (OKLab distance times 100). The removal test failed on the iPhone: Bark's author [reproduced this on iOS 26.4.1](https://github.com/Finb/Bark/issues/297), where the silent removal waits until Bark is opened. A removal can now first replace the notification with a quiet closing text. 13 of 13 tests pass, deployed. Next step: confirm the closing text on the iPhone. [PROJECT.md](PROJECT.md)
- **2026-12-26 09:42** | The phone drawing is replaced by a golden ringing bell on black, because Fabian prefers a bell. It is the default among four ideas until he picks one. 13 of 13 tests pass, deployed. [Logo](art/phone-notifications.svg)
- **2026-12-26 09:58** | Removed both bells at Fabian's request: 14 logos remain, and a project without its own logo shows the Orca logo with its own name as title. 13 of 13 tests pass, deployed. [Projects](projects.js)
- **2026-12-26 10:02** | The bell is back at Fabian's request, for everything outside the known projects: yellow, ringing, on black. SIA moved from yellow to a card with a red alert on mint. Both are defaults until he picks from 8 proposals each. 13 of 13 tests pass, deployed. [Bell](art/general.svg), [SIA](art/sia-fraud-detection.svg)
- **2026-12-26 10:09** | Fabian chose the tilted yellow bell on black. SIA is now a navy card with a red alert on sand, the default among 8 more professional cards until he picks. 13 of 13 tests pass, deployed. [Bell](art/general.svg), [SIA](art/sia-fraud-detection.svg)
- **2026-12-26 10:48** | Added the Colab Credits project, a white gauge on olive. 13 of 13 tests pass, deployed. [Logo](art/colab-credits.svg)
- **2026-12-26 11:06** | Fabian chose the SIA logo: a white card with a navy shield on emerald. 13 of 13 tests pass, deployed. [SIA](art/sia-fraud-detection.svg)
- **2026-12-26 11:12** | Fabian confirmed the closing text on his iPhone: the test and last night's question both changed to their closing text. Neither vanished by itself, as expected from the iOS limit above. No code change. [PROJECT.md](PROJECT.md)
