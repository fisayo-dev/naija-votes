# NaijaVotes: launch video plan

**Format:** landscape 1920×1080, 30 fps, 20.0 s (600 frames)
**Tone:** `polished` with `default` energy. Clean and confident, a little cheeky, carried by the site's own line "Vote in 2027 before 2027."
**Music:** 120 BPM, 4/4 (beat = 0.5 s, bar = 2 s), A minor. Soft kick, clap on 2 and 4, closed hats, sub bass, plucked chords (Am – F – C – G). Every cut lands on a beat.

## The answers

- **What is it?** A simulation of Nigeria's 2027 general election: sign up, verify with your voter's card, cast one vote per race, and watch results update live.
- **Who is it for?** Nigerians who want a say, or a preview, before the real polls on 16 January 2027.
- **What sets it apart?** Real INEC candidate lists (18 presidential tickets, governorship tickets in 28 states), identity checks by scanning your card, one person one vote, secret ballots, and live results.
- **Best claim:** "Vote in 2027 before 2027." (the hero line)
- **Visual hook:** the hero's extra-light display type on near-black, with "2027." in green.
- **Real UI to show:** header and hero, the "Your ballot" steps, the presidential ballot rows (photos, party logos, radio), and the live results podium in brushed metal.
- **Tone:** polished, with a wink.
- **Share caption:** "Nigeria votes in 2027. You can vote today."

## Angle

The election is a month away and you can already cast your vote. The video plays the site's own joke straight: "Nigeria votes in 2027." / "You can vote today."

## Neutrality and privacy

This is a political product, so the video must not suggest anyone is winning or endorse anyone:
- **Ballot:** rows appear in INEC's ballot order (by party code). A frost and blur cover the rows before the pick, the pick happens under them, and the cursor only appears afterwards, so you can't tell which row was chosen. The bottom bar's name is blurred too. The line "Your vote stays secret" comes from the FAQ ("Is my vote secret? Yes.").
- **Results:** the podium shows the three metal steps with empty "?" seats and no faces, names, ranks or percentages. Only the total "votes cast" counter ticks up, as an illustration of a live count (the numbers are illustrative, not real tallies).
- **Voter details:** the verified state is a placeholder ("Lagos State") and the scanned card is a blank placeholder card with no personal data.

## Storyboard (cuts on beats)

| # | Time | Scene | On screen | Motion | Sound |
|---|---|---|---|---|---|
| 1 | 0.0–3.5 | **Hook** | Near-black. "Nigeria votes in" / "**2027.**" in Aspekta Extralight, huge. At 1.9 both lines swap to "You can vote" / "**today.**" | Lines rise from a mask (the hero's own reveal, expo.out); the swap pushes the old lines up and out | Filtered Am pad, soft high plucks; half-time kick from 2.0; riser into the drop |
| 2 | 3.5–6.5 | **Reveal** | The real site: header (N logo, NaijaVotes, Elections / Vote / FAQ, Log in, Sign up), hero "Vote in 2027 / before 2027.", subline, "Cast your vote →" and "See the ballots" | Header slides down, headline lines rise, subline fades up, buttons pop; slow push-in | Full groove drops at 3.5 |
| 3 | 6.5–10.0 | **Verify** | Left: "Scan your voter's card." Right: "Your ballot" with steps ✓ Create your account / ② Scan your voter's card + button / ③ Cast your votes | Cursor taps the button (8.0) → a blank placeholder card with a green scan line → step 2 turns ✓ "Verified · Lagos State" (9.0) → step 3 lights up with the two races | Click on the tap, rising shimmer on the scan, bell on verified |
| 4 | 10.0–13.5 | **Vote** | Left: "One vote. Totally secret." Right: "Presidential election", the first five ballot rows | Rows stagger in; frost and blur cover the rows with a lock and "Your vote stays secret" (10.85); the pick happens under the frost (11.5); the cursor comes out and presses "Review vote" (12.5) | Downward whoosh under the frost, clicks on 11.5 and 12.5 |
| 5 | 13.5–17.0 | **Live** | Left: "Watch the count move live." Right: "Presidential race", "N votes cast · 18 candidates", three metal podium steps with "?" seats | Steps rise on 14.0 / 14.5 / 15.0; counter rolls 0 → 12.4K | A rising note per step, quiet ticks under the counter |
| 6 | 17.0–20.0 | **Outro** | N logo + NaijaVotes, "Vote in 2027 / before **2027.**", "Cast your vote →", "18 presidential tickets · 28 governorship races" | Everything settles by 18.1 and holds | Final Am chord rings out, fades by 20.0 |

Durations: 3.5 + 3.0 + 3.5 + 3.5 + 3.5 + 3.0 = **20.0 s**. Scenes change by dipping through the background (old content out over 0.2 s, new content in), never by crossfading.

**Poster / frame 0:** the settled outro at 18.8 s.

## Visual identity (from the source)

- **Colors (dark theme):** background `#0a0a0b`, foreground `#f4f4f5`, muted `#9a9aa1`, card `#111113`, border `#232326`, primary green `oklch(0.52 0.14 152)`, soft green `oklch(0.25 0.06 152)`.
- **Font:** Aspekta (`frontend/public/fonts`), Extralight/Light for display, Medium/Semibold for UI.
- **Shape:** fully rounded pills, `2rem` panels, no shadows, brushed-metal podium gradients from `globals.css`.
- **Build:** the project's own `globals.css` compiled with the project's own Tailwind (`@tailwindcss/node` + oxide), with the video's markup copying class lists from `Button`, `Logo`, `HeroHeadline`, `Step`, `Ballot`, `Avatar` and `CandidateResults`. Icons are the project's Hugeicons paths.
