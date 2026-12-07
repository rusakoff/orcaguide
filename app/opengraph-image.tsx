import { ImageResponse } from "next/og";
import { GuideSocialCard } from "@/components/guide-social-card";
import { siteDescription } from "@/lib/shared";

export const alt = "Orca Guide, документация Orca ADE на русском языке";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <GuideSocialCard
      title="Руководство по Orca ADE"
      description={siteDescription}
    />,
    size,
  );
}
