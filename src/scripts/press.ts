/** How long after a press further clicks are taken for the rest of a double-click or double-tap. */
const settleMs = 500;

/**
 * Gives a function that runs an action when a button is pressed, once for a double-click or
 * double-tap. Its second click can land on a button that has just appeared there, so the time is
 * shared by every button given to the same function.
 *
 * `reach` is how near the last press, in pixels, a click must be to be taken for the rest of it.
 * Leave it out to ignore every click that comes too soon, wherever it is.
 */
export function pressGuard(reach = Infinity) {
  let last = { time: -Infinity, x: 0, y: 0 };
  return (button: HTMLButtonElement, action: () => void) => {
    button.addEventListener('click', (event) => {
      // Touch screens may count each tap as a first click, so the time is checked too.
      // Clicks from the keyboard have a count of 0 and always go through.
      const tooSoon =
        event.timeStamp - last.time < settleMs &&
        Math.hypot(event.clientX - last.x, event.clientY - last.y) <= reach;
      if (event.detail > 1 || (event.detail !== 0 && tooSoon)) return;
      last = { time: event.timeStamp, x: event.clientX, y: event.clientY };
      action();
    });
  };
}
