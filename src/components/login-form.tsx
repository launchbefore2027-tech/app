import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { userLoginService } from "@/services/authService";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/utils/logger";
import { getOtpCooldown, markOtpSent } from "@/lib/otpCooldown";

const EMAIL_PATTERN = /^[\w.+-]+@([\w-]+\.)+[\w-]{2,}$/;

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"form">) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from;
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // Guards against double submits (Enter + click) before React re-renders
  const submittingRef = useRef(false);
  const { toast } = useToast();

  // Handle redirect from register with existing account info
  useEffect(() => {
    const state = location.state as any;
    if (state?.message) {
      toast({
        variant: "default",
        title: "Account Found",
        description: state.message,
      });
      if (state.existingEmail) setEmail(state.existingEmail);
    }
  }, [location.state, toast]);

  const goToVerify = (identifier: string, sentTo = 'email') => {
    navigate("/verify-otp", {
      state: { identifier, displayEmail: identifier, sentTo, type: 'LOGIN', from },
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const identifier = email.trim();
    if (!identifier) {
      setError("Please enter your email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(identifier)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");

    // A code for this email went out moments ago and is still valid — reuse it
    // instead of sending another one the server would reject.
    if (getOtpCooldown(identifier) > 0) {
      goToVerify(identifier);
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);
    try {
      const response = await userLoginService({ identifier });

      if (response?.success) {
        markOtpSent(identifier);
        goToVerify(identifier, response.data?.sentTo || 'email');
        return;
      }

      setError(response?.message || "We couldn't send a code. Please try again.");
    } catch (err: any) {
      logger.error("Login error:", err);

      // The server sent a code moments ago (another tab or device) — it's still valid,
      // so sync the countdown and continue to the code screen.
      const retryAfter = Number(err?.response?.data?.retryAfter);
      if (err?.response?.status === 429 && retryAfter > 0) {
        markOtpSent(identifier, retryAfter);
        goToVerify(identifier);
        return;
      }

      const message: string = err?.response?.data?.message || "We couldn't send a code. Please try again.";

      if (message === 'Email not registered.') {
        setError("No account uses this email yet.");
        toast({
          variant: "default",
          title: "Account not found",
          description: "This email isn't registered. Would you like to create an account?",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/register", { state: { prefillEmail: identifier, from } })}
            >
              Sign up
            </Button>
          ),
        });
        return;
      }

      setError(message);
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleSubmit} noValidate>
      <div className="grid gap-2">
        <Label htmlFor="email" className="text-sm font-semibold">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          disabled={isLoading}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "email-error" : undefined}
          className={cn("h-12 rounded-xl bg-card px-4 text-base", error && "border-destructive focus-visible:ring-destructive")}
          required
        />
        {error && (
          <p id="email-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold shadow-gold" disabled={isLoading}>
        {isLoading ? (
          <>
            <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
            Sending code…
          </>
        ) : (
          "Send code"
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link to="/register" state={{ from }} className="font-semibold text-primary underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>
    </form>
  )
}
