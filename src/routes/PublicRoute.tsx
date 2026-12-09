import { Navigate, useLocation } from "react-router-dom";

interface PublicRouteProps {
    children: React.ReactNode;
    redirectTo?: string;
}

const PublicRoute = ({ children, redirectTo = '/home' }: PublicRouteProps) => {
    const location = useLocation();
    const authUserData = JSON.parse(localStorage.getItem('authUserData') as string) || {};
    const isAuthenticated = authUserData?.token;
    
    // If user is already authenticated, redirect to the specified page
    // Check if there's a redirect intent from location state (e.g., from protected route)
    if (isAuthenticated) {
        // If user was redirected here from a protected route, send them back to that route
        const from = (location.state as any)?.from;
        if (from && from !== '/login' && from !== '/register') {
            return <Navigate to={from} replace />;
        }
        // Otherwise redirect to default destination
        return <Navigate to={redirectTo} replace />;
    }
    
    // If not authenticated, render the public page
    return <>{children}</>;
};

export default PublicRoute;
