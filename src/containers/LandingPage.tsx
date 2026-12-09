import ResponsiveLayout from "@/components/layout";
import { Container, Section } from "@/components/common/Container";
import { TournamentBanner } from "@/components/tournament/TournamentCTA";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ScratchHighlight } from "@/components/landing/ScratchHighlight";
import { FeaturedProducts, ProductShowcase } from "@/components/landing/ProductSections";
import { HowItWorks, TournamentTicketPromo, TrustSection } from "@/components/landing/InfoSections";
import { FaqSection, LandingFooter } from "@/components/landing/FaqAndFooter";
import { useIsAuthenticated } from "@/hooks/useAuth";

function LandingContent({ isAuthenticated }: { isAuthenticated: boolean }) {
    return (
        <>
            {/* 1. Hero */}
            <HeroSection withNavbarOffset={!isAuthenticated} />

            {/* 2. Lucky Scratch highlight (interactive demo card) */}
            <ScratchHighlight />

            {/* 3. Tournament CTA */}
            <Container className="pb-4">
                <TournamentBanner
                    title={<>Tournaments are live. <span className="text-gold-bright">Your next ticket could be gold.</span></>}
                    description="Pick a tournament, buy your tickets and start scratching in under a minute. Every card reveals a reward from the gold and silver prize pool."
                />
            </Container>

            {/* 4. Featured products */}
            <div className="mt-16 sm:mt-20 lg:mt-28">
                <FeaturedProducts />
            </div>

            {/* 5. How it works */}
            <HowItWorks />

            {/* 6. Trust */}
            <TrustSection />

            {/* 7. Tournament promotion */}
            <TournamentTicketPromo />

            {/* 8. Product showcase */}
            <ProductShowcase />

            {/* 9. Final tournament CTA */}
            <Section className="pt-0 sm:pt-0 lg:pt-0">
                <Container>
                    <TournamentBanner
                        layout="spotlight"
                        eyebrow="Ready when you are"
                        title={<>Scratch your way to <span className="text-gold-bright">pure gold</span>.</>}
                        description={isAuthenticated
                            ? "Your wallet is ready. Jump into a live tournament and reveal your first card."
                            : "Create your free account in seconds, join a tournament and reveal your first card today."}
                        ctaLabel={isAuthenticated ? "Go to tournaments" : "Start playing"}
                    />
                </Container>
            </Section>

            {/* 10. FAQ */}
            <FaqSection />

            {/* 11. Footer */}
            <LandingFooter />
        </>
    );
}

export function LandingPage() {
    const isAuthenticated = useIsAuthenticated();

    // Members keep the app shell (wallet balances, bottom nav) around the same content
    if (isAuthenticated) {
        return (
            <ResponsiveLayout contentHeight="max-h-none" disableScroll noPadding>
                <LandingContent isAuthenticated />
            </ResponsiveLayout>
        );
    }

    return (
        <div className="min-h-screen overflow-x-clip bg-background">
            <LandingNavbar />
            <main>
                <LandingContent isAuthenticated={false} />
            </main>
        </div>
    );
}

export default LandingPage;
