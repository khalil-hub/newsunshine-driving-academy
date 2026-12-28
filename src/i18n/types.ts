export type Locale = 'en' | 'ja';

type Section = { heading: string; body: string };

/**
 * All visible text for one language. Words in {braces} are filled in by the component.
 * In running text, \u00a0 keeps the product name on one line.
 */
export type Copy = {
  meta: { siteName: string; title: string; description: string };
  nav: {
    skipToContent: string;
    languageLabel: string;
    languages: Record<Locale, string>;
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
    waitlistLink: string;
    tryAgain: string;
    noScript: string;
    /** Caption for the drawing of 50 marks with the first {sample} filled. {sample}, {total} */
    lengthNote: string;
  };
  how: {
    heading: string;
    intro: string;
    comingSoon: string;
    /** None of these is built yet: show `comingSoon` with each one. */
    features: Section[];
  };
  practical: {
    heading: string;
    intro: string;
    checks: Section[];
    note: string;
  };
  about: { heading: string; paragraphs: string[] };
  faq: {
    heading: string;
    items: { question: string; answer: string; link?: { label: string; url: string } }[];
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
    sections: Section[];
    backHome: string;
  };
};
