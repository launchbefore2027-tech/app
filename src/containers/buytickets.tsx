import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/magicui/marquee";
import { cn } from "@/lib/utils";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStoreActions, useStoreState } from "easy-peasy";
import { claimTicketService, pendingTicketsService, winnersListService } from "@/services/ticketsService";
import { ScratchToReveal } from "@/components/magicui/scratch-to-reveal";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getTournamentService } from "@/services/tournamentService";
import ResponsiveLayout from "@/components/layout";
import TicketShuffleOverlay from "@/components/TicketShuffleOverlay";
import { Coins } from "lucide-react";
import { handleWinningConfetti } from "@/utils/confetti";
import { useRef } from "react";
import { loadUserDetails } from "@/lib/userDetails";
import { useTicketPurchase, type PurchaseError } from "@/hooks/useTicketPurchase";

interface UserInfo {
  _id?: string;
  user_name: string;
  user_id: string;
  email_id: string;
  mobile_number: string;
  alternate_mobile_number?: string;
  address?: {
    street?: string;
    area?: string;
    city?: string;
    state?: string;
    county?: string;
  };
  referal_id?: string;
  verified: boolean;
  otp?: string;
  otp_expiry?: Date;
  amount_wallet: number;
  silver_wallet: number;
  gold_wallet: number;
  created_by: string;
  updated_by?: string;
  created_at: Date;
  updated_at: Date;
};
interface TournamentInfo {
  _id: string;
  name?: string;
  ticket_price?: number;
  tickets_sold?: number;
  tickets_remaining?: number;
  status?: string;
}
interface StoreState {
  userInfo: UserInfo | null;
  tournaments: { [key: string]: TournamentInfo };
}
interface Winner {
  _id?: string;
  user: string;
  result: 'GOLD' | 'SILVER' | string;
  silver_weight?: string;
  gold_weight?: string;
}
interface WinnerCardProps extends Winner {
  index: number;
}
interface Ticket {
  _id: string;
  number: string;
  result?: 'GOLD' | 'SILVER' | 'GOLD_POINTS' | 'SILVER_POINTS' | 'AMOUNT_POINTS' | string;
  winning_code?: string;
  gold_points?: number;
  silver_points?: number;
  amount_points?: number;
  gold_weight?: string;
  silver_weight?: string;
}

const images = [
  'https://avatar.vercel.sh/jack',
  'https://avatar.vercel.sh/jill',
  'https://avatar.vercel.sh/john',
  'https://avatar.vercel.sh/jane',
  'https://avatar.vercel.sh/jenny',
  'https://avatar.vercel.sh/james'
]

const WinnerCard = ({ user, result, index, silver_weight, gold_weight }: WinnerCardProps) => {
  const extractedUser = user?.match(/^[a-zA-Z]+/)?.[0] || 'Winner';
  const userIdPart = user || '';
  let content = '';
  let iconColor = '';
  let bgColor = 'bg-white dark:bg-slate-800';

  if (result === 'GOLD') {
    content = `Won ${gold_weight} ${gold_weight === "1" ? 'Gram' : 'Grams'} Gold Coin`;
    iconColor = 'text-yellow-600 dark:text-yellow-500';
  } else if (result === 'SILVER') {
    content = `Won ${silver_weight} ${gold_weight === "1" ? 'Gram' : 'Grams'} Silver Coin`;
    iconColor = 'text-slate-500 dark:text-slate-400';
  }

  if (!content) return null;

  return (
    <figure className={cn(
      "relative h-full w-64 cursor-pointer overflow-hidden rounded-xl border p-4 shadow-sm",
      "border-gray-300 dark:border-gray-700",
      bgColor,
      "hover:shadow-md transition-shadow"
    )}>
      <div className="flex flex-row items-center gap-2">
        <img className="rounded-full" width="32" height="32" alt="" src={images[index % images.length]} loading="lazy" />
        <div className="flex flex-col">
          <figcaption className="text-sm font-medium text-gray-900 dark:text-gray-200">{extractedUser}</figcaption>
          <p className="text-xs text-gray-600 dark:text-gray-400">{userIdPart}</p>
        </div>
      </div>
      <blockquote className={`mt-2 text-sm font-semibold flex items-center gap-1 ${iconColor}`}>
        <Coins size={16} /> {content}
      </blockquote>
    </figure>
  );
};

