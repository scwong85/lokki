> **Update (2026-12-03):** Option 1 (the pixel look, M139) was built, judged not good, and dropped; M140 is cancelled. Option 2 continues **without pixels**: M141 (bloom, depth of field, tilt-shift, sky grading) is built, M142 (light shafts, lamp pools) is next. Sections 3 and 5 are kept for the record.

# Pixel look and HD-2D-lite: plan (M138)

Docs only. Nothing here is built yet. Asked for by the user: "is it possible for the art style to be cozy pixelated, or HD-2D?"

## 1. Where we are

- `src/render/post.ts` (M38): scene to a half-float, 4x multisampled target with a depth texture, then one full-screen pass (ink outline from depth, vignette, saturation, optional tilt-shift, tone mapping, sRGB). High preset only; Options checkbox "Ink outline look".
- `src/render/graphics.ts`: the low/high preset (pixel ratio, shadow map). Flat-shaded pastel palette (`render/palette.ts`), procedural facades, lit windows and glowing lamps at dusk (emissive only), no bloom, no depth of field, no real point lights (draw-call budget).
- Everything is 3D with a free chase camera. The gull flies and dives, so camera angles vary a lot.

## 2. What the two looks are

- **Pixel cozy:** the 3D scene is drawn at a low internal resolution (about 360 to 540 lines) and scaled up with nearest-neighbour sampling, so every model and building edge becomes chunky pixels. Limited colour steps, a light ordered dither, 1-pixel ink outline, warm palette.
- **HD-2D-lite:** the same pixel look, plus what makes Octopath-style HD-2D feel rich: soft bloom on lights and the sun, depth of field and tilt-shift that make the world look like a lit miniature diorama, per-sky colour grading, light shafts, glowing lamp pools. It is "pixel characters in a lit diorama", not hand-drawn sprites.
- **Not planned: true billboard sprites.** Sprites need art from every angle for a gull that rolls, dives and flies in any direction, and an art pipeline the project avoids. The pixel post makes the existing 3D models read as pixel-art characters anyway. A later optional step (M143) can bake small sprite sheets if the user wants it.

## 3. Option 1: Pixel look (M139, M140)

### Technique
1. **Low-res scene target.** The scene renders into a target whose height is a tuning value (`tuning.pixel.height`, default 400, range 180 to 720) and whose width follows the aspect ratio. Filter `NearestFilter`, no MSAA (the stair-steps are the look). The depth texture stays, so the ink outline works unchanged but at internal resolution: one internal pixel wide lines, which is what pixel art has.
2. **Upscale pass.** The existing full-screen pass samples the low-res colour with nearest filtering and draws to the full-size canvas. Integer scale is preferred: pick the internal height so `canvasHeight / height` is a whole number where possible, and letterbox nothing (round to the nearest integer scale, then fill the screen with the rest by adjusting width).
3. **Palette feel.** In the same shader: posterise each channel to `tuning.pixel.levels` steps (default 8) with a 4x4 Bayer ordered dither of `tuning.pixel.dither` strength (default 0.35). Optional later: a 32-colour palette LUT per district.
4. **Shimmer control.** Camera motion makes pixel edges crawl. Mitigations, in order: a thin outline and low-contrast textures; keep the internal height at 540 by default; texture mipmaps on the facade and ground atlases stay on; and a **subpixel camera snap**: round the camera's screen-space translation to whole internal pixels and add the remainder as a fractional offset in the upscale pass (the standard "pixel-perfect camera" trick). Test on the chase camera before committing to it.
5. **Overlay layer for readability.** Dive marker, land ring, reticle, lock marker, emotes and item glow are 3D objects today. At 400 lines a small marker can vanish. Put them on a render layer drawn in a **second, full-resolution pass** over the upscaled image (depth is not needed for them if they are drawn after with the same camera and a depth test against the low-res depth). If that is too fiddly, scale the markers up by the pixel size instead. Decision at M140 after looking at screenshots.
6. **DOM HUD stays crisp.** The to-do note, toasts, waits line and menus are DOM; they do not change. A pixel font for the HUD is a separate option, not part of this plan.
7. **Phones.** Rendering at 360 to 400 lines is cheaper than the current low preset, so the pixel look should be allowed on the low preset too (post only runs on high today). The pass then runs with no outline-depth work if `outline` is 0.

### Settings and data
- Options: **Look: Pastel (default) / Pixel / HD-2D**, plus a **Pixel size** slider (maps to `tuning.pixel.height`). Saved in options as `look` (migrate the old `inkLook` boolean: `inkLook` stays the Pastel sub-option).
- `?look=pixel` and `?look=hd2d` URL overrides for tests and screenshots.
- `tuning.pixel`: `height`, `levels`, `dither`, `outline`, `snap` (subpixel snap on/off). Everything shows in the debug panel and "Copy tuning as JSON".

