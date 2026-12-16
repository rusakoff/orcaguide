import { getNegotiator, rewritePath } from "fumadocs-core/negotiation";
import { type NextRequest, NextResponse } from "next/server";
import { docsContentRoute, docsRoute } from "@/lib/shared";

const { rewrite: rewriteDocs } = rewritePath(
  `${docsRoute}{/*path}`,
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  `${docsRoute}{/*path}.md`,
  `${docsContentRoute}{/*path}/content.md`,
);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const suffix = rewriteSuffix(pathname);
  if (suffix) return NextResponse.rewrite(new URL(suffix, request.nextUrl));

  const docs = rewriteDocs(pathname);
  if (!docs || request.headers.get("rsc") === "1") return NextResponse.next();

  const preferred = getNegotiator(request).mediaType([
    "text/html",
    "text/markdown",
    "text/x-markdown",
    "text/plain",
  ]);
  return preferred && preferred !== "text/html"
    ? NextResponse.rewrite(new URL(docs, request.nextUrl))
    : NextResponse.next();
}
