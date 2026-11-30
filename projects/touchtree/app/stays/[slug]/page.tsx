import { notFound } from 'next/navigation';
import { stays } from '@/lib/stays';
import Details from '@/components/Details';
export const dynamicParams = false;
export function generateStaticParams() {
  return stays.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = stays.find((v) => v.slug === slug);
  return { title: s?.name ?? 'Stay', description: s?.summary };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stay = stays.find((s) => s.slug === slug);
  if (!stay) notFound();
  return <Details s={stay} />;
}
