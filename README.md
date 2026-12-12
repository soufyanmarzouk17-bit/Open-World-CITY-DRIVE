# CITY DRIVE — Open World
A lightweight browser-based 3D city driving prototype built with Three.js.

## Run locally
This project uses JavaScript modules. Run it through a local web server rather than opening index.html directly.

```bash
python -m http.server 8000
```
Open http://localhost:8000 in your browser. You can also use the VS Code Live Server extension.

## Controls
- **W / ↑** accelerate
- **S / ↓** reverse / brake
- **A / ←** steer left
- **D / →** steer right
- **Space** handbrake
- **C** switch chase / cockpit camera
- Garage lets you change paint and the displayed license plate.

## Performance
The scene uses procedural city geometry, no real-time shadows, a capped pixel ratio, and low-poly trees/buildings for mid-range PCs.

## Notes
This is the first playable prototype. The car is a generic sports-car model, not an officially licensed Mercedes-Benz asset. Three.js is loaded from jsDelivr, so an internet connection is required on first run.