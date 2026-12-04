import { SHEET_SLUGS } from '@/content/sheets';

export const dynamicParams = false;

export function generateStaticParams() {
  return SHEET_SLUGS.map((slug) => ({ slug }));
}

export default async function Sheet({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const { slug } = await params;
  return <h1 className="disp">{slug}</h1>;
}
