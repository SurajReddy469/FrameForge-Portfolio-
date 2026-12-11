import type { Metadata } from 'next';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope/index.css';
import './globals.css';
import { Header, Footer } from '@/components/Shell';
export const metadata: Metadata = {
  title: { default: 'TouchTree — Go somewhere. Feel something.', template: '%s · TouchTree' },
  description: 'Explore an illustrated world atlas of extraordinary curated architectural stays.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
