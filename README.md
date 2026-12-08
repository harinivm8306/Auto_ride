# Auto_ride: Auto Rickshaw Rush 🛺

A 3D arcade driving game for **YouTube Playables**, built with HTML5 + Three.js.

Drive an auto rickshaw through busy Indian streets, pick up waving passengers (green circle),
drop them at the marigold gate before time runs out, and dodge cows, buses, carts and potholes.

## Play
Open `index.html` in a browser, or enable **GitHub Pages** (Settings → Pages → Branch: `main` / root)
and play at `https://harinivm8306.github.io/Auto_ride/`.

## Controls
- Swipe left/right, tap ◀ ▶, or use the arrow keys to change lanes
- HORN button (or H / Space) moves cows out of your lane

## Features
- Passenger pickup & drop-off with fares and speed tips
- Daily login bonus (7-day streak), 3 daily missions, driver levels
- Garage: 8 paint jobs + armor upgrades
- English, Hindi and Tamil
- YouTube Playables SDK: loading, audio, pause/resume, cloud save, score, rewarded ads, language

## Files
- `index.html` + `game.js`: ready-to-upload Playable bundle
- `src/`: editable source

## Build
```bash
npm install
npx esbuild src/main.js --bundle --minify --format=iife --target=es2019 --outfile=game.js
cp src/index.html index.html
```
