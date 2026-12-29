import type { SceneId } from '../data/questions';
export type Locale = 'en' | 'ja';

type Section = { heading: string; body: string };

/**
 * All visible text for one language. Words in {braces} are filled in by the component.
 * In running text, \u00a0 keeps the product name on one line. In Japanese, \u2060 stops the browser from
 * ending a line at that point: put it between two parts of a phrase that should stay together.
 * \u200b lets it end a line inside a phrase that is too long for a small phone.
 */
export type Copy = {
  meta: { siteName: string; title: string; description: string };
  nav: {
    skipToContent: string;
    languageLabel: string;
    languages: Record<Locale, string>;
    /** Shown while the mock test is open. */
    mockTest: string;
  };
  /** The two answers to a statement, the two verdicts, and which answer is right. `is` has {answer}. */
  answers: Record<'true' | 'false' | 'correct' | 'incorrect' | 'is', string>;
  /** The game on the home page. */
  game: {
    /** The page's heading, and the warm-up question. */
    heading: string;
    audience: string;
    left: string;
    right: string;
    /** How to answer: with the wheel or, on a short screen, without it. `keys` follows where there is a keyboard. */
    hint: Record<'wheel' | 'swipe' | 'keys', string>;
    leftYes: string;
    rightNo: string;
    /** What to do after the wrong side. */
    turnLeft: string;
    /** {n}, {total} */
    progress: string;
    next: string;
    seeResult: string;
    /** For each scene: what was there on the road, and the name of the one met. */
    found: Record<SceneId, { line: string; name: string }>;
    /** Under the result. {n}, {total}: scenes met; once all are, scenes with both questions right. */
    met: string;
    metAll: string;
    knownAll: string;
    /** {n}, {total} */
    score: string;
    missedNone: string;
    missedOne: string;
    /** {n} */
    missedSome: string;
    missedAll: string;
    /** Instead of those four after a retry. {first}, {total} */
    secondGo: string;
    /** {go}, {first}, {total} */
    laterGo: string;
    /** {questions}, {pass} */
    realTest: string;
    retryOne: string;
    /** {n} */
    retrySome: string;
    again: string;
    /** Shown while the mock test is open; `mockSoon` while it is not. */
    mockLink: string;
    mockSoon: string;
    /** The name of the sky at the festival, a button that sets off one more firework. */
    firework: string;
    share: string;
    /** {n}, {total} */
    shareText: string;
    /** After a retry. {first}, {total}, {n} */
    shareAgain: string;
    copied: string;
    /** The text to share follows it. */
    shareFailed: string;
    close: string;
    /** Shown when JavaScript is off or the script did not load. */
    noScript: string;
  };
  guess: {
    heading: string;
    /** {before} */
    body: string;
    label: string;
    show: string;
    /** Beside the answer. {n} */
    said: string;
    /** The time that the answer is about. */
    period: string;
    /** {after} */
    answer: string;
    /** {oldQuestions}, {questions}, {oldPass}, {pass} */
    change: string;
    sourceLink: string;
  };
  /** The way from the home page to the mock test. */
  mockCard: {
    heading: string;
    /** {minutes}, {mark} */
    body: string;
    link: string;
    /** Instead of `link` with a test under way. {n} */
    resume: string;
    /** Instead of the body and the link while the mock test is closed. */
    closed: string;
  };
  /** None of these is built yet. */
  soon: { heading: string; body: string; features: string[] };
  mock: {
    title: string;
    description: string;
    /** Shown on every screen of a drafts build. */
    draftsLabel: string;
    closed: { status: string; body: string; quizLink: string };
    start: {
      heading: string;
      /** What each of the three big numbers counts. */
      facts: Record<'questions' | 'minutes' | 'pass', string>;
      start: string;
      /** {n}, {time} */
      resume: string;
      rulesHeading: string;
      rules: string[];
      recentHeading: string;
      /** Instead of it while there is no result yet, and what is saved then. */
      savedHeading: string;
      savedOnly: string;
      /** {date}: when the test began, not when it ended. */
      started: string;
      /** {score}, {total} */
      recentPassed: string;
      recentBelow: string;
      /** Opens a recent result again. */
      openResult: string;
      /** Deletes what the browser keeps, after asking once. `underWay` is added if there is a test to lose. */
      clear: Record<'button' | 'heading' | 'body' | 'underWay' | 'confirm' | 'cancel', string>;
      noScript: string;
    };
    /**
     * Why the start screen appears again, or what the browser cannot do. `corrected` has {list}: the
     * numbers of the questions to answer again.
     */
    messages: Record<
      'outdated' | 'corrected' | 'reload' | 'gone' | 'cleared' | 'notCleared' | 'unsaved', string>;
    test: {
      heading: string;
      /** {n}, {total} */
      progress: string;
      /** {time}, such as 18:42 */
      timeLeft: string;
      /** Announced once. {n} */
      minutesLeft: string;
      minuteLeft: string;
      later: string;
      /** With a question whose answer was removed. */
      corrected: string;
      previous: string;
      next: string;
      all: string;
      finish: string;
      /** {n}, {total} */
      answered: string;
    };
    list: {
      heading: string;
      answered: string;
      unanswered: string;
      later: string;
      /** A question's name for a screen reader. {n} */
      answeredItem: string;
      unansweredItem: string;
      /** {item}: one of the two above */
      laterItem: string;
      back: string;
    };
    confirm: {
      heading: string;
      /** {total} */
      none: string;
      /** {n}: always 1 */
      one: string;
      /** {n} */
      many: string;
      finish: string;
      back: string;
    };
    result: {
      /** {score}, {total} */
      score: string;
      /** {mark} */
      passed: string;
      below: string;
      timeUp: string;
      /** {list}: the numbers of the questions */
      corrected: string;
      topicsHeading: string;
      /** {right}, {total} */
      tally: string;
      studyHeading: string;
      practice: string;
      reviewHeading: string;
      /** Instead of it with one topic's mistakes on screen. {topic} */
      reviewTopic: string;
      practiseOne: string;
      /** {n} */
      practiseSome: string;
      reviewIntro: string;
      /** Shows the mistakes after the first few. {n} */
      showAll: string;
      noMistakes: string;
      yourAnswer: string;
      notAnswered: string;
      rightAnswer: string;
      why: string;
      basis: string;
      /** Instead of a mistake that can no longer be shown as it was. */
      changed: string;
      again: string;
      home: string;
    };
    /** The missed questions again, one at a time. */
    practice: {
      heading: string;
      /** {n}, {total} */
      progress: string;
      note: string;
      next: string;
      back: string;
      /** {n}, {total}: at the end. */
      score: string;
      /** Those still missed, once more: one, or {n}. */
      moreOne: string;
      moreSome: string;
    };
  };
  faq: {
    heading: string;
    items: {
      question: string;
      /** {oldQuestions}, {questions}, {oldPass}, {pass} in the one about the written test. */
      answer: string;
      /** Instead of `answer` while the mock test is open. */
      mockOpenAnswer?: string;
      link?: { label: string; url: string };
    }[];
  };
  waitlist: {
    heading: string;
    intro: string;
    emailLabel: string;
    stageLabel: string;
    stageUnspecified: string;
    stages: Record<'not-started' | 'failed-written' | 'failed-practical', string>;
    submit: string;
    sending: string;
    success: string;
    invalidEmail: string;
    failed: string;
    /** Shown when JavaScript is off or the script did not load. */
    noScript: string;
    emailUse: string;
    privacyLink: string;
  };
  footer: {
    sourcesHeading: string;
    passRateSource: string;
    formatSource: string;
    disclaimer: string;
    privacyLink: string;
  };
  privacy: {
    title: string;
    description: string;
    heading: string;
    intro: string;
    sections: (Section & {
      /** Instead of `body` while the mock test is closed. */
      mockClosedBody?: string;
    })[];
    backHome: string;
  };
};
