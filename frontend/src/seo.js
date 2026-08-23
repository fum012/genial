// Utilidad mínima para gestionar las etiquetas SEO del <head> sin dependencias.
const DEFAULT_TITLE = 'Genial Solutions - Distribuciones Deportivas';

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function absolute(url) {
  if (!url) return undefined;
  return url.startsWith('http') ? url : window.location.origin + url;
}

export function setSeo({ title, description, keywords, image, type = 'website' }) {
  // Limpia datos estructurados de la página anterior; la página los re-añade si procede.
  removeJsonLd();
  document.title = title || DEFAULT_TITLE;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'keywords', keywords);
  upsertMeta('property', 'og:title', title || DEFAULT_TITLE);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:image', absolute(image));
  upsertMeta('property', 'og:url', window.location.href);
  upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
  upsertCanonical(window.location.href.split('?')[0]);
}

// ----- Datos estructurados (JSON-LD / Schema.org) -----

export function setJsonLd(data) {
  removeJsonLd();
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-seo-jsonld', '');
  script.text = JSON.stringify(data);
  document.head.appendChild(script);
}

export function removeJsonLd() {
  document.head.querySelectorAll('script[data-seo-jsonld]').forEach((e) => e.remove());
}

// Restaura los valores por defecto (al salir de la página).
export function resetSeo() {
  document.title = DEFAULT_TITLE;
  upsertMeta('name', 'keywords', null);
  ['og:title', 'og:description', 'og:type', 'og:image', 'og:url'].forEach((k) =>
    upsertMeta('property', k, null)
  );
  removeJsonLd();
}
