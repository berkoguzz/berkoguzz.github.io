// Static site generator: `node site-src/build.mjs` (preview) | `node site-src/build.mjs --release` (refuses while required info is missing).
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const release = process.argv.includes('--release');
const site = (await import(pathToFileURL(join(here, 'data/site.mjs')))).default;
const apps = (await import(pathToFileURL(join(here, 'data/apps.mjs')))).default;
const content = {};
for (const a of apps) content[a.id] = (await import(pathToFileURL(join(here, `content/${a.id}.mjs`)))).default;

const missing = new Set();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LABEL = { developer: ['developerName', 'Geliştirici / yayımcı adı', 'Developer / publisher name'], email: ['contactEmail', 'İletişim e-postası', 'Contact e-mail'], brandnote: ['governingLaw', '', ''], law: ['governingLaw', 'Uygulanacak hukuk', 'Governing law'], days: ['deletionDays', 'Silme süresi (gün)', 'Deletion period (days)'] };
const sub = (s, lang) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (k === 'brandnote') return lang === 'tr' ? 'bireysel geliştirici markası, tescilli şirket değil' : 'individual developer brand, not a registered company';
  const [key, tr, en] = LABEL[k]; const v = site[key];
  if (v === null || v === undefined || v === '') { missing.add(key); return `\u0001M${lang === 'tr' ? tr : en}\u0002`; }
  if (k === 'email') return `\u0001E${v}\u0002`; return typeof v === 'object' ? v[lang] : String(v);
});
// tiny markdown: **bold**, [text](url), "- " lists, "1. " lists, paragraphs
function inline(s) {
  let o = esc(s);
  o = o.replace(/\u0001M([^\u0002]*)\u0002/g, '<mark class="missing">[$1]</mark>');
  o = o.replace(/\u0001E([^\u0002]*)\u0002/g, '<a href="mailto:$1">$1</a>');
  o = o.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  o = o.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+|[\w./#-]+)\)/g, (m, t, u) => /^https?:/.test(u) ? `<a href="${u}" rel="noopener noreferrer" target="_blank">${t}</a>` : `<a href="${u}">${t}</a>`);
  return o;
}
function md(text, lang) {
  const lines = sub(text, lang).split('\n'); let out = '', list = null;
  const close = () => { if (list) { out += `</${list}>`; list = null; } };
  for (const ln of lines) {
    let m;
    if ((m = ln.match(/^- (.*)/))) { if (list !== 'ul') { close(); out += '<ul>'; list = 'ul'; } out += `<li>${inline(m[1])}</li>`; }
    else if ((m = ln.match(/^\d+\. (.*)/))) { if (list !== 'ol') { close(); out += '<ol>'; list = 'ol'; } out += `<li>${inline(m[1])}</li>`; }
    else if (ln.trim() === '') close();
    else { close(); out += `<p>${inline(ln)}</p>`; }
  }
  close(); return out;
}
const bi = (tr, en) => `<span data-l="tr">${tr}</span><span data-l="en">${en}</span>`;
const biBlock = (tr, en) => `<div data-l="tr">${tr}</div><div data-l="en">${en}</div>`;

const UI = {
  tr: { home: 'Ana sayfa', apps: 'Uygulamalar', about: 'Hakkında', contact: 'İletişim', legal: 'Hukuki', privacy: 'Gizlilik Politikası', terms: 'Kullanım Koşulları', support: 'Destek', 'delete-account': 'Hesap ve Veri Silme', 'child-safety': 'Çocuk Güvenliği', updated: 'Son güncelleme', soon: 'Yayına hazırlanıyor', live: 'Google Play\'de', playBtn: 'Google Play\'de aç', details: 'Ayrıntılar', back: 'Uygulamaya dön', faq: 'Sık sorulan sorular', skip: 'İçeriğe geç', theme: 'Tema', lang: 'Dil', soonNote: 'Henüz Google Play\'de yayımlanmadı.', toTop: 'Yukarı' },
  en: { home: 'Home', apps: 'Apps', about: 'About', contact: 'Contact', legal: 'Legal', privacy: 'Privacy Policy', terms: 'Terms of Use', support: 'Support', 'delete-account': 'Account & Data Deletion', 'child-safety': 'Child Safety', updated: 'Last updated', soon: 'In preparation', live: 'On Google Play', playBtn: 'Open on Google Play', details: 'Details', back: 'Back to app', faq: 'Frequently asked questions', skip: 'Skip to content', theme: 'Theme', lang: 'Language', soonNote: 'Not yet available on Google Play.', toTop: 'Top' },
};
const u = (k) => bi(UI.tr[k], UI.en[k]);

function layout({ depth, title, desc, path, body, cls = '' }) {
  const rel = depth ? '../'.repeat(depth) : './';
  const t = `${title.tr} · All Random Apps`, te = `${title.en} · All Random Apps`;
  const contact = site.contactEmail ? `<a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>` : '<mark class="missing">[e-posta eksik / e-mail missing]</mark>';
  return `<!doctype html>
<html lang="tr" data-lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t)}</title>
<meta name="description" content="${esc(desc.tr)}">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${site.url}/${path}">
<link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(desc.tr)}"><meta property="og:type" content="website"><meta property="og:url" content="${site.url}/${path}">
<script>/* no tracking: only remembers theme + language locally */(function(){try{var d=document.documentElement,l=localStorage.getItem('mbo-lang')||((navigator.language||'tr').slice(0,2)==='tr'?'tr':'en'),m=localStorage.getItem('mbo-theme');d.dataset.lang=l;d.lang=l;if(m)d.dataset.theme=m;document.title=l==='en'?${JSON.stringify(te)}:${JSON.stringify(t)};}catch(e){}})();</script>
<link rel="stylesheet" href="${rel}assets/css/site.css">
</head>
<body class="${cls}">
<a class="skip" href="#main">${u('skip')}</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="${rel}index.html" aria-label="All Random Apps"><img src="${rel}assets/img/logo.svg" alt="" width="34" height="34"><span>All Random Apps</span></a>
  <nav class="nav" aria-label="Main"><a href="${rel}index.html#apps">${u('apps')}</a><a href="${rel}index.html#about">${u('about')}</a><a href="${rel}index.html#contact">${u('contact')}</a></nav>
  <div class="tools">
    <button class="tool" id="lang" type="button" aria-label="Language / Dil"><span data-l="tr">EN</span><span data-l="en">TR</span></button>
    <button class="tool" id="theme" type="button" aria-label="Theme / Tema"><svg class="i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
  </div>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
  <div class="foot-row"><a class="brand" href="${rel}index.html"><img src="${rel}assets/img/logo.svg" alt="" width="28" height="28"><span>All Random Apps</span></a>
  <nav class="foot-nav" aria-label="Legal">${apps.map(a => `<span class="fg"><b>${esc(a.name)}</b>${a.pages.map(p => `<a href="${rel}${a.id}/${p}.html">${u(p)}</a>`).join('')}</span>`).join('')}</nav></div>
  <p class="small">© ${new Date().getFullYear()} All Random Apps — ${bi('Mustafa Berk Oğuz\'un bireysel geliştirici markasıdır; kayıtlı bir şirket değildir.', 'an individual developer brand of Mustafa Berk Oğuz; not a registered company.')} · ${contact} · ${bi('Bu site çerez, analiz veya reklam kullanmaz.', 'This site uses no cookies, analytics or ads.')}</p>
</div></footer>
<script src="${rel}assets/js/site.js" defer></script>
</body></html>`;
}

function gallery(a, rel) {
  return a.shots ? `<div class="shots">${a.shots.map(([src, tr, en]) => `<figure><img src="${rel}${src}" alt="${esc(tr)}" width="540" height="960" loading="lazy"><figcaption>${bi(esc(tr), esc(en))}</figcaption></figure>`).join('')}</div>` : '';
}

function appCard(a, rel) {
  const live = a.status === 'live' && a.playUrl;
  return `<article class="card app reveal" id="${a.id}">
  <div class="app-head"><img class="app-icon" src="${rel}${a.icon}" alt="${esc(a.name)}" width="72" height="72" loading="lazy">
    <div><h3>${esc(a.name)}</h3><span class="badge ${live ? 'ok' : ''}">${live ? u('live') : u('soon')}</span></div></div>
  <p class="lead-sm">${bi(esc(a.tagline.tr), esc(a.tagline.en))}</p>
  <p>${bi(esc(a.desc.tr), esc(a.desc.en))}</p>
  <ul class="ticks">${a.points.tr.map((p, i) => `<li>${bi(esc(p), esc(a.points.en[i]))}</li>`).join('')}</ul>
  ${gallery(a, rel)}
  ${a.feature ? `<img class="feature" src="${rel}${a.feature}" alt="${esc(a.name)}" width="1024" height="500" loading="lazy">` : ''}
  <div class="actions">${live ? `<a class="btn primary" href="${esc(a.playUrl)}" rel="noopener" target="_blank">${u('playBtn')}</a>` : `<span class="note">${u('soonNote')}</span>`}
  ${a.pages.map(p => `<a class="btn ghost" href="${a.id}/${p}.html">${u(p)}</a>`).join('')}</div>
</article>`;
}

function home() {
  const mail = site.contactEmail ? `<a class="btn primary" href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>` : '<mark class="missing">[iletişim e-postası eksik / contact e-mail missing]</mark>';
  const body = `<section class="hero"><div class="wrap hero-in">
  <p class="eyebrow reveal">${bi('Bireysel geliştirici markası', 'Individual developer brand')}</p>
  <h1 class="reveal">${bi('Sade, hızlı ve <span class="grad">gizliliğe saygılı</span> mobil uygulamalar.', 'Simple, fast and <span class="grad">privacy-respecting</span> mobile apps.')}</h1>
  <p class="lead reveal">${bi('All Random Apps, Mustafa Berk Oğuz\'un bireysel geliştirici markasıdır; günlük hayata dokunan küçük ve özenli Android uygulamaları geliştirir. Verilerinin nasıl işlendiğini şeffaf şekilde açıklıyoruz.', 'All Random Apps is the individual developer brand of Mustafa Berk Oğuz and builds small, carefully made Android apps for everyday life. We explain transparently how your data is processed.')}</p>
  <div class="actions reveal"><a class="btn primary" href="#apps">${bi('Uygulamaları keşfet', 'Explore the apps')}</a><a class="btn ghost" href="#contact">${u('contact')}</a></div>
  <div class="orbs" aria-hidden="true"><i></i><i></i><i></i></div>
</div></section>
<section class="sec" id="apps"><div class="wrap">
  <h2 class="reveal">${u('apps')}</h2>
  <div class="grid">${apps.map(a => appCard(a, './')).join('')}</div>
  <p class="small center reveal">${bi('Yeni uygulamalar hazır oldukça buraya eklenir.', 'New apps will appear here as they are ready.')}</p>
</div></section>
<section class="sec alt" id="about"><div class="wrap narrow">
  <h2 class="reveal">${u('about')}</h2>
  <div class="values">
    <div class="card reveal"><h3>${bi('Önce gizlilik', 'Privacy first')}</h3><p>${bi('Hesap zorunlu değil, kayıtların cihazında kalır; yalnızca ihtiyaç duyulan izinler istenir.', 'Accounts are optional, records stay on your device and only the permissions that are needed are requested.')}</p></div>
    <div class="card reveal"><h3>${bi('Dürüst ürün', 'Honest products')}</h3><p>${bi('Çalışmayan bir özelliği çalışıyormuş gibi göstermeyiz; fiyatlar ve izinler açıkça belirtilir.', 'We never present a feature as working when it is not; prices and permissions are stated plainly.')}</p></div>
    <div class="card reveal"><h3>${bi('Çevrimdışı çalışır', 'Works offline')}</h3><p>${bi('Uygulamalarımız internet olmadan da kullanılabilir; çevrim içi özellikler isteğe bağlıdır.', 'Our apps keep working without internet; online features are optional.')}</p></div>
  </div>
</div></section>
<section class="sec" id="contact"><div class="wrap narrow center">
  <h2 class="reveal">${u('contact')}</h2>
  <p class="reveal">${bi('Destek, gizlilik soruları, hesap silme talepleri ve iş birliği için:', 'For support, privacy questions, account-deletion requests and collaboration:')}</p>
  <p class="reveal">${mail}</p>
</div></section>`;
  return layout({ depth: 0, title: { tr: 'Mobil uygulamalar', en: 'Mobile apps' }, desc: { tr: 'All Random Apps: Kaza Vakti ve DuoDays gibi gizliliğe saygılı Android uygulamaları geliştiren bağımsız yazılım stüdyosu.', en: 'All Random Apps: independent software studio building privacy-respecting Android apps such as Kaza Vakti and DuoDays.' }, path: '', body });
}

function docPage(a, kind) {
  const c = content[a.id][kind];
  const sections = (lang) => c[lang].sections.map(([h, b], i) => `<section class="doc-sec"><h2>${kind === 'details' ? '' : `${i + 1}. `}${esc(h)}</h2>${md(b, lang)}</section>`).join('');
  const faq = (lang) => `<p class="lead-sm">${md(c[lang].intro, lang)}</p><h2>${UI[lang].faq}</h2>` + c[lang].faq.map(([q, an]) => `<details class="faq"><summary>${esc(q)}</summary>${md(an, lang)}</details>`).join('');
  const inner = (lang) => `<h1>${esc(c[lang].title)}</h1>${kind === 'support' ? '' : `<p class="small">${UI[lang].updated}: ${c.updated || a.updated || site.updated}</p>`}${kind === 'support' ? faq(lang) : sections(lang)}`;
  const body = `<article class="doc"><div class="wrap narrow">
  <p class="crumb"><a href="../index.html#${a.id}">← ${esc(a.name)}</a> · <img src="../${a.icon}" alt="" width="20" height="20"></p>
  ${biBlock(inner('tr'), inner('en'))}
  ${kind === 'details' ? gallery(a, '../') : ''}
  <nav class="doc-nav" aria-label="${esc(a.name)}">${a.pages.filter(p => p !== kind).map(p => `<a class="btn ghost" href="${p}.html">${u(p)}</a>`).join('')}</nav>
</div></article>`;
  return layout({ depth: 1, title: { tr: c.tr.title, en: c.en.title }, desc: { tr: `${a.name}: ${UI.tr[kind]}.`, en: `${a.name}: ${UI.en[kind]}.` }, path: `${a.id}/${kind}.html`, body, cls: 'docpage' });
}

// ---- write ----
const write = (p, s) => { const f = join(root, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
write('index.html', home());
for (const a of apps) for (const p of a.pages) write(`${a.id}/${p}.html`, docPage(a, p));
write('404.html', layout({ depth: 0, title: { tr: 'Sayfa bulunamadı', en: 'Page not found' }, desc: { tr: 'Sayfa bulunamadı.', en: 'Page not found.' }, path: '404.html', body: `<section class="sec"><div class="wrap narrow center"><h1>404</h1><p>${bi('Aradığın sayfa bulunamadı.', 'The page you are looking for was not found.')}</p><p><a class="btn primary" href="/">${u('home')}</a></p></div></section>` }).replace(/(href|src)="\.\/(?!\/)/g, '$1="/'));
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
const urls = ['', ...apps.flatMap(a => a.pages.map(p => `${a.id}/${p}.html`))];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(p => `  <url><loc>${site.url}/${p}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
if (site.admobPublisherId) {
  if (!/^pub-\d{16}$/.test(site.admobPublisherId)) throw new Error('admobPublisherId must look like pub-0000000000000000');
  write('app-ads.txt', `google.com, ${site.admobPublisherId}, DIRECT, f08c47fec0942fa0\n`);
} else { missing.add('admobPublisherId'); if (existsSync(join(root, 'app-ads.txt'))) rmSync(join(root, 'app-ads.txt')); }

const need = [...missing];
console.log(`pages: ${1 + urls.length} · missing: ${need.length ? need.join(', ') : 'none'}`);
if (release && need.length) { console.error('RELEASE BLOCKED – fill these in site-src/data/site.mjs:', need.join(', ')); process.exit(1); }
