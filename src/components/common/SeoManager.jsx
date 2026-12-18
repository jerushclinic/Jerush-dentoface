import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_ORIGIN, SITE_NAME, DEFAULT_SEO, DEFAULT_OG_IMAGE, resolveRouteSeo } from '../../config/seoConfig';

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applySeoMetadata({ title, description, keywords, canonicalPath, image, noindex = false } = {}) {
  if (typeof document === 'undefined') return;

  const finalTitle = String(title || DEFAULT_SEO.title).trim();
  const finalDescription = String(description || DEFAULT_SEO.description).trim();
  const cleanCanonical = canonicalPath
    ? `${SITE_ORIGIN}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
    : `${SITE_ORIGIN}${window.location.pathname || '/'}`;
  const rawImage = String(image || DEFAULT_OG_IMAGE).trim();
  const finalImage = rawImage.startsWith('http://') || rawImage.startsWith('https://')
    ? rawImage
    : `${SITE_ORIGIN}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}`;

  document.title = finalTitle;
  upsertMeta('name', 'description', finalDescription);
  if (keywords && String(keywords).trim()) {
    upsertMeta('name', 'keywords', String(keywords).trim());
  }
  upsertMeta('property', 'og:locale', 'en_IN');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:title', finalTitle);
  upsertMeta('property', 'og:description', finalDescription);
  upsertMeta('property', 'og:url', cleanCanonical);
  upsertMeta('property', 'og:image', finalImage);
  upsertMeta('property', 'og:image:secure_url', finalImage);
  upsertMeta('property', 'og:image:alt', finalTitle);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', finalTitle);
  upsertMeta('name', 'twitter:description', finalDescription);
  upsertMeta('name', 'twitter:image', finalImage);
  upsertCanonical(cleanCanonical);

  const isDevHost = typeof window !== 'undefined' && window.location.hostname === 'dev.jerushdentoface.com';
  if (noindex || isDevHost) {
    upsertMeta('name', 'robots', 'noindex, nofollow');
  } else {
    upsertMeta('name', 'robots', 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large');
  }
}

export default function SeoManager() {
  const location = useLocation();

  useLayoutEffect(() => {
    const seo = resolveRouteSeo(location.pathname, location.search);
    applySeoMetadata(seo);
  }, [location.pathname, location.search]);

  return null;
}
