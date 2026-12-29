import { Metadata } from 'next';
import BhoomijaCVClient, { type PortfolioPublication } from './BhoomijaCVClient';
import { readSession } from '@/lib/cms/session';
import { getArticles } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Bhoomija Khanna | Founder & Research Director · National Legal Observatory',
  description:
    'Academic portfolio, legal research credentials, and verified publications of Bhoomija Khanna — Founder & Research Director of the National Legal Observatory.',
  alternates: {
    canonical: 'https://thenlo.vercel.app/bhoomija',
  },
  openGraph: {
    title: 'Bhoomija Khanna | Founder & Research Director · National Legal Observatory',
    description:
      'Academic portfolio, legal research credentials, and verified publications of Bhoomija Khanna — Founder & Research Director of the National Legal Observatory.',
    url: 'https://thenlo.vercel.app/bhoomija',
    type: 'profile',
    siteName: 'National Legal Observatory',
    images: [
      {
        url: '/images/bhoomija-avatar.png',
        width: 800,
        height: 800,
        alt: 'Bhoomija Khanna',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Bhoomija Khanna | Founder & Research Director',
    description: 'Founder & Research Director of the National Legal Observatory.',
    images: ['/images/bhoomija-avatar.png'],
  },
};

// Maintained server-side so embargoed publications and titles never leak into client JS bundles before launch.
const PORTFOLIO_PUBLICATIONS: PortfolioPublication[] = [
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-december-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 7 | December 2026',
    desc: 'Examines legislative validation and judicial hierarchy in Bajaj Hindusthan, DGP appointments, bail order compliance, delimitation and policy developments.',
    href: '/publications/research/monthly-legal-review-december-2026',
    image: '/images/monthly_review_december_2026.jpg',
    tag: 'NLO Monthly Review · December 2026',
    readOnline: true,
    comingSoon: false,
    publishAt: '2026-12-27T18:30:00+05:30',
  },
  {
    type: 'Research Feature',
    slug: 'you-never-gave-your-dna',
    title: 'You Never Gave Your DNA. So Why Does Someone Else Have It?',
    desc: 'Genetic privacy, family consent and the gaps in Indian law — examining how consumer DNA testing, Puttaswamy, the DPDP Act, 2023, medical confidentiality, and forensic databases affect untested relatives.',
    href: '/publications/research/you-never-gave-your-dna',
    image: '/api/covers/feature-2026-12',
    tag: 'NLO Feature · December 2026',
    readOnline: true,
    comingSoon: false,
    publishAt: '2026-12-24T18:00:00+05:30',
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-november-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 6 | November 2026',
    desc: 'Covering the Supreme Court landmark Article 22(2) ruling in Sujit Das v. Union of India (2026 INSC 1195), nationwide Bonded Labour SOP, Two-Child Norm reference, and 28-year Seven-Judge reference closure.',
    href: '/publications/research/monthly-legal-review-november-2026',
    image: '/images/monthly_review_november_2026.jpg',
    tag: 'NLO Monthly Review · November 2026',
    readOnline: true,
    comingSoon: false,
    publishAt: '2026-11-27T18:30:00+05:30',
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-october-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 5 | October 2026',
    desc: 'Covering the Supreme Court landmark ruling in Just Rights for Children Alliance v. S. Harish (2026 INSC 1149), children\'s fundamental right to the internet under Article 21, Delhi-NCR safety war rooms, and Permanent Constitution Bench calls.',
    href: '/publications/research/monthly-legal-review-october-2026',
    image: '/images/monthly_review_october_2026.jpg',
    tag: 'NLO Monthly Review · October 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Research Article',
    slug: 'the-law-of-the-dead',
    title: 'The Law of the Dead: Rights, Ownership, and Liability Beyond the Grave',
    desc: 'A comparative and constitutional inquiry into posthumous legal personality, corporeal quasi-property, Article 21 rights of the deceased, and antemortem harm theories.',
    href: '/publications/research/the-law-of-the-dead',
    image: '/images/the_law_of_the_dead_cover.jpg',
    tag: 'NLO Research Desk · September 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-september-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 4 | September 2026',
    desc: 'Covering the Supreme Court landmark proportionality ruling in Balaji Formalin (2026 INSC 1009), POCSO presumption, and seven-judge mineral cess bench.',
    href: '/publications/research/monthly-legal-review-september-2026',
    image: '/images/monthly_review_september_2026.jpg',
    tag: 'NLO Monthly Review · September 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-august-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 3 | August 2026',
    desc: 'Covering the Supreme Court Jojari river basin governance order (2026 INSC 812), Section 196 CrPC defamation ruling, Bar Council gender representation, and Monsoon Session 2026 recap.',
    href: '/publications/research/monthly-legal-review-august-2026',
    image: '/images/monthly_review_august_2026.jpg',
    tag: 'NLO Monthly Review · August 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-july-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 2 | July 2026',
    desc: 'Covering the Supreme Court ruling on AI-hallucinated citations (Pooja Ramesh Singh), Compassionate Release for Elderly Prisoners, Court Live-Stream Ban, and Monsoon Session 2026.',
    href: '/publications/research/monthly-legal-review-july-2026',
    image: '/images/weaponization/cover.png',
    tag: 'NLO Monthly Review · July 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Monthly Review',
    slug: 'monthly-legal-review-june-2026',
    title: 'Monthly Legal Review — Vol. 1 | Issue 1 | June 2026',
    desc: 'The inaugural Monthly Legal Review covering Supreme Court AI Regulations, Online Gaming Ruling, and Delimitation Battles.',
    href: '/publications/research/monthly-legal-review-june-2026',
    image: '/images/monthly_review_june_2026.jpg',
    tag: 'NLO Monthly Review · June 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Research Article',
    slug: 'manufacturing-consent',
    title: 'Manufacturing Consent: How Political Narratives Are Engineered in India',
    desc: 'Examines the mechanisms through which political consent is manufactured in India — from historical propaganda techniques to modern algorithmic amplification.',
    href: '/publications/research/manufacturing-consent',
    image: '/images/manufacturing.webp',
    tag: 'NLO Research Desk · June 2026',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Handbook',
    title: 'Digital Self-Defence Handbook',
    desc: 'Practical guidance on navigating digital safety, privacy, and self-defence in online spaces, authored and published by Bhoomija Khanna.',
    href: 'https://media.licdn.com/dms/document/media/v2/D561FAQGL95AefM2ugw/feedshare-document-sanitized-pdf/B56Z6i.cRrJsA8-/0/1780850740601?e=1782990000&v=beta&t=QP1vhu-bMBBqCRfHDG9fcUc1E3Rb5Kqiit0Lve9GTWU',
    image: '/images/digital-self-defence.webp',
    tag: 'NLO · 2025',
    readOnline: true,
    comingSoon: false,
  },
  {
    type: 'Founding Editorial',
    slug: 'founding-editorial',
    title: 'Why India Needs Independent Legal Observation',
    desc: 'The founding note of the National Legal Observatory — the case for independent, primary-source constitutional analysis outside institutional constraints.',
    href: '/about',
    image: '/images/founding_note.jpg',
    tag: 'NLO · June 2026',
    readOnline: true,
    comingSoon: false,
  },
];

