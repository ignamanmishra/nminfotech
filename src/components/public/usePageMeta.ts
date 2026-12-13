import { useEffect } from 'react';
import { SITE } from '@/modules/public/content/site';

interface PageMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  /** schema.org data for this page. */
  jsonLd?: object;
}

export function usePageMeta({ title, description, canonicalPath, jsonLd }: PageMetaOptions) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title.includes('RIAVRA') ? title : `${title} | RIAVRA Automation Cloud`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);

    if (canonicalPath) {
      const url = `${SITE.url}${canonicalPath}`;
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', url);
      setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    }

    document.getElementById('page-jsonld')?.remove();
    if (jsonLdText) {
      const script = document.createElement('script');
      script.id = 'page-jsonld';
      script.type = 'application/ld+json';
      script.textContent = jsonLdText;
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, jsonLdText]);
}
