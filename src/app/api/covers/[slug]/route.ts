import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { getArticleBySlug } from '@/lib/content';
import { readSession } from '@/lib/cms/session';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface CoverAssetMapping {
  category: 'judgments' | 'policies' | 'research' | 'opinions';
  slug: string;
  assetFilename: string;
  contentType: string;
}

const COVER_REGISTRY: Record<string, CoverAssetMapping> = {
  'feature-2026-12': {
    category: 'research',
    slug: 'you-never-gave-your-dna',
    assetFilename: 'feature-2026-12.jpg',
    contentType: 'image/jpeg',
  },
};

const FIVE_MINUTES_MS = 5 * 60 * 1000;

function matchesEarlyAccessToken(slug: string, token: string): boolean {
  const signingSecret = process.env.CMS_SESSION_SECRET;
  if (!signingSecret || !token) return false;
  const expected = crypto
    .createHmac('sha256', signingSecret)
    .update(`early-access-${slug}`)
    .digest('hex')
    .slice(0, 16);
  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expected);
  return tokenBuf.length === expectedBuf.length && crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  // Path traversal & registry guard
  if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    });
  }

  const mapping = COVER_REGISTRY[slug];
  if (!mapping) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    });
  }

  const article = await getArticleBySlug(mapping.category, mapping.slug);
  if (!article) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    });
  }

  const searchParams = req.nextUrl.searchParams;
  const wantsPreview = ['1', 'true'].includes(searchParams.get('preview') ?? '');
  const session = wantsPreview ? await readSession() : null;
  const isAdminPreview = session?.role === 'owner' || session?.role === 'editor';

  if ((article.draft || article.private) && !isAdminPreview) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    });
  }

  const now = Date.now();
  const publishTime = article.publishAt ? new Date(article.publishAt).getTime() : 0;

  if (publishTime && now < publishTime && !isAdminPreview) {
    const providedToken = searchParams.get('token') ?? '';
    const ref = searchParams.get('ref') ?? '';
    const isEarlySubscriber =
      Boolean(providedToken) &&
      matchesEarlyAccessToken(article.slug, providedToken) &&
      (ref === 'email' || ref === 'newsletter');

    const unlockedForSubscriber = isEarlySubscriber && now >= publishTime - FIVE_MINUTES_MS;
    if (!unlockedForSubscriber) {
      return new NextResponse('Not Found', {
        status: 404,
        headers: { 'Cache-Control': 'private, no-store, max-age=0' },
      });
    }
  }

  const assetPath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    'content',
    'assets',
    mapping.assetFilename,
  );

  if (!fs.existsSync(assetPath)) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    });
  }

  const imageBuffer = fs.readFileSync(assetPath);
  const isLivePublic = !article.draft && !article.private && (!publishTime || now >= publishTime);

  return new NextResponse(imageBuffer, {
    status: 200,
    headers: {
      'Content-Type': mapping.contentType,
      'Cache-Control': isLivePublic
        ? 'public, max-age=3600, must-revalidate'
        : 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
