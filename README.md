# Drive Left Japan

A website for people in Japan who are converting a foreign driving licence to a Japanese one (外免切替, *gaimen kirikae*). It has a landing page, a five-question sample quiz and a waitlist form, in English and Japanese.

The site is a set of plain files with no server or database of its own. The design is described in [the design document](docs/superpowers/specs/2026-12-28-landing-page-design.md).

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

Check the texts, quiz scoring and form rules (a few seconds):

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

Try the whole site in that browser, at phone and desktop sizes (about two minutes):

```
npm run e2e
```

## Build the site for publishing

This puts the finished site in the `dist` folder. Upload that folder to any host for static sites, at the top level of the domain.

```
npm run build
```

## Change the text

- Page text: `src/i18n/en.ts` and `src/i18n/ja.ts`
- Quiz questions: `src/data/questions.ts`
- Pass rates and source links: `src/data/facts.ts`

In the Japanese text, `\u2060` marks a place where a line must not break, and `\u200b` one where it may. Readers do not see them.

## Add a language

This example adds Vietnamese (`vi`).

1. In `src/i18n/types.ts`, add `'vi'` to `Locale`.
2. Copy `src/i18n/en.ts` to `src/i18n/vi.ts`, rename `en` to `vi` inside it, and translate the text.
3. In `src/i18n/index.ts`, import the new file and add `vi` to `copy` and to `locales`.
4. In every language file, add the new language's name to `nav.languages`.
5. In `src/data/questions.ts`, add a `vi` text wherever there is an `en` and a `ja` one.
6. Copy the folder `src/pages/ja` to `src/pages/vi`, and change `locale="ja"` to `locale="vi"` in both files.
7. Run `npm run check` and `npm test`. They find text that is missing. They cannot find text you copied but did not translate, so read every page in the new language yourself.

The site's fonts do not cover every script. Korean or Chinese, for example, needs another font in `src/layouts/Base.astro` and `src/styles/global.css`.

## Open the waitlist

The form is switched off until it has somewhere to send sign-ups. To open it:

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
- [ ] Decide which names and story to use in "Why we are building this".
- [ ] Choose the domain and hosting. Then set `site` in `astro.config.mjs` to the full address, such as `https://example.com`, so that search engines can link the two languages.

Content:

- [ ] Have someone fluent in Japanese check every quiz question, in both languages, against the current law.
- [ ] Open the Jiji Press article (`sourceUrl` in `src/data/facts.ts`) and check the pass rates against it.
- [ ] Check the test format (50 questions, 90% to pass) against the 2026 White Paper on Traffic Safety.
- [ ] Open the police link (`policeUrl` in the same file) and check that it is the right page.
- [ ] Have someone who knows the practical test check the tips about it.

Before opening the waitlist:

- [ ] Publish contact details in the privacy notice, in place of the line that promises them. It is under `privacy` in both language files. Update the line there that says the form is switched off, too.
- [ ] In the same notice, name the form service, and say why the form asks which stage of the test people are at.
- [ ] Confirm that the form service accepts JSON sent from another website (a "cross-origin" or "CORS" request).
- [ ] Confirm that it answers with an error status, not a 2xx one, when it rejects a sign-up. Otherwise visitors are thanked by mistake.
- [ ] Confirm that it copes with the same email sent twice.
- [ ] Send a real sign-up and check that it arrives.

Devices:

- [ ] Try the site on a real iPhone, and in Safari and Firefox. Double-tap the quiz answers: the explanation must not be skipped.
- [ ] Try it with a screen reader. Listen for quiz and form messages that are read twice.

## Known security notice

`npm audit` reports problems in `svgo`, a tool that Astro uses, and in packages `svgo` depends on. The only fix it offers is an older version of Astro, so do not run `npm audit fix --force`. Check again when you update Astro.
