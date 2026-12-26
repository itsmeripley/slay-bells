# SLAY BELLS: art direction and technical design

## Art direction

An animated film gone wrong. Chunky, tactile characters with real materials (wool, brass, lacquer, sugar) in warm firelight against cold blue moonlight. Interiors are amber, exteriors are blue with aurora green, the boss arena is deep ice blue with orange braziers. Enemies come apart into snow, crumbs, splinters and tinsel. No gore.

## Rendering

- three.js on WebGL2. HDR scene target, MSAA, bloom, filmic tone mapping, grading, vignette, grain.
- Static light is path traced offline: one lightmap per level for architecture, per vertex light for props, and a grid of ambient cubes that lights anything that moves, including the gun in your hands.
- The moon is a real time shadow casting light. Light shafts are ray marched through its shadow map.
- Exposure adapts to the light around the player.
- Presets: low (phones), medium, high. Automatic mode picks one, then lowers resolution and preset if the frame rate drops.

## Simulation

- Collision world of boxes, cylinders and ramps in a spatial hash. The same code runs in the level tool and the game.
- Navigation is one distance field flooded out from the player on a half metre grid. Every walking enemy follows it.
- Enemies: idle, chase, attack states, pain, dead. They see, hear gunfire through the navigation grid, and retaliate against each other.

## Enemies and the answer to each

| Enemy | Threat | Answer |
|---|---|---|
| Rogue Elf | Zigzags in packs, leaps | Shotgun, keep moving |
| Snowman | Lobs snowballs, splits in two | Side step, finish the halves |
| Nutcracker | Aimed musket shot with a visible wind up | Break line of sight or keep running |
| Gingerbread Man | Tough, crawls when legless | Look down |
| Feral Reindeer | Telegraphed charge | Dodge so it hits a wall, then punish |
| Possessed Tree | Turret, volleys of exploding baubles | Cover, or use baubles of your own |
| Krampus | Claws and coal, then shockwaves and helpers, then charges and falling coal | Range, jump the wave, use the spikes |

## Levels

1. Toy Workshop: courtyard, hall, packing room, toy store, factory floor. Set piece: the factory wakes up.
2. Reindeer Stables: open yard, barn, smithy, tack house. Set piece: stampede.
3. Gingerbread Village: street, square, bakery, Toffee Hall, chapel. Set piece: the trees come alive.
4. Ice Cavern: tunnel, camp, arena. Set piece: Krampus.
