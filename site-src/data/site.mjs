// Public site configuration. Everything here is published. NEVER put secrets here.
// null = still missing: the preview shows a visible [missing] marker and `node site-src/build.mjs --release` refuses to build.
export default {
  url: 'https://berkoguzz.github.io',
  name: 'All Random Apps',
  updated: '2026-12-30',
  developerName: 'Mustafa Berk Oğuz',      // legal name of the person/company that publishes the apps
  contactEmail: 'allrandommapps@gmail.com',       // public e-mail for support, privacy and account-deletion requests
  governingLaw: { tr: 'Türkiye Cumhuriyeti', en: 'the Republic of Türkiye' },       // jurisdiction for the terms of use (e.g. country / city)
  deletionDays: 30,       // days within which an account-deletion request is completed
  admobPublisherId: 'pub-1846371618282692',   // 'pub-0000000000000000' from AdMob > Settings > Account information
};
