# Prompt: "Vote in 2027 before 2027": Nigerian election hero with a live map

Build a single, self-contained React + TypeScript component file named `hero-component.tsx` (marked `"use client"`) that exports `HeroComponent` (named and default export). It must depend only on React and Tailwind CSS v4: no icon libraries, no animation libraries, no Next.js imports (`<a>` and `<img>` only), no design tokens. Ship every keyframe inside the component through a `<style>` tag, prefixed `hc-`. Put the theme in a `THEME` object of colours that the `theme` prop can override. Embed the map data at the bottom of the same file.

## Look and feel
Calm, airy and civic, with a hand-drawn wink. Light background, a single green accent, no shadows anywhere. Every button, label and portrait is a full pill or circle. The headline is huge and ultra-light. Use a geometric grotesk (the original uses **Aspekta**; Inter or Satoshi also work) and inherit the page font.

Theme (oklch):
- background `0.993 0.003 150`
- foreground `0.2 0.02 155`
- muted text `0.5 0.018 155`
- primary green `0.52 0.14 152`
- primary-foreground `0.99 0.01 150`
- primary-soft `0.95 0.04 152`
- border `0.91 0.01 150`
- hover `0.95 0.015 150`

Use `color-mix(in oklab, <color> N%, transparent)` for every translucent tint.

## Structure
- `<section class="relative isolate">`.
- Map backdrop: absolute, covering the whole section.
- Container: `max-w-6xl mx-auto px-5 sm:px-8 relative`, holding the doodles, the portraits and the copy column.
- Copy column: `min-h-[38rem] sm:min-h-[46rem]`, a flex column centred both ways, `text-center`, `pt-28 pb-28 sm:pt-24 sm:pb-24`. From top to bottom: waving flag → two-line headline → subtitle → two CTAs.

## Layer 1: the map of Nigeria (the star of the background)
- **Data.** All 36 states + FCT as SVG paths on one 1000×808.7 canvas: geoBoundaries ADM1, Mercator projection, topology-preserving simplification. Include `NIGERIA_MAP = { w, h, outline }` (the country outline path) and `NIGERIA_STATE_PATHS = { [state]: { x, y, d } }`, where x/y is a point inside the state for its label. Export `type NigeriaMapState`.
- **Sizing.** A wrapper `absolute inset-0 flex items-center justify-center overflow-hidden` with `container-type: size`. Inside it, a box with `aspect-ratio: 1008/816.7` and `width: min(96cqw, 94cqh × 1008/816.7)`, so the map is as big as fits: nearly the full width on phones and nearly the full height on wide screens. It fades in over 1s.
- **SVG** (`viewBox="-4 -4 1008 816.7"`), masked with `radial-gradient(ellipse 46% 40% at 50% 50%, rgba(0,0,0,.2) 45%, #000 100%)`, so the map fades back behind the copy:
  - Every state filled with a dot pattern (7×7 tile, r 0.85 circle at 30%), with a 1px non-scaling border, in foreground at 16%.
  - The country outline on top: 1.75px stroke, foreground at 25%.
- **Spotlight.** Eight edge states take turns lighting up, one every 3s: Lagos, Borno, Rivers, Sokoto, Cross River, Adamawa, Oyo, Kebbi. Each gets a green fill at 10% and a 1.5px green stroke. Keyframes over a 24s cycle: `0% {opacity:0} 3%,11% {opacity:1} 15%,100% {opacity:0}`, with an animation delay of i×3s.
- **Labels.** Each spotlit state shows its name in a pill outside the mask, so it stays crisp: `text-xs font-medium px-3 py-1`, primary-soft background, green text. It is centred on the state's x/y (Sokoto's label drops by 42 map units so it clears a portrait) and is timed with the same keyframes.

## Layer 2: doodles (all `aria-hidden`)
- **Orbit rings** (sm and up). An SVG with viewBox `0 0 1000 600` and `preserveAspectRatio="none"`, at `inset-x-[4%] top-[8%] h-[84%] w-[92%]`, foreground at 12%. It holds two centred ellipses with 1px non-scaling strokes:
  - rx 470 / ry 270, dasharray `2 10`;
  - rx 350 / ry 200, dasharray `1 7`.
  Both animate `stroke-dashoffset → -400` forever: the outer ring over 40s, the inner ring over 60s in reverse.
- **Four-point sparkles** (path `M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z`):
  - 20px green at left 30% / top 30% (lg);
  - 12px foreground at 40% at right 29% / top 36% (lg);
  - 12px (sm: 16px) green at 70% at left 37% / bottom 16%;
  - 14px green at right 10% / top 44% (mobile only).
