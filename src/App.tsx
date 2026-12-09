import { lazy, Suspense } from 'react';
import { ThemeProvider } from '@/components/theme-provider';
import { StoreProvider } from "easy-peasy";
import store from "./store/store";

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import RegisterPage from "./containers/Register";
import { LandingPage } from "./containers/LandingPage";
import ProtectedRoute from "./routes/ProtectedRoutes";
import SensitiveRoute from "./routes/SensitiveRoute";
import LoginPage from './containers/Login';
import VerifyOtpPage from './containers/VerifyOtp';
import { Toaster } from './components/ui/toaster';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageSkeleton } from './components/common/PageSkeleton';
import { useAuthSessionSync } from './hooks/useAuth';

// Route-level code splitting: the landing and auth pages ship in the main bundle,
// everything behind login loads on demand.
const HomePage = lazy(() => import("./containers/HomePage").then((m) => ({ default: m.HomePage })));
const TournamentsPage = lazy(() => import("./containers/TournamentListingPage").then((m) => ({ default: m.TournamentsPage })));
const BuyTickets = lazy(() => import("./containers/buytickets").then((m) => ({ default: m.BuyTickets })));
const Cart = lazy(() => import("./containers/Cart"));
const TermsPage = lazy(() => import('./containers/TermsPage'));
const PrivacyPage = lazy(() => import('./containers/PrivacyPage'));
const ContactUsPage = lazy(() => import('./containers/ContactUsPage'));
const AddFunds = lazy(() => import('./containers/AddFundPage'));
const RedeemMetals = lazy(() => import('./containers/RedeemPage'));
const RewardsPage = lazy(() => import('./containers/ReferralRewards'));
const Checkout = lazy(() => import('./containers/Checkout'));
const Orders = lazy(() => import('./containers/Orders'));
const OrderDetails = lazy(() => import('./containers/OrderDetails'));
const OrderPayment = lazy(() => import('./containers/OrderPayment'));
const MyAccount = lazy(() => import('./containers/MyAccountPage'));
const FAQPage = lazy(() => import('./containers/FAQPage'));
const FeedbackPage = lazy(() => import('./containers/FeedbackPage'));
const NotFoundPage = lazy(() => import('./containers/NotFoundPage'));

function AppRoutes() {
  const location = useLocation();
  useAuthSessionSync();

  return (
    // Keyed by path so a crash on one page doesn't stick after navigating away
    <ErrorBoundary key={location.pathname}>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Public Routes - only these are reachable without login */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          {/* Policies must be readable before signing up (the register form links to them) */}
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />

          {/* Protected Routes - require login, redirect to /login otherwise */}
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/tournaments" element={<ProtectedRoute><TournamentsPage /></ProtectedRoute>} />
          <Route path="/buy-tickets" element={<ProtectedRoute><BuyTickets /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><ContactUsPage /></ProtectedRoute>} />
          <Route path="/faq" element={<ProtectedRoute><FAQPage /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><FeedbackPage /></ProtectedRoute>} />
          <Route path="/refer-earn" element={<ProtectedRoute><RewardsPage /></ProtectedRoute>} />
          <Route path="/claim" element={<ProtectedRoute><RedeemMetals /></ProtectedRoute>} />
          <Route path="/add-fund" element={<SensitiveRoute requireVerification={true}><AddFunds /></SensitiveRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<SensitiveRoute requireVerification={true} requireActiveOrder={true}><Checkout /></SensitiveRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/orders/:orderId/payment" element={<SensitiveRoute requireVerification={true} requireActiveOrder={true}><OrderPayment /></SensitiveRoute>} />
          <Route path="/my-account" element={<ProtectedRoute><MyAccount /></ProtectedRoute>} />

          {/* Unknown URLs get a real "not found" page instead of a silent redirect */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <StoreProvider store={store}>
        <ErrorBoundary>
          <Router>
            <ScrollToTop />
            <AppRoutes />
          </Router>
          <Toaster />
        </ErrorBoundary>
      </StoreProvider>
    </ThemeProvider>
  );
}

export default App;
