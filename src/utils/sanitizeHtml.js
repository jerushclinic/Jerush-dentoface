/**
 * Sanitize untrusted/CMS HTML in the browser using DOMParser before dangerouslySetInnerHTML.
 * Strips executable elements (<script>, <iframe>, <object>, <embed>, <svg>, <form>, <style>),
 * all inline event handlers (on*), and unsafe URI schemes (javascript:, vbscript:, data:text/html).
 */
const BLOCKED_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'link',
  'style',
  'form',
  'input',
  'textarea',
  'select',
  'button',
  'svg',
  'math',
  'noscript',
  'template'
]);

function isSafeUrl(urlValue) {
  if (!urlValue) return true;
  const trimmed = String(urlValue).trim().replace(/[\u0000-\u0020]+/g, '');
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
    return false;
  }
  if (lower.startsWith('data:') && !/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(lower)) {
    return false;
  }
  return true;
}

export function sanitizeHtmlDocument(doc) {
  if (!doc || !doc.body) return;

  doc.querySelectorAll(Array.from(BLOCKED_TAGS).join(',')).forEach((el) => el.remove());

  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value;
      if (name.startsWith('on') || name === 'srcdoc') {
        el.removeAttribute(attr.name);
        return;
      }
      if ((name === 'href' || name === 'src' || name === 'xlink:href' || name === 'action' || name === 'formaction') && !isSafeUrl(value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
}

export function sanitizeHtmlString(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  sanitizeHtmlDocument(doc);
  return doc.body.innerHTML;
}
