# LIGHT BATTLE AR — V2 Team Multiplayer Prototype

Mobile browser game starter for GitHub Pages. Supports private internet rooms for 2v2 or 3v3, weapon selection and a simple coin/unlock loop.

## V2 features
- Create a private room with a six-character code; friends join over the internet.
- Choose 2v2 or 3v3 (maximum 4 or 6 players).
- Blue and red team assignment.
- Live player roster, team health and team scores.
- Four weapons: Pulse Blaster, Rapid SMG, Heavy Cannon and Photon Sniper.
- Coins awarded after a completed match; use coins to unlock weapons.
- Camera background and laser effects on mobile.

## Publish with GitHub Pages
1. Create a public repository named `light-battle-ar`.
2. Upload the contents of this folder to the repository root.
3. Open Settings → Pages → Deploy from a branch.
4. Choose `main` and `/ (root)`, then Save.
5. Open the HTTPS Pages URL on all players' phones.
6. One player creates a 2v2 or 3v3 room and shares the code; friends join.

## Important: prototype status
This is an early online multiplayer prototype, not a production game or a full Light Wars AR clone.
- Networking uses PeerJS public cloud signaling. Peers connect over the internet, but some NAT/firewall combinations may require a dedicated TURN relay server. Public signaling/relay availability is not guaranteed.
- The room creator acts as the host and currently maintains match state. If the host disconnects, the match ends.
- Shots currently select a living opponent randomly. There is no accurate physical hit detection, spatial tracking, collision detection, or opponent identification through the camera.
- Camera view is only a video background with HUD overlay. Full ARKit/ARCore surface tracking needs a native AR app or an AR engine.
- Coin balances and unlocks are stored only for the current browser session and are not secure/persistent. Do not treat coins as real money.
- This prototype has no voice chat, accounts, matchmaking, anti-cheat, or persistent leaderboard.

## Safety
Play in a safe open area, stay stationary, keep awareness of surroundings, and never point devices or pretend weapons at strangers or near roads, stairs, or traffic.

## Compatibility
Use current Safari on iPhone and Chrome on Android. HTTPS is required for camera permissions. Keep the browser tab open during a match.
