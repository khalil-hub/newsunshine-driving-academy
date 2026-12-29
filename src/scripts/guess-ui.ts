import { fill } from '../i18n/fill';
import { createLoop } from './loop';
import { partsOf } from './parts';

/** Each stripe of the crosswalk stands for this many percent. */
const perStripe = 5;

function setUp(root: HTMLElement) {
  const part = partsOf(root);
  const slider = part<HTMLInputElement>('slider');
  const show = part<HTMLButtonElement>('show');
  const truth = part('truth');
  const stripes = [...root.querySelectorAll<HTMLElement>('[data-stripe]')];
  const answer = Number(root.dataset.answer);
  const loop = createLoop(root, (seconds) => loop.advance(seconds));

  function draw(percent: number, decimals: number) {
    stripes.forEach((stripe, i) =>
      stripe.style.setProperty('--filled', String(Math.max(0, Math.min(1, percent / perStripe - i)))));
    part('number').textContent = `${percent.toFixed(decimals)}%`;
  }

  function drawGuess() {
    part('stripes').style.setProperty('--guess', `${slider.value}%`);
    slider.setAttribute('aria-valuetext', `${slider.value}%`);
    draw(slider.valueAsNumber, 0);
  }

  slider.addEventListener('input', drawGuess);
  show.addEventListener('click', async () => {
    if (slider.disabled) return;
    slider.disabled = true;
    const guess = slider.valueAsNumber;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      await loop.play(1.1, (share) => draw(guess + (answer - guess) * (1 - (1 - share) ** 3), 1));
    draw(answer, 1);
    part('label').textContent = part('label').dataset.period!;
    show.hidden = true;
    part('said').textContent = fill(part('said').dataset.words!, { n: guess });
    part('said').hidden = false;
    truth.hidden = false;
    truth.focus({ preventScroll: true });
    truth.scrollIntoView({ block: 'nearest' });
  });

  truth.hidden = true;
  truth.removeAttribute('data-notice');
  for (const name of ['thumb', 'slider', 'readout']) part(name).hidden = false;
  drawGuess();
}

document.querySelectorAll<HTMLElement>('[data-guess]').forEach(setUp);
