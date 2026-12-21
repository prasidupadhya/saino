# Saino (साइनो)

Saino is an open-source Nepali family relation builder. Tap a chain step by step, such as `आमा -> दिदी -> श्रीमान्`, to see the Nepali word in Devanagari and Roman letters, why that word is used, and what that relative calls you back.

Try it at [nepalisaino.vercel.app](https://nepalisaino.vercel.app).

## Features

- Pick whether you are a man or a woman, since some Nepali relation words depend on the speaker.
- Build a chain up to 8 steps with only valid next relations shown at each step.
- Undo a step, jump back to any point in the chain, or start over.
- See common alternate spellings and regional versions (such as Eastern Nepal `बडाबुबा` and `बडीआमा`).
- Separate what you call someone to their face from how you describe the relation when they differ (such as in-laws and cousins).
- Answer a single follow-up question when a chain depends on age or loops back to you.
- Treat cousins as brothers and sisters in longer chains, such as a cousin's husband, and mark those words as worked out.
- Say plainly when a chain is not covered.
- Search every word on the dictionary page, filtered for a man or a woman. Common spellings all work, such as `fupu`, `kaaka`, `भाई` and "mother in law".
- Share a link that opens the same chain directly.
- Hear small sounds with each tap and animation, with a button to turn them off.
- Play a 10 question quiz, then send a challenge link so a friend gets the same questions.
- See every source on its own page, linked from the footer.
- Flag words where public sources disagree instead of quietly guessing.

## Word status

Every word in Saino starts as unapproved and is drafted from public Khas-Nepali reference pages. Household words vary by family, region, and community. A printable review sheet can be generated with `npm run review-table` to check every word with Nepali-speaking relatives.

## Running locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Build the static site into `dist/`:

```bash
npm run build
```

Run tests:

```bash
npm test
npm run test:e2e
```

## Project layout

- `src/kinship/`: Pure TypeScript relation rules, terms, reduction, and reciprocal lookup with no UI code.
- `src/quiz/`: Quiz questions, scoring codes and challenge links, also with no UI code.
- `src/components/`: React UI components for the header, chain bar, step picker, and result view.
- `src/styles/`: Design tokens and stylesheet.
- `tests/unit/`: Known-answer tests, call-back symmetry tests, and exhaustive 1 to 4 step UI checks, with sampled chains from 5 to 8 steps.
- `tests/e2e/`: Playwright browser tests at 360px, 768px, and 1440px.

## License

The code is under the [MIT License](LICENSE). The fonts, Baloo 2 and Anek Devanagari, are under the SIL Open Font License 1.1.
