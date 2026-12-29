type ProjectLink = { label: string; href: string };
export interface Project {
  title: string;
  slug: string;
  visibility: "public";
  links: ProjectLink[];
  summary: string;
}

export interface CaseStudy extends Project {
  visual: string;
  media: "screen" | "diagram";
  alt: string;
  role?: string;
  status: string;
  stack: string[];
  context: string;
  contribution?: string[];
  decisions: string[];
  delivered?: string[];
  limitations?: string[];
}

const repo = (path: string): ProjectLink => ({
  label: "View repository",
  href: `https://github.com/${path.includes("/") ? path : `unnamed-lab/${path}`}`,
});
const site = (host: string): ProjectLink => ({label: "Visit site", href: `https://${host}`});

export const featuredProjects: CaseStudy[] = [
  {
    title: "Strategy Labs", slug: "strategy-labs", visibility: "public", status: "Current startup",
    media: "screen", visual: "strategy", alt: "Strategy Labs workspace for configuring a historical backtest",
    summary: "A workspace for testing trading rules against historical prices before putting money at risk.",
    stack: ["Python", "FastAPI", "Solana DEX data", "CoinGecko"],
    links: [site("strategy-labs.vercel.app"), repo("solana-strategy-labs")],
    context: "How much of a backtest comes from the strategy, and how much comes from the choice of market data? A token’s reference price and the price on a particular exchange can tell different stories.",
    contribution: ["I’m building Strategy Labs around a short workflow: choose a market, define the rules and inspect the simulation."],
    decisions: ["Distinguish a specific Solana trading pair from a CoinGecko reference series. A reference price doesn’t show what a particular pool could fill.", "Keep data quality visible alongside the result so gaps in the price history are part of the interpretation."],
    delivered: ["The public repository includes the strategy workspace, testing view and an example report."],
    limitations: ["Simulations use historical data. The workspace places no live orders."],
  },
  {
    title: "Inverge", slug: "inverge", visibility: "public", status: "Current startup",
    media: "screen", visual: "inverge", alt: "Inverge homepage introducing campaigns and milestone funding",
    summary: "A place for African builders to test demand for an idea before asking people to fund it.",
    stack: ["Next.js", "Tailwind CSS", "NestJS", "Prisma", "PostgreSQL", "Redis", "BullMQ"],
    links: [site("inverge-web.vercel.app"), {...repo("heraldhq-protocol/inverge-web"),label:"Frontend repository"}, {...repo("heraldhq-protocol/inverge-api"),label:"API repository"}],
    context: "An early backer has two different questions: is there demand for this idea, and what will the team deliver with the money? Inverge brings both questions into the campaign.",
    contribution: ["I’m building the idea validation experience around a structured pitch, questions from creators and early signals of support."],
    decisions: ["Separate supporters from people who indicate an amount they might contribute. Both help estimate demand, but neither has sent money.", "Pair the estimate with comments and surveys so a builder can ask what would change someone’s mind."],
    delivered: ["The current API supports pitches, surveys, comments, pre-pledges and creator insights."],
    limitations: ["Milestone funding and escrow are planned for a later phase."],
  },
  {
    title: "Chatter", slug: "chatter", visibility: "public", role: "Frontend contributor", status: "Product website",
    media: "screen", visual: "chatter", alt: "Chatter’s landing page for conversational commerce",
    summary: "A product site that shows how a customer conversation can turn into a checkout.",
    stack: ["Next.js", "Tailwind CSS", "Framer Motion"], links: [site("www.usechatter.app")],
    context: "A feature list doesn’t explain where a purchase fits into an ongoing conversation. A visitor needs to follow the handoff from a message to a payment.",
    contribution: ["I worked on the public landing page, including the responsive layout and motion around checkout."],
    decisions: ["Use the conversation as the starting point for explaining checkout.", "Keep the order of the interaction legible when the layout collapses to one column."],
    delivered: ["A public marketing page for the communication and checkout product."],
  },
  {
    title: "Herald Protocol", slug: "herald-protocol", visibility: "public", role: "Personal project", status: "Passion project",
    media: "screen", visual: "herald", alt: "Herald’s public introduction to private DeFi notifications",
    summary: "My Solana passion project explores how a Web3 app can send an alert without publishing the recipient’s contact details.",
    stack: ["Solana", "Anchor", "NestJS", "TypeScript"], links: [site("herald-landing-page.vercel.app"), repo("heraldhq-protocol/notification-gateway")],
    context: "On-chain activity is public. The address that receives an alert about that activity should stay private. The interesting part of Herald for me was deciding which component needs access to what.",
    contribution: ["I explored the path from encrypted registration to notification delivery across a Solana program, gateway and developer SDK."],
    decisions: ["Keep encrypted registration data in a registry and handle notification delivery off chain.", "Give the sending application an SDK so it can request delivery without collecting contact details itself."],
    delivered: ["Public code for the registry, notification gateway and TypeScript SDK."],
  },
];

