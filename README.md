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
