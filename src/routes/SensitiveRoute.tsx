import { useStoreState } from "easy-peasy";
import { Navigate, useLocation } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoutes";

interface SensitiveRouteProps {
    children: React.ReactNode;
    requireVerification?: boolean;
    requireActiveOrder?: boolean;
}

const SensitiveRoute = ({ children, requireVerification = false, requireActiveOrder = false }: SensitiveRouteProps) => {
    const userInfo = useStoreState((state: any) => state.userInfo);
    const location = useLocation();
    
    // Check if user is authenticated first (userInfo will be null if not authenticated)
    // If not authenticated, let ProtectedRoute handle the redirect to login
    if (!userInfo) {
        return <ProtectedRoute>{children}</ProtectedRoute>;
    }
    
    // Check if user is verified (if required)
    // User is considered verified ONLY if they have explicit verification flags set to true
    // Having a mobile number alone does NOT mean they are verified
    const isUserVerified =
        userInfo?.verified === true ||
        userInfo?.isVerified === true ||
        userInfo?.is_mobile_verified === true ||
        userInfo?.is_verified === true;

    if (requireVerification && !isUserVerified) {
        // Sign-in codes go to email; mobile is only a fallback for legacy accounts
        const identifier = userInfo?.email_id || userInfo?.mobile_number || '';
        return <Navigate to="/verify-otp" state={{ from: location.pathname, reason: 'verification_required', identifier }} replace />;
    }
    
    // Check if user has sufficient wallet balance for sensitive operations
    const hasSufficientBalance = (userInfo?.amount_wallet || 0) > 0;
    
    // For payment/checkout routes, ensure user has valid wallet
    if (requireActiveOrder && !hasSufficientBalance) {
        return <Navigate to="/add-fund" state={{ from: location.pathname, reason: 'insufficient_balance' }} replace />;
    }
    
    return <ProtectedRoute>{children}</ProtectedRoute>;
};

export default SensitiveRoute;
