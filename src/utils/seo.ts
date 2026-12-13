import { useEffect } from 'react';

export function usePageSeo(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | RIAVRA Automation Cloud`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
