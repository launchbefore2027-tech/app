import { Link } from "react-router-dom";
import { PolicyLayout, type PolicySection } from "@/components/legal/PolicyLayout";

// NOTE: Draft copy based on the data this app actually collects (account details,
// KYC documents, wallet/order history, session storage). Have it reviewed by counsel
// before relying on it, and bump LAST_UPDATED whenever the text changes.
const LAST_UPDATED = "2 October 2026";

const SUMMARY = [
  "We collect what we need to run your account, wallet, tournaments and deliveries — nothing more.",
  "We never sell your personal data.",
  "Identity documents are stored securely and are only accessible to you and authorised staff.",
  "You can ask to access, correct or delete your data at any time.",
];

const SECTIONS: PolicySection[] = [
  {
    id: "scope",
    title: "Who we are and what this covers",
    content: (
      <p>
        This policy explains how Tanishra (<strong>we</strong>, <strong>us</strong>) collects, uses and protects personal data when you
        use our website and app, including Lucky Scratch tournaments and the gold and silver store. It should be read together with our{" "}
        <Link to="/terms">Terms of Service</Link>.
      </p>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    content: (
      <ul>
        <li><strong>Account details</strong> — your name, email address, mobile number and referral code.</li>
        <li><strong>Profile and delivery details</strong> — your address and any alternate contact number you add.</li>
        <li><strong>Verification documents</strong> — identity documents such as Aadhaar or PAN that you upload for KYC.</li>
        <li><strong>Activity and transactions</strong> — wallet top-ups and payment references, tickets, rewards, redemptions and orders.</li>
        <li><strong>Technical data</strong> — device and browser type, IP address and basic logs needed to keep the Service secure.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    content: (
      <ul>
        <li>to create and secure your account, including sending one-time sign-in codes;</li>
        <li>to verify payments, credit your wallet and record tickets and rewards;</li>
        <li>to process redemptions and orders and deliver coins to your address;</li>
        <li>to prevent fraud, enforce our terms and meet legal and tax obligations;</li>
        <li>to respond to support requests and send important service updates.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "When we share information",
    content: (
      <>
        <p>We do not sell your personal data. We share it only where needed to run the Service:</p>
        <ul>
          <li>with email and SMS providers that deliver your sign-in codes and notifications;</li>
          <li>with logistics partners, limited to what they need to deliver your parcel;</li>
          <li>with authorities or regulators when the law requires it, or to protect users from fraud.</li>
        </ul>
        <p>Service providers may only use your data to perform services for us.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect your data",
    content: (
      <p>
        Data is sent over encrypted connections. Identity documents are not publicly accessible and can be opened only by you while
        signed in, or by authorised staff for verification. Access to personal data is limited to people who need it for their work.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    content: (
      <p>
        We keep your data for as long as your account is active and afterwards only as long as needed to settle balances, resolve
        disputes and meet legal, tax and anti-fraud record-keeping requirements.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    content: (
      <>
        <p>Subject to applicable law, including India&apos;s Digital Personal Data Protection Act, 2023, you can ask us to:</p>
        <ul>
          <li>access the personal data we hold about you;</li>
          <li>correct or update inaccurate details;</li>
          <li>delete your data once it is no longer required to be kept;</li>
          <li>withdraw consent, where processing is based on consent.</li>
        </ul>
        <p>Contact support to make a request. We may need to verify your identity before acting on it.</p>
      </>
    ),
  },
  {
    id: "storage",
    title: "Cookies and browser storage",
    content: (
      <p>
        We use a secure cookie and your browser&apos;s local storage to keep you signed in, and local storage to remember preferences
        such as light or dark mode. We do not use third-party advertising cookies.
      </p>
    ),
  },
  {
    id: "age",
    title: "Age requirement",
    content: <p>The Service is only for people aged 18 and over. We do not knowingly collect data from anyone younger.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        If we change how we handle your data, we will update this page and the &quot;Last updated&quot; date, and tell you in the app or by
        email about significant changes.
      </p>
    ),
  },
];

const PrivacyPage = () => (
  <PolicyLayout
    title="Privacy Policy"
    description="What we collect, why we need it and the choices you have — written to be read, not skimmed past."
    lastUpdated={LAST_UPDATED}
    readMinutes={4}
    summary={SUMMARY}
    sections={SECTIONS}
  />
);

export default PrivacyPage;
