# Draft Room

A two-player live auction game using **fictional credits only**, with no real money, prizes, transactions or accounts in the game. Both players receive 20 credits, ten items are revealed one at a time, and each player ends with five items.

## Play on your own computer

1. Install Node.js 20 or newer (https://nodejs.org/).
2. Extract the ZIP. Open Terminal in the `draft-room` folder (on a Mac, type `cd ` and drag the folder into Terminal, then press Return).
3. Run `npm start`.
4. Open `http://localhost:3000` in a browser. For a local two-player test, open an independent private/incognito window for the second player. The host creates a room and the second player enters its six-character code. Keep the terminal running.

No npm dependencies or API keys are required. Press Control-C in Terminal to stop the server.

## Play remotely with your friend

This app needs a server, not just a static HTML hosting service. You can deploy it to a Node-capable host, such as Render, using a Git repository. Check the provider's current terms, age requirements and free-tier limits; use a parent/guardian's help if required. The app itself never requires payments or personal details beyond display names.

Example with Render:

1. Create a GitHub repository containing the **contents** of `draft-room` (package.json, server.js, pools.js, public folder, etc.). Do not upload just the ZIP.
2. On Render, create a Web Service connected to that repository. Choose Node as the runtime. Use `npm install` as the build command and `npm start` as the start command. Select the free instance if available and suitable.
3. Deploy. Open the generated HTTPS website address, create a room, and send your friend the invite link or the six-character room code. Both must use the same deployed website.

Official instructions: https://render.com/docs/deploy-node-express-app and https://render.com/docs/free . The app uses the host's PORT environment variable automatically.

## Rules

- Raise the visible high bid by at least one whole credit, or pass. Only the winner pays. If a player cannot outbid the current bid, the leading player wins immediately.
- Passing is final for that item. If both pass without a bid, a cryptographically random coin flip assigns the item for zero credits. If one passes with no bid, the other may bid or pass as well.
- When either player has five items, each remaining reveal is assigned to the other player for free. Click next to reveal each item.
- Scores are fixed at room creation, hidden from both player browsers until the finale, and equally weighted across five categories. Credit balances do not count toward judging.
- Each room receives a random ten-item deck, drawn without replacement. The SHA-256 commitment is available from the lobby. At the end, the exact original payload can be downloaded and its hash checked in the browser (HTTPS or localhost). The built-in ratings are subjective, not an AI or external rating service. The server owner can inspect the source data; the commitment proves the selected deck and scores weren't changed after commitment, not that scores are objectively fair.

## Categories

Six built-in categories, each with 16 items: movies, video games, dream properties, vacation destinations, vacation activities and iconic songs. A custom category supports 10–50 items with five scores per item. The host supplies custom scores, so use a neutral third party if you want both players to be equally unaware of those scores. The app does not fetch media images or generate new ratings with AI.

## Limitations

Rooms are kept in server memory, not in a database. Restarting the server or a free host going to sleep can erase rooms. Rooms expire after six hours of inactivity; the server accepts up to 500 active rooms. The current browser tab remembers its player session on refresh, but closing it may lose the ability to rejoin that seat. A room code grants access to the unfilled seat; share it only with your friend. There is no public matchmaking, chat, persistent scoreboard, or production-scale anti-abuse system. Scores are calculated by the server, not the browser.

## Test

Run `npm test` to exercise a complete two-player draft through the actual HTTP server, including authentication, invalid bids, ties, free allocation, score arithmetic, hash verification and custom pools.