export const secondaryProjects: CaseStudy[] = [
  {
    title: "Loan Eligibility System", slug: "loan-eligibility-system", visibility: "public", role: "Author", status: "Applied research",
    media: "diagram", visual: "loan", alt: "XGBoost exports an ONNX model. Rust runs inference for a NestJS API that returns an eligibility result.",
    summary: "Training a model in Python, running it in Rust and explaining the score behind a loan decision.",
    stack: ["XGBoost", "ONNX", "Rust", "NestJS", "SHAP"], links: [repo("loan-eligibilty-system")],
    context: "I wanted to see whether I could change the language serving a prediction without changing the way the model was trained. The service also needed a way to explain individual scores.",
    contribution: ["I connected an XGBoost training workflow to a Rust inference engine and a NestJS gateway."],
    decisions: ["Export the trained trees to ONNX so the serving process can load a model instead of a Python training environment.", "Use SHAP to examine how individual features move a prediction relative to a baseline."],
    delivered: ["A model export and inference pipeline with an API boundary and feature explanations."],
    limitations: ["This is an engineering experiment. Feature attributions alone cannot establish whether a lending policy is fair."],
  },
  {
    title: "Solguard", slug: "solguard", visibility: "public", role: "Author", status: "Bounty prototype",
    media: "diagram", visual: "solguard", alt: "Solguard checks a leader window, times a Jito bundle and classifies the result before retrying.",
    summary: "A Solana prototype for timing Jito bundles and deciding when a failed submission is worth retrying.",
    stack: ["Solana", "Jito", "Claude"], links: [repo("solguard")],
    context: "A rejected bundle and a missed leader window look similar from the outside. Repeating the same request immediately can miss the next window, too.",
    contribution: ["I explored leader timing, tip pricing and failure classification in a bundle submission prototype."],
    decisions: ["Check the leader window before submission, when there is still time to wait.", "Ask a Claude agent for a retry recommendation in a fixed JSON format. Check it against the retry rules and log the decision so developers can inspect each attempt."],
    delivered: ["A public bounty submission covering the bundle lifecycle."],
  },
  {
    title: "Solana Stablecoin Standard", slug: "solana-stablecoin-standard", visibility: "public", role: "Contributor", status: "Bounty contribution",
    media: "diagram", visual: "stablecoin", alt: "The CLI and dashboard expose token issuance and management backed by a Solana program and Token-2022.",
    summary: "Developer tools for issuing and managing Token-2022 stablecoins through a dashboard and command line.",
    stack: ["Token-2022", "Solana", "TypeScript"], links: [repo("solana-stablecoin-standard")],
    context: "A developer scripting an operation and an operator using a dashboard need to understand the same token rules. The challenge is presenting those rules through very different interfaces.",
    contribution: ["I contributed through a bounty submission. The linked repository is my fork of the toolkit."],
    decisions: ["Provide a command line for repeatable operations and a dashboard for visual inspection.", "Expose program operations to application developers through a TypeScript SDK."],
    delivered: ["The linked fork contains the contribution in the context of the wider toolkit."],
  },
];

export const archiveStudies: CaseStudy[] = [
  {
    title: "FutoNav", slug: "futonav", visibility: "public", role: "Author", status: "Mobile project",
    media: "diagram", visual: "futonav", alt: "Updates sync to a local SQLite cache for campus search and turn-by-turn directions.",
    summary: "Offline campus navigation at the Federal University of Technology, Owerri.",
    stack: ["Expo", "React Native", "SQLite"], links: [repo("futonav")],
    context: "A student can lose signal between looking up a building and arriving at the next turn. A route should survive that walk.",
    contribution: ["I worked on a mobile navigation flow with fuzzy place search, local caching and directions."],
    decisions: ["Read campus data locally so a search doesn’t require a round trip.", "Sync changes when connectivity returns rather than downloading the entire dataset for every update."],
    delivered: ["A public codebase for campus navigation and data management."],
  },
  {
    title: "Trading Analytics Dashboard", slug: "trading-analytics-dashboard", visibility: "public", role: "Author", status: "Analytics project",
    media: "diagram", visual: "trading", alt: "Sample data or wallet history feeds the trade calculator, which supplies the dashboard.",
    summary: "A dashboard for exploring trading history with a wallet or a sample dataset.",
    stack: ["Solana", "TypeScript"], links: [repo("trading-analytics-dashboard")],
    context: "A trader should be able to inspect how the dashboard presents performance before deciding to connect a wallet.",
    contribution: ["I worked on the path from trading history to a set of performance metrics."],
    decisions: ["Offer a demo dataset for exploring the interface without a wallet.", "Keep the trade calculations separate from the charts so individual views use consistent results."],
    delivered: ["The repository includes the dashboard and instructions for running demo mode locally."],
  },
];

export const archiveProjects: Project[] = [
  ...archiveStudies,
  { title: "ARK Platform", slug: "ark-platform", visibility: "public", summary: "Multi-chain stablecoin frontend", links: [repo("ARK-Labzz/stabledotfun-web")] },
];
export const caseStudies = [...featuredProjects, ...secondaryProjects, ...archiveStudies];
export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find(project => project.slug === slug);
}
