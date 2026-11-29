import { Document } from '@/components/document';
import { rootMetadata } from '@/lib/root-metadata';
import { BASE_PATH, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site';
import '../globals.css';

export { viewport } from '@/lib/root-metadata';

export const metadata = rootMetadata('en', SITE_TITLE, SITE_DESCRIPTION, `${BASE_PATH}/`);

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return <Document language="en">{children}</Document>;
}
