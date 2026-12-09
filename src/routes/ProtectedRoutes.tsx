import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { ErrorState } from "@/components/common/StateViews";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { clearStoredAuth, getStoredAuth } from "@/lib/auth";
import { hasUserDetails, loadUserDetails } from "@/lib/userDetails";

const MAX_RETRIES = 3;

const ProtectedRoute = ({ children }: any) => {
    const navigate = useNavigate();
    const location = useLocation();
    const stored = getStoredAuth();
    const token = stored?.token;
    const id = stored?.id || stored?._id;
    const hasSession = typeof token === 'string' && token.length > 0 && Boolean(id);

    // Already-loaded profile → render straight away. Token validity is still enforced
    // by the API on every request (a 401/403 clears the session globally).
    const [ready, setReady] = useState(() => hasSession && hasUserDetails(id!));
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    const redirectToLogin = useCallback(() => {
        navigate('/login', { state: { from: location.pathname }, replace: true });
    }, [navigate, location.pathname]);

    const init = useCallback(async () => {
        if (!id) return;
        setError(null);
        try {
            await loadUserDetails(id);
            setReady(true);
        } catch (err: any) {
            const status = err?.response?.status;
            if (status === 401 || status === 403) {
                clearStoredAuth();
                setError('Session expired. Please login again.');
                setTimeout(redirectToLogin, 2000);
                return;
            }
            if (err?.message === 'Network Error' || !err?.response) {
                setError('Network error. Please check your connection and try again.');
                return;
            }
            setError('Failed to load user data. Please try again.');
        }
    }, [id, redirectToLogin]);

    useEffect(() => {
        if (!hasSession) {
            if (stored) localStorage.removeItem('authUserData');
            redirectToLogin();
            return;
        }
        if (!ready) init();
        // Only re-run when the signed-in user changes, not on every navigation
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasSession, id]);

    const handleRetry = () => {
        if (retryCount < MAX_RETRIES) {
            setRetryCount((prev) => prev + 1);
            init();
        } else {
            setError('Maximum retry attempts reached. Please refresh the page.');
        }
    };

    if (error) {
        const sessionExpired = error.startsWith('Session expired');
        return (
            <div className="flex min-h-screen flex-col bg-background">
                <header className="px-5 py-5 sm:px-8">
                    <BrandLogo />
                </header>
                <ErrorState
                    size="page"
                    icon={sessionExpired ? LogIn : undefined}
                    title={sessionExpired ? 'Your session has expired' : undefined}
                    description={sessionExpired ? 'For your security, please log in again. Redirecting you now…' : error}
                    onRetry={!sessionExpired && retryCount < MAX_RETRIES ? handleRetry : undefined}
                    retryLabel={`Try again${retryCount ? ` (${retryCount}/${MAX_RETRIES})` : ''}`}
                    action={
                        <Button variant="ghost" onClick={() => navigate('/login', { state: { from: location.pathname } })}>
                            Back to login
                        </Button>
                    }
                />
            </div>
        );
    }

    if (!hasSession || !ready) {
        return <PageSkeleton />;
    }

    return children;
};

export default ProtectedRoute;
