import { approvedQuestions, testSite } from './site.mjs';

/** 100 questions are approved, so the mock test is open, as it will be for the public. */
export default testSite('./dist-e2e', approvedQuestions);
