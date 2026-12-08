import type { MetadataRoute } from 'next';

const SITE_URL = 'https://ztlog.io';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/front/api/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
