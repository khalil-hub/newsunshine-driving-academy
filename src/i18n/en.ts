import { policeUrl } from '../data/facts';
import type { Copy } from './types';

export const en: Copy = {
  meta: {
    siteName: 'Drive Left Japan',
    title: 'Drive Left Japan: prepare to convert your foreign licence',
    description:
      'Help for people in Japan who are converting a foreign driving licence (gaimen kirikae). Answer five questions on each drive, from the driver’s seat.',
  },
  nav: {
    skipToContent: 'Skip to main content',
    languageLabel: 'Language',
    languages: { en: 'EN', ja: '日本語' },
    mockTest: 'Mock test',
  },
  answers: { true: 'True', false: 'False', correct: 'Correct', incorrect: 'Incorrect', is: 'Answer: {answer}' },
  game: {
    heading: 'Which side do we drive on in Japan?',
    audience: 'Driving test practice for people converting a foreign licence.',
    left: 'Left',
    right: 'Right',
    hint: { wheel: 'Turn the wheel or tap', swipe: 'Swipe or tap', keys: 'Keys: ← →' },
    leftYes: 'Left it is.',
    rightNo: 'Other side! Japan drives on the left.',
    turnLeft: 'Turn left to start.',
    progress: 'Question {n} of {total}',
    next: 'Drive on',
    seeResult: 'See your result',
    found: {
      train: { line: 'A train was coming.', name: 'The train' },
      cyclist: { line: 'A cyclist was round the corner.', name: 'The cyclist' },
      child: { line: 'They were waiting for you.', name: 'The schoolchild' },
      van: { line: 'Someone was behind the van.', name: 'The grandmother' },
      cat: { line: 'It’s 30 here, not 60.', name: 'The cat' },
      noodles: { line: 'A noodle delivery was coming.', name: 'The noodle rider' },
      ambulance: { line: 'Someone was waiting for it.', name: 'The ambulance' },
      puddle: { line: 'His suit is brand new.', name: 'The man in the new suit' },
    },
    met: 'Met so far: {n} of {total}',
    metAll: 'You have met them all. Each has two questions. Both right: {n} of {total}',
    knownAll: 'You have met them all and know both answers of each.',
    score: '{n} of {total}',
    missedNone: 'You spotted every one.',
    missedOne: 'One slipped past you.',
    missedSome: '{n} slipped past you.',
    missedAll: 'They all slipped past you.',
    secondGo: 'On the second go. First go: {first} of {total}.',
    laterGo: 'On go number {go}. First go: {first} of {total}.',
    realTest:
      'The real test has {questions} questions and needs {pass}%. This is only practice, with questions we wrote ourselves.',
    retryOne: 'Retry the one you missed',
    retrySome: 'Retry the {n} you missed',
    again: 'Drive again',
    mockLink: 'Try all 50 questions',
    mockSoon: '50-question test: coming soon',
    firework: 'Firework',
    share: 'Share',
    shareText: 'I spotted {n} of {total} on the road in Japan. Can you?',
    shareAgain: 'On the road in Japan I spotted {first} of {total} on my first go, and {n} after a retry. Can you?',
    copied: 'Copied',
    shareFailed: 'Your browser did not let us copy this. You can copy it here:',
    close: 'Close',
    noScript: 'The game needs JavaScript. Please turn it on and reload.',
  },
  guess: {
    heading: 'How many pass now?',
    body: 'In 2024, {before}% of attempts at the written test passed. Drag to guess October–December 2025.',
    label: 'Your guess',
    show: 'Show me',
    said: 'You said {n}%.',
    period: 'October–December 2025',
    answer: '{after}% of attempts passed.',
    change:
      'In October 2025 the test went from {oldQuestions} questions to {questions}, and the pass mark from {oldPass}% to {pass}%.',
    sourceLink: 'Source: National Police Agency, via Jiji Press (Japanese)',
  },
  mockCard: {
    heading: 'Ready for all 50?',
    body: '{minutes} minutes. {mark} right to pass. Free.',
    link: 'Open the mock test',
    resume: 'Continue: question {n}',
    closed: 'Coming soon. We are checking every question first.',
  },
  soon: {
    heading: 'Still to come',
    body: 'No date yet.',
    features: ['Weak-spot quiz', 'AI tutor', 'Practical test coaching', 'Paperwork guide'],
  },
  mock: {
    title: '50-question mock test | Drive Left Japan',
    description:
      'A free 50-question mock test for people converting a foreign driving licence in Japan (gaimen kirikae). See your score by topic and the rule behind every mistake.',
    draftsLabel: 'Unchecked questions: private preview',
    closed: {
      status: 'Coming soon',
      body: 'We are checking every question first.',
      quizLink: 'Try 5 questions',
    },
    start: {
      heading: '50-question mock test',
      facts: { questions: 'questions', minutes: 'minutes', pass: 'right to pass' },
      start: 'Start the test',
      resume: 'Continue: question {n}, {time} left',
      rulesHeading: 'How it works',
      rules: [
        'We wrote the questions ourselves. They are not from the official test, and we chose how many each topic gets.',
        'You see what you got right at the end. Until then you can change any answer.',
        'The clock keeps running, even if you close the page. Unanswered questions count as wrong.',
        'Your answers stay in this browser. They are not sent to us.',
      ],
      recentHeading: 'Your recent results',
      savedHeading: 'Saved in this browser',
      savedOnly: 'No results yet, only the test you have under way.',
      started: 'Started {date}',
      recentPassed: '{score} of {total}: passed',
      recentBelow: '{score} of {total}: below the pass mark',
      openResult: 'See full result',
      clear: {
        button: 'Clear my results',
        heading: 'Clear your results?',
        body: 'This deletes everything the mock test has saved in this browser. You cannot undo it.',
        underWay: 'The test you have under way will be deleted too.',
        confirm: 'Delete everything',
        cancel: 'Keep everything',
      },
      noScript:
        'The mock test needs JavaScript, but it is turned off or did not load. Please check your browser settings and reload the page.',
    },
    messages: {
      outdated: 'Our questions have changed, so the test you had under way was removed. Please start a new one.',
      corrected:
        'We corrected some questions in this test after you answered them, so we removed those answers. Please answer these questions again. Question numbers: {list}',
      reload:
        'You have a test under way with newer questions than this page has. Please reload this page to continue it. If this message stays, you can start over with “Clear my results” below. That deletes your past results too.',
      gone: 'The test you had under way is no longer saved in this browser, so it has ended.',
      cleared: 'Done. The mock test has nothing saved in this browser now.',
      notCleared:
        'Your browser did not let this page delete everything. Please clear this site’s data in your browser settings instead.',
      unsaved:
        'Your browser is not letting this page save anything. You can still take the test, but you cannot continue it after you reload or leave the page.',
    },
    test: {
      heading: 'Mock test',
      progress: '{n} of {total}',
      timeLeft: '{time} left',
      minutesLeft: 'Less than {n} minutes left.',
      minuteLeft: 'Less than 1 minute left.',
      later: 'Check later',
      corrected: 'We corrected this question after you answered it, so we removed your answer. Please answer it again.',
      previous: 'Previous',
      next: 'Next',
      all: 'All questions',
      finish: 'Finish',
      answered: '{n} of {total} answered',
    },
    list: {
      heading: 'All questions',
      answered: 'Answered',
      unanswered: 'Unanswered',
      later: 'Check later',
      answeredItem: 'Question {n}, answered',
      unansweredItem: 'Question {n}, unanswered',
      laterItem: '{item}, check later',
      back: 'Back to the question',
    },
    confirm: {
      heading: 'Finish the test?',
      none: 'You have answered all {total} questions.',
      one: '{n} unanswered. It will count as wrong.',
      many: '{n} unanswered. They will count as wrong.',
      finish: 'Finish and see the result',
      back: 'Go back to the test',
    },
    result: {
      score: '{score} of {total}',
      passed: 'Passed. The pass mark is {mark}.',
      below: 'Below the pass mark of {mark}.',
      timeUp: 'The time ran out, so the test was scored as it stood.',
      corrected:
        'We changed or removed some questions after you answered them. We did not use those answers, so these questions count as unanswered. Question numbers: {list}',
      topicsHeading: 'By topic',
      tally: '{right} of {total}',
      studyHeading: 'Study first',
      practice: 'This is practice. Your score does not predict your result in the real test.',
      reviewHeading: 'Your mistakes',
      reviewTopic: 'Your mistakes: {topic}',
      practiseOne: 'Practise the one you missed',
      practiseSome: 'Practise these {n}',
      reviewIntro:
        'Questions you did not answer are here too. Each link opens the official text, in Japanese, in a new tab.',
      showAll: 'Show all {n}',
      noMistakes: 'No mistakes: you got every question right.',
      yourAnswer: 'Your answer',
      notAnswered: 'Not answered',
      rightAnswer: 'Right answer',
      why: 'Why',
      basis: 'The rule',
      changed: 'We have changed or removed this question since you took the test, so we cannot show it here.',
      again: 'Try another test',
      home: 'Back to the start',
    },
    practice: {
      heading: 'Practice',
      progress: '{n} of {total}',
      note: 'No clock. Nothing is counted or saved.',
      next: 'Next',
      back: 'Back to the result',
    },
  },
  faq: {
    heading: 'Good to know',
    items: [
      {
        question: 'Who needs the test?',
        answer:
          'People converting a foreign licence to a Japanese one. Unless you are exempt, you take a written test of the traffic rules and a practical driving test.',
      },
      {
        question: 'What is the written test like?',
        answer:
          'Since 1 October 2025 it has had {questions} questions, and you need {pass}% to pass. Before that it had {oldQuestions} questions and the pass mark was {oldPass}%.',
      },
      {
        question: 'Is my country exempt?',
        answer:
          'It depends on the country that issued your licence, and the list can change. Please check with the police where you live.',
        link: { label: 'Tokyo Metropolitan Police: converting a foreign licence', url: policeUrl },
      },
      {
        question: 'Are you the police?',
        answer:
          'No. Drive\u00a0Left\u00a0Japan is independent. We are not part of the police or any government office, and they have not approved or endorsed us.',
      },
      {
        question: 'When will the rest open?',
        answer:
          'We do not have a date yet. The five questions here are free to play now.',
        mockOpenAnswer:
          'We do not have a date yet. The five questions here and the 50-question mock test are free to use now.',
      },
    ],
  },
  waitlist: {
    heading: 'Join the waitlist',
    intro: 'Leave your email and we will write to you when there is news about Drive\u00a0Left\u00a0Japan.',
    emailLabel: 'Email address',
    stageLabel: 'Where are you now? (optional)',
    stageUnspecified: 'Prefer not to say',
    stages: {
      'not-started': 'I have not taken a test yet',
      'failed-written': 'I failed the written test',
      'failed-practical': 'I failed the practical test',
    },
    submit: 'Join the waitlist',
    sending: 'Sending…',
    success: 'Thank you. You are on the waitlist.',
    invalidEmail: 'Please check your email address. It should look like name@example.com.',
    failed: 'Sorry, we could not confirm your sign-up. Please try again in a moment.',
    noScript:
      'This form needs JavaScript, but it is turned off or did not load. Please check your browser settings and reload the page.',
    emailUse: 'We use your email only to send you news about Drive\u00a0Left\u00a0Japan.',
    privacyLink: 'Read the privacy notice',
  },
  footer: {
    sourcesHeading: 'Sources',
    passRateSource:
      'Pass rates: National Police Agency figures, reported by Jiji Press (in Japanese). They count attempts, not people.',
    formatSource: 'Written test format: 2026 White Paper on Traffic Safety',
    disclaimer: 'Independent. Not affiliated with the police.',
    privacyLink: 'Privacy',
  },
  privacy: {
    title: 'Privacy notice | Drive Left Japan',
    description: 'What Drive Left Japan collects on this website and how it is used.',
    heading: 'Privacy notice',
    intro: 'This notice explains what this website collects and what happens to it.',
    sections: [
      {
        heading: 'What we collect',
        body: 'If you join the waitlist, we collect your email address and, if you choose to tell us, which stage of the test you are at. We also record which language you used on this site. Until sign-ups open, the form is switched off and collects nothing.',
      },
      {
        heading: 'How we use it',
        body: 'We use it to send you news about Drive Left Japan.',
      },
      {
        heading: 'Who handles it',
        body: 'The waitlist form sends your details to an external form service, which passes them on to us.',
      },
      {
        heading: 'Your quiz answers',
        body: 'Your browser keeps three things from the drive on the home page: who you have met on the road, which questions you have answered right, and which five questions came up last, so that the next drive is a different one. None of this is sent to us. To delete it, clear this site’s data in your browser settings.',
      },
      {
        heading: 'Your mock test answers',
        body: 'The 50-question mock test saves two things in your browser: the test you have under way, and your last 10 results. Each holds the questions you were asked, the version of each question, your answers and the time you started, so that you can continue the test or open a result again. None of this is sent to us. To delete it, choose “Clear my results” on the mock test’s start screen, or clear this site’s data in your browser settings.',
        mockClosedBody:
          'The 50-question mock test is not open at the moment, so it saves nothing. While it is open, it saves two things in your browser: the test you have under way, and your last 10 results. Each holds the questions you were asked, the version of each question, your answers and the time you started. None of this is sent to us. To delete it, clear this site’s data in your browser settings.',
      },
      {
        heading: 'Contact',
        body: 'We will publish contact details here before sign-ups open.',
      },
    ],
    backHome: 'Back to the home page',
  },
};
