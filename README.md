# Speed Runner - 2D Sonic-Inspired Platformer

A fast-paced, browser-playable platformer with acceleration-based movement, collectible rings, enemies, and hazards.

## How to Run

### Option 1: Open Directly
Simply double-click `index.html` to open it in your web browser.

### Option 2: Local Server (Recommended)
For the best experience, serve the files with a local HTTP server:

```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080

# Node.js (if you have npx)
npx serve .

# PHP
php -S localhost:8080
```

Then open `http://localhost:8080` in your browser.

## Controls

- **Move Left/Right**: `←` `→` or `A` `D`
- **Jump**: `SPACE` or `W` or `↑`
- **Tip**: Hold jump longer for higher leaps!

## Features

- **Momentum-Based Physics**: Build up speed with acceleration, slide with deceleration
- **Variable Jump Height**: Hold jump to go higher, release early for short hops
- **Rings**: Collect golden rings for points - getting hit without rings means game over
- **Enemies**: Bounce on enemies to defeat them
- **Hazards**: Avoid spike traps
- **Speed Effects**: Visual trail when moving at high speeds
- **Parallax Background**: Atmospheric scrolling layers
- **Particle Effects**: Visual feedback for actions

## Game Objective

Run through the level, collect as many rings as possible, defeat enemies, and reach the golden goal post at the end!

## Technical Details

- Pure HTML5 Canvas + JavaScript (no external dependencies)
- Responsive design adapts to screen size
- Original placeholder graphics (no copyrighted assets)
- Runs entirely client-side
