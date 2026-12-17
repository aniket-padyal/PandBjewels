// /privacy: what personal data the website collects, why, who processes it,
// how long it's kept and how to ask for it to be deleted.
// It describes what the code REALLY does (inquiry form, spam limits,
// basket and theme in the browser, admin login). If the website starts
// collecting something new (e.g. analytics, buyer accounts), update this page.
// Written as a starting point, not legal advice: have it checked before launch.
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS, CONTACT_EMAIL } from "@/lib/business-info";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: `How ${BUSINESS.name} collects, uses and protects your personal data.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  const contact = CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );

  return (
    <InfoPage
      title="Privacy policy"
      intro="We only collect what we need to answer your inquiry, and we never sell your data."
      updated={BUSINESS.policiesUpdated}
    >
      <p>
        This policy explains how {BUSINESS.legalName} (&quot;we&quot;), {BUSINESS.city}, {BUSINESS.country},
        handles personal data on this website. It follows India&apos;s Digital Personal Data Protection
        Act, 2023.
      </p>

      <h2>What we collect</h2>
      <h3>When you send an inquiry</h3>
      <ul>
        <li>Your name, company (optional), country, phone number and email address</li>
        <li>Your message (optional), and the designs and quantities in your inquiry basket</li>
        <li>The date and time of the inquiry</li>
      </ul>
      <h3>To stop spam</h3>
      <p>
        We do <strong>not</strong> store your IP address. We turn it into a scrambled code that can&apos;t be
        turned back into the address, and use it only to limit how many inquiries one connection can
        send per hour.
      </p>
      <h3>In your own browser</h3>
      <ul>
        <li>Your inquiry basket and your light / dark mode choice are saved in your browser (local storage), not on our servers. You can delete them by clearing your browser data.</li>
        <li>We don&apos;t use advertising or tracking cookies, and no analytics.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To reply to your inquiry, send quotes and samples, and process your order</li>
        <li>To send you an email confirming that we received your inquiry</li>
        <li>To keep records of our business, as the law requires</li>
        <li>To protect the website from spam and misuse</li>
      </ul>
      <p>
        By sending an inquiry, you agree to us using your details for these purposes. We don&apos;t send
        marketing messages unless you ask for them.
      </p>

      <h2>Who else processes it</h2>
      <p>We don&apos;t sell or rent your data. We use these services to run the website:</p>
      <ul>
        <li><strong>Supabase</strong>: stores the inquiries in a secure database</li>
        <li><strong>Resend</strong>: sends the inquiry emails</li>
        <li><strong>Vercel</strong>: hosts the website</li>
      </ul>
      <p>
        Their servers may be outside India. They only process data on our instructions and protect it
        with industry-standard security.
      </p>

      <h2>How we protect it</h2>
      <p>
        Inquiries can only be seen by our staff after logging in to our admin panel. Connections to the
        website are encrypted (https).
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep inquiries as long as we need them for our business relationship with you and for our
        legal and tax records. After that, we delete them.
      </p>

      <h2>Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>tell you what personal data we hold about you</li>
        <li>correct it, or delete it (unless the law requires us to keep it)</li>
        <li>stop using it (withdraw your consent)</li>
      </ul>
      <p>
        Write to us at {contact}. We reply within 30 days. If you are not satisfied, you can complain to
        the Data Protection Board of India.
      </p>

      <h2>Children</h2>
      <p>This website is for businesses. We don&apos;t knowingly collect data from anyone under 18.</p>

      <h2>Changes</h2>
      <p>
        If we change this policy, we update the date at the top of this page.
      </p>
    </InfoPage>
  );
}
