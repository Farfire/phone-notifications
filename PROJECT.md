# Project: phone-notifications

## Goal

Send Fabian iPhone notifications that show the logo and name of the project they come from, instead of the Slack logo. Any of his projects can use it.

## Chosen approach

- [Bark](https://github.com/Finb/Bark) (free, open source, on the App Store) receives the notifications. It accepts a title, a text, a logo URL and a link for each message. No iPhone app of our own.
- ntfy was rejected: its documentation lists custom icons as Android only.
- A small Cloudflare Worker, `phone-notifications`, is the single sender. It holds the Bark device key and the list of projects with their logos.
- The logos are image files in this repository.

## Contract with other projects

`POST /send`, header `Authorization: Bearer <SEND_TOKEN>`, JSON body:

| Field | Required | Meaning |
|---|---|---|
| `project` | yes | Key in the project list, for example `birthday-reminder` or `anomalydino` |
| `title` | yes | Title of the notification |
| `body` | yes | Text of the notification |
| `url` | no | Page opened by a tap |

Answers: `200 {"ok":true}` only when Bark accepted the message; `400` bad input or unknown project; `401` bad token; `502` Bark refused or did not answer; `503` no Bark key set yet.

Other Cloudflare Workers call it through a service binding to `phone-notifications`. Changing this contract requires updating `birthday-reminder` too.

## Not in scope for now

Moving the existing Slack alerts here, message history, and other phones.
