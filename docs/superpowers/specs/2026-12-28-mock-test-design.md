# Drive Left Japan: 50-question mock test

Status: waiting for approval

## Intent

Licence converters should be able to find out whether they are ready before they book the real written test (知識確認). The mock follows the real rules, then shows which topics to study and the law behind every mistake. That report, and a person having checked every question, is what sets it apart from the free practice sites.

Success: someone finishes a mock, knows which topics to study next, and comes back to try again.

## The real test

50 text-only questions in 30 minutes, 45 correct to pass (Fukuoka and Shizuoka police). True/false is confirmed for Kanagawa only, through a secondary source. These facts came from search extracts and must be read at the source before launch.

## Goals

- A free 50-question mock at `/mock/` and `/ja/mock/`, opening straight away.
- Results by topic, and a review of every mistake with its explanation and legal basis.
- About 150 original questions in English and Japanese, each approved by one of the founders before the public sees it.
- A private review page where the founders approve, correct or reject questions.

## Non-goals

Accounts, progress across devices, usage tracking, payments, the AI tutor, picture questions, and languages beyond English and Japanese.

## Anti-goals

- No unapproved question on the public site.
- No question copied from an existing question bank or from the police guide's own wording.
- No claim that a good score means passing the real test.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. On the current site, no accounts (chosen)** | Cheap and quick to open; results stay on one device and the founders cannot see scores |
| B. Accounts from day one | Progress everywhere, but needs a database, logins and care of personal data |
| C. One fixed set of 50 | Quickest, but people memorise it and the score stops meaning much |

## The test

```
Start      50 questions · 30 minutes · 45 to pass
           [Start the test]     (or [Continue], if one is under way)
Test       Question 12 of 50                    18:42 left
           statement
           [True]  [False]      [ ] Check this one later
           [Previous] [Next]    [All questions] [Finish]
Finish     41 of 50: below the pass mark of 45
           Signs 7/8 · Pedestrians 4/6 · Parking 3/6 ...
           Study first: Parking, Pedestrians
Review     Each mistake: your answer, the right one, why, and the law
           [Try another test]
```

- No feedback before the end. Answers can be changed until then.
- "All questions" lists 1 to 50 and shows which are unanswered or marked for later.
- Finish asks for confirmation and says how many are unanswered. Unanswered questions count as wrong.
- The clock runs from the start time, so reloading or closing the page does not pause it. At zero the test ends and is scored, including when that happened while the page was closed.
- The remaining time is announced to screen readers at 5 minutes and 1 minute only.
- The attempt and the last 10 results are kept in the browser. If the browser refuses storage, the test still works but cannot be continued after a reload, and the start screen says so.
- Switching language keeps the attempt, because it stores question ids, not text.
- The result page says that this is practice and does not predict the real result.
- Correct answers can be found in the page's source. That is acceptable for free practice.

## Questions

Each has an id, topic, answer, statement, explanation and basis (law and article, with a link to the official text) in both languages. About half are true. Signs are described in words, as the real test has no pictures.

| Topic | Per test | Drafts |
|---|---|---|
| Signs and road markings | 8 | 24 |
| Traffic lights and police signals | 5 | 15 |
| Intersections and right of way | 7 | 21 |
| Pedestrians, bicycles and crossings | 6 | 18 |
| Speed and following distance | 5 | 15 |
| Lanes, turning and overtaking | 6 | 18 |
| Stopping and parking | 6 | 18 |
| Railway crossings, hills, night and expressways | 4 | 12 |
| Driver duties, alcohol and accidents | 3 | 9 |
| **Total** | **50** | **150** |

The official test's topic weights are not published as far as we know, so these are our own.

A test draws the "per test" number at random from each topic, leaving out questions from the previous attempt where enough others exist, then shuffles them.

**The mock opens to the public when every topic has twice its "per test" number approved: 100 questions in all.** Until then the public site shows "Coming soon" and does not link to it.

## Checking the questions

1. Claude drafts each question from the official law text, not from memory, and records the article and link.
2. The review page shows them by topic with both languages, the answer, the explanation and the link. The founder chooses **Approve**, **Needs a fix** (with a note) or **Reject**.
3. Claude applies the notes. A changed question goes back to be checked again.
4. Claude copies the decisions into the repository. The build includes only approved questions.

- One approval is enough. The latest decision on a question counts, and the page shows who made it and when.
- An approval belongs to the exact text that was approved. If the text changes later, the build leaves the question out until it is approved again.
- The review page is a private Claude page, separate from the site. The second founder needs a Claude account and must be invited to it as an editor.
- The five questions already on the landing page join the review too.

## Constraints

- Static site as today: no server, no new runtime dependency.
- Same design, accessibility and phone-first standards as the landing page.
- Until enough questions are approved, the private preview may show drafts, with a clear "unchecked questions" label. A normal build can never include them.
- The privacy page explains what is kept in the browser and how to clear it.

## Before the public launch

- Read the test's rules at the police sources above.
- 100 approved questions, spread as required.
- Founders take one full mock in each language.

## Left to the builder

File layout, storage format, exact wording, and the look of the question list, within the existing design.
