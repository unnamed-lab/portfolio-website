import Link from "next/link";
import { Section, SectionHeading } from "@/components/layout/section-shell";

export default function BeyondSection(): React.JSX.Element {
  return (
    <Section id="beyond" className="border-b border-rule">
      <SectionHeading index="04" title="Beyond the code" />
      <div className="grid gap-12 md:grid-cols-2 md:gap-16">
        <article>
          <h3 className="font-display text-3xl md:text-4xl">Building two startups</h3>
          <p className="mt-4 max-w-prose leading-relaxed text-muted">
            At <Link className="text-forest underline underline-offset-4" href="/work/strategy-labs">Strategy Labs</Link>, I’m making it easier to test a trading idea against historical prices. At <Link className="text-forest underline underline-offset-4" href="/work/inverge">Inverge</Link>, I’m helping African builders find out who would back an idea and why.
          </p>
        </article>
        <article>
          <h3 className="font-display text-3xl md:text-4xl">Applied research</h3>
          <p className="mt-4 max-w-prose leading-relaxed text-muted">
            Can a model trained in Python serve predictions in Rust and still explain an individual score? My <Link className="text-forest underline underline-offset-4" href="/work/loan-eligibility-system">loan eligibility experiment</Link> explores that question with XGBoost, ONNX and SHAP.
          </p>
        </article>
      </div>
    </Section>
  );
}
