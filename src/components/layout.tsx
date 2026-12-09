import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Ticket,
  CircleUserRound,
  Wallet,
  Sun,
  Moon,
  ShoppingCart,
  Mail,
  LogOut,
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useStoreActions, useStoreState } from 'easy-peasy';
import { cn } from "@/lib/utils";
import { clearStoredAuth, getStoredAuth } from '@/lib/auth';
import { loadUserDetails } from '@/lib/userDetails';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';

const ResponsiveLayout = ({ children, contentHeight, disableScroll = false, hideBottomNav = false, noPadding = false }: { children: React.ReactNode, contentHeight: string, disableScroll?: boolean, hideBottomNav?: boolean, noPadding?: boolean }) => {
  const navigate = useNavigate();
  const { setTheme, resolvedTheme } = useTheme();
  const location = useLocation(); // Get current location
  const logout = useStoreActions((actions: any) => actions.logout);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [errorWallet, setErrorWallet] = useState<string | null>(null);
  const userInfo = useStoreState((state: any) => state.userInfo);
  const cart = useStoreState((state: any) => state.cart);
  const userId = userInfo?.userId;
  const uniqueUserId = userInfo?.user_id;

  // Read stored auth ID to bootstrap userInfo on public pages (no ProtectedRoute)
  const storedAuthId = useMemo(() => getStoredAuth()?.id || null, []);

  const walletBalance = useMemo(() => {
    return {
      amount: userInfo?.amount_wallet != null ? Number(userInfo.amount_wallet) : 0,
      gold: userInfo?.gold_wallet != null ? Number(userInfo.gold_wallet) : 0,
      silver: userInfo?.silver_wallet != null ? Number(userInfo.silver_wallet) : 0
    };
  }, [userInfo]);

  // Track previous wallet values for change detection
  const prevWalletRef = useRef({ amount: 0, gold: 0, silver: 0 });
  const [walletChanged, setWalletChanged] = useState({ amount: false, gold: false, silver: false });
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Detect wallet changes and trigger animation (skip initial load)
  useEffect(() => {
    if (isInitialLoad) {
      setIsInitialLoad(false);
      return;
    }

    const current = walletBalance;
    const prev = prevWalletRef.current;

    setWalletChanged({
      amount: current.amount !== prev.amount,
      gold: current.gold !== prev.gold,
      silver: current.silver !== prev.silver
    });

    prevWalletRef.current = current;
  }, [walletBalance, isInitialLoad]);

  // Wallet balances come from the shared profile loader: it bootstraps userInfo on
  // public pages and revalidates at most once a minute across navigations, instead
  // of every page mount firing its own GET /user/:id.
  useEffect(() => {
    const fetchId = userInfo?._id || storedAuthId;
    if (!fetchId) return;
    let cancelled = false;
    if (!userInfo) setLoadingWallet(true);
    setErrorWallet(null);
    loadUserDetails(fetchId)
      .catch((err: any) => {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          clearStoredAuth();
        }
        if (!cancelled) setErrorWallet(err?.message || 'Could not load wallet balances.');
      })
      .finally(() => {
        if (!cancelled) setLoadingWallet(false);
      });
    return () => {
      cancelled = true;
    };
    // Run once per mounted page / signed-in user; balance updates flow in via the store
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storedAuthId, userId]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Define navigation items dynamically based on auth status
  const navItems = useMemo(() => {
    const baseItems = [
      { path: '/home', label: 'Home', icon: Home },
      { path: '/tournaments', label: 'Tournaments', icon: Ticket },
    ];
    if (userInfo) {
      return [
        ...baseItems,
        { path: '/cart', label: 'Cart', icon: ShoppingCart },
        { path: '/add-fund', label: 'Add Fund', icon: Wallet },
        { path: '/my-account', label: 'My Account', icon: CircleUserRound },
      ];
    }
    return baseItems;
  }, [userInfo]);

  const cartCount = Number(cart?.totalItems) || 0;
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <div className="flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-3 backdrop-blur-xl sm:gap-4 sm:px-4 lg:h-16 lg:px-6">
          <Link to="/" aria-label="Tanishra home" className="flex shrink-0 items-center">
            {/* Monogram only on small phones so wallet balances fit */}
            <BrandLogo compact className="sm:hidden" />
            <BrandLogo className="hidden sm:inline-flex" />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {userInfo && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {loadingWallet && !userInfo?.user_id ? (
                  <div className="flex items-center gap-2" aria-label="Loading wallet">
                    <Skeleton className="h-7 w-12 rounded-full" />
                    <Skeleton className="h-7 w-12 rounded-full" />
                    <Skeleton className="h-7 w-16 rounded-full" />
                  </div>
                ) : errorWallet && !userInfo?.user_id ? (
                  <span className="text-xs text-destructive sm:text-sm" title={errorWallet}>Wallet unavailable</span>
                ) : (
                  <>
                    {/* Cart - Hidden on mobile (shown in bottom nav) */}
                    <Link to="/cart" title="Cart" aria-label={`Cart${cartCount ? `, ${cartCount} items` : ''}`} className="relative hidden h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:flex">
                      <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
                      {cartCount > 0 && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                    {/* Gold Wallet */}
                    <button type="button" onClick={() => navigate('/claim')} className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-1 text-xs font-bold text-foreground transition-colors hover:border-primary/50 sm:px-2.5 sm:text-sm" title="Gold wallet (grams)">
                      <span className="h-3 w-3 rounded-full bg-gold-metal ring-1 ring-black/10" aria-hidden />
                      <span className={cn('tabular-nums transition-colors', walletChanged.gold && 'text-primary')}>{walletBalance.gold || 0}</span>
                    </button>
                    {/* Silver Wallet */}
                    <button type="button" onClick={() => navigate('/claim')} className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-1 text-xs font-bold text-foreground transition-colors hover:border-primary/50 sm:px-2.5 sm:text-sm" title="Silver wallet (grams)">
                      <span className="h-3 w-3 rounded-full bg-silver-metal ring-1 ring-black/10" aria-hidden />
                      <span className={cn('tabular-nums transition-colors', walletChanged.silver && 'text-primary')}>{walletBalance.silver || 0}</span>
                    </button>
                    {/* Amount Wallet */}
                    <button type="button" onClick={() => navigate('/add-fund')} className="flex items-center gap-1 rounded-full border border-border bg-card px-2 py-1 text-xs font-bold text-foreground transition-colors hover:border-primary/50 sm:px-2.5 sm:text-sm" title="Amount wallet">
                      <Wallet className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                      <span className={cn('tabular-nums transition-colors', walletChanged.amount && 'text-primary')}>₹{walletBalance.amount || 0}</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* User Dropdown / Login Buttons */}
            {userInfo ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label="Account menu" className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-metal p-0 text-xs font-bold uppercase text-[#2a1a05] ring-2 ring-background sm:h-9 sm:w-9 sm:text-sm">
                    {userInfo?.user_name?.slice(0, 2) ||
                      userInfo?.email_id?.slice(0, 2) ||
                      "U"}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-[calc(100vh-100px)] w-56 overflow-y-auto">
                  <DropdownMenuLabel className="font-mono text-xs text-muted-foreground">{uniqueUserId}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/home')}>Home</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/my-account')}>My Account</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/tournaments')}>Tournaments</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/claim')}>Claim</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/add-fund')}>Add Fund</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/refer-earn')}>Invite & Earn</DropdownMenuItem>
                    <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/orders')}>My Orders</DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </div>
                  <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/feedback')}>
                    <Mail className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    Contact Us
                  </DropdownMenuItem>
                  <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/terms')}>Terms and Conditions</DropdownMenuItem>
                  <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/privacy')}>Privacy Policy</DropdownMenuItem>
                  <DropdownMenuSeparator />

                  {/* Light / Dark Toggle — uses the resolved theme so it works from "system" too */}
                  <DropdownMenuItem onSelect={() => setTheme(isDark ? 'light' : 'dark')} className="flex cursor-pointer items-center gap-2">
                    {isDark ? (
                      <>
                        <Sun className="h-4 w-4 text-primary" strokeWidth={1.5} /> Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} /> Dark Mode
                      </>
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem className='cursor-pointer text-destructive focus:text-destructive' onSelect={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" strokeWidth={1.5} />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <ThemeToggle className="h-9 w-9" />
                <Button variant="outline" className="h-9 rounded-full text-xs sm:text-sm" onClick={() => navigate('/login', { state: { from: location.pathname } })}>
                  Login
                </Button>
                <Button className="h-9 rounded-full text-xs sm:text-sm" onClick={() => navigate('/register')}>
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className={cn(
          "flex flex-1 flex-col pb-24 lg:max-h-none lg:pb-0",
          !noPadding && "gap-4 px-5 py-4 md:gap-6 md:p-6 lg:gap-8 lg:p-8",
          !disableScroll && "overflow-auto",
          contentHeight
        )}>
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        {!hideBottomNav && (
          <footer className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
            <nav className="flex h-16 items-center justify-around px-2 sm:px-4" aria-label="Main">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      "relative flex min-w-[60px] flex-col items-center justify-center rounded-xl py-2 transition-colors duration-200 sm:min-w-[72px]",
                      isActive
                        ? "bg-accent text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={isActive ? 2.25 : 1.6} />
                    <span className="mt-1 text-[10px] font-medium tracking-wide sm:text-xs">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </footer>
        )}
      </div>

    </div>
  );
};

export default ResponsiveLayout;
