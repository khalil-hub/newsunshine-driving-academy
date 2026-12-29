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
  hero: {
    heading: string;
    subheading: string;
    /** {rate} */
    note: string;
    tryQuiz: string;
    joinWaitlist: string;
  };
  problem: {
    heading: string;
    body: string;
    written: string;
    practical: string;
    before: string;
    after: string;
    /** {rate} */
    rate: string;
    /** {passed}, {attempts} */
    attempts: string;
    /** How to read the drawn crossings: one stripe is 5%. */
    scale: string;
    note: string;
    sourceLink: string;
  };
  quiz: {
    heading: string;
    intro: string;
    /** {n}, {total} */
    progress: string;
    trueButton: string;
    falseButton: string;
    correct: string;
    incorrect: string;
    basisLabel: string;
    next: string;
    seeResult: string;
    resultHeading: string;
    /** {score}, {total} */
    score: string;
    realTestNote: string;
    /** Shown while the mock test is open. */
    mockLink: string;
    waitlistLink: string;
    tryAgain: string;
    /** Shown when the script has not started after a moment: it is off, or did not load. */
    noScript: string;
    /** Caption for the drawing of 50 marks with the first {sample} filled. {sample}, {total} */
    lengthNote: string;
  };
  mock: {
    title: string;
    description: string;
    /** Shown on every screen of a drafts build. */
    draftsLabel: string;
    closed: { status: string; body: string; quizLink: string };
    start: {
      heading: string;
      intro: string;
      facts: Record<'questions' | 'time' | 'pass', string>;
      /** {n} */
      minutes: string;
      rules: string[];
      start: string;
      resume: string;
      /** {n}, {total}, {time} */
      underWay: string;
      recentHeading: string;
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
      reviewIntro: string;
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
  };
  how: {
    heading: string;
    intro: string;
    /** Instead of `intro` while the mock test is open. */
    mockOpenIntro: string;
    comingSoon: string;
    openNow: string;
    /** Marked `openNow`, with its link, while the mock test is open. Until then, `comingSoon`. */
    mock: Section & { link: string };
    /** None of these is built yet: show `comingSoon` with each one. */
    features: Section[];
  };
  practical: {
    heading: string;
    intro: string;
    /** Each check is drawn with its own road sign. */
    checks: Record<'crosswalk' | 'railway' | 'hill', Section>;
    note: string;
  };
  about: { heading: string; paragraphs: string[] };
  faq: {
    heading: string;
    items: {
      question: string;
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
    closed: string;
    /** Shown when the script has not started after a moment: it is off, or did not load. */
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
