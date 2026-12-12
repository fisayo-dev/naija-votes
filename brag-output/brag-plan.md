# NaijaVotes: launch video plan

**Format:** landscape 1920×1080, 30 fps, 20.0 s (600 frames)
**Tone:** `polished` with `default` energy. Clean, confident, a little cheeky, carried by the site's own line "Vote in 2027 before 2027."
**Music:** 120 BPM, 4/4 (beat = 0.5 s, bar = 2 s). Minor-key, warm, modern: soft kick, clap on 2 and 4, sub bass, plucked chords in A minor. Every cut lands on a beat.

## The answers

- **What is it?** A simulation of Nigeria's 2027 general election. Sign up, verify with your voter's card, cast one vote per race, and watch results update live.
- **Who is it for?** Nigerians who want a say (or a preview) before the real polls in January 2027.
- **What sets it apart?** Real INEC candidate lists (18 presidential tickets, 28 governorship races), identity verification by scanning your card, one vote per person per race, and live results.
- **Best claim:** "Vote in 2027 before 2027." (the hero line)
- **Visual hook:** the hero's light display type on near-black, with "2027." turning green.
- **Real UI to show:** the hero, the "Your ballot" steps (Scan your voter's card → Verified), the ballot (candidate rows with photos and party logos, radio select, "Review vote"), and the live results podium with brushed-metal steps.
- **Share caption:** "Nigeria votes in 2027. You can vote today."

## Neutrality and privacy

This is a political product, so the video must not suggest anyone is winning or endorse anyone:
- **Ballot scene:** the cursor picks a row, and a privacy blur covers the selection before you can tell who it is ("Your vote stays secret", from the site's FAQ).
- **Results scene:** the three faces sit in the same unranked arrangement as the share image (Atiku, Obi, Tinubu; no rank numbers, party logos on the badges). Only the total "votes cast" counter ticks up, as an illustration of live results. No per-candidate numbers or percentages.
- **Voter details:** the verified state shown is a placeholder ("Lagos State"). There is no real voter data anywhere.

## Storyboard (cuts on beats)

| # | Time | Scene | On screen | Motion | Sound |
|---|---|---|---|---|---|
| 1 | 0.0–3.0 | **Hook** | Near-black. "Nigeria votes in" / "**2027.**" in Aspekta Light, huge. Then the second line flips: "You vote today." | Lines rise from a mask (the hero's reveal). "2027." fills green on beat 3 | Soft riser into the kick on 0.0, filtered chord |
| 2 | 3.0–6.0 | **Reveal** | The real site: header (N logo, NaijaVotes, Elections / Vote / FAQ), hero "Vote in 2027 / before 2027.", subline, and the buttons "Cast your vote" and "See the ballots" | Header slides down, headline lines rise, buttons pop; slow push-in | Full beat drops at 3.0 |
| 3 | 6.0–9.5 | **Highlight 1: verify** | "Your ballot" steps: ✓ Create your account; ② Scan your voter's card + button; ③ Cast your votes. Caption: "Scan your voter's card." | Cursor taps the button → card-scan sweep → step 2 turns green ✓ "Verified · Lagos State" → step 3 lights up | Soft click on the tap, airy shimmer on the scan |
| 4 | 9.5–13.0 | **Highlight 2: vote** | Presidential ballot: candidate rows with real photos and party logos. Caption: "One vote. Totally secret." | Rows stagger in; cursor clicks a row; the radio fills; a frosted blur sweeps across with a lock icon; "Review vote" pressed | Click, then a muted whoosh under the blur |
| 5 | 13.0–17.0 | **Highlight 3: live** | Results podium (silver / gold / bronze brushed metal), three faces with party badges, a LIVE dot, "votes cast" counter ticking. Caption: "Watch the count move live." | Steps rise one by one on beats; counter rolls | Ticks sit under the hats |
| 6 | 17.0–20.0 | **Outro** | N logo, "Vote in 2027 / before **2027.**", "Cast your vote →" button, "18 presidential tickets · 28 governorship races" | Everything settles by 18.0 and holds | Final chord rings out, tail fades by 20.0 |

Durations: 3.0 + 3.0 + 3.5 + 3.5 + 4.0 + 3.0 = **20.0 s**.

## Visual identity (from the source)

- **Colors:** background `#0a0a0b`, foreground `#f4f4f5`, muted `#9a9aa1`, border `#232326`, primary green `oklch(0.52 0.14 152)` (≈ `#16934f`), soft green `oklch(0.25 0.06 152)`.
- **Font:** Aspekta (`frontend/public/fonts`): Light for display, Medium/Semibold for UI.
- **Shape:** fully rounded pills, `2rem` panels, no shadows, metallic podium gradients from `globals.css`.
- **Build:** the project's own `globals.css` compiled with the project's own Tailwind (`@tailwindcss/node`), with the video markup's class lists copied from the components (`Button`, `Step`, `Ballot`, `Avatar`, `CandidateResults`).
