import React, { useEffect } from 'react';
import { useCms } from '../../lib/cmsStore';

interface SeoHeadProps {
  route: string;
  defaultTitle: string;
  defaultDescription: string;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  route,
  defaultTitle,
  defaultDescription,
}) => {
  const { getSeoForRoute } = useCms();
  const override = getSeoForRoute(route);

  const finalTitle = override?.title || defaultTitle;
  const finalDesc = override?.description || defaultDescription;

  useEffect(() => {
    document.title = finalTitle;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', finalDesc);
    setMeta('meta[property="og:title"]', override?.ogTitle || finalTitle);
    setMeta('meta[property="og:description"]', override?.ogDescription || finalDesc);
    setMeta('meta[name="twitter:title"]', override?.ogTitle || finalTitle);
    setMeta('meta[name="twitter:description"]', override?.ogDescription || finalDesc);
  }, [finalTitle, finalDesc, override]);

  return null;
};
