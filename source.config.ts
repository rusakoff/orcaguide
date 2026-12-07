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
      verifiedAt: pageSchema.shape.title
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
    }),
    lastModified: true,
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
  }),
});

export default defineConfig({
  mdxOptions: {
    // MDX options
  },
});
