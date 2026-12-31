import { MetadataRoute } from 'next';
import { getArticles, getAuthors } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://thenlo.vercel.app';
  const now = Date.now();

  // Static core routes with priority and change frequencies
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/publications`,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/authors`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/bhoomija`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/citation-permissions`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/copyright`,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  // Fetch all verified articles
  const articles = await getArticles();

  // Map category to route folder
  const folderForType = (type: string) => {
    switch (type) {
      case 'judgment':
        return 'judgments';
      case 'policy':
        return 'policies';
      case 'opinion':
        return 'opinions';
      default:
        return 'research';
    }
  };

  const articleRoutes: MetadataRoute.Sitemap = articles
    .filter((article) => {
      // Exclude private and future-embargoed articles from sitemap
      if (article.private || article.draft) return false;
      if (article.publishAt && new Date(article.publishAt).getTime() > now) return false;
      return true;
    })
    .map((article) => {
      const folder = folderForType(article.type);
      return {
        url: `${baseUrl}/publications/${folder}/${article.slug}`,
        lastModified: article.date && !Number.isNaN(Date.parse(article.date)) ? new Date(article.date) : undefined,
        changeFrequency: 'monthly',
        priority: article.format === 'monthly-report' ? 0.9 : 0.8,
      };
    });

  // Author profile routes
  const authors = await getAuthors();
  const authorRoutes: MetadataRoute.Sitemap = authors
    .filter((author) => author.slug !== 'bhoomija-khanna') // Bhoomija has canonical at /bhoomija
    .map((author) => ({
      url: `${baseUrl}/authors/${author.slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [...staticRoutes, ...articleRoutes, ...authorRoutes];
}
