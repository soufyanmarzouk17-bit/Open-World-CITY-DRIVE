# THANDER STATUS — Open World Driving Prototype

A browser-based 3D city-driving prototype built with Three.js. The project is being developed in stages: first the driving foundation and city district, then larger map expansion and deeper simulation systems.

## Current prototype features
- Procedurally generated city blocks, roads, sidewalks, buildings, windows, palms and streetlights.
- Player sports coupe with chase camera and cockpit camera (press **C**).
- Keyboard driving, reverse, steering, braking and handbrake.
- Speed and gear HUD plus a simple minimap.
- Traffic vehicles with basic lane movement.
- Low-poly pedestrians walking along sidewalks.
- Basic collision response against building footprints and traffic vehicles.
- Garage paint selection and editable license plate, defaulting to **THANDER STATUS**.

## Run locally
JavaScript modules need a local web server. From this folder run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000. VS Code Live Server also works.

## Controls
- **W / Arrow Up** — accelerate
- **S / Arrow Down** — reverse / brake
- **A / Arrow Left** — steer left
- **D / Arrow Right** — steer right
- **Space** — handbrake
- **C** — toggle chase / cockpit camera

## Performance
The scene uses procedural low-poly geometry, no real-time shadows, antialiasing disabled, and a capped renderer pixel ratio. Reduce browser zoom or close other applications if performance is poor.

## Important limitations
This is an evolving prototype, not yet a finished large-scale commercial game. Traffic and pedestrian behavior are simple, the city is a starter district rather than a detailed large map, and the car is an original generic sports-coupe placeholder rather than a licensed Mercedes model. Three.js is loaded from jsDelivr, so an internet connection is required.
