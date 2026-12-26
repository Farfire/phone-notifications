<img src="logo.png" width="80" alt="Phone Notifications logo">

# Phone Notifications

Send yourself iPhone notifications that carry the logo and title of the project they come from.

<img src="public/logos/anomalydino-2.png" width="64" alt="Green dinosaur logo"> <img src="public/logos/birthday-reminder-2.png" width="64" alt="Birthday cake logo">

The notifications arrive in [Bark](https://github.com/Finb/Bark), a free and open source iPhone app. This repository is the small Cloudflare Worker in front of it: it keeps your Bark key secret, knows the logo of each project, and gives all your scripts one address to call. It runs on the free Cloudflare plan.

## Setup (about five minutes)

You need an iPhone, a free Cloudflare account and Node.js 22 or newer. The `notify` command also needs `jq`, which recent versions of macOS include.

1. Install [Bark from the App Store](https://apps.apple.com/app/bark-custom-notifications/id1403753865), open it and allow notifications. It shows a test address such as `https://api.day.app/AbCd1234/...`. The part after `api.day.app/` is your key.
2. Clone this repository and run `npx wrangler deploy` in it. Log in when asked. It prints the address of your Worker.
3. Put that address in `PUBLIC_URL` in `wrangler.jsonc`, then run `npx wrangler deploy` again. The iPhone downloads the logos from there.
4. Create the token your scripts will use, and give both secrets to the Worker:

   ```bash
   mkdir -p ~/.config/phone-notifications
   (umask 077; printf 'NOTIFY_URL=%s\nSEND_TOKEN=%s\n' 'https://YOUR-WORKER-ADDRESS' "$(openssl rand -hex 32)" > ~/.config/phone-notifications/env)
   (source ~/.config/phone-notifications/env; printf %s "$SEND_TOKEN" | npx wrangler secret put SEND_TOKEN)
   npx wrangler secret put BARK_KEY   # paste the key from step 1
   ```

5. Send one:

   ```bash
   bin/notify anomalydino "Training finished" "https://example.com"
   ```

A new secret can take a few seconds to reach every Cloudflare server. If you get `Bad token` right after step 4, try again.

## Add a project and its logo

1. Save a square PNG of about 512 x 512 pixels in `public/logos/`. iOS crops it to a circle and shows it at about 40 pixels, so use a few big shapes and keep them away from the corners. Save its drawing as `art/my-project.svg`, with the background as the first `<rect>`: `npm test` refuses a background too close to another logo's.
2. Add a line to `projects.js`:

   ```js
   'my-project': { name: 'My project', logo: 'my-project.png' },
   ```

   `name` is the title of the notifications, and the group they are filed under in Bark. A project that is not in the list still works, with a bell as its logo.
3. Run `npm test`, then `npx wrangler deploy`.

To change a logo later, give the new file a new name (`my-project-2.png`). The iPhone downloads each address only once.

The logos here were drawn as SVG files in `art/`. After an edit, `rsvg-convert -w 512 -h 512 art/NAME.svg -o public/logos/NAME.png` makes the PNG.

## Call it without the command

Send `POST /send` with the header `Authorization: Bearer <SEND_TOKEN>` and a JSON body:

```json
{ "project": "my-project", "body": "50% done, ETA 20:30", "url": "https://example.com" }
```

`url` is optional and must start with `http://` or `https://`, or be `whatsapp://` to open WhatsApp. The answer is `200` once Bark has accepted the message. The error codes are listed in [PROJECT.md](PROJECT.md). Another Worker on the same Cloudflare account can call it through a service binding to `phone-notifications`.

Add an `id` to remove the notification later with `{ "id": "the-same-id", "delete": true }`, or `bin/notify --delete the-same-id`. iOS must allow Background App Refresh for Bark, and recent versions often [wait until you open Bark](https://github.com/Finb/Bark/issues/297). To close it right away, add a closing text that quietly replaces it: `bin/notify --delete the-same-id my-project "✅ Answered"`.

## Tests

`npm test` checks the request handling against a fake Bark server. It sends nothing to your phone.
