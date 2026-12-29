import type { Metadata } from "next";

import { directoryMetadata, DirectoryPage } from "@/components/vendors/directory-page";

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = PageProps<"/[lang]/vendors/[city]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return directoryMetadata((await params).city);
}

export default async function CityPage({ params }: Props) {
  return <DirectoryPage cityKey={(await params).city} />;
}
