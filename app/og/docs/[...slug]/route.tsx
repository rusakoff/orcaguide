import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { GuideSocialCard } from "@/components/guide-social-card";
import { getPageImageUrl, source } from "@/lib/source";

export const revalidate = false;
export const dynamicParams = false;

export async function GET(
  _req: Request,
  { params }: RouteContext<"/og/docs/[...slug]">,
) {
  const { slug } = await params;
  if (slug.at(-1) !== "image.png") notFound();
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return new ImageResponse(
    <GuideSocialCard
      title={page.data.title}
      description={page.data.description}
    />,
    {
      width: 1200,
      height: 630,
    },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
