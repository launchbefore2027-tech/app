import { memo, useEffect, useRef, type CSSProperties, type KeyboardEvent } from "react";
import {
  SETTLE_MS,
  SHUFFLE_CARDS,
  SHUFFLE_CYCLE_MS,
  SHUFFLE_STAGGER_MS,
  type PurchaseError,
  type PurchasePhase,
} from "@/hooks/useTicketPurchase";
import "./TicketShuffleOverlay.css";

type OverlayPhase = Exclude<PurchasePhase, "idle">;
type StepState = "pending" | "active" | "done";

interface Props {
  phase: OverlayPhase;
  ticketCount: number;
  /** Amount being charged, shown while the payment is processed. */
  amount: number;
  error: PurchaseError | null;
  onDismiss: () => void;
}

// Card 0 is the top of the deck and moves first; directions alternate.
const CARDS = Array.from({ length: SHUFFLE_CARDS }, (_, i) => ({
  i,
  style: {
    "--d": i,
    "--z": SHUFFLE_CARDS - i,
    "--i": i,
    "--dir": i % 2 === 0 ? -1 : 1,
  } as CSSProperties,
}));

const STEP_STATES: Record<OverlayPhase, [StepState, StepState, StepState]> = {
  processing: ["active", "pending", "pending"],
  shuffling: ["done", "done", "active"],
  sealing: ["done", "done", "done"],
  closing: ["done", "done", "done"],
  error: ["pending", "pending", "pending"],
};

const plural = (n: number) => `${n} ${n === 1 ? "ticket" : "tickets"}`;
const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const CheckIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TicketFace = ({ top }: { top: boolean }) => (
  <div className="tso-ticket">
    <div className="tso-ticket-main">
      <span className="tso-ticket-kicker">SCRATCH TICKET</span>
      <span className="tso-ticket-title">Gold &amp; Silver</span>
      <span className="tso-ticket-status">
        <span className="tso-pending-label">No. •••• ••••</span>
        {top && <span className="tso-sealed-label">SECURED</span>}
      </span>
    </div>
    <div className="tso-ticket-stub">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="currentColor" />
      </svg>
    </div>
    {top && <div className="tso-sheen" />}
  </div>
);

/**
 * Full-screen purchase overlay. Purely presentational: it renders the phase it is
 * given and never decides or reveals ticket results. Re-renders only when the
 * phase changes; all motion is CSS.
 */
function TicketShuffleOverlay({ phase, ticketCount, amount, error, onDismiss }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isError = phase === "error";

  // Take focus while open so the page underneath can't be operated, and give it
  // back afterwards.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (isError) buttonRef.current?.focus();
  }, [isError]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      (buttonRef.current ?? panelRef.current)?.focus();
    } else if (e.key === "Escape" && isError) {
      onDismiss();
    }
  };

  let title: string;
  let subtitle: string;
  if (isError) {
    title = error?.uncertain ? "Purchase status unknown" : "Purchase not completed";
    subtitle = error?.message || "Something went wrong. Please try again.";
  } else if (phase === "processing") {
    title = "Securing your purchase";
    subtitle = amount > 0
      ? `Processing ${formatRupees(amount)} for ${plural(ticketCount)}…`
      : `Processing your payment for ${plural(ticketCount)}…`;
  } else if (phase === "shuffling") {
    title = "Preparing your tickets";
    subtitle = `Your ${plural(ticketCount)} ${ticketCount === 1 ? "was" : "were"} issued securely and ${ticketCount === 1 ? "is" : "are"} being prepared.`;
  } else {
    title = "Your tickets are ready";
    subtitle = `${plural(ticketCount)} added to your account.`;
  }

  const [paymentState, issueState, readyState] = STEP_STATES[phase];
  const steps = [
    { state: paymentState, label: paymentState === "done" ? "Payment confirmed" : "Confirming payment" },
    { state: issueState, label: issueState === "done" ? `${plural(ticketCount)} issued by the server` : "Issuing tickets" },
    { state: readyState, label: readyState === "done" ? "Tickets ready" : "Preparing your tickets" },
  ];

  const rootStyle = {
    "--tso-cycle": `${SHUFFLE_CYCLE_MS}ms`,
    "--tso-stagger": `${SHUFFLE_STAGGER_MS}ms`,
    "--tso-settle": `${SETTLE_MS}ms`,
  } as CSSProperties;

  return (
    <div className="tso-root" data-phase={phase} style={rootStyle} onKeyDown={handleKeyDown}>
      <div
        ref={panelRef}
        className="tso-panel"
        role={isError ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby="tso-title"
        aria-describedby="tso-subtitle"
        aria-busy={!isError && phase !== "closing"}
        tabIndex={-1}
      >
        {isError ? (
          <div className="tso-error-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 7v6m0 4h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
        ) : (
          <div className="tso-stage" aria-hidden="true">
            <div className="tso-halo" />
            <div className="tso-deck">
              {CARDS.map(({ i, style }) => (
                <div key={i} className="tso-card" style={style}>
                  <TicketFace top={i === 0} />
                </div>
              ))}
            </div>
            <div className="tso-scan" />
            <div className="tso-seal">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        )}

        <div className="tso-copy">
          <h2 id="tso-title" className="tso-title">{title}</h2>
          <p id="tso-subtitle" className="tso-subtitle" aria-live="polite">{subtitle}</p>

          {isError ? (
            <button ref={buttonRef} type="button" className="tso-button" onClick={onDismiss}>
              {error?.uncertain ? "Check my tickets" : "Close"}
            </button>
          ) : (
            <>
              <ol className="tso-steps">
                {steps.map((step, index) => (
                  <li key={index} className="tso-step" data-state={step.state}>
                    <span className="tso-step-icon">{step.state === "done" && <CheckIcon />}</span>
                    <span>{step.label}</span>
                  </li>
                ))}
              </ol>
              <div className="tso-progress" aria-hidden="true"><span /></div>
              <p className="tso-note">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span>Ticket results are fixed by our server when tickets are issued. This animation doesn't affect them.</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(TicketShuffleOverlay);
