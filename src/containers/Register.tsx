import { useLocation } from "react-router-dom";
import { RegisterForm } from "@/components/register-form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { getAuthNotice } from "./Login";

export function RegisterPage() {
    const location = useLocation();
    const from = (location.state as any)?.from;

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Join in under a minute — verify with a one-time code, no password needed."
            notice={getAuthNotice(from, 'sign up')}
        >
            <RegisterForm />
        </AuthLayout>
    );
}

export default RegisterPage;
