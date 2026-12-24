import { NextResponse } from 'next/server';
import { getArticles } from '@/lib/content';

export const dynamic = 'force-dynamic';

/**
 * Public scheduled articles endpoint.
 * Returns newly unlocked articles once their publishAt timestamp has passed,
 * and omits unreleased article titles/slugs from scheduled metadata to prevent spoilers.
 */
export async function GET() {
  const allArticles = await getArticles(undefined, true);
  const now = Date.now();

  const released = allArticles
    .filter((a) => !a.publishAt || new Date(a.publishAt).getTime() <= now)
    .map((a) => ({
      slug: a.slug,
      type: a.type,
      format: a.format,
      title: a.title,
      author: a.author,
      authorDetails: a.authorDetails,
      date: a.date,
      publishAt: a.publishAt,
      categories: a.categories,
      tags: a.tags,
      keyTakeaways: a.keyTakeaways,
      abstract: a.abstract || a.caseSummary || a.policyOverview || '',
      readingTime: a.readingTime,
      coverImage: a.coverImage,
    }));

  // Expose only timing metadata for upcoming items (no title or slug leaks under embargo)
  const scheduled = allArticles
    .filter((a) => a.publishAt && new Date(a.publishAt).getTime() > now)
    .map((a) => ({
      format: a.format,
      publishAt: a.publishAt,
    }));

  return NextResponse.json(
    {
      now: new Date().toISOString(),
      released,
      scheduled,
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    },
  );
}
