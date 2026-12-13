// Runs after `vite build`: writes a plain HTML copy of every public page (title, description, canonical,
// structured data and text) so search engines and AI crawlers that do not run JavaScript can read them.
// Also writes sitemap.xml and llms.txt from the same content the app renders.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({
  root,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});

const load = (name) => server.ssrLoadModule(`/src/modules/public/content/${name}.ts`);
const [{ SITE, HOME_FAQS, PRICE_SUMMARY }, { FEATURES }, { INDUSTRIES }, { GUIDES }, automation] = await Promise.all(
  ['site', 'features', 'industries', 'guides', 'automation'].map(load)
);
await server.close();

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const h2 = (t) => `<h2>${esc(t)}</h2>`;
const p = (t) => `<p>${esc(t)}</p>`;
const points = (items) => `<ul>${items.map((i) => `<li><strong>${esc(i.title)}</strong>: ${esc(i.text)}</li>`).join('')}</ul>`;
const faqs = (items) => items.map((f) => `<h3>${esc(f.q)}</h3>${p(f.a)}`).join('');
const links = (items) => `<ul>${items.map(([href, text]) => `<li><a href="${href}">${esc(text)}</a></li>`).join('')}</ul>`;
const faqLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const featureLinks = FEATURES.map((f) => [`/features/${f.slug}`, f.name]);
const industryLinks = INDUSTRIES.map((i) => [`/industries/${i.slug}`, i.name]);
const guideLinks = GUIDES.map((g) => [`/resources/guides/${g.slug}`, g.title]);
const prices = `<ul>${PRICE_SUMMARY.map(
  (x) => `<li>${esc(x.name)}: ₹${x.monthly} per month or ₹${x.yearly} per year, ${x.users} users, ${x.accounts} connected accounts</li>`
).join('')}</ul>`;

const founder = { '@type': 'Person', name: SITE.founder, jobTitle: 'Founder' };
const logo = `${SITE.url}/icon-512.png`;
const brand = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    alternateName: 'RIAVRA',
    url: SITE.url,
    logo,
    image: `${SITE.url}/og-image.png`,
    email: SITE.email,
    description: SITE.description,
    founder,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'RIAVRA',
    alternateName: SITE.name,
    url: SITE.url,
    publisher: { '@id': `${SITE.url}/#organization` },
  },
];

const organisation = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE.name,
  url: SITE.url,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description: SITE.description,
  offers: PRICE_SUMMARY.map((x) => ({ '@type': 'Offer', name: x.name, price: x.monthly, priceCurrency: 'INR' })),
  image: `${SITE.url}/og-image.png`,
  provider: { '@type': 'Organization', name: SITE.name, email: SITE.email, url: SITE.url, logo, founder },
};

const pages = [
  {
    path: '/',
    title: 'RIAVRA Automation Cloud — Google review automation, CRM and approvals',
    description: SITE.description,
    heading: 'Your Google reviews, answered automatically',
    body: p(SITE.description) + points(automation.AUTOMATIONS) + h2('Features') + links(featureLinks) + h2('Industries') + links(industryLinks) + h2('Plans') + prices + h2('Questions') + faqs(HOME_FAQS),
    jsonLd: [...brand, organisation, faqLd(HOME_FAQS)],
  },
  {
    path: '/automation',
    title: 'Automation included at no extra cost, from ₹599 per month',
    description: 'Automatic Google review replies, review sync every two minutes and complaint alerts are included in every RIAVRA plan.',
    heading: 'The automation costs nothing extra',
    body: points(automation.AUTOMATIONS) + h2('Plans') + prices + h2('Questions') + faqs(automation.AUTOMATION_FAQS),
    jsonLd: [faqLd(automation.AUTOMATION_FAQS)],
  },
  {
    path: '/features',
    title: 'All features: review automation, CRM, approvals and marketing',
    description: 'Every RIAVRA feature with its current status.',
    heading: 'All features',
    body: `<ul>${FEATURES.map((f) => `<li><a href="/features/${f.slug}">${esc(f.name)}</a> (${esc(f.status)}): ${esc(f.summary)}</li>`).join('')}</ul>`,
  },
  ...FEATURES.map((f) => ({
    path: `/features/${f.slug}`,
    title: f.name,
    description: f.summary,
    heading: f.headline,
    body: p(`Status: ${f.status}`) + p(f.intro) + p(f.problem) + h2('Highlights') + points(f.highlights) + h2('How it works') + points(f.steps) + h2('Questions') + faqs(f.faqs),
    jsonLd: [faqLd(f.faqs)],
  })),
  {
    path: '/industries',
    title: 'Solutions by industry: hospitals, salons, hotels, schools and more',
    description: 'How RIAVRA helps different businesses manage reviews, enquiries, approvals and campaigns.',
    heading: 'Solutions by industry',
    body: links(industryLinks),
  },
  ...INDUSTRIES.map((i) => ({
    path: `/industries/${i.slug}`,
    title: `${i.name}: ${i.headline}`,
    description: i.summary,
    heading: i.headline,
    body: p(i.intro) + h2('Challenges') + points(i.challenges) + h2('Playbook') + points(i.playbook) + h2('Questions') + faqs(i.faqs),
    jsonLd: [faqLd(i.faqs)],
  })),
  {
    path: '/resources/guides',
    title: 'Guides: Google reviews, local SEO and marketing',
    description: 'Practical guides on Google reviews, local SEO, health camps and marketing approvals.',
    heading: 'Guides',
    body: links(guideLinks),
  },
  ...GUIDES.map((g) => ({
    path: `/resources/guides/${g.slug}`,
    title: g.title,
    description: g.summary,
    heading: g.title,
    body: p(g.summary) + g.sections.map((s) => h2(s.heading) + s.body.map(p).join('')).join(''),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.summary, author: { '@type': 'Organization', name: SITE.name } }],
  })),
  {
    path: '/pricing',
    title: 'Pricing: plans from ₹599 per month',
    description: 'Starter Pro ₹599, Basic Business ₹999 and Enterprise Suite ₹2,999 per month.',
    heading: 'Pricing',
    body: prices,
  },
  {
    path: '/contact',
    title: 'Contact us or ask for a demo',
    description: `Ask for a demo or a price. Email ${SITE.email}.`,
    heading: 'Contact us',
    body: p(`Email ${SITE.email} or send the form on this page.`),
  },
];

