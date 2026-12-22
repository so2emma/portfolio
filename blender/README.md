# Emmanuel’s room

Open [Emmanuel-Room.blend](Emmanuel-Room.blend) in Blender 5.3 or later. All 20 image textures are packed in the file. The doorway camera and area lights are for the Cycles preview. The portfolio uses its own camera, lights and time of day.

The 44-second reference video shows the desk and bed from several angles. Their proportions are estimated. The back of the room, garden view, phone, lamp and wall features retain elements of the interactive portfolio. The laptop and monitor show simulated content. The footage and its audio are not included in the model.

## Web asset

The application loads [room.glb](../public/room.glb) only when the visitor enters the room. The optimized export uses Meshopt geometry, WebP textures, a 2048-pixel ambient occlusion atlas and a separate 1024-pixel floor shadow map. The floor uses a continuous projection across the tiles to avoid dark edges at each grout line.

[loadRoom.ts](../src/lib/desk/loadRoom.ts) connects the scene to the existing interactions. Keep the following node names and origins when editing the model.

| Blender nodes | Behavior |
| --- | --- |
| Laptop, Monitor, Drawer | Work, open source and résumé. Drawer slides along local glTF Z |
| Notes, Poster, CalendarBoard, Phone | Results, about, call requests and contact |
| Chair, Bed, Clock, Lamp | Camera close-ups |
| HourPivot, MinutePivot | Live Lagos time |
| DrapeLeft, DrapeRight | Scale from the outer edges of the curtain rail |
| LightOrigin, LightAim | Position and target of the live lamp |

Preserve the View, Calendar and Bulb material names. The runtime supplies window tint, current calendar and bulb emission. It also adjusts the Eggshell paint and adds a mottled pile to Silver velvet under the web lighting. Both drapes respond to clicks and taps. Keep the Architecture parent for the shell.

A standard GLB export with modifiers applied, Y up, materials and empty nodes preserved, and cameras and lights disabled can be used for checking edits. A fresh raw export needs rebaking and compression to match the optimized asset. The loader also supports the original procedural room if the GLB fails to load.

## Materials

The photographic surface maps come from Poly Haven under [CC0](https://polyhaven.com/license). The source sets are [Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01), [Black Oak Veneer](https://polyhaven.com/a/black_oak_veneer), [Velour Velvet](https://polyhaven.com/a/velour_velvet), [Rough Linen](https://polyhaven.com/a/rough_linen) and [White Plaster 02](https://polyhaven.com/a/white_plaster_02). The garden image, screen graphics, desk mat and wall prints reuse or adapt the portfolio’s existing assets.