interface PageProps {
  searchParams?: Promise<{ preview?: string }>;
}

export default async function BhoomijaCVPage(props: PageProps) {
  const resolvedSearch = props.searchParams ? await props.searchParams : {};
  const wantsPreview = ['1', 'true'].includes(resolvedSearch.preview ?? '');
  const session = wantsPreview ? await readSession() : null;
  const isPreviewAuthorized = session?.role === 'owner' || session?.role === 'editor';

  const now = Date.now();
  const publishedArticles = await getArticles();
  const publishedSlugs = new Set(publishedArticles.map((a) => a.slug));

  const visiblePublications = PORTFOLIO_PUBLICATIONS.filter((pub) => {
    if (isPreviewAuthorized) return true;
    if (pub.publishAt && now < new Date(pub.publishAt).getTime()) return false;
    if (pub.slug && !publishedSlugs.has(pub.slug)) return false;
    return true;
  }).map((pub) => ({
    ...pub,
    isEmbargoedPreview: Boolean(
      isPreviewAuthorized && pub.publishAt && now < new Date(pub.publishAt).getTime(),
    ),
  }));

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://thenlo.vercel.app/bhoomija#person',
    name: 'Bhoomija Khanna',
    jobTitle: 'Founder & Research Director',
    worksFor: {
      '@type': 'Organization',
      name: 'National Legal Observatory',
      url: 'https://thenlo.vercel.app',
    },
    url: 'https://thenlo.vercel.app/bhoomija',
    image: 'https://thenlo.vercel.app/images/bhoomija-avatar.png',
    sameAs: [
      'https://linkedin.com/in/bhoomija-khanna-268995368',
      'https://www.instagram.com/national.legal.observatory',
    ],
    description:
      'Founder and Research Director at the National Legal Observatory. Author of the Monthly Legal Review and substantive constitutional analyses.',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <BhoomijaCVClient publications={visiblePublications} isPreview={isPreviewAuthorized} />
    </>
  );
}
