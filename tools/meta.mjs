export const SITE_URL = 'https://baronets-turk.github.io/calculus-made-easy/';
export const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231a1916'/%3E%3Ctext x='16' y='24' font-size='22' font-style='italic' font-family='Georgia,serif' fill='%23fbfaf6' text-anchor='middle'%3E%E2%88%AB%3C/text%3E%3C/svg%3E`;

const GA_ID = 'G-FY6FBKZJ1B';
const ANALYTICS = `<script>if(/\\.github\\.io$/.test(location.hostname)){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');}</script>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LOCALE = { en: 'en_GB', ru: 'ru_RU' };
const BOOK = { en: 'Calculus Made Easy', ru: 'Математический анализ — это просто' };

/** Path of a page under SITE_URL: '' for the English home, 'ru/' for the Russian one, 'en/ch5/' for a chapter. */
export const pagePath = (lang, id) => id ? `${lang}/${id}/` : lang === 'en' ? '' : `${lang}/`;

/** The <head> tags that search engines and link previews read: title, description, canonical address, language versions, Open Graph. */
export function seoHead({ lang, id, title, description, langs, home }) {
  const url = SITE_URL + pagePath(lang, id);
  const alt = langs.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE_URL + pagePath(l, id)}">`).join('\n');
  const ld = home ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Book', name: BOOK[lang], author: { '@type': 'Person', name: 'Silvanus P. Thompson' }, inLanguage: lang, url, datePublished: '1914' })}</script>` : '';
  return `<title>${esc(title)}</title>
${ANALYTICS}
<meta name="google-site-verification" content="D7VQWYTaBgmdngYfN_KKd0q25vsst70jBnUuf95q4PQ">
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alt}
<link rel="alternate" hreflang="x-default" href="${SITE_URL + pagePath('en', id)}">
<meta property="og:type" content="${home ? 'book' : 'article'}">
<meta property="og:site_name" content="${esc(BOOK[lang])}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}assets/og.png">
<meta property="og:locale" content="${LOCALE[lang] || lang}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICON}">${ld}`;
}

export const HOME_DESCRIPTION = {
  en: 'Silvanus P. Thompson\'s Calculus Made Easy (1914), the whole book with figures you can move, exercises that check your answers, a glossary and a Russian translation.',
  ru: 'Книга Сильвануса Томпсона «Математический анализ — это просто» (1914) целиком на русском: рисунки, которые можно двигать, упражнения с проверкой ответов и словарь терминов.',
};
