import { testSite } from './site.mjs';

/** No question is approved, so the mock test is closed. */
export default testSite('./dist-e2e-closed', []);
