import fs from 'fs';
import path from 'path';
import {
  SITE_ORIGIN,
  DEFAULT_OG_IMAGE,
  resolveRouteSeo,
  humanizeSlugTitle
} from '../src/config/seoConfig.js';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const SITEMAP_PATH = path.join(DIST_DIR, 'sitemap.xml');
const SEO_OUT_DIR = path.join(DIST_DIR, '_seo');

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildBreadcrumbSchema = (routePath, title) => {
  const segments = routePath.split('/').filter(Boolean);
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_ORIGIN}/`
    }
  ];

  let acc = '';
  segments.forEach((seg, idx) => {
    acc += `/${seg}`;
    const isLast = idx === segments.length - 1;
    const rawName = isLast
      ? String(title || '').split('|')[0].trim() || humanizeSlugTitle(seg)
      : humanizeSlugTitle(seg);
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: rawName,
      item: `${SITE_ORIGIN}${acc}`
    });
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items
  };
};

function injectHeadAndNoscript(templateHtml, routePath) {
  const seo = resolveRouteSeo(routePath);
  const title = seo.title;
  const description = seo.description;
  const canonicalUrl = `${SITE_ORIGIN}${seo.canonicalPath === '/' ? '/' : seo.canonicalPath}`;
  const ogImage = DEFAULT_OG_IMAGE;

  const escTitle = escapeHtml(title);
  const escDesc = escapeHtml(description);
  const escCanonical = escapeHtml(canonicalUrl);
  const escOgImage = escapeHtml(ogImage);
  const h1Label = escapeHtml(String(title).split('|')[0].trim());

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    seo.keywords
      ? `<meta name="description" content="${escDesc}" />\n    <meta name="keywords" content="${escapeHtml(seo.keywords)}" />`
      : `<meta name="description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escCanonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escOgImage}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escCanonical}" />`
  );

  const breadcrumbScript = `<script type="application/ld+json">${JSON.stringify(
    buildBreadcrumbSchema(routePath, title)
  )}</script>`;
  html = html.replace('</head>', `    ${breadcrumbScript}\n  </head>`);

  const noscriptFallback = `<noscript><main><h1>${h1Label}</h1><p>${escDesc}</p><nav><a href="${SITE_ORIGIN}/">Home</a> | <a href="${SITE_ORIGIN}/treatments">Medical Services</a> | <a href="${SITE_ORIGIN}/find-doctors">Doctors</a> | <a href="${SITE_ORIGIN}/contact">Contact</a></nav></main></noscript>`;
  html = html.replace('<div id="root"></div>', `${noscriptFallback}\n    <div id="root"></div>`);

  return html;
}

function main() {
  if (!fs.existsSync(INDEX_HTML_PATH) || !fs.existsSync(SITEMAP_PATH)) {
    throw new Error('Missing dist/index.html or dist/sitemap.xml. Run vite build first.');
  }

  const templateHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const routePaths = [
    ...new Set(
      [...sitemapXml.matchAll(/<loc>https:\/\/www\.jerushdentoface\.com([^<]*)<\/loc>/g)]
        .map((m) => (m[1] || '/').replace(/\/+$/, '') || '/')
        .filter((p) => p !== '/')
    )
  ];

  if (fs.existsSync(SEO_OUT_DIR)) {
    fs.rmSync(SEO_OUT_DIR, { recursive: true, force: true });
  }

  let count = 0;
  for (const routePath of routePaths) {
    const cleanRel = routePath.replace(/^\/+/, '');
    if (!cleanRel || cleanRel.includes('..')) continue;
    const outFile = path.join(SEO_OUT_DIR, `${cleanRel}.html`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, injectHeadAndNoscript(templateHtml, routePath), 'utf8');
    count += 1;
  }

  console.log(`[prerender-seo] Generated ${count} static per-route SEO HTML snapshots in dist/_seo/`);
}

main();
