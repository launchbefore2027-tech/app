import { InputOTPDemo } from '@/components/otp-form';
import { Button } from '@/components/ui/button';
import { userResendOTPService, userVerifyOTPService } from '@/services/authService';
import { useStoreActions } from 'easy-peasy';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Pencil, RefreshCw } from 'lucide-react';
import { ReloadIcon } from '@radix-ui/react-icons';
import { logger } from '@/utils/logger';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { EmptyState } from '@/components/common/StateViews';
import { sanitizeReturnPath } from '@/lib/auth';
import { getAuthNotice } from './Login';
import { OTP_COOLDOWN_SECONDS, getOtpCooldown, markOtpSent } from '@/lib/otpCooldown';

const VerifyOtpPage = () => {
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  const setAuthDetails = useStoreActions((action: any) => action.setAuthDetails);
  const location = useLocation();
  const identifier = location.state?.identifier || '';
  const displayEmail = location.state?.displayEmail || '';
  const displayMobile = location.state?.displayMobile || '';
  const sentTo = location.state?.sentTo || '';
  const reason = location.state?.reason || '';
  const from = location.state?.from;
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  // Seconds until "Resend" unlocks, shared with the login screen via sessionStorage
  const [resendTimer, setResendTimer] = useState(() => (identifier ? getOtpCooldown(identifier) : 0));
  const resendingRef = useRef(false);
  const autoSentRef = useRef(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const getTargetDisplayText = () => {
    if (sentTo === 'email') {
      return displayEmail || identifier;
    }
    if (sentTo === 'phone') {
      return displayMobile || identifier;
    }
    if (sentTo === 'both') {
      return `${displayEmail || identifier} & ${displayMobile || identifier}`;
    }
    return identifier;
  };

  // Auto-send OTP when redirected from SensitiveRoute (e.g., checkout). The ref keeps
  // StrictMode's double effect from sending two codes; the cooldown skips it when a
  // code for this identifier went out moments ago.
  useEffect(() => {
    if (!identifier || reason !== 'verification_required' || autoSentRef.current) return;
    autoSentRef.current = true;
    if (getOtpCooldown(identifier) === 0) handleResendOTP();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identifier, reason]);

  // Handle OTP input changes
  const handleOTPChange = (value: string, index: number) => {
    let otpArray = otp.split('');
    otpArray[index] = value;
    setOtp(otpArray.join(''));
  };

  // API Call function
  const verifyOTP = async () => {
    setVerifyError('');

    if (!identifier) {
      setVerifyError('Identifier is missing. Please go back and try again.');
      return;
    }

    if (otp.length !== 6) {
      setVerifyError('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await userVerifyOTPService({ identifier, otp });

      if (response && response.success && response.data) {
        // ✅ Step 1: Save token to localStorage FIRST
        localStorage.setItem(
          'authUserData',
          JSON.stringify({
            ...response.data.userData
          })
        );

        // ✅ Step 2: Read the saved data to confirm it's stored
        const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};

        // ✅ Step 3: Update auth state with confirmed data
        setAuthDetails({
          user: authUserData.id,
          isAuthenticated: Boolean(authUserData?.token)
        });

        // ✅ Step 4: Navigate AFTER everything is set — back to where the user was headed
        navigate(sanitizeReturnPath(from), { replace: true });
      } else {
        setVerifyError(response?.message || 'OTP Verification Failed!');
      }
    } catch (error: any) {
      logger.error('Error verifying OTP:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'OTP Verification Failed. Please try again.';
      setVerifyError(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  // One interval per cooldown, recomputed from the stored send time so the
  // countdown stays accurate across tab throttling and back/forward navigation.
  const coolingDown = resendTimer > 0;
  useEffect(() => {
    if (!coolingDown || !identifier) return;
    const interval = setInterval(() => {
      const left = getOtpCooldown(identifier);
      setResendTimer(left);
      if (left === 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [coolingDown, identifier]);

  const getProgressPercentage = () => {
    return ((OTP_COOLDOWN_SECONDS - resendTimer) / OTP_COOLDOWN_SECONDS) * 100;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResendOTP = async () => {
    // Ignore repeat taps while a request is in flight or the cooldown is running
    if (resendingRef.current || getOtpCooldown(identifier) > 0) return;
    resendingRef.current = true;
    setIsResending(true);
    setResendMessage('');
    setResendError('');

    try {
      const response = await userResendOTPService({ identifier });

      if (response && response.success) {
        markOtpSent(identifier);
        setResendTimer(OTP_COOLDOWN_SECONDS);
        setOtp('');
        setVerifyError('');
        setResendMessage('A new code is on its way.');
      } else {
        setResendError('Failed to send OTP. Please try again.');
      }
    } catch (error: any) {
      logger.error('Failed to resend OTP:', error);
      const retryAfter = Number(error?.response?.data?.retryAfter);
      if (error?.response?.status === 429 && retryAfter > 0) {
        // Server says a code went out very recently — sync the countdown to it
        markOtpSent(identifier, retryAfter);
        setResendTimer(getOtpCooldown(identifier));
        setResendMessage('Your latest code is still valid. You can request another shortly.');
      } else {
        setResendError(error?.response?.data?.message || 'Failed to send OTP. Please try again.');
      }
    } finally {
      resendingRef.current = false;
      setIsResending(false);
    }
  };

  const goToUpdateProfile = () => {
    navigate('/login', { state: { from } });
  }

  // Opened directly (refresh / bookmark) without the login step
  if (!identifier) {
    return (
      <AuthLayout title="Verify your code">
        <EmptyState
          size="compact"
          title="Your session has expired"
          description="We need your email again to send a fresh one-time code."
          action={
            <Button asChild className="h-11 rounded-xl px-6 font-semibold">
              <Link to="/login" state={{ from }}>Back to log in</Link>
            </Button>
          }
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Enter your code"
      notice={getAuthNotice(from, 'log in')}
      subtitle={
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          We sent a 6-digit code to
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            {getTargetDisplayText()}
            <button
              type="button"
              onClick={goToUpdateProfile}
              aria-label="Change email"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </span>
        </span>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          verifyOTP();
        }}
      >
        <div className="flex justify-center sm:justify-start [&_[data-input-otp-container]]:gap-2">
          <InputOTPDemo handleOTPChange={handleOTPChange} otp={otp} setOtp={setOtp} />
        </div>
        {verifyError && (
          <p role="alert" className="text-sm text-destructive">{verifyError}</p>
        )}
        <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold shadow-gold" disabled={otp.length !== 6 || isVerifying}>
          {isVerifying ? (
            <>
              <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
              Verifying…
            </>
          ) : (
            'Verify & continue'
          )}
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border border-border bg-card/70 p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-sm">
            <p className="font-medium text-foreground">Didn&apos;t receive the code?</p>
            {resendMessage && <p className="mt-0.5 text-xs text-[hsl(var(--status-completed))]">{resendMessage}</p>}
            {resendError && <p role="alert" className="mt-0.5 text-xs text-destructive">{resendError}</p>}
            {!resendMessage && !resendError && (
              <p className="mt-0.5 text-xs text-muted-foreground">Check spam, or request a new one.</p>
            )}
          </div>

          {resendTimer > 0 ? (
            <div className="flex shrink-0 items-center gap-2.5" aria-live="polite">
              <span className="text-right text-xs leading-tight text-muted-foreground">
                Resend available in
                <span className="block font-semibold tabular-nums text-foreground">{formatTime(resendTimer)}</span>
              </span>
              <svg className="h-9 w-9 -rotate-90" viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="42" className="stroke-border" strokeWidth="10" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-primary transition-all duration-1000 ease-linear"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - getProgressPercentage() / 100)}`}
                />
              </svg>
            </div>
          ) : (
            <Button variant="outline" onClick={handleResendOTP} disabled={isResending} className="h-10 shrink-0 gap-2 rounded-xl">
              <RefreshCw className={isResending ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              {isResending ? 'Sending…' : 'Resend code'}
            </Button>
          )}
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyOtpPage;
