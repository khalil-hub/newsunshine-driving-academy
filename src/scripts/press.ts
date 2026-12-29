/** How long after a press further clicks are taken for the rest of a double-click or double-tap. */
const settleMs = 500;

/**
 * Gives a function that runs an action when a button is pressed, once for a double-click or
 * double-tap. Its second click can land on a button that has just appeared there, so the time is
 * shared by every button given to the same function.
 *
 * `reach` is how near the last press, in pixels, a click must be to be taken for the rest of it.
 * Leave it out to ignore every click that comes too soon, wherever it is, and every click the browser
 * counts as a later one of a run. With it, a long run of quick presses goes through at a slower pace.
 *
 * `wait` makes one button wait longer after a press nearby, for one that must not be hit by mistake.
 */
export function pressGuard(reach = Infinity) {
  let last = { time: -Infinity, x: 0, y: 0 };
  return (button: HTMLButtonElement, action: () => void, wait = settleMs) => {
    button.addEventListener('click', (event) => {
      // Touch screens may count each tap as a first click, so the time is checked too.
      // Clicks from the keyboard have a count of 0 and always go through.
      const tooSoon =
        event.timeStamp - last.time < wait &&
        Math.hypot(event.clientX - last.x, event.clientY - last.y) <= reach;
      const inRun = reach === Infinity && event.detail > 1;
      if (inRun || (event.detail !== 0 && tooSoon)) return;
      last = { time: event.timeStamp, x: event.clientX, y: event.clientY };
      action();
    });
  };
}
