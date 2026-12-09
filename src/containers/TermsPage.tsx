import { Link } from "react-router-dom";
import { PolicyLayout, type PolicySection } from "@/components/legal/PolicyLayout";

// NOTE: Draft copy written for this product's actual flows (OTP sign-in, UPI wallet
// top-ups, tournament tickets, gold/silver wallets, redemption). Have it reviewed by
// counsel before relying on it, and bump LAST_UPDATED whenever the text changes.
const LAST_UPDATED = "2 October 2026";

const SUMMARY = [
  "You must be 18 or older and keep one account with accurate details.",
  "Ticket purchases are final once your scratch cards are issued.",
  "Rewards are credited by weight to your gold or silver wallet and can be redeemed as physical coins.",
  "Fraud, multiple accounts or abuse of the platform can lead to suspension and forfeited rewards.",
];

const SECTIONS: PolicySection[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    content: (
      <>
        <p>
          These Terms of Service govern your use of the Tanishra website and app, including Lucky Scratch tournaments, wallets,
          the gold and silver store and related services (together, the <strong>Service</strong>).
        </p>
        <p>
          By creating an account or using the Service you agree to these terms and to our <Link to="/privacy">Privacy Policy</Link>.
          If you do not agree, please do not use the Service.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Eligibility",
    content: (
      <ul>
        <li>You must be at least <strong>18 years old</strong> and legally able to enter into a contract.</li>
        <li>You may hold only <strong>one account</strong>, registered in your own name with details that are accurate and kept up to date.</li>
        <li>You are responsible for making sure participation is lawful where you live.</li>
      </ul>
    ),
  },
  {
    id: "account",
    title: "Your account and security",
    content: (
      <>
        <p>
          You sign in with a one-time code sent to your registered email. Never share these codes — our team will never ask for them.
        </p>
        <p>
          You are responsible for all activity on your account. Tell us straight away through support if you think someone else has
          accessed it.
        </p>
      </>
    ),
  },
  {
    id: "wallet",
    title: "Wallet and payments",
    content: (
      <ul>
        <li>Your amount wallet is topped up in Indian Rupees (INR) using the payment methods shown on the Add Funds page.</li>
        <li>Top-ups are credited only after the payment has been <strong>verified</strong>. Keep your payment reference until it is credited.</li>
        <li>Wallet balances do not earn interest, cannot be transferred to another user and are used only within the Service.</li>
        <li>If a payment is reversed or found to be invalid, we may deduct the corresponding amount or rewards from your account.</li>
      </ul>
    ),
  },
  {
    id: "tournaments",
    title: "Tournaments and tickets",
    content: (
      <>
        <p>
          Each tournament shows its ticket price, prize pool and the number of tickets available. Buying a ticket debits the ticket
          price from your amount wallet and issues a digital scratch card.
        </p>
        <ul>
          <li><strong>Purchases are final</strong> once scratch cards are issued, except where required by law.</li>
          <li>Tournaments have a limited number of tickets and may close when sold out or when ended by us.</li>
          <li>Unscratched cards remain available in the tournament after purchase.</li>
        </ul>
      </>
    ),
  },
  {
    id: "rewards",
    title: "Scratch cards and rewards",
    content: (
      <>
        <p>
          The reward on each scratch card is determined when the card is issued; scratching only reveals it. Revealed rewards are
          credited to your account once claimed.
        </p>
        <ul>
          <li>Gold and silver rewards are credited <strong>by weight</strong> to your gold or silver wallet.</li>
          <li>Points rewards are credited as described on the card and have no cash value outside the Service.</li>
          <li>We may withhold or reverse rewards obtained through errors, technical faults or a breach of these terms.</li>
        </ul>
      </>
    ),
  },
  {
    id: "redemption",
    title: "Redemption and delivery",
    content: (
      <ul>
        <li>Gold and silver wallet balances can be redeemed for physical coins in the denominations offered at the time.</li>
        <li>Redemption requires a <strong>verified profile</strong> and a complete delivery address. We may request identity documents (KYC) where required.</li>
        <li>Coins are dispatched in insured, tamper-evident packaging. Any delivery charges are shown before you confirm.</li>
        <li>Report damaged or missing parcels to support as soon as possible so we can investigate with the courier.</li>
      </ul>
    ),
  },
  {
    id: "store",
    title: "Store orders",
    content: (
      <p>
        Products in the store are priced by weight using the current per-gram rate shown on the site. The rate applied is confirmed
        when you add an item to your cart and at checkout. Orders can be tracked, and cancelled where eligible, from My Orders.
      </p>
    ),
  },
  {
    id: "referrals",
    title: "Referral rewards",
    content: (
      <p>
        Referral rewards are earned according to the programme rules shown on the Invite &amp; Earn page. Self-referrals, duplicate
        accounts or other attempts to game the programme will void the related rewards.
      </p>
    ),
  },
  {
    id: "conduct",
    title: "Prohibited conduct",
    content: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>create multiple accounts or use someone else&apos;s identity or payment details;</li>
          <li>use bots, scripts or automation to buy tickets or interact with the Service;</li>
          <li>exploit bugs, interfere with the Service, or attempt to access data that isn&apos;t yours;</li>
          <li>use the Service for money laundering, fraud or any unlawful purpose.</li>
        </ul>
      </>
    ),
  },
  {
    id: "termination",
    title: "Suspension and termination",
    content: (
      <p>
        We may suspend or close an account that breaches these terms or that we reasonably suspect of fraud, and may withhold
        affected balances or rewards while we investigate. You can ask us to close your account at any time through support;
        legitimate balances will be settled according to these terms.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Disclaimers and liability",
    content: (
      <>
        <p>
          The Service is provided on an &quot;as is&quot; and &quot;as available&quot; basis. We work to keep it secure and available but
          cannot guarantee uninterrupted or error-free operation.
        </p>
        <p>
          To the extent permitted by law, we are not liable for indirect or consequential losses arising from your use of the Service.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        We may update these terms from time to time. The &quot;Last updated&quot; date above shows when they last changed, and we will
        notify you of significant changes in the app or by email. Continuing to use the Service after a change means you accept the
        updated terms.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    content: (
      <p>
        These terms are governed by the laws of India. Any dispute will be subject to the jurisdiction of the competent courts in India.
        Before starting formal proceedings, please contact support so we can try to resolve the issue.
      </p>
    ),
  },
];

const TermsPage = () => (
  <PolicyLayout
    title="Terms of Service"
    description="The rules for using Tanishra and Lucky Scratch — your account, wallet, tournaments, rewards and redemptions."
    lastUpdated={LAST_UPDATED}
    readMinutes={6}
    summary={SUMMARY}
    sections={SECTIONS}
  />
);

export default TermsPage;
