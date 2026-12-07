import { SiteHeader } from "@/components/site-header";

export default function Layout({ children }: LayoutProps<"/blog">) {
  return (
    <>
      <SiteHeader blogSection />
      {children}
    </>
  );
}
