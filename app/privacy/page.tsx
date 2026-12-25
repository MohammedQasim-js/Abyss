import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPageShell from '@/components/legal/LegalPageShell';

export const metadata: Metadata = {
  title: 'Privacy Policy — ABYSS',
  description:
    'How ABYSS handles local guest data, optional account information, AI companion prompts, and third-party services.',
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      description="How ABYSS handles information when you explore the public site, use the observatory, or ask the learning companion a question."
      lastUpdated="December 25, 2026"
    >
      <p>
        ABYSS is an educational astronomy observatory. This policy explains what
        information the public landing page and the observatory application handle,
        why it is used, and the choices you have. You can explore ABYSS without
        creating an account.
      </p>

      <h2>Using ABYSS without an account</h2>
      <p>
        Guest access is local-first. When you use the observatory as a guest,
        information such as your learning progress, bookmarks, quiz history,
        journey resume state, and preferences (for example theme, reduced-motion,
        distance units, or observer name) is stored in your browser&rsquo;s local
        storage on your device.
      </p>
      <ul>
        <li>
          This local data is not sent to our servers as a progress record and is
          not tied to an account.
        </li>
        <li>
          Guest AI companion conversations remain in memory for the current visit
          and are not saved to a cloud chat history.
        </li>
        <li>
          You can remove local data at any time by clearing this site&rsquo;s
          storage in your browser settings.
        </li>
      </ul>

      <h2>Information associated with an optional account</h2>
      <p>
        If cloud sync is enabled for this deployment and you choose to create an
        account, the authentication provider processes your email address and
        password so you can sign in. ABYSS does not receive or store your
        plaintext password.
      </p>
      <p>When you are signed in, your account may store:</p>
      <ul>
        <li>
          <strong>Profile details:</strong> email address, display name, and an
          optional avatar image.
        </li>
        <li>
          <strong>Learning activity:</strong> explored and bookmarked objects,
          completed lessons and journeys, quiz attempts and scores, journey resume
          state, and simulation usage counts.
        </li>
        <li>
          <strong>Preferences:</strong> observer name, theme, reduced-motion
          setting, distance units, citation visibility, and learning difficulty.
        </li>
        <li>
          <strong>Companion history:</strong> chat session titles, messages,
          associated context labels, and whether a reply came from live mode or
          demo mode.
        </li>
      </ul>
      <p>
        This data is used to sync your progress and preferences across devices and
        to let you revisit saved companion sessions. Cloud records are protected
        by row-level security so that an account can access only its own data. If
        you sign in after using ABYSS as a guest, you may be offered the choice to
        merge prior local progress into your account; that merge happens only when
        you confirm it.
      </p>

      <h2>The AI learning companion</h2>
      <p>
        When live AI mode is configured on the server, the message you send is
        processed on our server and sent to our configured third-party AI provider
        together with relevant context for the page or activity you are using
        (such as the object, lesson, journey, lab, or route you are viewing, and
        related scientific context). That provider generates the reply. Please do
        not include sensitive personal information in companion prompts.
      </p>
      <p>
        If no live AI provider is configured, the companion operates in an
        explicit <strong>Demo Mode</strong> with pre-written illustrative replies.
        In Demo Mode, your prompt is not sent to an external AI provider. If you
        are signed in, chat turns — including demo turns — may be saved to your
        account as described above.
      </p>

      <h2>Cookies, local storage, and technical data</h2>
      <ul>
        <li>
          <strong>Authentication:</strong> if you sign in, the authentication
          provider stores session cookies or tokens needed to keep you signed in
          and protect your account.
        </li>
        <li>
          <strong>Local storage:</strong> stores guest progress, preferences, and
          observatory settings in your browser.
        </li>
        <li>
          <strong>Server and hosting logs:</strong> like most web applications,
          the hosting infrastructure may process standard technical information
          such as IP address, browser user agent, requested URL, and timestamps to
          deliver content, prevent abuse, and troubleshoot errors.
        </li>
        <li>
          <strong>No advertising trackers:</strong> ABYSS does not include
          third-party advertising trackers and does not sell personal information.
        </li>
      </ul>

      <h2>Third-party services and data sources</h2>
      <p>
        ABYSS relies on the following categories of providers and public data
        sources to operate:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> — authentication, database storage, and avatar
          storage when accounts and cloud sync are enabled.
        </li>
        <li>
          <strong>OpenRouter</strong> — live AI response generation when an AI
          provider key is configured on the server.
        </li>
        <li>
          <strong>Google Fonts</strong> — web font delivery. Loading fonts from
          Google may share standard request information such as your IP address
          and user agent with Google.
        </li>
        <li>
          <strong>NASA public data and image services</strong> — astronomy data,
          imagery, and reference material. Requests to these services are made
          server-side and are not intended to include your account information.
        </li>
      </ul>
      <p>
        We may also disclose information if required by law or when necessary to
        protect the security, rights, or safety of ABYSS, its operator, or users.
      </p>

      <h2>Retention and your choices</h2>
      <ul>
        <li>
          Guest data remains in your browser until you clear site storage or it is
          overwritten by later activity.
        </li>
        <li>
          Signed-in users can remove saved chat sessions and avatars from within
          the app and can update preferences and profile details in Settings.
        </li>
        <li>
          Account records are kept while your account is active. To request
          deletion of your account or associated cloud data, contact the operator
          of the ABYSS deployment you are using. We may need to verify your
          identity before completing a request.
        </li>
      </ul>

      <h2>Children&rsquo;s privacy</h2>
      <p>
        ABYSS is a general-audience educational resource and is not directed at
        children under 13 (or the minimum age required in your jurisdiction). We
        do not knowingly collect personal information from children. If you
        believe a child has provided personal information through an account,
        contact the deployment operator so it can be reviewed and removed.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as ABYSS evolves. Changes will be posted on this
        page with a revised &ldquo;Last updated&rdquo; date. If a change is
        material, we will take reasonable steps to make it clear within the app.
      </p>

      <h2>Contact</h2>
      <p>
        ABYSS is operated by the team or organization that provides the deployment
        you are using. For privacy questions or data requests, contact that
        operator through the support channel where you accessed ABYSS. See also
        our <Link href="/terms">Terms of Use</Link>.
      </p>
    </LegalPageShell>
  );
}
