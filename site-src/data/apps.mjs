// Add a new app: append an object here (+ an optional content/<id>.mjs with its legal/support texts) and run `node site-src/build.mjs`.
// status: 'preparing' (not on Google Play yet) | 'live' (needs playUrl). Never mark an app 'live' before it really is.
export default [
  {
    id: 'kazavakti', updated: '2026-12-19', name: 'Kaza Vakti', status: 'preparing', playUrl: null, packageId: 'com.kazavakti.app',
    icon: 'assets/img/kazavakti-icon.png', feature: 'assets/img/kazavakti-feature.png',
    tagline: { tr: 'Kaza namazı borcunu sakin ve düzenli takip et.', en: 'Track your missed prayers calmly and neatly.' },
    desc: {
      tr: 'Beş vakit ve vitir için kaza borcunu gir, her kıldığında tek dokunuşla düş. Namaz vakitlerini gör, hedef koy, ilerlemeni takvimde izle. Hesap gerekmez; namaz kayıtların cihazında saklanır.',
      en: 'Enter your missed-prayer debt for the five daily prayers and witr, and tick them off with one tap. See prayer times, set goals and follow your progress on a calendar. No account needed; your prayer records are stored on your device.' },
    points: {
      tr: ['Hesap yok, namaz kayıtların cihazında saklanır', 'Çevrimdışı şehir veritabanı, isteğe bağlı yaklaşık konum', '14 dil ve sağdan sola diller için tam destek', 'JSON ile yedekle ve geri yükle'],
      en: ['No account; prayer records stored on your device', 'Offline city database, optional approximate location', '14 languages incl. full right-to-left support', 'Back up and restore as JSON'] },
    pages: ['privacy', 'terms', 'support'],
  },
  {
    id: 'duodays', name: 'DuoDays', status: 'preparing', playUrl: null, packageId: 'com.mbostudio.duodays',
    icon: 'assets/img/duodays-icon.svg', feature: null,
    tagline: { tr: 'Çiftler için sohbet kartları, testler, oyunlar ve ortak anılar.', en: 'Conversation cards, quizzes, games and shared memories for couples.' },
    desc: {
      tr: 'Birlikte daha çok konuşmanız için sorular, çift testleri, oyunlar, etkinlik fikirleri ve anı defteri. İstersen partnerinle eşleşip iki ayrı telefondan oynayabilirsin. Hesap isteğe bağlıdır; verilerin önce telefonunda durur.',
      en: 'Questions, couple quizzes, games, date ideas and a memory book to get you talking. If you like, pair with your partner and play from two separate phones. An account is optional; your data lives on your phone first.' },
    points: {
      tr: ['Hesap olmadan da tamamen çalışır, çevrimdışı kullanılabilir', 'Eşleşince iki telefonda ortak testler ve eşitleme', 'Partner cevapları, ikiniz de bitirmeden gösterilmez', 'Uygulama içinden hesabını ve verilerini silebilirsin'],
      en: ['Works fully without an account, also offline', 'Shared quizzes and sync on two phones once paired', 'Your partner\'s answers stay hidden until you both finish', 'Delete your account and data from inside the app'] },
    pages: ['privacy', 'terms', 'support', 'delete-account', 'child-safety'],
  },
];
