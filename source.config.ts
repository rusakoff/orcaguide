import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import {
  defineCollections,
  defineConfig,
  defineDocs,
} from "fumadocs-mdx/config";

// You can customize Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema.extend({
      source: pageSchema.shape.title.url().optional(),
      verifiedAt: pageSchema.shape.title.date().optional(),
      updatedAt: pageSchema.shape.title.date().optional(),
    }),
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const blog = defineCollections({
  type: "doc",
  dir: "content/blog",
  files: ["*.mdx", "!index.mdx"],
  schema: pageSchema.extend({
    description: pageSchema.shape.title.min(1),
    publishedAt: pageSchema.shape.title.date(),
    rubric: pageSchema.shape.title.min(1),
    draft: pageSchema.shape.full.default(false),
    examplesFor: pageSchema.shape.title
      .startsWith("/docs/")
      .array()
      .default([]),
  }),
  postprocess: {
    includeProcessedMarkdown: true,
  },
});

export default defineConfig({
  mdxOptions: {
    remarkImageOptions: { external: false },
  },
});