const template = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace(/<meta name="description"[^>]*>/, '');

const nav = `<nav>${links([['/', 'Home'], ['/automation', 'Automation'], ['/features', 'Features'], ['/industries', 'Industries'], ['/resources/guides', 'Guides'], ['/pricing', 'Pricing'], ['/contact', 'Contact']])}</nav>`;

for (const page of pages) {
  const title = page.title.includes('RIAVRA') ? page.title : `${page.title} | RIAVRA Automation Cloud`;
  const url = `${SITE.url}${page.path}`;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta name="author" content="${esc(SITE.founder)}">`,
    `<meta property="og:image" content="${SITE.url}/og-image.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${SITE.url}/og-image.png">`,
    `<meta name="robots" content="index,follow,max-image-preview:large">`,
    ...(page.jsonLd || []).map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  const content = `<main style="max-width:760px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif"><h1>${esc(page.heading)}</h1>${page.body}${nav}<footer><img src="/riavra-logo.svg" alt="RIAVRA logo" width="48" height="48"><p>${esc(SITE.name)}. Founder: ${esc(SITE.founder)}.</p></footer></main>`;
  // The same files answer unknown app addresses, so drop the text there before the app starts.
  const guard = page.path === '/' ? `<script>if(location.pathname!=='/')document.getElementById('root').innerHTML=''</script>` : '';
  const html = template
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>${guard}`);
  const file = resolve(root, 'dist', page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const extra = ['/about', '/platform', '/product-tour', '/platform/integrations', '/faq', '/help', '/security', '/privacy-policy', '/terms', '/register'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages.map((x) => x.path), ...extra]
  .map((path) => `  <url><loc>${SITE.url}${path}</loc></url>`)
  .join('\n')}\n</urlset>\n`;
writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap);
writeFileSync(resolve(root, 'dist/sitemap.xml'), sitemap);

const llms = `# ${SITE.name}

> ${SITE.description}

Founder: ${SITE.founder}. Contact: ${SITE.email}. Website: ${SITE.url}
Logo: ${SITE.url}/icon-512.png

## Plans (INR)
${PRICE_SUMMARY.map((x) => `- ${x.name}: ₹${x.monthly}/month or ₹${x.yearly}/year`).join('\n')}

## Features
${FEATURES.map((f) => `- [${f.name}](${SITE.url}/features/${f.slug}) (${f.status}): ${f.summary}`).join('\n')}

## Industries
${INDUSTRIES.map((i) => `- [${i.name}](${SITE.url}/industries/${i.slug}): ${i.summary}`).join('\n')}

## Guides
${GUIDES.map((g) => `- [${g.title}](${SITE.url}/resources/guides/${g.slug}): ${g.summary}`).join('\n')}

## Frequently asked
${HOME_FAQS.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`;
writeFileSync(resolve(root, 'public/llms.txt'), llms);
writeFileSync(resolve(root, 'dist/llms.txt'), llms);

console.log(`prerendered ${pages.length} pages`);
