# Drive Left Japan: playable redesign

Date: 2026-12-29, changed the same day after the first person tried it. This replaces the look, layout and page structure in [the landing page design](2026-12-28-landing-page-design.md) and the look in [the mock test design](2026-12-28-mock-test-design.md). What those say about questions, scoring, saving, approval, the waitlist and privacy still holds.

**Idea.** You are in the driver's seat, on the left side of a Japanese road, and you turn the wheel to answer. Whatever you answer, the road shows why the rule exists: the train comes, someone steps out from behind the van.

One summer day carries it: each question is later in the day, and the result is a night festival with one firework for each right answer. The five you met on the road stand under the lanterns, marked ○ or ✕. The next drive meets others.

## Values

Colours, type sizes and timings are in `src/styles/global.css` and the components. The seven skies are in `src/game/day.ts`.

**Type.** Display: Dela Gothic One, only for headings, scores and big numbers. Everything else: LINE Seed JP. Both have the SIL Open Font License and are served by the site itself. `src/components/Fonts.astro` puts into each page only the font parts that its own text needs. Japanese pages use weight 700 in place of 800, which saves about 350 KB.

| | 390 px | 800 px and up |
| --- | --- | --- |
| h1 on the sign | 8.4vw, 28 to 48 px, line 1.15 (Japanese 1.35) | 48 px |
| Question | 17 px / 1.45 bold (Japanese 16 / 1.6) | 21 px (Japanese 19) |
| Sheet heading | 23 px | 23 px |
| Body | 16 px / 1.6 (Japanese 1.75) | same |
| Smallest text | 14 px, chips on a very small phone 13 px | 13 px |

**Colour.** Ink `#12233f`, sign blue `#0b4ca3`, car yellow `#ffc91f` (main action), asphalt `#3d4858`, mist `#eef4f8`, white. Red `#c8102e` and green `#00734a` only mean wrong and right, always with ✕ or ○ and the word. The clock of the mock test also turns red. Text over the sky always sits on a sign or a white chip, so its contrast holds at every time of day.

**Space.** Page edge 12 px on the game, 20 px below it. Section padding 64 px (88 px wide). Corners: sign 16, sheet 22, button 14, round pads. Touch targets 44 px or more, except the two languages, which are 36 px high in a 44 px chip.

**Motion.** Press 120 ms. Sheet up 320 ms. Stamp 340 ms. Drive between questions 2.05 s, after up to 0.95 s in which whoever is on the road gets out of the way. Reveal 1.9 s before the sheet, 1.6 s after a wrong answer. The wheel answers at 58 degrees and springs back before that. Nothing moves on its own except two nudges of the wheel on arrival. The draw loop stops when nothing moves or the game is off screen.

## Home

| State | What happens |
| --- | --- |
| First visit | The sign asks which side to drive on. Cockpit: Left, wheel, Right. The wheel nudges twice. The top of the crosswalk below shows at the bottom edge, so the page visibly continues. |
| Right chosen | "Other side! Japan drives on the left. Turn left to start." An oncoming kei truck comes in its own lane; the car does not move. Then the Left button glows and the wheel nudges left. No penalty. |
| Left chosen | "Left it is." The car pulls into the left lane and drives to question 1. |
| Answering | The question comes up the road as an overhead sign and stops in place. Answer by wheel, by swiping across the scene, by the ○ and ✕ buttons, or by the left and right arrow keys. The ring round a button fills as the wheel turns. |
| Right | ○ stamp under the sign, the reveal plays, then the sheet: verdict and "Answer: True" or "Answer: False", one line on what was there, explanation, law, Drive on. |
| Wrong | ✕ stamp. The car rolls on as the answer said and brakes hard: the picture dips, white lines rush in, whoever is there takes fright. Nobody is touched. Then the same sheet. |
| End | Score sign, fireworks equal to the score, the five characters. They stir once, to show that they can be tapped, and each opens its question again. The sky itself is a button that sets off another one, for a tap or a key. With mistakes, the main button retries only those scenes, each with its other question; with none, it is the 50-question test. "Drive again" and Share are two equal buttons below it. Eight small rings show who has been met on all drives; a gold one has both its questions answered right, and the text says so. After a retry the sign and the shared text give the score of the first go too. |
| Returning | Starts with a new drive. The same rings hang in the sky under the opening sign, without words, once anyone has been met. They take no room, so nothing moves. The browser keeps who was met, which questions were answered right and the last five questions, under `drive-left-japan.met`. If it refuses, they last for the visit. Two tabs add to each other. If a mock test is under way, the yellow band's button becomes "Continue: question n". |
| Other language | The same drive goes on at the same place. The language link carries the questions and answers after its "#", which browsers do not send to the site, and the page removes it on arrival. |
| Reduced motion | No drive, jolt, nudge or stamp. Scenes cut, the reveal is one still frame with the thing in view, fireworks are still. |
| No script | A picture of the first scene, the heading, a notice, both pass rates in plain text, and every fold still opens. The notice shows only when scripts are off or one failed to load, never while it is slow. |

**The drives.** Eight scenes, each with a true and a false question. The first drive meets the first five in their order. Each later one takes the three that the last one left out and two of its five with their other question, so no question comes twice in a row, and it starts with one the last did not have. Two or three of the five answers are True. The rules are in `src/lib/drive.ts`. The hour belongs to the stop, not to the scene.

**The scenes**, after a right and a wrong answer. While the sheet is up, the camera looks at whoever is there.

