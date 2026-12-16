import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ImgHTMLAttributes } from "react";
import { orcaImageSizes } from "@/lib/orca-image-sizes";

const MdxImage = defaultMdxComponents.img;

function GuideImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const size = typeof props.src === "string" && orcaImageSizes.get(props.src);
  if (!size) return <MdxImage {...props} />;

  const [width, height] = size;
  return <MdxImage width={width} height={height} {...props} />;
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    img: GuideImage,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
