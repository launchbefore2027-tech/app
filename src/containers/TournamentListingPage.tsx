import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Trophy } from "lucide-react";
import ResponsiveLayout from "@/components/layout";
import TournamentCard from '../components/TournamentCard';
import { TournamentCardSkeleton } from "@/components/TournamentCardSkeleton";
import { EmptyState, ErrorState } from "@/components/common/StateViews";
import { staggerContainer, staggerItem } from "@/components/common/Reveal";
import { useTournaments, type Tournament } from "@/hooks/useTournaments";

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3";

function SectionTitle({ id, title, count, hint }: { id?: string; title: string; count?: number; hint?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-foreground">
        {title}
        {count !== undefined && (
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold tabular-nums tracking-normal text-muted-foreground">{count}</span>
        )}
      </h2>
      {hint && <p className="hidden text-xs text-muted-foreground sm:block">{hint}</p>}
    </div>
  );
}

function TournamentGrid({ items, onEnter }: { items: Tournament[]; onEnter: (id: string) => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.ul
      variants={reduce ? undefined : staggerContainer}
      initial={reduce ? false : "hidden"}
      animate="show"
      className={GRID}
    >
      {items.map((t) => (
        <motion.li key={t._id} variants={reduce ? undefined : staggerItem}>
          <TournamentCard
            title={t.name || "Tournament"}
            bannerImage={t.logo || ""}
            status={t.status || "ACTIVE"}
            ticketFee={t.ticket_price}
            ticketsSold={t.tickets_sold}
            ticketsRemaining={t.tickets_remaining}
            gold={t.total_gold_grams || 0}
            silver={t.total_silver_grams || 0}
            startedAt={t.createdAt || t.created_at}
            onEnter={() => onEnter(t._id)}
          />
        </motion.li>
      ))}
    </motion.ul>
  );
}

export function TournamentsPage() {
  const navigate = useNavigate();
  // Cached in the store and revalidated in the background, so returning to this
  // page renders instantly without a loading flash or a duplicate request.
  const { list, isLoading, error, retry } = useTournaments();

  const live = list.filter((t) => t.status !== 'INACTIVE');
  const ended = list.filter((t) => t.status === 'INACTIVE');

  const handleEnterTournament = (tournamentId: string) => {
    navigate(`/buy-tickets`, { state: { tournamentId } });
  };

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 sm:mb-8">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
            <Trophy className="h-3.5 w-3.5" aria-hidden /> Lucky Scratch
          </p>
          <h1 className="mt-2 font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
            Tournaments
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            Pick a live tournament, buy tickets and scratch to reveal gold and silver rewards.
          </p>
        </header>

        {isLoading && (
          <section aria-busy="true" aria-label="Loading tournaments">
            <SectionTitle title="Live now" />
            <div className={GRID}>
              {[0, 1, 2, 3].map((i) => <TournamentCardSkeleton key={i} />)}
            </div>
          </section>
        )}

        {!isLoading && list.length === 0 && error !== undefined && (
          <div className="rounded-2xl border border-border bg-card">
            <ErrorState
              description={error || "We couldn't load tournaments. Check your connection and try again."}
              onRetry={retry}
            />
          </div>
        )}

        {!isLoading && list.length === 0 && error === undefined && (
          <div className="rounded-2xl border border-dashed border-border bg-card/60">
            <EmptyState
              icon={Trophy}
              title="No tournaments right now"
              description="New Lucky Scratch tournaments are added regularly. Check back soon — we'll have cards ready for you."
            />
          </div>
        )}

        {list.length > 0 && (
          <div className="space-y-8">
            <section aria-labelledby="live-tournaments">
              <SectionTitle id="live-tournaments" title="Live now" count={live.length} hint="Tap a tournament to buy tickets" />
              {live.length > 0 ? (
                <TournamentGrid items={live} onEnter={handleEnterTournament} />
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-card/60">
                  <EmptyState
                    size="compact"
                    icon={Trophy}
                    title="No live tournaments"
                    description="The next tournament opens soon. Check back shortly."
                  />
                </div>
              )}
            </section>

            {ended.length > 0 && (
              <section aria-labelledby="ended-tournaments">
                <SectionTitle id="ended-tournaments" title="Ended" count={ended.length} />
                <TournamentGrid items={ended} onEnter={handleEnterTournament} />
              </section>
            )}
          </div>
        )}
      </div>
    </ResponsiveLayout>
  );
}
