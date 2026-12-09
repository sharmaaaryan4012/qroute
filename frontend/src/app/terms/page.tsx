import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms for using QRoute, a free quantum circuit compiler workbench built by Aaryan Sharma.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <LegalPage title="Terms of Service" updated="9 December 2026">
      <section>
        <h2>What QRoute is</h2>
        <p>
          QRoute is a free demonstration of a quantum circuit compiler, built and run by Aaryan
          Sharma. By using this site you agree to these terms.
        </p>
      </section>
      <section>
        <h2>Modeled results, for illustration</h2>
        <p>
          The three chips are simplified hardware models. QRoute does not connect to real quantum
          computers. Run times and estimated fidelities come from an analytical noise model that
          leaves out effects such as crosstalk and coherent errors, so treat them as a way to
          compare and learn. Do not base research, purchasing or engineering decisions on them. The
          site is provided as is, without warranties of any kind.
        </p>
      </section>
      <section>
        <h2>Use of the site</h2>
        <p>
          You may use the workbench, compile your own circuits and link to the site for personal,
          educational and evaluation purposes. Please do not try to disrupt the compiler server or
          send it automated traffic at a volume that affects other visitors.
        </p>
      </section>
      <section>
        <h2>Ownership</h2>
        <p>
          The design, text and code of QRoute belong to Aaryan Sharma. The source is published on{" "}
          <a href="https://github.com/sharmaaaryan4012/qroute">GitHub</a> to read and learn from.
          Circuits you write stay yours.
        </p>
      </section>
      <section>
        <h2>Liability</h2>
        <p>
          To the extent the law allows, Aaryan Sharma is not liable for any loss arising from use
          of this site.
        </p>
      </section>
      <section>
        <h2>Changes and contact</h2>
        <p>
          These terms may change; the date above shows the latest version. Questions go to{" "}
          <a href="mailto:sharmaaaryan4012@gmail.com">sharmaaaryan4012@gmail.com</a>.
        </p>
      </section>
    </LegalPage>
  );
}
