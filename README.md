# Draft Room

Two-player live auctions with fictional credits only. GitHub Pages hosts the website; Firebase Realtime Database synchronizes the room. No peer-to-peer networking.

## Firebase setup

Enable Anonymous sign-in in Authentication. Create Realtime Database in locked mode, then publish the complete rules in `firebase-rules.json` using the Realtime Database Rules tab. The public web configuration in `docs/network.js` points to the configured project. Do not use open test-mode rules. Keep the free Spark plan; no paid services needed. Publish GitHub Pages from main /docs. Both players refresh and create a new room. The host tab must stay open; rooms expire after six hours and are removed on host disconnect. Guests cannot edit game state directly, but the host controls the engine, and built-in ratings are visible in source. This is a friendly trust-based game. No real money, prizes or purchases. The original Node version remains available with npm start.
