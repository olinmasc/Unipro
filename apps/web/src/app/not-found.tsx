import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  Section,
  Text,
} from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1 flex items-center">
        <Section surface="canvas" spacing="lg">
          <Container>
            <div className="max-w-2xl rounded-[2px] border-2 border-charcoal bg-surface p-8 md:p-10 space-y-5">
              <Eyebrow>ERROR 404 · SPECIFICATION NOT FOUND</Eyebrow>
              <Heading as="h1" variant="h1">
                Requested page is outside our standard catalogue.
              </Heading>
              <Text variant="lead" tone="secondary">
                The page or product route you requested could not be located.
                Browse our eight core fastener families with interactive 3D
                models or contact the Vasai East quotation desk directly.
              </Text>
              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink href="/products" variant="primary" size="md" showArrow>
                  Explore 3D Product Catalogue
                </ButtonLink>
                <ButtonLink href="/contact" variant="secondary" size="md">
                  Contact &amp; RFQ Desk
                </ButtonLink>
                <ButtonLink href="/" variant="outline" size="md">
                  Return Home
                </ButtonLink>
              </div>
            </div>
          </Container>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
