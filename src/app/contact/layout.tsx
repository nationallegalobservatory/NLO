import { publicPageMetadata } from '@/lib/public-seo';

export const metadata = publicPageMetadata('Contact the Observatory', 'Contact National Legal Observatory editors about submissions, publication enquiries and general correspondence.', '/contact');

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
