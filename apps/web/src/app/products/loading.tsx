import { Container, Section } from "@/components/ui";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function ProductsLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <Section surface="canvas" spacing="lg" borderBottom>
          <Container className="space-y-8">
            <div className="space-y-3">
              <div className="h-4 w-56 rounded-[2px] bg-surface-subtle animate-pulse" />
              <div className="h-10 w-80 max-w-full rounded-[2px] bg-surface-subtle animate-pulse" />
              <div className="h-14 w-full max-w-[62ch] rounded-[2px] bg-surface-subtle animate-pulse" />
            </div>

            <div className="h-20 w-full rounded-[2px] border border-border-hairline bg-surface animate-pulse" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[360px] rounded-[2px] border border-border-hairline bg-surface animate-pulse"
                />
              ))}
            </div>
          </Container>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
