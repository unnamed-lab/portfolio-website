import Link from "next/link";
import { Section, SectionHeading } from "@/components/layout/section-shell";
import ProjectVisual from "@/components/projects/project-visual";
import Reveal from "@/components/motion/reveal";
import { caseStudies } from "@/content/projects";

const NOTES = [
  {
    slug: "strategy-labs",
    question: "Could that trade have happened?",
    reasoning: "A backtest can show a profit on a trade nobody could have made. Take a rule that buys when a candle closes above a threshold. Until that candle closes, the strategy doesn’t know whether it should buy.",
    approach: "I use closed candles for the simulation and keep the price source visible. A CoinGecko reference price tells me how an asset moved. A particular Solana pool tells me about that market. I look at simulated fills, refused orders and fees alongside the return so I can see which assumptions changed the result.",
  },
  {
    slug: "inverge",
    question: "What does a promise to back an idea mean?",
    reasoning: "Someone can like a pitch, say how much they might contribute, or actually send money. If I put those actions behind one funding total, a builder could plan a launch around money they don’t have.",
    approach: "I started with idea validation. Inverge records support and pre-pledges separately and uses them to estimate interest. Surveys and comments let the builder ask what would turn that interest into a commitment. Escrow and milestone payments belong to a later phase.",
  },
  {
    slug: "solguard",
    question: "When is a retry worth the cost?",
    reasoning: "If a bundle misses the window when a validator can accept it, sending the same bundle again immediately can waste another attempt. For my Solguard bounty submission, I wanted a developer to see why a retry made sense.",
    approach: "I check the leader window and tip before submitting through Jito. After a failure, a Claude agent returns a structured retry recommendation. The code checks that response against the retry rules and logs the decision. That leaves a record a developer can inspect when a bundle fails to land.",
  },
  {
    slug: "solana-stablecoin-standard",
    question: "How should the same token operation feel in two tools?",
    reasoning: "A developer issuing tokens from a script wants a repeatable command. An operator at a dashboard needs to see which token they’re about to change. Both need to know what the program will accept.",
    approach: "For this bounty contribution, I looked at the same operation from both sides. The command line makes the inputs explicit, while the dashboard can show the current state before the operator acts. The TypeScript SDK exposes the underlying program operations to applications. My case study links to my contribution fork.",
  },
];

const STACK = [
  ["Web & mobile", "TypeScript, React, Next.js, Tailwind CSS, React Native, Expo"],
  ["APIs & storage", "NestJS, FastAPI, PostgreSQL, Prisma, Redis, BullMQ, SQLite"],
  ["Solana", "Anchor, Token-2022, Jito"],
  ["Model training & inference", "Python, XGBoost, ONNX, Rust, SHAP"],
  ["AI tools I use", "OpenCode, Codex, Antigravity, Claude"],
] as const;

export default function ThinkingSection(): React.JSX.Element {
  return (
    <Section id="thinking" className="border-b border-rule bg-paper-2/50">
      <SectionHeading index="02" title="How I think" intro="I start with a question someone using the product might ask. Then I follow it from the screen to the code that has to answer it." />
      <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h3 className="font-display text-3xl leading-tight md:text-4xl">Does the sender need my email address?</h3>
          <p className="mt-5 max-w-prose leading-relaxed text-muted">Herald Protocol began as a personal Solana project. I wanted a DeFi app to warn me about something happening to my wallet without making my inbox part of my public identity.</p>
          <p className="mt-4 max-w-prose leading-relaxed text-muted">I traced a single notification. The app identifies the wallet through the SDK. The gateway looks up the encrypted registration, queues the request and passes it to a worker for delivery. The app can ask for an alert without keeping a copy of my address.</p>
          <p className="mt-4 max-w-prose leading-relaxed text-muted">That moves responsibility to the gateway. The part I care about most is where the address becomes readable: inside the protected environment that prepares the email.</p>
          <Link className="mt-4 inline-flex min-h-11 items-center text-forest underline underline-offset-4" href="/work/herald-protocol">Read the Herald case study</Link>
        </div>
        <Reveal>
          <ProjectVisual kind="herald" media="diagram" title="Herald notification flow" alt="An app sends a request through the SDK. The gateway uses the registry and delivers the alert off chain." />
        </Reveal>
      </div>
      <div className="mt-10 divide-y divide-rule border-y border-rule">
        {NOTES.map(({ slug, question, reasoning, approach }) => {
          const project = caseStudies.find(study => study.slug === slug);
          if (!project) throw new Error(`Missing case study for ${slug}`);
          return (
            <details key={slug} className="group">
              <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 hover:text-forest md:grid-cols-[minmax(12rem,1fr)_3fr_auto] [&::-webkit-details-marker]:hidden">
                <span className="text-sm font-medium text-forest">{project.title}</span>
                <span className="col-start-1 font-display text-2xl leading-tight md:col-auto md:text-3xl">{question}</span>
                <span aria-hidden className="col-start-2 row-start-1 text-sm text-forest underline underline-offset-4 md:col-start-3">
                  <span className="group-open:hidden">Read</span><span className="hidden group-open:inline">Close</span>
                </span>
              </summary>
              <div className="grid gap-4 pb-7 md:grid-cols-[minmax(12rem,1fr)_3fr] md:gap-6">
                <p className="text-sm leading-relaxed text-muted">{project.status}</p>
                <div className="max-w-[65ch] leading-relaxed">
                  <p>{reasoning}</p>
                  <p className="mt-3">{approach}</p>
                  <Link className="mt-3 inline-flex min-h-11 items-center text-forest underline underline-offset-4" href={`/work/${slug}`}>Explore {project.title}</Link>
                </div>
              </div>
            </details>
          );
        })}
      </div>
      <div id="stack" className="mt-16 grid scroll-mt-24 gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h3 className="font-display text-4xl md:text-5xl">Stack &amp; AI tools</h3>
        <dl className="divide-y divide-rule">
          {STACK.map(([label, tools]) => (
            <div key={label} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-medium">{label}</dt>
              <dd className="leading-relaxed text-muted">{tools}</dd>
            </div>
          ))}
          <div className="grid gap-1 pt-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
            <dt className="font-medium">AI in my projects</dt>
            <dd className="leading-relaxed text-muted">
              <p>In <Link href="/work/solguard" className="text-forest underline underline-offset-4">Solguard</Link>, Claude recommends whether to retry a failed bundle. In <Link href="/work/inverge" className="text-forest underline underline-offset-4">Inverge</Link>, Claude is an optional provider for scoring the quality of a pitch.</p>
            </dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}
