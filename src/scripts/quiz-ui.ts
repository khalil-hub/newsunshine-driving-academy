import type { Copy } from '../i18n';
import { fill } from '../i18n/fill';
import { answer, next, score, startQuiz } from '../lib/quiz';
import { pressGuard } from './press';

/** What Quiz.astro hands to this script, in the language of the page. */
export type QuizContent = {
  questions: { answer: boolean; statement: string; explanation: string; basis: string }[];
  text: Pick<Copy['quiz'], 'progress' | 'next' | 'seeResult' | 'score'>;
};

function setUp(root: HTMLElement) {
  const part = <T extends HTMLElement = HTMLElement>(name: string): T => {
    const el = root.querySelector<T>(`[data-${name}]`);
    if (!el) throw new Error(`The quiz has no [data-${name}]`);
    return el;
  };

  const { questions, text }: QuizContent = JSON.parse(part('content').textContent ?? '');
  const total = questions.length;
  const question = part('question');
  const feedback = part('feedback');
  const nextButton = part<HTMLButtonElement>('next');
  const result = part('result');
  const answerButtons = [
    { value: true, button: part<HTMLButtonElement>('true') },
    { value: false, button: part<HTMLButtonElement>('false') },
  ];

  let state = startQuiz();
  const guard = pressGuard();

  function render() {
    const { index, answers, phase } = state;
    const current = questions[index];
    const chosen = answers[index];

    question.hidden = phase === 'done';
    part('progress').textContent = fill(text.progress, { n: index + 1, total });
    part('statement').textContent = current.statement;
    for (const { value, button } of answerButtons) {
      button.disabled = phase !== 'question';
      button.classList.toggle('chosen', chosen === value);
    }

    part('correct').hidden = chosen !== current.answer;
    part('incorrect').hidden = chosen === current.answer;
    part('explanation').textContent = current.explanation;
    part('basis').textContent = current.basis;
    feedback.hidden = phase !== 'feedback';
    nextButton.textContent = index + 1 < total ? text.next : text.seeResult;
    nextButton.hidden = phase !== 'feedback';

    part('score').textContent = fill(text.score, {
      score: score(state, questions.map((q) => q.answer)),
      total,
    });
    result.hidden = phase !== 'done';
  }

  function onPress(button: HTMLButtonElement, action: () => void) {
    guard(button, () => {
      action();
      render();
      moveTo[state.phase]();
    });
  }

  /** Focuses what just appeared, and scrolls only as far as needed to show it. */
  const moveTo = {
    question() {
      question.focus({ preventScroll: true });
      question.scrollIntoView({ block: 'nearest' });
    },
    feedback() {
      feedback.focus({ preventScroll: true });
      nextButton.scrollIntoView({ block: 'nearest' });
    },
    done() {
      part('result-heading').focus({ preventScroll: true });
      result.scrollIntoView({ block: 'nearest' });
    },
  };

  for (const { value, button } of answerButtons)
    onPress(button, () => {
      state = answer(state, value);
    });
  onPress(nextButton, () => {
    state = next(state, total);
  });
  onPress(part<HTMLButtonElement>('again'), () => {
    state = startQuiz();
  });

  render();
  part('answers').hidden = false;
  part('notice').hidden = true;
}

document.querySelectorAll<HTMLElement>('[data-quiz]').forEach(setUp);
