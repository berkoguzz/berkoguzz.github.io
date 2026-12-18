// Public site configuration. Everything here is published. NEVER put secrets here.
// null = still missing: the preview shows a visible [missing] marker and `node site-src/build.mjs --release` refuses to build.
export default {
  url: 'https://berkoguzz.github.io',
  name: 'MBO Studio',
  updated: '2026-12-18',
  developerName: null,      // legal name of the person/company that publishes the apps
  contactEmail: null,       // public e-mail for support, privacy and account-deletion requests
  governingLaw: null,       // jurisdiction for the terms of use (e.g. country / city)
  deletionDays: null,       // days within which an account-deletion request is completed
  admobPublisherId: null,   // 'pub-0000000000000000' from AdMob > Settings > Account information
};
