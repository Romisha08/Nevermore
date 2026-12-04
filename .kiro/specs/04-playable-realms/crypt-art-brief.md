# Clockwork Crypt: art brief for the painted layers

Spec 04, task 4.2a. For use with ChatGPT (or any image tool) to make the painted layers. The layer boxes, sizes and positions below come from `src/realms/ClockworkCrypt/content/layers.ts`. The current vector placeholders are the composition reference: they are in `src/assets/scenes/realms/clockwork-crypt/` and the stills are in `.verify/crypt-stills/` (`composite-1366x768.png` shows the whole stack, `layers-on-grey.png` and `layers-on-light.png` show each layer alone).

Nothing in this brief is a promise of what any tool will produce. Every file you deliver is checked (section 5) and returned with the reason if it fails.

## 1. Shared direction (put this at the top of every prompt)

> Whimsical gothic fairytale, painterly illustration, warm inside the dark, never frightening. A Victorian valley of friendly clockwork machines at night. Dark teal and deep navy atmosphere with cool teal moonlight from above. Warm brass, bronze and copper machinery. Amber furnace lamps and warm windows. Pointed gothic arches, stained glass, ornate ironwork, rivets, glass, soft fog. Strong architectural scale. Soft painterly edges, no harsh black outlines, no photorealism, no text, no letters, no numbers, no signatures or watermarks, no people, no faces, no creatures, no skulls, no tombs or coffins, no red or glowing-red eyes.

Colours to stay near (names from the Crypt palette; hex values are in `content/palette.ts`): teal-deep `#123A40`, navy-deep `#101C3A`, bronze `#A9742F`, brass `#D4A24C`, copper-rust `#C4622D`, lantern-amber `#F4A832`, glow-gold `#FFD98A`, silver-moon `#C9D3E6`. **Wine-red `#7A2236`** only for a few small ornaments such as banner cloth; the banners themselves are separate sprites already.

Light, the same in every layer: low warm amber from lamps and furnaces below, cool teal-silver moonlight from the upper right. Keep this the same across layers so they sit together.

Calm area: the middle of the picture (about x 592 to 1008, y 250 to 760 on the 1600×900 artboard) must stay uncluttered and mid-dark. The three activity hotspots and Tick-Tock sit there. No bright spots, no busy detail, nothing that looks like a button or a target.

## 2. What is painted and what is not

Painted into the layers (backgrounds only): sky, moon, Clockhouse architecture, valley walls, workshops, viaduct, pipes, ledge, bridge frame.

**Not painted into any layer**, because it moves, lights up or is touched, so it stays a separate element in the game: gears of any size, the waterfall water, steam, birds, banners, lamps and their glow, lit window glow, the lit clock face and clock hands, the scale, the pendulum, planks on the bridge, Tick-Tock, hotspot objects. Where a picture would naturally show one of these, leave that part empty or show only its dark socket or housing (the placeholders do exactly this).

## 3. Transparency (D39)

Layers L1 to L5 sit on top of other layers, so they need **genuine alpha transparency**: the sky or valley must show through wherever the layer is empty.