- **Ballot tick** at right 33% / top 22%, 40px, rotated -6deg, green. A rounded square (`x6 y10 30×30 rx9`, stroke 2 at 45% opacity) with a bold check that overshoots the box: `M13 25l7 7L43 6`, stroke 3.5, round caps and joins.
- **Curly arrow** at left 22% / bottom 19%, 112px wide, muted at 70%. A loop-de-loop that points at the primary button: `M6 14c14-8 34-6 38 8 4 13-14 18-16 7-2-12 22-16 40-4 13 9 22 24 26 40`, with the arrowhead `M86 52l8 14 10-12`, stroke 1.75.

## Layer 3: eight floating portraits
- A `<ul aria-label>` with `pointer-events-none`. Positions:
  - 76px at left 7% / top 20% and right 7% / top 22%;
  - 64px at left 13% / top 60% and right 13% / top 62%;
  - 52px at left 25% / top 5% and right 25% / top 4% (sm and up);
  - 48px at left 27% / bottom 5% and right 27% / bottom 4% (lg and up).
  On mobile, the first four sit in the corners at 56px and 48px.
- Each portrait has a 1px ring of green at 40%, with 3px padding. Inside is a circular photo (`object-cover object-top`) on a primary-soft background. If there is no photo, or it fails to load, it shows green initials instead.
- Each portrait pops in with fade + `scale(.5→1)` over 700ms ease-out, with a delay of 0.5s + i×0.08s. It then drifts 8px up and down on a 6s loop, with these phases: 0, -1.5, -3, -4.5, -2, -5, -2.5, -3.5s.
- Default faces: the 2027 presidential tickets (Tinubu, Obi, Atiku, Kwankwaso, Sowore, Makinde, Shettima, Amaechi).

## Layer 4: copy
- **Waving flag** (`h-16 w-24`, sm `h-[4.5rem] w-28`, `mb-10`). It fades and rises 12px over 700ms.
  - Pole: 6px wide and 170% of the flag's height. It has a 12px round finial in foreground at 70%, and the shaft fades from 60% to 0 going down.
  - Cloth: 28 vertical slices. Each shows its part of a 3-band gradient (`#008751 / #fff / #008751`) using `background-size: 2800% 100%` and `background-position: t×100% 0`, with `border-y border-black/10`.
  - Each slice bobs on translateY ±`--amp`, where amp goes from 1% at the pole to 8% at the free edge, on a 2.4s ease-in-out loop with a delay of -i×0.09s.
  - A `from-black/25 via-black/5 to-black/25` overlay pulses opacity 0↔1 with an extra -0.6s offset, to read as folds.
- **Headline.**
  - Text: "Vote in 2027" / "before 2027." at `text-[clamp(2.5rem,7vw,5.25rem)]`, `font-extralight`, `leading-[0.95]`, `tracking-[-0.045em]`.
  - Each line sits in an `overflow-hidden` wrapper with `pb-[0.14em]`, and rises from translateY(105%) over 1.1s with expo-out easing `cubic-bezier(.16,1,.3,1)`, staggered by 80ms.
  - "2027." is green. Under it, a hand-drawn scribble is drawn in: path `M4 16C70 6 150 3 220 8c30 2 55 5 76 2`, `pathLength=1`, `stroke-dasharray 1`, stroke 5, round caps, viewBox `0 0 300 24`, `preserveAspectRatio="none"`, sized `left-[-4%] -bottom-[0.02em] w-[104%] h-[0.16em]`. It animates `stroke-dashoffset 1→0` over 0.9s with `cubic-bezier(.45,0,.55,1)` after a 0.7s delay.
- **Subtitle:** "Pick your president and governor, and watch the count move live." at `mt-6 max-w-md text-lg leading-relaxed`, in the muted colour.
- **CTAs** (`mt-9 flex-wrap gap-3`), both `h-14 rounded-full text-base font-medium` and pressing to `scale(.97)`:
  - **"Cast your vote":** green background, `pl-2 pr-7 gap-3`. On the left, a 40px `bg-white/15` circle (`/25` on hover) holds a 24px fingerprint line icon (Hugeicons finger-print, stroke 1.6), which scales to 110% on hover.
  - **"See the ballots":** an outline pill with the background colour, a 1px border and `px-7`, which takes the hover tint on hover.

## Props
All are optional and default to the above:
- `lines`, `accent`, `subtitle`
- `primaryCta` / `secondaryCta` (`{label, href}` or null)
- `people: {name, photo?}[]`
- `spotlight: NigeriaMapState[]`
- `flag: string[]` (an empty array hides the flag)
- `theme: Partial<THEME>`
- `className`

## Accessibility
- The map and doodles are `aria-hidden` and `pointer-events-none`.
- The flag is `role="img" aria-label="Flag of Nigeria"`.
- Portraits have alt text.
- Under `prefers-reduced-motion: reduce`, turn every animation off and keep the spotlit states and labels fully visible, so the hero shows complete and still.
