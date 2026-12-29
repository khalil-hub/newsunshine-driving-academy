# Drive Left Japan

A website for people in Japan who are converting a foreign driving licence to a Japanese one (外免切替, *gaimen kirikae*). Its home page is a short game: you drive through five questions, and later drives bring other ones. It also has a 50-question mock test and a waitlist form, in English and Japanese. The mock test stays closed until enough of its questions are approved.

The site is a set of plain files with no server or database of its own. How it looks and plays is described in [the playable redesign](docs/superpowers/specs/2026-12-29-playable-redesign-design.md). Two older documents hold the rest: [the landing page](docs/superpowers/specs/2026-12-28-landing-page-design.md) and [the mock test](docs/superpowers/specs/2026-12-28-mock-test-design.md).

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22.23.4 or newer. Install the project once:

```
npm install
```

Start the site, then open the address it prints. The page updates as you edit. Press Ctrl+C to stop.

```
npm run dev
```

## Check your changes

Check the texts, game and scoring rules and form rules (a few seconds):

```
npm test
```

Check the code for mistakes, such as a missing translation:

```
npm run check
```

Install the test browser. You only need to do this once:

```
npx playwright install chromium
```

Try the whole site in that browser, at phone and desktop sizes (several minutes):

```
npm run e2e
```

These tests build their own copies of the site, with a fixed set of approved questions. The real approvals do not affect them.

## Build the site for publishing

This puts the finished site in the `dist` folder. Upload that folder to any host for static sites, at the top level of the domain.

```
npm run build
```

## Change the text

- Page text: `src/i18n/en.ts` and `src/i18n/ja.ts`
- The 16 questions of the game: `src/data/questions.ts`, two for each of its eight scenes, one true and one false. A drive takes five scenes. What each scene shows is in `src/game/scenes.ts`, its characters in `src/game/sprites.ts`, and its line and name in `game.found` in both language files. For a new scene, add its id to `sceneIds`, and `npm run check` lists what is missing.
- Mock test questions: `src/data/mock/questions/`, one file per topic. Read "The mock test's questions" below first.
- Pass rates, the test's format and source links: `src/data/facts.ts`

In the Japanese text, `\u2060` marks a place where a line must not break, and `\u200b` one where it may. Readers do not see them.

## The mock test's questions

The mock test opens by itself when every topic has twice as many approved questions as one test uses: 100 in all. Until then `/mock/` says "Coming soon", nothing else links to it, and `npm run build` leaves every question out. When it opens, the header, the footer, the home page and the result of the game link to it, and the privacy notice changes to match. You do not need to change any text.

To see the site as it will be then, with every drafted question, build it into the `dist-drafts` folder:

```
npm run build:drafts
npm run preview -- --outDir dist-drafts
```

Every mock test page of that build says that its questions are unchecked. Never publish it. A line in a `.env` file cannot turn a normal build into this one.

To add or change a question:

1. **Draft.** Read the official text first, then write the question in your own words, in both languages. Put it in its topic's file in `src/data/mock/questions/`, with the law and article it rests on.
2. **Check.** Run `npm test`. Then run this to check that every cited article exists. It downloads the laws into the folder you name:

   ```
   node scripts/check-basis.ts ../laws
   ```

   Add `--show` and a question's id to read the text it cites.
3. **Approve.** Make the review page:

   ```
   node scripts/export-review.ts ../review-page
   ```

   Publish the two files it writes as a private Claude artifact, outside the site, or ask Claude to. There the founders choose Approve, Needs a fix or Reject for each question. Make and publish the page again whenever a question changes.
4. **Import.** Ask Claude to save the page's `decisions` collection to a file. Then run:

   ```
   node scripts/import-approvals.ts ../decisions.json
   ```

   This replaces `src/data/mock/approvals.json`, lists what still needs a fix, and counts the approved questions. The 16 on the home page are counted on their own line. They are on the site whether approved or not, so make sure that all of them are. Commit that file, then build and publish the site again. Keep the decisions file out of the repository, because it holds the founders' notes.

An approval belongs to the exact wording that was approved, in both languages, together with the answer, the topic and the legal basis. If any of these changes, the question leaves the site until it is approved again, and the mock test closes if too few are left. The invisible line-break marks `\u2060` and `\u200b` are the only exception: you can add or remove them without a new approval.

Keep at least twice as many questions in every topic as one test uses, or `npm test` fails. You can add more, or drop one that was rejected.

If you change a question's statement or answer while someone is taking a test, that visitor's answer to it is removed, and the page asks for a new one. If you remove a question, a test under way that asks it is deleted, with a message. If the time was already up, the test is scored without the answer, and the result says so. Past results stay, but no longer show a mistake whose question has changed.

## Add a language

This example adds Vietnamese (`vi`).

