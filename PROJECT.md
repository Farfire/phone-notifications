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
| `project` | yes | Project name or key, for example `birthday-reminder`. Without a logo of its own, it gets the yellow bell |
| `title` | no | Title of the notification. Default: the project name |
| `body` | yes | Text of the notification, cut after 300 characters; the iPhone shows about four lines, the rest after a long press |
| `url` | no | Opened by a tap: a web page, or `whatsapp://` for the WhatsApp app |
| `id` | no | 1 to 64 letters, digits, `-` or `_`. Lets you delete the notification later; sending the same `id` again replaces it |

To delete a notification, send `{"id": "...", "delete": true}`. The iPhone needs Background App Refresh turned on for Bark, and [recent iOS versions often wait until Bark is opened](https://github.com/Finb/Bark/issues/297). So also send `project` and `body` (both or neither): the notification is first replaced, without sound, by that closing text.

Answers: `200 {"ok":true}` only when Bark accepted the message; `400` bad input; `401` bad token; `502` Bark refused or did not answer; `503` no Bark key set yet.

Other Cloudflare Workers call it through a service binding to `phone-notifications`. Changing this contract requires updating `birthday-reminder` too.

## Not in scope for now

Message history, and other phones.
