# Bonneville Energy Center · Live Plant

Interactive workshop game for **Risk-Driven Reliability: From Asset Risk to Schedule** (VisualK Reliability Day).
Simulated plant and data for workshop use.

## Views (add to the page URL)

| Hash | View |
|---|---|
| `#stage` | Game screen with facilitator drawer (button or `F`) |
| `#host` | Facilitator console with live monitor |
| `#show` | Presentation window for the projector |
| `#play` | Participant phone view |
| `#cards` | Table cards with one QR per crew |

## Sync

Outside Claude the page syncs every device through Firebase Realtime Database (REST and server-sent events, no SDK).
The database URL is set in `index.html` (`FB_URL`). All game data lives under `/bonneville`.

Database rules needed:

```json
{ "rules": { "bonneville": { ".read": true, ".write": true } } }
```

Set both to `false` after the event. "Reset game" in the facilitator console clears the registered players.

## Email summary

At the end of the game each participant can email themselves a summary (what the crew did, what they practiced, recommended next steps, and a button to request a meeting). The VisualK team is in copy and each contact is logged in a Google Sheet.

The page is static, so sending goes through a Google Apps Script web app: `apps-script/Code.gs`.

1. Go to https://script.google.com, **New project**, and replace the editor content with `apps-script/Code.gs`.
2. Review `VK_EMAIL` and, if you have one, set `BOOKING_URL` at the top.
3. Run the `setup` function once and accept the permissions. The log shows the link of the contact sheet.
4. Optional: run `sendSample` to receive a sample email.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the URL that ends in `/exec`.
6. Paste that URL in `index.html` as `MAIL_URL`.

While `MAIL_URL` is empty, the phone opens the participant's own mail app with the summary and the VisualK team in copy.

Limits in the script: one email per address every 10 minutes and 300 emails per day.