1. In `src/i18n/types.ts`, add `'vi'` to `Locale`.
2. Copy `src/i18n/en.ts` to `src/i18n/vi.ts`, rename `en` to `vi` inside it, and translate the text.
3. In `src/i18n/index.ts`, import the new file and add `vi` to `copy` and to `locales`.
4. In every language file, add the new language's name to `nav.languages`.
5. In `src/data/questions.ts` and the files in `src/data/mock/`, add a `vi` text wherever there is an `en` and a `ja` one. This changes the wording that was approved, so every mock test question must be approved again.
6. Copy the folder `src/pages/ja` to `src/pages/vi`, and change `locale="ja"` to `locale="vi"` in every file.
7. Run `npm run check` and `npm test`. They find text that is missing. They cannot find text you copied but did not translate, so read every page in the new language yourself.

The site's fonts do not cover every script. Korean or Chinese, for example, needs another font in `src/components/Fonts.astro` and `src/styles/global.css`.

## Open the waitlist

The form is not on the site until it has somewhere to send sign-ups. To open it:

1. Finish the waitlist items under "Before launch" below.
2. Create a file named `.env` in the project folder with the address your form service gives you:

   ```
   PUBLIC_WAITLIST_ENDPOINT=https://address-from-your-form-service
   ```

3. Build and publish the site again. If your host builds the site for you, set the same name and value in its settings instead.

The address must start with `https://`. If it does not, the build stops and says so. The address is visible to visitors, so never put a password or secret key in it. The form sends `email`, `stage` and `locale` (the page's language). To close the form, remove the address, then build and publish again.

## Before launch

Decisions for the owners:

- [ ] Choose the form service or inbox that receives sign-ups.
- [ ] Choose the domain and hosting. Then set `site` in `astro.config.mjs` to the full address, such as `https://example.com`, so that search engines can link the two languages.

Content:

- [ ] Make sure that all 16 questions of the game are approved. They are on the site whether approved or not, and nothing there says that they are unchecked. `import-approvals.ts` counts them on their own line. Make and publish the review page again first: one from before these changes has only five of them. Still to be approved:
  - the 11 questions that came with the later drives: `railway-crossing-stop`, `stopping-near-intersection-not`, `pedestrian-at-crosswalk-first`, `stopped-car-at-crosswalk-stop`, `unmarked-road-speed-limit-30`, `stop-sign-roll`, `stop-sign-stop`, `ambulance-behind`, `ambulance-behind-speed`, `puddle-manners` and `puddle-duty`;
  - `unmarked-road-speed-limit`, whose text is the same but which now cites Article 11 of the Enforcement Order.
- [ ] Have someone fluent in Japanese check every question of the game, in both languages, against the current law.
- [ ] Open the Jiji Press article (`sourceUrl` in `src/data/facts.ts`) and check the pass rates against it.
- [ ] Check the test format (50 questions, 90% to pass) against the 2026 White Paper on Traffic Safety.
- [ ] Open the police link (`policeUrl` in the same file) and check that it is the right page.
- [ ] Have someone whose first language is Japanese read the home page and play the game in Japanese. Start with the first question on the sign.
- [ ] Have someone who knows Japanese roads look at the eight scenes: signs, road markings and who drives where.

Before opening the mock test:

- [ ] Read the rules of the written test at the police sources: 50 questions, 30 minutes, 45 correct to pass, and whether every question is true or false.
- [ ] Approve at least 100 questions, twice what one test uses in every topic.
- [ ] Have each founder take one full mock test in each language.
- [ ] Have someone whose first language is Japanese read the mock test, the questions and the privacy notice in Japanese.
- [ ] Check that the link to the police guide (`guide` in `src/data/mock/basis.ts`) opens the current edition. Its file name, `20261106kyousoku.pdf`, holds a date and will change. Repeat this check from time to time.

Before opening the waitlist:

- [ ] Publish contact details in the privacy notice, in place of the line that promises them. It is under `privacy` in both language files. Update the line there that says the form is switched off, too.
- [ ] In the same notice, name the form service, and say why the form asks which stage of the test people are at.
- [ ] Confirm that the form service accepts JSON sent from another website (a "cross-origin" or "CORS" request).
- [ ] Confirm that it answers with an error status, not a 2xx one, when it rejects a sign-up. Otherwise visitors are thanked by mistake.
- [ ] Confirm that it copes with the same email sent twice.
- [ ] Send a real sign-up and check that it arrives.

Devices:

- [ ] Try the site on a real iPhone, and in Safari and Firefox. Play the game with the wheel, by swiping and with the buttons. Double-tap the answers: the explanation must not be skipped.
- [ ] On the same devices, take a mock test. Turn the phone sideways in the game and in the test. Lock the phone during it, continue it after closing the page, open the result again from the start screen, and clear the results at the end.
- [ ] Try the site with a screen reader. Listen for messages of the game and the form that are read twice. In the mock test, listen for the time warnings and the message after clearing the results.

## Known security notice

`npm audit` reports problems in `svgo`, a tool that Astro uses, and in packages `svgo` depends on. The only fix it offers is an older version of Astro, so do not run `npm audit fix --force`. Check again when you update Astro.
