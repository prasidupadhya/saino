# Saino (साइनो)

Saino is an open-source Nepali family relation builder. Tap a chain step by step, such as `आमा -> दिदी -> श्रीमान्`, or just ask "what do I call my mother's elder sister's husband", to see the Nepali word in Devanagari and Roman letters, why that word is used, and what that relative calls you back.

Try it at [nepalisaino.vercel.app](https://nepalisaino.vercel.app).

## Features

- Pick whether you are a man or a woman, since some Nepali relation words depend on the speaker.
- Ask in your own words, in English, Nepali or Nepali in English letters: "my mothers elder brothers wife", `fupu ko chhora lai ke bhanne`, `आमाको दिदीको श्रीमान्`, or "what does my mama call me". It also says hello back, knows "who calls me kaka", and suggests a word by age for friends and others outside the family. It runs in the browser with no AI, and says which word it did not understand instead of guessing.
- Build a chain up to 8 steps with only valid next relations shown at each step.
- Undo a step, jump back to any point in the chain, or start over.
- See common alternate spellings and regional versions (such as Eastern Nepal `बडाबुबा` and `बडीआमा`).
- Separate what you call someone to their face from how you describe the relation when they differ (such as in-laws and cousins).
- Answer a single follow-up question when a chain depends on age or loops back to you.
- Treat cousins as brothers and sisters in longer chains, such as a cousin's husband, and mark those words as worked out.
- Give a word for every chain. When no source lists a relation, Saino works it out from a few kinship rules, marks it as worked out, says which rule it used, and gives the exact description too, such as `भाउजूको बुबा`.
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

## Privacy

- No accounts, no cookies, and no server of ours that stores anything. The site is plain files.
- Vercel Web Analytics counts visits: the page, the site you came from, country, city, browser and device. It never gets what you type or which relative you looked up, because everything after the page name is cut off before sending (`src/utils/visits.ts`).
- What you type is read in your browser. It goes after the `#` in the address, which browsers never send to the server.
- Your browser keeps four small things, and other sites cannot read them: light or dark, sound on or off, recent quiz questions, and your Ask talk until you clear it or close the tab.
- A content policy blocks every script that is not part of the site, and blocks pages from sending data anywhere except to that visit counter.
- Like any website, the host (Vercel) sees which page was opened and from which IP address. A link you share holds the relation in it.

## Project layout

- `src/kinship/`: Pure TypeScript relation rules, terms, reduction, and reciprocal lookup with no UI code.
- `src/kinship/workOut.ts`: The rules for relations no source lists.
- `src/ask/`: Reads a typed question into chains, with no UI code.
- `src/quiz/`: Quiz questions, scoring codes and challenge links, also with no UI code.
- `src/components/`: React UI components for the header, chain bar, step picker, and result view.
- `src/styles/`: Design tokens and stylesheet.
- `tests/unit/`: Known-answer tests, questions in plain words, call-back symmetry tests, and exhaustive 1 to 4 step UI checks, with sampled chains from 5 to 8 steps.
- `tests/e2e/`: Playwright browser tests at 360px, 768px, and 1440px.

## License

The code is under the [MIT License](LICENSE). The fonts, Baloo 2 and Anek Devanagari, are under the SIL Open Font License 1.1.
