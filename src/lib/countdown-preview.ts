import type { ArticleData } from './markdown';

export interface CountdownPreviewArticle {
  slug: string;
  title: string;
  publishAt?: string;
  format?: ArticleData['format'];
  abstract?: string;
  readingTime: string;
  keyTakeaways?: string[];
  tags: string[];
  authorDetails?: ArticleData['authorDetails'];
  author: string;
  type?: ArticleData['type'];
  sealed?: boolean;
}

// Only these teaser fields may cross the server/client boundary under embargo.
// For non-monthly-report features under active embargo, topic-identifying metadata
// is redacted until publishAt has elapsed so unauthenticated visitors see no spoilers.
export function countdownPreview(
  article: ArticleData,
  nowMs: number = Date.now(),
): CountdownPreviewArticle {
  const publishMs = article.publishAt ? new Date(article.publishAt).getTime() : 0;
  const isSealedEmbargo =
    Boolean(publishMs && publishMs > nowMs) && article.format !== 'monthly-report';

  if (isSealedEmbargo) {
    return {
      slug: '',
      type: article.type,
      format: article.format,
      title: 'Forthcoming Feature Dispatch',
      publishAt: article.publishAt,
      abstract:
        'An upcoming primary-source research feature from the National Legal Observatory is currently sealed under editorial confidentiality. Title, summary, and full text unlock automatically when the countdown expires.',
      readingTime: '',
      keyTakeaways: undefined,
      tags: [],
      author: article.author,
      authorDetails: article.authorDetails
        ? {
            slug: article.authorDetails.slug,
            name: article.authorDetails.name,
            role: article.authorDetails.role,
            avatar: article.authorDetails.avatar,
            bio: '',
          }
        : undefined,
      sealed: true,
    };
  }

  const {
    slug,
    type,
    title,
    publishAt,
    format,
    abstract,
    readingTime,
    keyTakeaways,
    tags,
    authorDetails,
    author,
  } = article;
  return {
    slug,
    type,
    title,
    publishAt,
    format,
    abstract,
    readingTime,
    keyTakeaways,
    tags,
    authorDetails,
    author,
    sealed: false,
  };
}
