/** The site as it is without a form service: sign-ups closed. */
export const closedSite = 'http://localhost:4321';
/** A second build with a form service set: sign-ups open. */
export const openSite = 'http://localhost:4322';
/** A third build with every drafted question: the mock test is open. */
export const draftSite = 'http://localhost:4323';
/** The .test domain is reserved and never resolves, so a test that misses its mock reaches nobody. */
export const waitlistEndpoint = 'https://waitlist.test/sign-ups';
