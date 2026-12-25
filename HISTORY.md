# History

## Index
| # | What | Date | Result | Status | Report |
|---|---|---|---|---|---|
| 1 | First version | 2026-12-25 | Live and tested against a fake Bark server; not yet tried on an iPhone | In progress, waiting for the Bark key | [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9) |

## Log
- **2026-12-25 20:28** | Created the public repository and settled the goal and approach. Next step: build and deploy the first version. [PROJECT.md](PROJECT.md)
- **2026-12-25 20:31** | Built and deployed the first version: the Worker, two original logos, `bin/notify`, README. Live: 401 without a token, 400 for bad input and an unknown project, 503 while no Bark key is set, both logos load. With a fake Bark server, the title, text, logo address and link arrive as sent (7 of 7 tests). Bark shows logos in a circle, so logos keep clear of the corners. Next step: set `BARK_KEY` and send one real notification. [Commit 2a101a9](https://github.com/Farfire/phone-notifications/commit/2a101a9)
