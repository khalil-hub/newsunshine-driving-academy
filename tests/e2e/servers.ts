/**
 * The site before it opens: no form service, and no approved question, so that sign-ups and the mock
 * test are closed. The approvals of this site and the next are fixed: see `sites`.
 */
export const closedSite = 'http://localhost:4321';
/** The site as the public will get it: a form service set, and the mock test open with 100 approved questions. */
export const openSite = 'http://localhost:4322';
/** A drafts build: the mock test is open with every drafted question. */
export const draftSite = 'http://localhost:4323';
/** The .test domain is reserved and never resolves, so a test that misses its mock reaches nobody. */
export const waitlistEndpoint = 'https://waitlist.test/sign-ups';
