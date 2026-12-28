# Drive Left Japan: landing page with sample quiz

Status: approved 2026-12-28

## Intent

Drive Left Japan helps foreign residents convert their licence to a Japanese one (外免切替, *gaimen kirikae*) without repeated failures. This first project is the public landing page. It explains the product, lets visitors feel the difficulty of the test through a short quiz, and collects waitlist sign-ups.

Success: a visitor understands within a few seconds who this is for, tries the quiz, and joins the waitlist.

## Audience

Residents of Japan who hold a foreign licence and must take the written and practical checks. First-time learners are not the audience for now.

## Goals

- Explain the problem, the product and the people behind it.
- A playable five-question quiz with an explanation and rule reference per answer.
- Waitlist sign-up.
- English and Japanese, with further languages added through translation files only.
- Works well on phones first.

## Non-goals

Accounts, payments, the 50-question mock, live AI, practical-test tools and the paperwork guide. Each is a later project.

## Anti-goals

- No invented testimonials, user counts or pass guarantees.
- No suggestion of police or government affiliation.
- No unbuilt feature presented as available; those say "Coming soon".
- No questions copied from existing question banks.

## Approaches

| Approach | Trade-off |
|---|---|
| Waitlist page only | Fastest, but asks for trust before showing anything |
| **Page with sample quiz (chosen)** | Slightly more work; questions must be written and checked. The quiz shows the problem and can grow into the product |
| Full app first | Slow; no feedback until finished |

## Page

```
[Drive Left Japan]                      [EN | 日本語]

Hero      Most attempts at the written test now fail.
          Prepare for the one you're taking.
          [Try 5 questions]  [Join the waitlist]
Problem   Pass rates before and after October 2025
Quiz      Question 1 of 5   [True] [False]  -> explanation
How       Quiz that finds weak spots / AI tutor in your language
          / practical-test coaching / paperwork guide (Coming soon)
Practical What examiners now check: crosswalks, rail crossings, hills
About     Why we are building this
FAQ       Who must take it, format, exemptions, not affiliated
Waitlist  Email + (optional) test stage
Footer    Sources, privacy, disclaimer
```

Visual direction: borrow from Japanese roads, not from generic app templates. Guide-sign blue, white road markings, and the red stop triangle used only for wrong answers and warnings. A centre line runs down the page on wide screens and the main content keeps to the left lane. Motion is slight and respects reduced-motion settings.

## Quiz behaviour

- True/false, one at a time. After answering: right or wrong, a short explanation, the rule reference.
- The end screen shows the score, says that the real check has 50 questions with a 90% pass mark, and links to the waitlist. It makes no prediction about passing.
- Fully usable by keyboard and screen reader; right/wrong is never shown by colour alone.
- Answers stay in the browser and are not stored or sent.

### Draft questions

| # | Statement | Answer | Why | Basis |
|---|---|---|---|---|
| 1 | At a railway crossing without a traffic light, the barrier is up and no train is in sight. You may slow down and cross without stopping. | False | Even with the barrier up, stop just before the crossing and confirm it is safe. You may cross without stopping only where a traffic light lets you proceed. | Road Traffic Act Art. 33 |
| 2 | You may stop briefly 3 metres from an intersection to let a passenger out. | False | Stopping is prohibited within 5 metres of an intersection, not only parking. | Art. 44 |
| 3 | A pedestrian is about to cross at a crosswalk without lights. You must stop and let them cross. | True | Pedestrians crossing or about to cross have priority. | Art. 38(1) |
| 4 | A car is stopped just before a crosswalk without lights. You may pass beside it slowly without stopping. | False | Stop before moving ahead of it; it may be hiding a pedestrian. | Art. 38(2) |
| 5 | On an ordinary road with no centre line, lanes, median or speed sign, the limit for cars is 60 km/h. | False | It has been 30 km/h since 1 September 2026. | Road Traffic Act Enforcement Order, 2026 amendment |

Before launch, a person fluent in Japanese checks each question, in both languages, against the current Japanese law text.

## Facts on the page

| Claim | Figure | Source |
|---|---|---|
| Written check pass rate, 2024 | 92.5% | National Police Agency via Jiji Press |
| Written check, Oct-Dec 2025 | 42.8% (11,716 of 27,354 attempts) | same |
| Practical check pass rate, 2024 | 30.4% | same |
| Practical check, Oct-Dec 2025 | 13.1% (3,041 of 23,245 attempts) | same |
| Written format | 50 questions, 90% to pass, since 1 Oct 2025 (was 10, 70%) | 2026 traffic safety white paper |

- Source article: https://www.jiji.com/jc/article?k=2026030200942&g=soc
- These count attempts, not people. The copy says "attempts" and gives the period.
- They were read from search extracts because the site was unreachable from the build environment. Someone opens the source before launch.
- Exemptions differ by country and change, so the FAQ links to the police pages instead of listing them.

## Waitlist

- Collects email and, optionally, the visitor's stage (not started / failed written / failed practical).
- States what the email is used for next to the button, and links to a short privacy notice.
- Submits to an external form service whose address is one configuration value.
- Until that value is set, the form is disabled and says sign-ups open soon. It never pretends to have saved an email.
- Shows clear success, invalid-email and failed-to-send states.

## How it is built (builder's calls)

- Astro, producing a static site: fast, cheap to host anywhere, with one small script for the quiz. The later app can live beside it.
- `/` is English and `/ja/` is Japanese. All text sits in one file per language; quiz questions are data, separate from the quiz code.
- Automated tests cover quiz scoring, matching keys across languages, and quiz and waitlist flows in a browser at phone and desktop widths.

## Still needed from the owners (does not block building)

1. Which form service or inbox receives sign-ups.
2. Names and story for "About". Until then it describes the mission without naming anyone.
3. Domain and hosting. Publishing is outside this project.
