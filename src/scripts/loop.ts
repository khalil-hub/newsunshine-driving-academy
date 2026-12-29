/** The longest step in seconds, so that nothing jumps after a pause. */
const longest = 0.05;

/**
 * Calls `step` with the seconds since the last frame for as long as it says that something still moves
 * and `root` is on screen. So a page at rest costs nothing. `wake` starts it again.
 */
export function createLoop(root: Element, step: (seconds: number) => boolean) {
  let request = 0;
  let last = 0;
  let moving = false;
  let onScreen = true;

  function frame(now: number) {
    const seconds = Math.min(longest, Math.max(0, (now - last) / 1000));
    last = now;
    request = 0;
    moving = step(seconds);
    if (moving && onScreen) request = requestAnimationFrame(frame);
  }

  function wake() {
    moving = true;
    if (request || !onScreen) return;
    last = performance.now();
    request = requestAnimationFrame(frame);
  }

  new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting;
    if (onScreen && moving) wake();
    else if (!onScreen) {
      cancelAnimationFrame(request);
      request = 0;
    }
  }).observe(root);

  type Tween = { seconds: number; past: number; draw: (share: number, past: number) => void; done: () => void };
  let tweens: Tween[] = [];

  return {
    wake,
    /** Calls `draw` with the share done, 0 to 1, and the seconds past. Resolves at the end. */
    play: (seconds: number, draw: Tween['draw'] = () => {}) =>
      new Promise<void>((done) => {
        tweens.push({ seconds, past: 0, draw, done });
        wake();
      }),
    /** Moves everything started with `play` on. For `step` to call. True while any is left. */
    advance(seconds: number): boolean {
      tweens = tweens.filter((tween) => {
        tween.past += seconds;
        const share = Math.min(1, tween.past / tween.seconds);
        tween.draw(share, tween.past);
        if (share < 1) return true;
        tween.done();
        return false;
      });
      return tweens.length > 0;
    },
  };
}
