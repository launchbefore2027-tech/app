import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { CoinFace } from "@/components/visuals/AnimatedCoin";
import { useIsAuthenticated } from "@/hooks/useAuth";

export default function NotFoundPage() {
    const navigate = useNavigate();
    const isAuthenticated = useIsAuthenticated();

    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_30%,hsl(42_80%_55%/0.16),transparent_70%)]" />
            <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-8">
                <Link to="/" aria-label="Tanishra home"><BrandLogo /></Link>
                <ThemeToggle />
            </header>

            <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-16">
                <div className="text-center">
                    <div className="flex items-center justify-center gap-2 sm:gap-4" aria-hidden>
                        <span className="font-display text-[5.5rem] font-semibold leading-none text-gold-metal sm:text-[8rem]">4</span>
                        <motion.div
                            animate={{ rotateY: [0, 360] }}
                            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                            className="h-20 w-20 [perspective:600px] sm:h-28 sm:w-28"
                        >
                            <CoinFace metal="gold" plain className="h-full w-full" />
                        </motion.div>
                        <span className="font-display text-[5.5rem] font-semibold leading-none text-gold-metal sm:text-[8rem]">4</span>
                    </div>
                    <h1 className="mt-6 font-display text-2xl font-semibold text-foreground sm:text-3xl">This page didn&apos;t make the cut</h1>
                    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        The link may be broken or the page may have moved. Let&apos;s get you back to something golden.
                    </p>
                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            to={isAuthenticated ? "/home" : "/"}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                            <Home className="h-4 w-4" /> {isAuthenticated ? "Go to store" : "Go home"}
                        </Link>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground hover:border-primary/50"
                        >
                            <ArrowLeft className="h-4 w-4" /> Go back
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
