# GTA Hamburg — Procedural Three.js Prototype

A browser-based, third-person Hamburg-inspired open-world prototype. All character, vehicle, ship, building, landmark geometry and surface textures are generated in JavaScript at runtime. No external GLB assets, Meshy models, Blender exports, image textures, or texture downloads are used.

## Run

Open the repository through GitHub Pages. Three.js itself is imported as a pinned JavaScript library from jsDelivr (three version 0.180.0); the game's 3D assets and textures are generated locally in the browser.

If Pages is not enabled yet:
1. Open Settings → Pages in this repository.
2. Select Deploy from a branch.
3. Choose main and /(root).
4. Save, then open https://teo122232.github.io/Gta-Hamburg/.

## Controls

- W A S D: walk / steer
- SHIFT: sprint / accelerate
- Mouse: rotate third-person camera (click the canvas to lock pointer)
- F: enter / exit a nearby parked vehicle
- SPACE: brake in a vehicle
- L: toggle headlights
- ESC: release pointer lock

## Current prototype content

- Procedural city blocks, roads, sidewalks, street markings, façade textures, roof textures, streetlights and trees.
- Third-person humanoid with procedural limb swing animation.
- Procedural civilian cars and a police estate car with animated emergency light bar.
- Basic player vehicle interaction and keyboard driving.
- Three simple traffic route agents and pedestrian path agents.
- Procedural Elbe water surface with animated vertex waves, a harbour passenger ferry and a container vessel.
- Procedural silhouettes for the Elbphilharmonie, Michel, Fernsehturm and Rathaus.
- HUD and minimap.

## Scope / limitations

This is a playable visual prototype, not a finished photorealistic commercial GTA-scale game. The city layout is Hamburg-inspired and manually generated; it is not a surveyed 1:1 geographic reconstruction and does not currently use live OSM geometry. Buildings and landmarks are procedural approximations, not scanned architectural replicas. Traffic and pedestrian AI are intentionally simple route demonstrations. Vehicle physics are arcade-style and collisions use a basic city-building boundary test. Water uses animated geometry and a glossy physical material, not a full real-time planar reflection system.

## Performance

The renderer caps device pixel ratio at 1.65, uses shadow maps, and uses InstancedMesh for repeated city buildings, trees and roofs. The number of draw calls and shadow casters should be profiled on the target device before claiming a stable 60 FPS guarantee.

## Attribution

Three.js is used under the MIT License. No external image, model or texture assets are bundled.
