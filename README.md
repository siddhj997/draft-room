# Draft Room

Two-player live auction game with fictional credits only. No real money, prizes or purchases.

## GitHub Pages (no separate hosting account)

1. In this repository, open Settings → Pages. On GitHub Free, Pages requires a public repository; review the source and commit history before changing visibility. Eligible paid plans can publish from a private repository.
2. Under Build and deployment, choose Deploy from a branch, then main and /docs. Save.
3. When Pages shows the site is live, open the published link (normally https://siddhj997.github.io/draft-room/). Create a room and send its code or invite URL to your friend.

Both browsers must stay open. No account is needed to play. GitHub Pages hosts the static files; PeerJS Cloud provides connection signaling and WebRTC carries game messages between browsers. Some networks block direct peer connections; no dedicated TURN relay or uptime guarantee is provided. Reloading or closing either tab can end the game. The host browser is authoritative. Built-in scores are visible in the public JavaScript source, and custom ratings are entered by the host. The UI conceals them until the finale; the SHA-256 commitment verifies the disclosed deck, not objective fairness or protection from a malicious host. Use only display names, and share codes privately.

The original server version remains available: `npm start` or `npm test` (Node.js 20+). It can also be hosted independently. That version keeps the built-in scores server-side, unlike the Pages edition.

Rules: each player has 20 credits, ten items are revealed one at a time, high bid wins, both passing with no bid triggers a random coin flip, remaining picks go free to the other player once a roster reaches five. All five ratings are weighted equally. Six built-in categories and custom categories are supported.

## Connection troubleshooting

If room negotiation fails, both players should refresh the deployed site and create a new room. The browser now tries direct connectivity and the published PeerJS TURN relay, then retries using relay-only ICE. The free relay is not guaranteed to be available, and TCP support depends on the relay server. Try a permitted different network or another current browser. For a reliable connection independent of WebRTC, use the original Node server with an HTTPS host. No private TURN credentials are included in this repository.