| Scene | Right | Wrong |
| --- | --- | --- |
| Train | Runs by; the guard waves | Has stopped; its driver has seen you |
| Cyclist | Rides past and waves | Foot down in front of you |
| Schoolchild | Crosses, turns and bows | Hops back to the kerb |
| Grandmother | Comes from behind the van and thanks you | Stops short; her oranges roll across |
| Cat | Crosses and sits | Back up, tail like a brush |
| Noodle rider | Passes and waves | Brakes; a bowl leaves the tray and lands on it |
| Ambulance | Passes on the right | Stuck, large in the mirror |
| Man in the new suit | Raises his hat | Splashed; water on the windscreen |

**Below the game**, one idea each: guess the current pass rate on a 20-stripe crosswalk, then see the real one; the 50-question test; what is still to come, as a plain list without a date; what is good to know, folded; the waitlist, in a fold, only once it has an address to send to; the footer.

## Mock test

The same day, but still. A strip on top holds a sky that goes from noon to night as the 30 minutes pass and a car that moves with the question number. Both repeat what the text says, so they are hidden from screen readers. The strip changes at most once a second. The car drives in the far lane, which is the left one. The strip shrinks on short screens, and on a phone held sideways only its sky is left.

- **Start:** three numbers, one button, the rules in a fold. Recent results and "Clear my results" are in one more fold, shown when anything is saved. It opens by itself when it holds the way on, and when a visitor comes back from a result they opened there.
- **Question:** no wheel, no verdict, no automatic move to the next. Same ○ and ✕ as home; the chosen one fills dark. The buttons are at the bottom of the screen, or on the right when it is wide but not tall, in the same place for every question; a longer question scrolls behind them. If very large text would make them cover more than about half the screen, they move below the question. True and False take no press within a second of another press in the same spot. On a phone only the language switch stays on top, so that a visitor can change language during a test.
- **List:** a car park. A yellow bay is answered, an empty one is not, a white corner is "check later". 5 across on a phone, 10 when wide.
- **Finish:** the count of unanswered questions, then the numbers of those and of the ones to check later, each a button that goes there, and two buttons.
- **Result:** the car stops at the score, the pass line stands at 45. Fireworks only on 45 or more. Then what to study, topics, and mistakes, each folded: three, then "Show all". A topic with mistakes is a button that shows only those, opened.
- **Practice:** the main button after mistakes. The missed questions one at a time, without a clock, with the answer, the reason and the law at once. It ends with "You got 17 of 30 this time.", the ones still missed once more, and the way back. Nothing of it is saved, it predicts nothing, and the result stays as it was. The rules are in `src/lib/mock/practice.ts`.
- **Last 5 minutes:** the clock turns red. The spoken warnings stay.
- **Messages:** a white panel with a yellow edge above the main button. "Not saved" during a test is above the question, so that no button moves.
- **Closed:** "Coming soon", a link back to the five questions, no button. Nothing else links to the page.

## Rules for changing it

1. **Camera.** `world.frame` gets the gap between sign and panel and sets horizon and eye height to fit. It runs after every change of text or size. That is what makes long Japanese and 320 px work. If the gap would be too small, as with very large text, the game grows and the page scrolls.
2. **Sprites** are SVG drawn once to small bitmaps in the browser, then copied each frame. They load after first paint. `Poster.astro` draws the first scene from the same sprites as inline SVG; that is the first paint.
3. **Touch.** `touch-action: none` on the wheel only; `pan-y` on the scene, so the page still scrolls. The wheel is hidden from screen readers because the buttons do the same. Every gesture has a button.
4. **Focus.** A new question: its text. An answer: the Drive on button, with verdict and explanation in the live region. The result: the score. Focus does not move on first load, nor away from another part of the page.
5. **Arrow keys** work only while the game is on screen and no field or dialog is in use.
6. **Game rules** are pure functions in `src/lib/quiz.ts`, and those of the wheel in `src/lib/wheel.ts`.
7. **Traffic stays legal and on the left.** Cars and bicycles keep left; the far track runs left to right; the 5 m are measured from the edge of the intersection; stop lines sit before crossings; the diamond comes before a crosswalk; the unmarked road has no centre line, edge line or speed sign until the answer. `tests/unit/stage.test.ts` checks what it can.
8. **"30 km/h" and "5 m" are explanations**, not real markings. They appear only after the answer. "30" is a label in the air, because on the road it would look like a marking that the question says is not there.
9. **Share** uses the phone's share sheet, or copies the text. It says what the visitor scored and nothing about passing. If the browser refuses, the text is shown to copy by hand.
10. **Size.** Everything needed to play or to take the test fits without scrolling down to 667x375 and 320x568. Up to 720 px of height, on a screen at least 560 px wide, the sheet stands beside the road. Up to 620 px there the wheel goes, the buttons move to the edges, and the hint says to swipe. When the sheet leaves less than 200 px of road, the sign shrinks to its question alone.
11. **Scenes** are in `src/game/scenes.ts`, one entry each, and `world.lay` makes a road of whichever five it is given. A scene is a function of the moment, so both endings can be tested without a browser. They must be at rest until "Drive on", and the car must not wait a full second after it.
12. **Numbers** come from `src/data/facts.ts`, not from the text. Text is in `src/i18n/`.

## Removed, and why

| Removed | Why |
| --- | --- |
| "Most attempts now fail" and its two buttons | It scares, then asks to be read. The game replaces it. |
| Pass rate charts for both tests | Now one guess, about the written test. |
| "What examiners check" | The crossing and crosswalk rules are now played. |
| "Why we are building this" | About us, not about the visitor. |
| Roadside pictures | Decoration beside text. |
| The switched-off waitlist form | It does not work yet, so nothing shows until it does. |
| Descriptions of coming features | They are only names in a list until they exist. |
