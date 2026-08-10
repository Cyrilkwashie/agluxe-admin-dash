import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Terms of Service · AGLUXE",
}

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-foreground">
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="underline-offset-4 hover:underline">
          AGLUXE
        </Link>
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: August 10, 2026</p>

      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>
          These terms cover use of the AGLUXE admin dashboard and related messaging
          features.
        </p>
        <p>
          You are responsible for the accuracy of business data you enter and for
          complying with WhatsApp and Meta policies when messaging customers.
        </p>
        <p>
          The service is provided as-is for business operations. We may update features
          and these terms as the product evolves.
        </p>
        <p>
          Questions about these terms can be sent to the AGLUXE account administrator
          email registered with this Meta app.
        </p>
      </div>
    </main>
  )
}