export function BuyTickets() {
  const [selectedValue, setSelectedValue] = useState<number>(0);
  const [ticketList, setTicketList] = useState<Ticket[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  // Tickets added by the latest purchase, highlighted when they appear
  const [freshTicketIds, setFreshTicketIds] = useState<Set<string>>(() => new Set());
  const ticketsSectionRef = useRef<HTMLDivElement>(null);
  const userInfo = useStoreState((state: StoreState) => state.userInfo);
  const location = useLocation();
  const navigate = useNavigate();

  // Get tournamentId from location.state or fallback to sessionStorage
  const tournamentIdFromState = location.state?.tournamentId;
  const tournamentId = tournamentIdFromState || sessionStorage.getItem('currentTournamentId') || "";

  // Store tournamentId in sessionStorage when it comes from location.state
  useEffect(() => {
    if (tournamentIdFromState) {
      sessionStorage.setItem('currentTournamentId', tournamentIdFromState);
    }
  }, [tournamentIdFromState]);

  const setTournamentInfo = useStoreActions((actions: any) => actions.setTournamentInfo);
  const tournament = useStoreState((state: StoreState) => state.tournaments[tournamentId]);
  const ticketPrice = tournament?.ticket_price;
  const tournamentName = tournament?.name || "Tournament";
  const userId = userInfo?.user_id;
  const [winnersList, setWinnersList] = useState<Winner[]>([]);
  const ticketsRef = useRef<{ refetch: () => void }>(null);
  const [scratchModalOpen, setScratchModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isScratchRevealed, setIsScratchRevealed] = useState(false);
  const [scratchStage, setScratchStage] = useState<"intro" | "scratch" | "reveal">("intro");
  const [scratchCardSize, setScratchCardSize] = useState({ width: 300, height: 300 });
  const [scratchImageLoaded, setScratchImageLoaded] = useState(false);

  const closeScratchModal = () => {
    setScratchModalOpen(false);
    setSelectedTicket(null);
    setIsScratchRevealed(false);
    setScratchStage("intro");
    setScratchImageLoaded(false);
  };

  // Refetch pending tickets from the server. Focus and visibilitychange fire together
  // when returning to the tab, so concurrent calls and calls within a few seconds of
  // the last fetch are skipped instead of each hitting the API.
  const pendingFetchRef = useRef<{ inflight: boolean; at: number }>({ inflight: false, at: 0 });
  // While a purchase is running its flow owns the ticket list (it fetches and
  // renders the tickets itself once the animation is over).
  const purchaseActiveRef = useRef(false);
  const refetchPendingTickets = useCallback(async () => {
    // Use userId (user_id) not userInfo._id - the server expects user_id
    if (!tournamentId || !userId) return;
    const tracker = pendingFetchRef.current;
    if (purchaseActiveRef.current) return;
    if (tracker.inflight || Date.now() - tracker.at < 5000) return;

    tracker.inflight = true;
    try {
      const pendingTicketsResponse = await pendingTicketsService(tournamentId, userId);
      const pendingTickets = pendingTicketsResponse?.data?.pendingTickets || [];
      setTicketList(pendingTickets);
    } catch (error) {
      console.error("Error refetching pending tickets:", error);
    } finally {
      tracker.inflight = false;
      tracker.at = Date.now();
    }
  }, [tournamentId, userId]);

  // Refresh when the user comes back to this tab (the initial load happens in init)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refetchPendingTickets();
    };
    const handleFocus = () => refetchPendingTickets();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refetchPendingTickets]);

  // Update scratch card size based on screen width
  useEffect(() => {
    const updateScratchCardSize = () => {
      if (window.innerWidth < 640) {
        // Mobile
        setScratchCardSize({ width: 240, height: 240 });
      } else if (window.innerWidth < 768) {
        // Small tablet
        setScratchCardSize({ width: 280, height: 280 });
      } else if (window.innerWidth < 1024) {
        // Tablet
        setScratchCardSize({ width: 340, height: 340 });
      } else if (window.innerWidth < 1280) {
        // Laptop
        setScratchCardSize({ width: 400, height: 400 });
      } else if (window.innerWidth < 1536) {
        // Desktop
        setScratchCardSize({ width: 460, height: 460 });
      } else {
        // Large desktop
        setScratchCardSize({ width: 520, height: 520 });
      }
    };

    updateScratchCardSize();
    window.addEventListener('resize', updateScratchCardSize);
    return () => window.removeEventListener('resize', updateScratchCardSize);
  }, []);

  // Trigger confetti when scratch stage changes to reveal
  useEffect(() => {
    if (scratchStage === "reveal") {
      handleWinningConfetti();
    }
  }, [scratchStage]);

  // Set image loaded state when modal opens with a ticket
  useEffect(() => {
    if (scratchModalOpen && selectedTicket && scratchStage === "scratch") {
      // Small delay to ensure SVG content is rendered
      const timer = setTimeout(() => {
        setScratchImageLoaded(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [scratchModalOpen, selectedTicket, scratchStage]);

  const walletBalance = Number(userInfo?.amount_wallet) || 0;
  const totalCost = ticketPrice ? selectedValue * ticketPrice : 0;
  const shortfall = Math.max(0, totalCost - walletBalance);
  const isTournamentClosed = tournament?.status === 'INACTIVE';
  const ticketsLeft = typeof tournament?.tickets_remaining === 'number'
    && (tournament.tickets_remaining > 0 || (tournament.tickets_sold || 0) > 0)
    ? Math.max(0, tournament.tickets_remaining)
    : null;
  const isBuyTicketDisabled = !selectedValue || !ticketPrice || shortfall > 0 || isTournamentClosed
    || (ticketsLeft !== null && selectedValue > ticketsLeft);

  const winnersListFirstRow = winnersList?.filter(w => w.result === 'GOLD' || w.result === 'SILVER').slice(0, Math.ceil(winnersList?.length / 2));
  const winnersListSecondRow = winnersList?.filter(w => w.result === 'GOLD' || w.result === 'SILVER').slice(Math.ceil(winnersList?.length / 2));

  const userObjectId = userInfo?._id;
  const refreshWallet = useCallback(
    () => (userObjectId ? loadUserDetails(userObjectId, { force: true }) : Promise.resolve()),
    [userObjectId]
  );

  const fetchLatestTickets = useCallback(async () => {
    if (!tournamentId || !userId) return [];
    const response = await pendingTicketsService(tournamentId, userId);
    return (response?.data?.pendingTickets || []) as Ticket[];
  }, [tournamentId, userId]);

  const handleTicketsReady = useCallback((latest: Ticket[] | null, purchased: Ticket[]) => {
    // Server list when available; if that fetch failed, the purchase response
    // itself is authoritative for the new tickets.
    setTicketList(prev => {
      if (latest) return latest;
      const known = new Set(prev.map(t => t._id));
      return [...prev, ...purchased.filter(t => !known.has(t._id))];
    });
    pendingFetchRef.current.at = Date.now();
    setFreshTicketIds(new Set(purchased.map(t => t._id)));
    setSelectedValue(0);
    setPurchaseSuccess(true);
  }, []);

  const handlePurchaseError = useCallback((purchaseError: PurchaseError) => {
    if (purchaseError.uncertain) {
      // The purchase may have gone through server-side: show the real state.
      // (Fetched directly — the purchase-in-progress guard on refetchPendingTickets
      // is still set while this callback runs.)
      fetchLatestTickets()
        .then(tickets => {
          setTicketList(tickets);
          pendingFetchRef.current.at = Date.now();
        })
        .catch(() => undefined);
      refreshWallet().catch(() => undefined);
    }
    if (purchaseError.code === 'PRICE_CHANGED' && tournamentId) {
      getTournamentService(tournamentId)
        .then(response => response?.data && setTournamentInfo({ tournamentId, tournament: response.data }))
        .catch(() => undefined);
    }
  }, [fetchLatestTickets, refreshWallet, tournamentId, setTournamentInfo]);

  const {
    phase: purchasePhase,
    isPurchasing,
    purchasedCount,
    error: purchaseError,
    purchase,
    dismissError,
  } = useTicketPurchase<Ticket>({
    fetchLatestTickets,
    refreshWallet,
    onTicketsReady: handleTicketsReady,
    onError: handlePurchaseError,
  });
  purchaseActiveRef.current = isPurchasing;

  // Brief "Tickets Secured" state on the button after the overlay closes
  useEffect(() => {
    if (!purchaseSuccess) return;
    const timer = setTimeout(() => setPurchaseSuccess(false), 1500);
    return () => clearTimeout(timer);
  }, [purchaseSuccess]);

  // The server lists pending tickets oldest first; show the just-bought ones on top
  const orderedTickets = useMemo(() => {
    if (freshTicketIds.size === 0) return ticketList;
    return [
      ...ticketList.filter(t => freshTicketIds.has(t._id)),
      ...ticketList.filter(t => !freshTicketIds.has(t._id)),
    ];
  }, [ticketList, freshTicketIds]);

  // Bring the new tickets into view once the overlay has gone
  useEffect(() => {
    if (purchasePhase !== 'idle' || freshTicketIds.size === 0) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ticketsSectionRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [purchasePhase, freshTicketIds]);

  const handleBuyTicket = () => {
    if (!userId) {
      navigate('/login', { state: { from: '/buy-tickets', reason: 'login_required' } });
      return;
    }
    if (!tournamentId) {
      setError("Invalid tournament selected");
      return;
    }
    if (!ticketPrice || !selectedValue) {
      setError("Please select the number of tickets");
      return;
    }

    setError(null);
    purchase({
      ticketCount: +selectedValue,
      user_id: userId,
      tournamentId: tournamentId,
      ticketPrice: +ticketPrice
    });
  }

  const handleScratchComplete = async (ticketId: string | undefined, userId: string | undefined, winning_code: string) => {
    if (!ticketId || !userId) {
      setError("Invalid ticket information");
      return;
    }
    setError(null);
    setIsClaiming(true);

    try {
      const payload = { ticketId, user_id: userId };
      const response = await claimTicketService(payload);
      if (!response.data) {
        throw new Error("Failed to claim ticket");
      }

      // Remove the claimed ticket from the list
      setTicketList(prevTickets => prevTickets.filter(t => t._id !== ticketId));

      if (userInfo?._id) {
        await loadUserDetails(userInfo._id, { force: true }).catch(() => undefined);
      }
      // Refetch the tickets when we click buy ticket
      ticketsRef.current?.refetch();
    } catch (error: any) {
      setError(error.message || "Error claiming ticket. Please try again.");
      console.error("Error claiming ticket:", error);
    } finally {
      setIsClaiming(false);
    }
  };

  const init = async () => {
    setError(null);
    setIsLoading(true);

    try {
      if (!tournamentId) {
        throw new Error("No tournament selected");
      }

      const promises = [];
      if (!tournament) {
        promises.push(getTournamentService(tournamentId));
      } else {
        promises.push(Promise.resolve(null));
      }
      promises.push(winnersListService(tournamentId));

      // Use userId (user_id) instead of userInfo._id - the server expects user_id
      if (userId) {
        promises.push(pendingTicketsService(tournamentId, userId));
      } else {
        promises.push(Promise.resolve({ data: { pendingTickets: [] } }));
      }

      const [tournamentResponse, winnersResponse, pendingTicketsResponse] = await Promise.all(promises);

      if (tournamentResponse) {
        if (!tournamentResponse.data) {
          throw new Error("Tournament not found");
        }
        setTournamentInfo({ tournamentId, tournament: tournamentResponse.data });
      }

      if (pendingTicketsResponse) {
        // Set tickets properly, ensuring we get the array
        const pendingTickets = pendingTicketsResponse?.data?.pendingTickets || [];
        setTicketList(pendingTickets);
        pendingFetchRef.current.at = Date.now();
      }

      if (!winnersResponse?.data) {
        throw new Error("Failed to fetch winners list");
      }
      setWinnersList(Array.isArray(winnersResponse.data) ? winnersResponse.data : []);
    } catch (error: any) {
      setError(error.message || "Failed to load tournament information");
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load once per tournament/user. The ref survives StrictMode's effect replay, so
  // dev doesn't fire every request twice.
  const initKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `${tournamentId}:${userId ?? ''}`;
    if (!tournamentId || initKeyRef.current === key) return;
    initKeyRef.current = key;
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId, userId]);

  const renderRewardBadge = (ticket: Ticket, isSmall = false) => {
    const sizeClasses = isSmall ? "scale-75 sm:scale-90" : "";

    // ----------------------------------------------------
    // CASE 1: GOLD REWARDS (Gold weight or Gold points)
    // ----------------------------------------------------
    if (ticket.result === 'GOLD' || ticket.gold_points) {
      const isWeight = !!ticket.gold_weight;
      const displayVal = ticket.gold_weight ? `${ticket.gold_weight}g` : `+${ticket.gold_points}`;
      const subtitle = ticket.gold_weight ? "GOLD" : "GOLD POINTS";

      return (
        <div className={`relative flex flex-col items-center justify-center ${sizeClasses}`}>
          {/* Glowing gold aura */}
          <div className="absolute w-52 h-52 rounded-full bg-amber-400/30 blur-3xl animate-pulse" />

          {/* Circular badge border/background matching the mockup */}
          <div className="relative w-44 h-44 rounded-full bg-[#FFF9F0] dark:bg-[#2C2314] border-[6px] border-[#D9A354] flex items-center justify-center shadow-2xl">
            {isWeight ? (
              /* High-fidelity 3D Golden Bars for Gram Gold */
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-28 h-28 drop-shadow-lg">
                <defs>
                  <linearGradient id="barGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF2CC" />
                    <stop offset="30%" stopColor="#F9D976" />
                    <stop offset="70%" stopColor="#E6A123" />
                    <stop offset="100%" stopColor="#9C6B12" />
                  </linearGradient>
                  <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="white" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Back Bar */}
                <g transform="rotate(15 50 50) translate(5 -5)">
                  <path d="M 25 35 L 75 35 L 85 70 L 15 70 Z" fill="url(#barGold)" stroke="#B8860B" strokeWidth="1" />
                  <path d="M 25 35 L 75 35 L 70 40 L 30 40 Z" fill="url(#shine)" opacity="0.3" />
                </g>
                {/* Front Bar */}
                <g transform="rotate(-10 50 50)">
                  <path d="M 20 40 L 70 40 L 80 75 L 10 75 Z" fill="url(#barGold)" stroke="#B8860B" strokeWidth="1" />
                  <path d="M 20 40 L 70 40 L 65 45 L 25 45 Z" fill="url(#shine)" opacity="0.5" />
                  <text x="45" y="58" fill="#5C3D03" fontSize="8" fontWeight="900" textAnchor="middle" letterSpacing="0.5">{ticket.gold_weight}g</text>
                  <text x="45" y="68" fill="#5C3D03" fontSize="7" fontWeight="900" textAnchor="middle" letterSpacing="0.5">GOLD</text>
                </g>
              </svg>
            ) : (
              /* Overlapping Coins with text for Gold Points (matching user screenshot layout) */
              <div className="flex flex-col items-center justify-center select-none">
                {/* Golden Coins at top */}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 50" className="w-16 h-10 drop-shadow-sm mb-1">
                  <defs>
                    <linearGradient id="coinGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFF2CC" />
                      <stop offset="50%" stopColor="#F9D976" />
                      <stop offset="100%" stopColor="#C58D36" />
                    </linearGradient>
                  </defs>
                  {/* Back Coin */}
                  <circle cx="48" cy="22" r="14" fill="url(#coinGold)" stroke="#B8860B" strokeWidth="1.5" />
                  <circle cx="48" cy="22" r="10" fill="none" stroke="#FAF0DC" strokeWidth="1" strokeDasharray="3,2" opacity="0.8" />
                  <text x="48" y="26" fill="#5C3D03" fontSize="11" fontWeight="900" textAnchor="middle">1</text>

                  {/* Front Coin */}
                  <circle cx="32" cy="28" r="14" fill="url(#coinGold)" stroke="#B8860B" strokeWidth="1.5" />
                  <circle cx="32" cy="28" r="10" fill="none" stroke="#FAF0DC" strokeWidth="1" strokeDasharray="3,2" opacity="0.8" />
                  <text x="32" y="32" fill="#5C3D03" fontSize="11" fontWeight="900" textAnchor="middle">1</text>
                </svg>
                {/* Points text */}
                <span className="text-3xl font-black tracking-tight text-[#5C3D03] dark:text-[#FBE6AF] leading-none">+{ticket.gold_points}</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-[#8C5A1B]/75 dark:text-[#E8C28F]/75 mt-1">GOLD</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // CASE 2: SILVER REWARDS (Silver weight or Silver points, default)
    // ----------------------------------------------------
    const isWeight = !!ticket.silver_weight;
    const pointsVal = ticket.silver_points || ticket.amount_points || 100;
    const displayVal = ticket.silver_weight ? `${ticket.silver_weight}g` : `+${pointsVal}`;
    const subtitle = ticket.silver_weight ? "SILVER" : "SILVER POINTS";

    return (
      <div className={`relative flex flex-col items-center justify-center ${sizeClasses}`}>
        {/* Glowing silver aura */}
        <div className="absolute w-52 h-52 rounded-full bg-slate-300/35 blur-3xl animate-pulse" />

        {/* Circular badge border/background matching the mockup */}
        <div className="relative w-44 h-44 rounded-full bg-[#F4F6F7] dark:bg-[#1E2529] border-[6px] border-[#90A4AE] flex items-center justify-center shadow-2xl">
          {isWeight ? (
            /* High-fidelity 3D Silver Bars for Gram Silver */
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-28 h-28 drop-shadow-lg">
              <defs>
                <linearGradient id="barSilver" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="30%" stopColor="#ECEFF1" />
                  <stop offset="70%" stopColor="#B0BEC5" />
                  <stop offset="100%" stopColor="#546E7A" />
                </linearGradient>
                <linearGradient id="silvershine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="white" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Back Bar */}
              <g transform="rotate(15 50 50) translate(5 -5)">
                <path d="M 25 35 L 75 35 L 85 70 L 15 70 Z" fill="url(#barSilver)" stroke="#455A64" strokeWidth="1" />
                <path d="M 25 35 L 75 35 L 70 40 L 30 40 Z" fill="url(#silvershine)" opacity="0.3" />
              </g>
              {/* Front Bar */}
              <g transform="rotate(-10 50 50)">
                <path d="M 20 40 L 70 40 L 80 75 L 10 75 Z" fill="url(#barSilver)" stroke="#455A64" strokeWidth="1" />
                <path d="M 20 40 L 70 40 L 65 45 L 25 45 Z" fill="url(#silvershine)" opacity="0.5" />
                <text x="45" y="58" fill="#263238" fontSize="8" fontWeight="900" textAnchor="middle" letterSpacing="0.5">{ticket.silver_weight}g</text>
                <text x="45" y="68" fill="#263238" fontSize="7" fontWeight="900" textAnchor="middle" letterSpacing="0.5">SILVER</text>
              </g>
            </svg>
          ) : (
            /* Overlapping Coins with text for Silver Points (matching user screenshot layout exactly!) */
            <div className="flex flex-col items-center justify-center select-none">
              {/* Silver Coins at top */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 50" className="w-16 h-10 drop-shadow-sm mb-1">
                <defs>
                  <linearGradient id="coinSilver" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="50%" stopColor="#CFD8DC" />
                    <stop offset="100%" stopColor="#78909C" />
                  </linearGradient>
                </defs>
                {/* Back Coin */}
                <circle cx="48" cy="22" r="14" fill="url(#coinSilver)" stroke="#546E7A" strokeWidth="1.5" />
                <circle cx="48" cy="22" r="10" fill="none" stroke="#ECEFF1" strokeWidth="1" strokeDasharray="3,2" opacity="0.8" />
                <text x="48" y="26" fill="#37474F" fontSize="11" fontWeight="900" textAnchor="middle">1</text>

                {/* Front Coin */}
                <circle cx="32" cy="28" r="14" fill="url(#coinSilver)" stroke="#546E7A" strokeWidth="1.5" />
                <circle cx="32" cy="28" r="10" fill="none" stroke="#ECEFF1" strokeWidth="1" strokeDasharray="3,2" opacity="0.8" />
                <text x="32" y="32" fill="#37474F" fontSize="11" fontWeight="900" textAnchor="middle">1</text>
              </svg>
              {/* Points text */}
              <span className="text-3xl font-black tracking-tight text-[#37474F] dark:text-[#CFD8DC] leading-none">+{pointsVal}</span>
              <span className="text-[9px] font-black uppercase tracking-widest text-[#546E7A]/75 dark:text-[#90A4AE]/75 mt-1">SILVER</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const getRewardTitle = (ticket: Ticket) => {
    if (ticket.result === 'GOLD' || ticket.gold_points) {
      return ticket.gold_weight ? `${ticket.gold_weight} Gram Gold` : `${ticket.gold_points} Gold Points`;
    }
    // Silver fallback
    return ticket.silver_weight ? `${ticket.silver_weight} Gram Silver` : `${ticket.silver_points || ticket.amount_points || 100} Silver Points`;
  };

  const getRewardDesc = (ticket: Ticket) => {
    if (ticket.result === 'GOLD' || ticket.gold_points) {
      return ticket.gold_weight ? `You have won ${ticket.gold_weight} gram of gold!` : `You have won ${ticket.gold_points} gold points!`;
    }
    // Silver fallback
    return ticket.silver_weight ? `You have won ${ticket.silver_weight} gram of silver!` : `You have won ${ticket.silver_points || ticket.amount_points || 100} silver points!`;
  };

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setScratchModalOpen(true);
    setIsScratchRevealed(false); // Reset reveal state
    setScratchStage("scratch"); // Go straight to the scratching screen!
    setScratchImageLoaded(false); // Reset image loaded state
  };

  const rewardContent = selectedTicket ? (
    <div className="relative w-full h-full bg-[#FFF9F2] dark:bg-[#1E1710] flex flex-col items-center justify-center overflow-hidden">
      {/* Loading indicator */}
      {!scratchImageLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FFF9F2] dark:bg-[#1E1710] z-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D9A354]"></div>
        </div>
      )}
      {/* Centered reward badge */}
      {renderRewardBadge(selectedTicket)}

      {/* Winning Code - Bottom Overlay */}
      {selectedTicket.winning_code && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-amber-50/90 dark:bg-amber-950/80 rounded-md px-2 py-0.5 border border-amber-200/50 dark:border-amber-900/50 backdrop-blur-sm">
          <p className="text-[8px] sm:text-[9px] text-[#8C5A1B]/70 dark:text-[#E8C28F]/70 font-medium">
            Code: {selectedTicket.winning_code}
          </p>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <ResponsiveLayout contentHeight='max-h-[calc(100dvh-120px)]'>
        <div>
          <div className="py-6 space-y-8">
            {/* Error Message */}
            {error && (
              <div className="max-w-md mx-auto mb-4">
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-red-800 dark:text-red-200">
                        {error}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {(isLoading || isClaiming) && (
              <div className="fixed inset-0 bg-black/20 dark:bg-black/40 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-xl">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
                </div>
              </div>
            )}

            {/* Ticket Purchase Section */}
            <div className="relative group w-full max-w-[300px] sm:max-w-sm mx-auto mb-6 perspective-1000 mt-3">
              <div className="relative flex flex-col items-center gap-4 p-4 sm:p-5 rounded-xl bg-white dark:bg-gradient-to-br dark:from-[#0A0B0D] dark:to-[#0A0B0D] border border-gray-300 dark:border-white/5 shadow-lg dark:shadow-2xl backdrop-blur-xl transform transition-all duration-500 hover:-translate-y-1 hover:border-gray-400 dark:hover:border-white/10">
                {/* Decorative top flair */}
                <div className="absolute top-0 w-24 h-1 bg-gradient-to-r from-transparent via-[#D9A354] to-transparent rounded-b opacity-80"></div>

                <div className="text-center space-y-1 relative z-10 w-full">
                  <h2 className="text-2xl sm:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[#F9D976] via-[#FFF2CC] to-[#E6A123] tracking-tight drop-shadow-sm" style={{ fontFamily: 'Google Sans, sans-serif' }}>{tournamentName}</h2>
                  <div className="text-[#D9A354]/80 text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-1.5">
                    <span>Ticket Price</span>
                    <span className="w-1 h-1 rounded-full bg-[#D9A354]/40"></span>
                    <span className="text-[#F9D976] font-bold">₹{ticketPrice || '...'}</span>
                    <span className="opacity-60 text-xs font-medium -ml-0.5">/ ticket</span>
                  </div>
                </div>

                <div className="w-full relative z-10">
                  <Select disabled={isTournamentClosed || isPurchasing} value={selectedValue > 0 ? selectedValue.toString() : ""} onValueChange={(value) => setSelectedValue(parseInt(value) || 0)}>
                    <SelectTrigger className="w-full h-11 bg-gray-50 dark:bg-white/[0.03] border-gray-300 dark:border-white/5 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors rounded-lg focus:ring-[#D9A354] focus:ring-offset-0 focus:border-[#D9A354] font-medium text-sm px-4" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                      <SelectValue placeholder="Select no. of tickets" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#121316] border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-lg shadow-2xl shadow-black font-medium" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                      {[1, 2, 3, 4, 5, 10, 15, 20].map(num => (
                        <SelectItem key={num} value={num.toString()} disabled={ticketsLeft !== null && num > ticketsLeft} className="focus:bg-[#D9A354]/20 focus:text-white cursor-pointer py-2 rounded-md mx-1 text-sm">
                          <span className="font-bold">{num}</span> {num === 1 ? 'Ticket' : 'Tickets'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedValue > 0 && ticketPrice && (
                  <div className="w-full flex justify-between items-center py-2 px-3 rounded-lg bg-gray-50 dark:bg-white/[0.03] border border-gray-300 dark:border-white/5 animate-in fade-in slide-in-from-bottom-2 duration-300 relative z-10" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                    <span className="text-xs font-semibold tracking-wide text-gray-600 dark:text-gray-400">Total Amount</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">₹{selectedValue * ticketPrice}</span>
                    </div>
                  </div>
                )}

                {shortfall > 0 && selectedValue > 0 && (
                  <div className="w-full flex flex-col items-center space-y-1.5 p-2.5 bg-red-50 dark:bg-red-950/40 rounded-lg border border-red-200 dark:border-red-900/50 relative overflow-hidden group/error z-10" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0 translate-x-[-100%] group-hover/error:translate-x-[100%] transition-transform duration-1000"></div>
                    <p className="text-[10px] text-red-600 dark:text-red-400 font-medium flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v13m0-13V4m0 2H6m6 0h6" />
                      </svg>
                      Insufficient Balance
                    </p>
                    <Link
                      to="/add-fund"
                      className="w-full flex items-center justify-center px-3 py-1.5 bg-red-100 dark:bg-white/5 hover:bg-red-200 dark:hover:bg-white/10 border border-red-300 dark:border-white/10 text-red-700 dark:text-white text-[10px] font-semibold rounded-md transition-all duration-300 ease-out hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.98]"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 -translate-y-[1px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 003-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Add Funds
                    </Link>
                  </div>
                )}

                <div className="w-full relative z-10">
                  <div className="w-full">
                    <Button
                      disabled={isBuyTicketDisabled || !ticketPrice || isLoading || isPurchasing || purchaseSuccess}
                      className={`w-full h-11 font-black text-sm tracking-tight rounded-lg border-0 transition-all duration-500 active:scale-[0.97] group disabled:opacity-50 disabled:shadow-none disabled:hover:scale-100 ${purchaseSuccess
                          ? "bg-green-500 text-white shadow-[0_0_40px_rgba(34,197,94,0.4)] scale-[1.02]"
                          : "bg-[#D9A354] hover:bg-[#C08B40] text-white shadow-[0_0_30px_rgba(217,163,84,0.3)] hover:shadow-[0_0_40px_rgba(217,163,84,0.4)] disabled:bg-gray-300 dark:disabled:bg-white/10 disabled:text-gray-500 dark:disabled:text-white/40"
                        }`}
                      style={{ fontFamily: 'Google Sans, sans-serif' }}
                      onClick={handleBuyTicket}
                    >
                      {isLoading || isPurchasing ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                          <span className="opacity-90 text-xs">Processing...</span>
                        </div>
                      ) : purchaseSuccess ? (
                        <span className="flex items-center gap-2 animate-in zoom-in duration-300">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                          Tickets Secured
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          Buy Now
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </span>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Scratch Card Tickets Section */}
            {ticketList?.length > 0 && (
              <div ref={ticketsSectionRef} className="w-full mt-8 mb-16 scroll-mt-4">
                <div className="px-4 mb-6">
                  <div className="flex flex-col items-center justify-center text-center space-y-1">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white tracking-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>Your Scratch Cards</h2>
                    <p className="text-gray-600 dark:text-[#A0A5B5] text-xs" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                      Select a card to reveal your hidden prize.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 w-full">
                  {orderedTickets.map((item: Ticket, index: number) => {
                    const isFresh = freshTicketIds.has(item._id);
                    return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => handleTicketClick(item)}
                      aria-label={isFresh ? "Open new scratch card" : "Open scratch card"}
                      className={cn(
                        "group relative w-full aspect-square rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(217,163,84,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A354]",
                        isFresh && "ring-2 ring-[#D9A354]/80 animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-500 fill-mode-both motion-reduce:animate-none"
                      )}
                      style={{ animationDelay: `${(index % 12) * 60}ms` }}
                    >
                      {isFresh && (
                        <span className="absolute top-2 left-2 z-30 rounded-full bg-[#D9A354] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
                          New
                        </span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#D9A354]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 mix-blend-overlay"></div>
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
                      <img
                        src="/8mlj915c.png"
                        alt="Scratch Card"
                        className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-black/80 to-transparent z-20 translate-y-3 group-hover:translate-y-0 transition-transform duration-500">
                        <p className="text-center text-white/90 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 uppercase tracking-widest">
                          Reveal
                        </p>
                      </div>
                    </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Winners List Section */}
            <div className="space-y-6 pt-8 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-center text-gray-900 dark:text-gray-200">Winners List</h2>
              {winnersList?.length > 0 ? (
                <div className="container relative flex w-full flex-col items-center justify-center overflow-hidden">
                  <Marquee pauseOnHover className="[--duration:2000s]">
                    {winnersListFirstRow.map((winner, index) => (
                      <WinnerCard key={winner._id || `w1-${index}`} index={index} {...winner} />
                    ))}
                  </Marquee>
                  <Marquee reverse pauseOnHover className="[--duration:2000s]">
                    {winnersListSecondRow.map((winner, index) => (
                      <WinnerCard key={winner._id || `w2-${index}`} index={index + winnersListFirstRow.length} {...winner} />
                    ))}
                  </Marquee>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-gray-50 dark:from-black to-transparent"></div>
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-gray-50 dark:from-black to-transparent"></div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No winners yet. Be the first!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </ResponsiveLayout>

      {/* Purchase → shuffle → settle overlay (presentation only; see useTicketPurchase) */}
      {purchasePhase !== 'idle' && (
        <TicketShuffleOverlay
          phase={purchasePhase}
          ticketCount={purchasedCount}
          amount={ticketPrice ? purchasedCount * ticketPrice : 0}
          error={purchaseError}
          onDismiss={dismissError}
        />
      )}

      {/* Scratch Modal - Outside ResponsiveLayout to cover header/footer */}
      {scratchModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-[999999] overflow-y-auto">
          {/* Dynamic Keyframe Injection for the luxurious Shake & Pop effect */}
          <style>{`
          @keyframes reward-shake-pop {
            0% {
              transform: scale(0.3);
              opacity: 0;
            }
            45% {
              transform: scale(1.12);
              opacity: 1;
            }
            55% {
              transform: scale(1.12) rotate(4deg);
            }
            65% {
              transform: scale(1.12) rotate(-4deg);
            }
            75% {
              transform: scale(1.12) rotate(3deg);
            }
            85% {
              transform: scale(1.12) rotate(-3deg);
            }
            95% {
              transform: scale(1.02) rotate(0deg);
            }
            100% {
              transform: scale(1) rotate(0deg);
            }
          }
          .animate-reward-shake {
            animation: reward-shake-pop 0.75s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          }
        `}</style>

          <div className="min-h-screen w-full bg-gradient-to-b from-gray-100 via-gray-50 to-white dark:from-[#181A1F] dark:via-[#121316] dark:to-[#0A0B0D] text-gray-900 dark:text-white flex flex-col items-center transition-colors duration-300">

            {/* Header with Back Button */}
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-4 flex items-center justify-start">
              <button
                type="button"
                onClick={closeScratchModal}
                className="p-2 hover:bg-gray-200 dark:hover:bg-white/5 rounded-full transition-all duration-200 active:scale-90"
                aria-label="Go back"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.8" stroke="#D9A354" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
            </div>

            {/* Main Content Area - Desktop optimized layout */}
            <div className="flex-1 w-full py-4 sm:py-8 lg:py-16 flex flex-col items-center justify-start text-center pt-8">

              {scratchStage === "scratch" && (
                <div className="w-full max-w-4xl mx-auto flex flex-col items-center space-y-10 sm:space-y-12 md:space-y-14 lg:space-y-12 animate-in fade-in zoom-in duration-300">
                  {/* Top Header Text */}
                  <div className="space-y-2 sm:space-y-3 lg:space-y-4 w-full text-center">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>Congratulations!</h2>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-gray-600 dark:text-[#A0A5B5]" style={{ fontFamily: 'Google Sans, sans-serif' }}>You've won a lucky scratch card</p>
                  </div>

                  {/* Scratch Card Canvas Container with Soft Radial Rays Background */}
                  <div className="relative aspect-square w-[240px] sm:w-[280px] md:w-[320px] lg:w-[340px] xl:w-[380px] 2xl:w-[400px] rounded-[24px] overflow-hidden flex items-center justify-center shadow-2xl shadow-black/50">
                    {/* Soft Radial Rays Background */}
                    <div className="absolute inset-0 z-0">
                      {/* Radial rays effect */}
                      <div className="absolute inset-0 opacity-40" style={{
                        backgroundImage: `
                        radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.3) 0%, transparent 50%),
                        radial-gradient(circle at 20% 20%, rgba(251, 146, 60, 0.2) 0%, transparent 40%),
                        radial-gradient(circle at 80% 80%, rgba(251, 146, 60, 0.2) 0%, transparent 40%),
                        radial-gradient(circle at 80% 20%, rgba(251, 191, 36, 0.15) 0%, transparent 35%),
                        radial-gradient(circle at 20% 80%, rgba(251, 191, 36, 0.15) 0%, transparent 35%)
                      `
                      }}></div>
                    </div>
                    <ScratchToReveal
                      width={scratchCardSize.width}
                      height={scratchCardSize.height}
                      minScratchPercentage={35}
                      className="rounded-[16px] overflow-hidden relative z-10"
                      onComplete={() => {
                        setScratchStage("reveal");
                        handleScratchComplete(selectedTicket?._id, userId, selectedTicket?.winning_code || "");
                      }}
                    >
                      {rewardContent}
                    </ScratchToReveal>
                  </div>

                  {/* Bottom Description */}
                  <div className="space-y-1 max-w-[240px] sm:max-w-[300px] md:max-w-[360px] lg:max-w-[500px]">
                    <p className="text-base sm:text-lg md:text-xl lg:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                      Scratch to reveal your prize
                    </p>
                  </div>
                </div>
              )}

              {scratchStage === "reveal" && (
                <>
                  {/* Mobile Layout - < 1024px */}
                  <div className="lg:hidden w-full max-w-4xl mx-auto flex flex-col items-center space-y-6 sm:space-y-8 md:space-y-10 animate-in fade-in zoom-in duration-300">
                    {/* Top Header Text */}
                    <div className="space-y-2 sm:space-y-3 w-full text-center">
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>Congratulations!</h2>
                      <p className="text-sm sm:text-base md:text-lg font-semibold text-gray-600 dark:text-[#A0A5B5]" style={{ fontFamily: 'Google Sans, sans-serif' }}>You've unlocked your prize</p>
                    </div>

                    {/* Glowing circle container shaking and popping on reveal! */}
                    <div className="relative flex items-center justify-center my-4 animate-reward-shake">
                      {selectedTicket && renderRewardBadge(selectedTicket)}
                    </div>

                    {/* Bottom Description */}
                    <div className="space-y-2 text-center max-w-[240px] sm:max-w-[300px] md:max-w-[360px]">
                      <p className="text-lg sm:text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                        {selectedTicket ? getRewardTitle(selectedTicket) : ''}
                      </p>
                      <p className="text-sm sm:text-base md:text-lg font-bold text-gray-600 dark:text-[#A0A5B5]" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                        {selectedTicket ? getRewardDesc(selectedTicket) : ''}
                      </p>
                    </div>

                    {/* Action Redeem Button */}
                    <button
                      type="button"
                      onClick={closeScratchModal}
                      className="w-full max-w-[200px] sm:max-w-[240px] md:max-w-[280px] mt-4 bg-[#D9A354] hover:bg-[#C08B40] text-white font-extrabold text-sm sm:text-base md:text-lg py-3 sm:py-4 px-6 sm:px-8 rounded-full shadow-lg shadow-amber-900/20 active:scale-[0.98] transition-all duration-200"
                    >
                      Redeem reward
                    </button>
                  </div>

                  {/* Desktop Layout - >= 1024px - Ground up redesign */}
                  <div className="hidden lg:flex w-full max-w-6xl mx-auto items-center justify-center gap-8 xl:gap-12 animate-in fade-in zoom-in duration-300 py-6">
                    {/* Left: Reward Badge - Large and prominent */}
                    <div className="flex-shrink-0 animate-reward-shake scale-100 xl:scale-110">
                      {selectedTicket && renderRewardBadge(selectedTicket)}
                    </div>

                    {/* Right: Content Panel - Side-by-side with badge */}
                    <div className="flex-1 max-w-xl space-y-6 text-left">
                      {/* Header */}
                      <div className="space-y-2">
                        <h2 className="text-4xl xl:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                          Congratulations!
                        </h2>
                        <p className="text-lg xl:text-xl font-semibold text-gray-600 dark:text-[#A0A5B5]" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                          You've unlocked your prize
                        </p>
                      </div>

                      {/* Reward Details - Larger and more prominent */}
                      <div className="space-y-3 p-6 rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-300 dark:border-white/10 backdrop-blur-sm">
                        <p className="text-3xl xl:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                          {selectedTicket ? getRewardTitle(selectedTicket) : ''}
                        </p>
                        <p className="text-lg xl:text-xl font-bold text-gray-600 dark:text-[#A0A5B5]" style={{ fontFamily: 'Google Sans, sans-serif' }}>
                          {selectedTicket ? getRewardDesc(selectedTicket) : ''}
                        </p>
                      </div>

                      {/* Action Button - Larger */}
                      <button
                        type="button"
                        onClick={closeScratchModal}
                        className="w-full max-w-xs bg-[#D9A354] hover:bg-[#C08B40] text-white font-extrabold text-lg py-4 px-10 rounded-full shadow-2xl shadow-amber-900/30 active:scale-[0.98] transition-all duration-200"
                      >
                        Redeem reward
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

