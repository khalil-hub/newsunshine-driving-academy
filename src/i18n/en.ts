import { policeUrl } from '../data/facts';
import type { Copy } from './types';

export const en: Copy = {
  meta: {
    siteName: 'Drive Left Japan',
    title: 'Drive Left Japan: prepare to convert your foreign licence',
    description:
      'Help for people in Japan who are converting a foreign driving licence (gaimen kirikae). Try five sample questions and join the waitlist.',
  },
  nav: {
    skipToContent: 'Skip to main content',
    languageLabel: 'Language',
    languages: { en: 'EN', ja: '日本語' },
    mockTest: 'Mock test',
  },
  hero: {
    heading: 'Most attempts at the written test now fail.',
    subheading:
      'Prepare for the one you’re taking. Drive\u00a0Left\u00a0Japan is for people who live in Japan and are converting a foreign driving licence (gaimen kirikae).',
    note: 'In Oct–Dec 2025, {rate}% of attempts at the written test passed.',
    tryQuiz: 'Try 5 questions',
    joinWaitlist: 'Join the waitlist',
  },
  problem: {
    heading: 'The test changed in October 2025',
    body: 'The written test went from 10 questions to 50, and the pass mark went from 70% to 90%. Since then, the pass rates for both the written test and the practical test have fallen.',
    written: 'Written test',
    practical: 'Practical test',
    before: '2024',
    after: 'Oct–Dec 2025',
    rate: '{rate}%',
    attempts: '{passed} of {attempts} attempts passed',
    scale: 'Each crossing has 20 stripes. One white stripe stands for 5 passes in every 100 attempts.',
    note: 'These pass rates count attempts, not people. Someone who took the test three times is counted three times.',
    sourceLink: 'Source: National Police Agency figures, reported by Jiji Press (in Japanese)',
  },
  quiz: {
    heading: 'Try five questions',
    intro:
      'Decide whether each statement is true or false. We wrote these questions ourselves. They are not from the official test.',
    progress: 'Question {n} of {total}',
    trueButton: 'True',
    falseButton: 'False',
    correct: 'Correct',
    incorrect: 'Incorrect',
    basisLabel: 'The rule',
    next: 'Next question',
    seeResult: 'See your result',
    resultHeading: 'Your result',
    score: 'You got {score} of {total} right.',
    realTestNote:
      'The real written test has 50 questions, and you need 90% to pass. This short quiz cannot tell you whether you would pass.',
    mockLink: 'Take the full mock test',
    waitlistLink: 'Join the waitlist',
    tryAgain: 'Try again',
    noScript:
      'This quiz needs JavaScript, but it is turned off or did not load. Please check your browser settings and reload the page.',
    lengthNote: 'There are {sample} questions here. The real written test has {total}.',
  },
  mock: {
    title: '50-question mock test | Drive Left Japan',
    description:
      'A free 50-question mock test for people converting a foreign driving licence in Japan (gaimen kirikae). See your score by topic and the rule behind every mistake.',
    draftsLabel: 'Unchecked questions: private preview',
    closed: {
      status: 'Coming soon',
      body: 'We are checking every question before we open the test. Until then, you can try five sample questions.',
      quizLink: 'Try 5 questions',
    },
    start: {
      heading: '50-question mock test',
      intro: 'Practise a full-length written test. Then see which topics to study next, and the rule behind every mistake.',
      facts: { questions: 'Questions', time: 'Time limit', pass: 'Right answers to pass' },
      minutes: '{n} min',
      rules: [
        'Decide whether each statement is true or false. We wrote them ourselves. They are not from the official test. We also chose how many questions each topic gets: as far as we know, the official mix is not published.',
        'You find out what you got right at the end. Until then, you can change any answer.',
        'The clock keeps running, even if you close the page. Unanswered questions count as wrong.',
        'Your answers stay in this browser. They are not sent to us.',
      ],
      start: 'Start the test',
      resume: 'Continue the test',
      underWay: 'You have a test under way: question {n} of {total}, {time} left.',
      recentHeading: 'Your recent results',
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
      progress: 'Question {n} of {total}',
      timeLeft: '{time} left',
      minutesLeft: 'Less than {n} minutes left.',
      minuteLeft: 'Less than 1 minute left.',
      later: 'Check this one later',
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
      later: 'To check later',
      answeredItem: 'Question {n}, answered',
      unansweredItem: 'Question {n}, unanswered',
      laterItem: '{item}, to check later',
      back: 'Back to the question',
    },
    confirm: {
      heading: 'Finish the test?',
      none: 'You have answered all {total} questions.',
      one: '{n} question is unanswered. It will count as wrong.',
      many: '{n} questions are unanswered. They will count as wrong.',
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
      topicsHeading: 'Your score by topic',
      tally: '{right} of {total}',
      studyHeading: 'Study first',
      practice: 'This is practice. Your score does not predict your result in the real test.',
      reviewHeading: 'Your mistakes',
      reviewIntro:
        'Questions you did not answer are here too. Each link opens the official text, in Japanese, in a new tab.',
      noMistakes: 'No mistakes: you got every question right.',
      yourAnswer: 'Your answer',
      notAnswered: 'Not answered',
      rightAnswer: 'Right answer',
      why: 'Why',
      basis: 'The rule',
      changed: 'We have changed or removed this question since you took the test, so we cannot show it here.',
      again: 'Try another test',
      home: 'Back to the start screen',
    },
  },
  how: {
    heading: 'What we are building',
    intro: 'The five questions above are ready to try. The features below are still in development.',
    mockOpenIntro:
      'The five questions above and the 50-question mock test are ready to try. The other features are still in development.',
    comingSoon: 'Coming soon',
    openNow: 'Open now',
    mock: {
      heading: '50-question mock test',
      body: 'Answer as many questions as in the real test, against the clock. Then see your score by topic and the rule behind every mistake.',
      link: 'Take the mock test',
    },
    features: [
      {
        heading: 'A quiz that finds your weak spots',
        body: 'Practise the rules, see which topics you get wrong, and spend your time on those.',
      },
      {
        heading: 'An AI tutor in your language',
        body: 'Ask why an answer is right or wrong, and get an explanation in a language you are comfortable with.',
      },
      {
        heading: 'Practical test coaching',
        body: 'Learn what examiners look for, so you know what to practise before you drive the course.',
      },
      {
        heading: 'A guide to the paperwork',
        body: 'See which documents to prepare and what to do at each step.',
      },
    ],
  },
  practical: {
    heading: 'What examiners now check in the practical test',
    intro: 'Good driving habits from home may not be enough. Get to know these three parts of the test.',
    checks: {
      crosswalk: {
        heading: 'Crosswalks',
        body: 'Look for people who are crossing or about to cross. Stop and let them go first.',
      },
      railway: {
        heading: 'Railway crossings',
        body: 'Stop just before the crossing and make sure it is safe before you go.',
      },
      hill: {
        heading: 'Hills',
        body: 'Keep the car under control on the slope. If you stop, do not let it roll back when you start again.',
      },
    },
    note: 'Courses differ between test centres. Follow the instructions you are given on the day.',
  },
  about: {
    heading: 'Why we are building this',
    paragraphs: [
      'You may have driven safely for years and still fail the test in Japan. The rules, the wording of the questions and the way driving is checked can all be new to you.',
      'We want people to understand the rules, not just memorise answers. We believe that helps on test day, and helps you drive safely afterwards.',
    ],
  },
  faq: {
    heading: 'Common questions',
    items: [
      {
        question: 'Who needs to take the test?',
        answer:
          'People who hold a foreign licence and want to convert it to a Japanese one. Unless you are exempt, you take a written test of the traffic rules and a practical driving test.',
      },
      {
        question: 'What is the written test like now?',
        answer:
          'Since 1 October 2025 it has had 50 questions, and you need 90% to pass. Before that it had 10 questions and the pass mark was 70%.',
      },
      {
        question: 'Are some countries exempt?',
        answer:
          'Yes. It depends on the country that issued your licence, and the list can change. Please check with the police where you live. The Tokyo police explain the process on their website.',
        link: { label: 'Tokyo Metropolitan Police: converting a foreign licence', url: policeUrl },
      },
      {
        question: 'Are you connected to the police?',
        answer:
          'No. Drive\u00a0Left\u00a0Japan is independent. We are not part of the police or any government office, and they have not approved or endorsed us.',
      },
      {
        question: 'When can I use it?',
        answer:
          'It is still in development, and we do not have a release date yet. You can try the five sample questions on this page now.',
        mockOpenAnswer:
          'You can take the 50-question mock test and try the five sample questions now, free of charge. The other features are still in development, and we do not have a release date for them yet.',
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
    closed: 'Sign-ups open soon. The form is not working yet, so please come back later.',
    noScript:
      'This form needs JavaScript, but it is turned off or did not load. Please check your browser settings and reload the page.',
    emailUse: 'We use your email only to send you news about Drive\u00a0Left\u00a0Japan.',
    privacyLink: 'Read the privacy notice',
  },
  footer: {
    sourcesHeading: 'Sources',
    passRateSource: 'Pass rates: National Police Agency figures, reported by Jiji Press (in Japanese)',
    formatSource: 'Written test format: 2026 White Paper on Traffic Safety',
    disclaimer:
      'Drive\u00a0Left\u00a0Japan is an independent project. It is not affiliated with or endorsed by the police or any government agency. For official information, please ask the police where you live.',
    privacyLink: 'Privacy notice',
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
        body: 'Your answers to the five sample questions stay in your browser. They are not saved or sent to us.',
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
