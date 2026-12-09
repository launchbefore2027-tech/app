import { useLocation } from "react-router-dom";
import { LoginForm } from "@/components/login-form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { TOURNAMENTS_PATH } from "@/hooks/useAuth";

/** Explains why the user landed here when they were sent from a protected CTA */
export const getAuthNotice = (from: unknown, action: 'log in' | 'sign up') => {
    if (from === TOURNAMENTS_PATH) return `${action === 'log in' ? 'Log in' : 'Create an account'} to join a tournament — we'll take you straight there afterwards.`;
    if (from === '/home') return `${action === 'log in' ? 'Log in' : 'Create an account'} to browse and buy gold & silver products.`;
    if (typeof from === 'string' && from.startsWith('/')) return `Please ${action} to continue.`;
    return undefined;
};

export function LoginPage() {
    const location = useLocation();
    const from = (location.state as any)?.from;

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Enter your email and we'll send you a 6-digit sign-in code."
            notice={getAuthNotice(from, 'log in')}
        >
            <LoginForm />
        </AuthLayout>
    );
}

export default LoginPage;
