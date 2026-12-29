import type { Metadata } from "next";

import { directoryMetadata, DirectoryPage } from "@/components/vendors/directory-page";

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = PageProps<"/[lang]/vendors/[city]/[category]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, category } = await params;
  return directoryMetadata(city, category);
}

export default async function CategoryPage({ params }: Props) {
  const { city, category } = await params;
  return <DirectoryPage cityKey={city} category={category} />;
}