1. Ask for a transparent background in the image tool if it can. If it can, use that file.
2. If not, generate the layer on a flat, plain background colour that appears nowhere in the picture (a flat bright green or magenta works), then remove that colour in an editor (any editor with a "colour to alpha" or "select by colour" tool) and clean the edges.
3. Look for **halos** (a light or dark fringe around the shapes), **rectangular edges** (where the picture's box shows) and **seams** (where this layer meets the next). Check on both a dark and a light background. If the cut-out has a fringe, redo the cut-out or the picture. A soft CSS gradient mask is allowed only where it suits the picture, for example a mist fade at the foot of the far valley, and is agreed per layer at Checkpoint 4a. A mask is not a way to hide a bad cut-out.
4. Export as **WebP with alpha** at the exact pixel size in the table, quality about 78 (use lossless if banding shows). The file name must match the table.

## 4. Layers

Pixel size is the box size times the "px per unit" figure. The position is where the box sits on the 1600×900 artboard (for the composite and for your own checking). Decoded size is width × height × 4 bytes; the total of all layers must stay under the budget (30.5 MB for the layers, with the sprites on top inside 36 MB).

| File | Pixel size | Position on the artboard | Alpha | Decoded |
| --- | --- | --- | --- | --- |
| `l0-sky.webp` | 1600 × 900 | x 0, y 0 | No (opaque) | 5.76 MB |
| `l1-clockhouse.webp` | 1350 × 1350 | x 617, y 0 (box 900 × 900) | Yes | 7.29 MB |
| `l2-far-valley.webp` | 1600 × 700 | x 0, y 200 | Yes | 4.48 MB |
| `l3-mid-valley.webp` | 1600 × 600 | x 0, y 300 | Yes | 3.84 MB |
| `l4-ledge.webp` | 1000 × 500 | x 300, y 270 | Yes | 2.00 MB |
| `l5-bridge.webp` | 1600 × 450 | x 0, y 400 | Yes | 2.88 MB |

`l6-rails` and `l7-vignette` stay vector and are not painted.

If the tool cannot make the exact size, make it larger at the same proportions and scale it down to the exact size. Do not crop away part of the composition to fit.

### L0 sky (`l0-sky.webp`)
A dark teal-to-navy night sky that is lighter and teal near the horizon. A large soft moon at upper left (about x 330, y 150) with a gentle halo. A few thin cloud rails and a scatter of small stars. A far horizon of tiny gothic spires and rooftops (dark navy, with a few small warm window dots) at about y 470 to 520. Nothing in the middle of the sky, so the Clockhouse reads clearly. No birds.

### L1 Clockhouse (`l1-clockhouse.webp`)
The Grand Clockhouse is the dominant focal point: a tall central tower of dark teal stone with a steep gable and a tall central spire, two slim side turrets with pointed roofs, flying buttresses curving down to outer piers with pinnacles, and a lower tower on each side. Pointed (lancet) windows in two rows, a large rose window below the clock, a great arched door at the base. In the upper middle (about x 450 in the layer, y 330) a big round brass-ringed **dark** clock face, with a dial and hour bars but **dark and unlit**. It must stay a flat dark dial, because the lit face and hands are separate overlays. The windows are dark openings in brass frames (their warm glow is a separate overlay). The base fades into mist so the layer has no hard bottom edge. The tower is vertical and gothic. It must not turn the whole valley into a cathedral. Keep the surrounding architecture simple.

### L2 far valley (`l2-far-valley.webp`)
The valley walls on the left and right, rising toward the edges and leaving the middle open. Stone walls carved with rows of pointed arches, stacked machinery ledges and big riveted boiler tanks. On the left, a tall stone arched housing for a mechanical waterfall (an empty dark chute with a basin at its foot, about x 430 on the artboard). The giant gears are **not** painted here. Mist at the base fades out.

### L3 mid valley (`l3-mid-valley.webp`)
A long stone viaduct with a row of pointed arches across the whole width, a parapet with an iron rail on top, and copper pipe runs along its face. Small gabled workshops with dark windows on the left and right ends (the middle stays open), two tall smokestacks, and two empty diagonal rail tracks for moving platforms. No platforms, no lit windows, no steam.

### L4 ledge (`l4-ledge.webp`)
The stone ledge the child stands at: a lit top surface, carved arches on its face, an ornate balustrade along the front edge. Behind the balustrade, the **stopped machine** (a riveted brass cabinet with two exhaust pipes, a gauge, a dark lamp and a row of **five empty round sockets**, centre-left of the layer) and, to its right, a tall brass pillar with a flat plate on top (where the scale stands; the scale is a separate sprite). A stone niche to the right. No gears in the sockets.

### L5 bridge (`l5-bridge.webp`)
A suspension bridge frame in the foreground, rising to the right. The right span has a brass-and-iron deck, pointed arches underneath, piers, railings and cables running up to a pointed gothic tower at the right. **Leave a clear gap in the deck** (about x 870 to 990 on the artboard) with a short broken stub on its left side and chains hanging at the break. Planks that fill the gap are separate sprites. In the lower corners, an empty riveted circular iron housing for a foreground gear on each side (the gears are separate sprites). The base fades into mist.

## 5. Intake checks (task 4.2c)

Each file is checked for: WebP; exact pixel size; an alpha channel where the table says yes; its decoded size and transfer size against the budget; no text, letters, numbers or watermark; no faces, figures or creatures; no skull, tomb, coffin or burial shape and no red or glowing-red eye; a warm light source near every dark area; the same light direction and palette as its neighbours; the middle calm area kept clear; no gears, birds or other separate elements painted in; and, with alpha, no halo, no rectangular edge and no visible seam against the next layer. A file that fails comes back with the reason. Up to two revision rounds per group of layers are in the estimate.

## 6. Files go here

`src/assets/scenes/realms/clockwork-crypt/<file>.webp`, next to the matching `.svg` placeholder. The placeholder keeps showing until the WebP decodes. Do not rename the files.