### Tests
- Vitest (pure): `internalSize(canvasW, canvasH, targetH)` with integer-scale rounding; Bayer matrix values; `posterise(v, levels)`; options migration (`inkLook` to `look`).
- Playwright smoke: load with `?look=pixel`, assert the canvas renders, no console errors, screenshot into `tests/__screenshots__/`; the draw-call/render-budget test must still pass (the post pass adds at most 1 to 2 calls).
- Manual: the user plays one stage and reports readability of dive targets, ice cream and the Warden's hi-vis, and whether shimmer bothers them.

### Milestones
- **M139 Pixel look core.** First step: four mock screenshots (Pastel, 540, 400, 270 lines) of the Market Square and Senate Square from the same camera, so the user picks the default. Then the low-res target, nearest upscale, posterise and dither, Options entry, tuning, tests, `?look=`. Allowed on both presets.
- **M140 Pixel polish.** Subpixel camera snap, the overlay layer for markers, per-district palettes (Market warm, Senate cool-cream, Esplanadi green), water and cloud banding, phone check, shimmer fixes from playtest notes.

## 4. Option 2: HD-2D-lite (M141, M142)

Built on Option 1; selected by `Look: HD-2D`. All passes run at the internal resolution, so on an integrated GPU the whole stack is cheaper than today's full-resolution post.

1. **Bloom (M141).** Bright-pass on the low-res colour (threshold about 0.85 in linear), a 3-level downsample/upsample blur chain, added back before tone mapping. Feeds from the emissive lamps, lit windows, water sparkle and the sun. Tuning: `threshold`, `strength`, `radius`.
2. **Per-sky colour grading (M141).** Three values per sky preset in `src/data/skies`: lift (shadows tint), gain (highlights tint), saturation. Dawn rose, noon neutral-warm, dusk amber and violet, night blue. Replaces the single `saturation` for this look.
3. **Depth of field (M142).** Circle of confusion from the existing depth texture: sharp at the gull's distance (focus follows the gull, smoothed), soft far background and near foreground. Cheap 8-tap disc blur at internal resolution. `focusRange`, `blurMax`. Dive and fast flight widen the focus range so a dive is never blurry.
4. **Tilt-shift (M142).** The existing band blur, turned on at a modest value so streets look like a miniature.
5. **Light shafts (M142, optional).** Radial blur from the sun's screen position when it is in view (two to three samples per pixel, tiny cost), off when the sun is behind the camera.
6. **Lamp pools (M142).** Additive soft discs under street lamps at dusk and night (one instanced mesh, hidden by day), so lamps seem to light the ground without real point lights.
7. **Not included:** real-time point lights, screen-space AO, billboard sprites.

### Tests and checks
- Vitest: the grading maths and the focus smoothing (pure functions), sky data has the three grade values for every preset.
- Playwright smoke with `?look=hd2d` per sky preset (noon, dusk, night): no console errors, a screenshot each.
- Frame-time check with F3 on the user's laptop (the same "measure on your hardware" step as M38); fall back by lowering `pixel.height`.

## 5. Dropped (M143)

**Sprite bake (dropped by the user).** Render the gull and the NPC roles from 8 directions into small atlases (offline script, committed output) and draw them as billboards. Only worth it if the user wants "real" sprite characters after seeing M141 and M142. It is also the point where hand-made art could replace the baked images. Decide after the HD-2D playtest.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Small things unreadable at low resolution (the ice cream, the dive target) | Default 540 lines, a Pixel size slider, the overlay layer (M140), markers scaled by pixel size |
| Pixel crawl while the camera moves | Subpixel snap, 360+ lines, thin outline, mipmaps; a "shimmer" note in the playtest checklist |
| Motion comfort | The look changes only the picture; the M50 comfort settings and vignette stay |
| Facade and ground textures look muddy when nearest-sampled | Keep mipmapped sampling in the scene pass; only the final upscale is nearest |
| Cost on integrated GPUs | Everything at internal resolution; HD-2D stays optional; the pastel look remains the default |
| Co-op and replays | Render-only; no simulation or network changes |

## 7. Decisions (made by the user, 2026-12-03)

1. **Default internal height: 540 lines** (`tuning.pixel.height` = 540). The M139 mock screenshots now compare 540 with 400 and 270 for the slider's low end.
2. **Pixel stays opt-in** from the Options "Look" entry; Pastel remains the default.
3. **No sprite bake:** M143 is dropped.

Next: M139 (pixel core), then M140, M141, M142, each on its own branch when the user says go.

## 8. Original questions

1. Default internal height after the four mock screenshots (270, 360, 400 or 540 lines).
2. Whether pixel stays opt-in (Pastel default) or becomes the default look once it is polished.
3. Whether to go on to the sprite bake (M143) after M142.
