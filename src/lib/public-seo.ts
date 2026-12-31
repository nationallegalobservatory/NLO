import type { Metadata } from 'next';

const origin = 'https://thenlo.vercel.app';
const siteName = 'National Legal Observatory';
export const siteShareImage = { url: '/icon.png', width: 1024, height: 1024, alt: 'National Legal Observatory logo' };

/** Public pages only. Private, CMS and embargoed routes retain their existing controls. */
export function publicPageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = `${title} | ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: new URL(path, origin).toString() },
    openGraph: {
      title: fullTitle,
      description,
      url: new URL(path, origin).toString(),
      type: 'website',
      siteName,
      images: [siteShareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [siteShareImage],
    },
  };
}
