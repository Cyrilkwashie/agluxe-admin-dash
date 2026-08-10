import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy · AGLUXE",
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-foreground">
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="underline-offset-4 hover:underline">
          AGLUXE
        </Link>
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: August 10, 2026</p>

      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>
          AGLUXE (&quot;we&quot;, &quot;us&quot;) operates a jewelry business admin dashboard and
          related customer messaging tools, including WhatsApp conversations.
        </p>
        <p>
          <strong className="text-foreground">Information we process.</strong> Depending
          on how you use the service, we may process account details (name, email),
          business data you enter (products, orders, customers), and WhatsApp message
          content needed to provide support and automation.
        </p>
        <p>
          <strong className="text-foreground">How we use information.</strong> We use
          this information to run the dashboard, respond to customer messages, improve
          reliability, and protect the service from abuse.
        </p>
        <p>
          <strong className="text-foreground">Sharing.</strong> We use infrastructure
          providers such as hosting, database, and messaging platforms to operate the
          product. We do not sell personal information.
        </p>
        <p>
          <strong className="text-foreground">Retention.</strong> We keep information for
          as long as needed to provide the service and meet legal or operational
          requirements.
        </p>
        <p>
          <strong className="text-foreground">Your choices.</strong> Business users can
          request access, correction, or deletion of account-related data by contacting
          us. Customers may also use WhatsApp tools to manage conversation preferences.
        </p>
        <p>
          <strong className="text-foreground">Contact.</strong> For privacy questions,
          contact the AGLUXE account administrator at the email registered with this
          Meta app.
        </p>
      </div>
    </main>
  )
}
