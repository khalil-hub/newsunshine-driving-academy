import type { Locale } from '../i18n';
import { isValidEmail, submitWaitlist, type Stage } from '../lib/waitlist';

function setUp(root: HTMLElement) {
  const part = <T extends HTMLElement = HTMLElement>(name: string): T => {
    const el = root.querySelector<T>(`[data-${name}]`);
    if (!el) throw new Error(`The waitlist has no [data-${name}]`);
    return el;
  };

  const { endpoint, locale } = root.dataset;
  if (!endpoint) return;

  const form = part<HTMLFormElement>('form');
  const email = part<HTMLInputElement>('email');
  const stage = part<HTMLSelectElement>('stage');
  const button = part<HTMLButtonElement>('submit');
  const invalid = part('invalid');
  const failed = part('failed');
  const success = part('success');
  const submitText = button.textContent;
  let sending = false;

  function showInvalid(on: boolean) {
    invalid.hidden = !on;
    email.setAttribute('aria-invalid', String(on));
    if (on) email.setAttribute('aria-describedby', invalid.id);
    else email.removeAttribute('aria-describedby');
  }

  function showSending(on: boolean) {
    sending = on;
    // Not `disabled`, which would drop the keyboard focus.
    button.setAttribute('aria-disabled', String(on));
    button.textContent = on ? (button.dataset.sending ?? '') : submitText;
    email.readOnly = on;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    failed.hidden = true;

    if (!isValidEmail(email.value)) {
      showInvalid(true);
      email.focus();
      return;
    }

    showInvalid(false);
    showSending(true);
    const outcome = await submitWaitlist(endpoint, {
      email: email.value.trim(),
      stage: stage.value as Stage,
      locale: locale as Locale,
    });
    showSending(false);

    // The answer can take seconds. Do not pull back a visitor who has moved on.
    // Safari does not focus a clicked button, so no focus at all also counts as still here.
    const active = document.activeElement;
    const stillHere = form.contains(active) || active === document.body;
    const message = outcome === 'ok' ? success : failed;
    message.hidden = false;
    if (outcome === 'ok') {
      form.hidden = true;
      part('intro').hidden = true;
    }
    if (!stillHere) return;
    if (outcome === 'ok') success.focus({ preventScroll: true });
    message.scrollIntoView({ block: 'nearest' });
  });

  email.addEventListener('input', () => {
    if (isValidEmail(email.value)) showInvalid(false);
  });

  // The page arrives with the controls off, so that the form can never be sent without this script.
  for (const control of [email, stage, button]) control.disabled = false;
  part('notice').hidden = true;
}

document.querySelectorAll<HTMLElement>('[data-waitlist]').forEach(setUp);
