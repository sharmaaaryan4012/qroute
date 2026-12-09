import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How QRoute handles data: no accounts, no tracking cookies, and circuits sent to the compiler server only to be compiled.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="9 December 2026">
      <section>
        <h2>The short version</h2>
        <p>
          QRoute has no accounts, no sign-up forms, no advertising and no analytics or tracking
          cookies. Nothing is kept in your browser&apos;s storage.
        </p>
      </section>
      <section>
        <h2>The circuits you compile</h2>
        <p>
          When you pick a circuit or press Compile circuit, the OpenQASM source is sent to the QRoute
          compiler server, compiled, and the results are sent back to your browser. The server does
          not save circuits or results. Please do not paste anything you consider confidential.
        </p>
      </section>
      <section>
        <h2>Hosting and third parties</h2>
        <p>
          The website is hosted on Vercel and the compiler server on Render. Like any web host, both
          process your IP address and request details to deliver the service and keep it secure,
          and may keep standard request logs. See{" "}
          <a href="https://vercel.com/legal/privacy-policy">Vercel&apos;s privacy policy</a> and{" "}
          <a href="https://render.com/privacy">Render&apos;s privacy policy</a>.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about privacy go to{" "}
          <a href="mailto:sharmaaaryan4012@gmail.com">sharmaaaryan4012@gmail.com</a>.
        </p>
      </section>
    </LegalPage>
  );
}
