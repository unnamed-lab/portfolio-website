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
    summary: "Test a trading rule against historical prices and see which orders the simulation filled, which it refused and how fees changed the result.",
    stack: ["Next.js", "Python", "FastAPI", "Solana DEX data", "CoinGecko"],
    links: [site("strategy-labs.vercel.app"), repo("solana-strategy-labs")],
    context: "Say a trading rule buys whenever the hourly price closes above a threshold. At 10:45 the price crosses it. By 11:00 it’s back below. A backtest that bought at 10:45 just tested a different rule. That’s the kind of detail I want to be able to spot when a result looks promising.",
    contribution: [
      "I connected the market, rules and risk settings in the workspace to a report that breaks the simulation down trade by trade. You can follow a rule you wrote all the way to its entry in the ledger.",
      "I built the comparison around a question I ask when two runs disagree: where did they first diverge? Looking at the orders in sequence helps me tell whether a rule changed the trade or a fee changed the return.",
    ],
    decisions: [
      "The engine evaluates the rule once the price interval, or candle, has closed. In the example above, the brief move at 10:45 never triggers a buy.",
      "I distinguish prices from a specific Solana trading pool from CoinGecko’s reference prices. The reference series shows how an asset moved, but it can’t tell you how much you could have bought in that pool.",
      "One small label matters here. The reference candles don’t include trading volume, so the workspace shows it as unavailable. A zero would tell the trader that nobody traded.",
    ],
    delivered: [
      "The report puts trading costs and individual orders alongside the return. For runs with a recorded replay, you can step back through the simulation and see what the strategy knew when it acted.",
    ],
    limitations: ["Strategy Labs places no live orders. The prices and fees in a simulation depend on the data source and execution assumptions you choose."],
  },
  {
    title: "Inverge", slug: "inverge", visibility: "public", status: "Current startup",
    media: "screen", visual: "inverge", alt: "Inverge homepage introducing campaigns and milestone funding",
    summary: "A place for African builders to test demand for an idea before asking people to fund it.",
    stack: ["Next.js", "Tailwind CSS", "NestJS", "Prisma", "PostgreSQL", "Redis", "BullMQ"],
    links: [site("inverge-web.vercel.app"), {...repo("heraldhq-protocol/inverge-web"),label:"Frontend repository"}, {...repo("heraldhq-protocol/inverge-api"),label:"API repository"}],
    context: "“I’d use this” and “I’d put ₦10,000 towards it” sound encouraging for different reasons. If you’re deciding whether to pay for a first production run, you need to know how many people said each one. You also need to know how much money has actually changed hands.",
    contribution: [
      "I built the feedback flow around a structured pitch. A reader can support the idea, name an amount they might contribute, or explain what’s holding them back in a survey or comment.",
      "I brought those responses together in the creator’s view. For an African founder preparing a first campaign, the useful question might be smaller than “Will this sell?” It might be “Would people still buy it if delivery cost extra?”",
    ],
    decisions: [
      "Inverge records support and pre-pledges separately. A pre-pledge contributes to an estimate of interest. The creator can’t spend it, so it doesn’t belong in a total labelled “funds raised”.",
      "I kept paid promotion out of the demand calculation. A boost can put a pitch in front of more people, but buying one can’t increase the supporter count or feedback score.",
      "I wanted the creator to be able to follow up on a number. If people like a product but hesitate at the price, a survey can ask whether the issue is cost, delivery time or something the pitch left out.",
    ],
    delivered: [
      "The current version covers idea validation. Creators can publish a pitch, collect responses and compare the amounts people say they’d contribute with the concerns they raise in their own words.",
    ],
    limitations: ["The website previews milestone funding. Holding funds in escrow and releasing them as a team delivers each milestone are planned for a later phase."],
  },
  {
    title: "Chatter", slug: "chatter", visibility: "public", role: "Frontend contributor", status: "Product website",
    media: "screen", visual: "chatter", alt: "Chatter’s landing page for conversational commerce",
    summary: "A product site that shows a shop owner how to take an order in the same chat where a customer asked about it.",
    stack: ["Next.js", "Tailwind CSS", "Framer Motion"], links: [site("www.usechatter.app")],
    context: "A shopper asks if the floral dress is still available in medium. The seller says yes. What happens next? That pause is where Chatter’s landing page has to earn a shop owner’s attention. They already know how to reply to a message. They want to see how the customer places an order.",
    contribution: [
      "I contributed to the public site in Next.js and Tailwind CSS. My part was the responsive layout and the motion that connects the conversation to the checkout example.",
      "I treated the exchange about the dress as a short product demonstration. The seller’s reply introduces a product link, and the shopper can see the price and availability while the original question is still in view.",
    ],
    decisions: [
      "I used the order of the messages to guide the animation. The product link makes sense as a reply to a specific question, so the shopper’s message needs to be readable first.",
      "On a phone, a two-column explanation becomes a sequence of things you scroll past. I kept the reply and the product details together so readers don’t have to scroll back to work out which item the seller means.",
      "I used Framer Motion to draw attention to what changes in the conversation. The wording and layout still carry the example for someone who scrolls straight past the animation.",
    ],
    delivered: [
      "The checkout section on the live site shows the whole exchange, down to the ₦8,500 product link. It gives merchants a familiar example to judge before they book a demo.",
    ],
  },
  {
    title: "Herald Protocol", slug: "herald-protocol", visibility: "public", status: "Passion project",
    media: "screen", visual: "herald", alt: "Herald’s public introduction to private DeFi notifications",
    summary: "My Solana passion project explores how a Web3 app can send a wallet holder an alert without collecting their email address.",
    stack: ["Solana", "Anchor", "NestJS", "TypeScript", "BullMQ"],
    links: [
      site("herald-landing-page.vercel.app"),
      { ...repo("heraldhq-protocol/notification-gateway"), label: "Notification gateway" },
      { ...repo("heraldhq-protocol/privacy-registry"), label: "Privacy registry" },
      { ...repo("heraldhq-protocol/herald-sdk-ts"), label: "TypeScript SDK" },
    ],
    context: "If a lending app needs to warn me that my collateral is losing value, it already knows which wallet to contact. I’d like that warning in my inbox. I’d also like to avoid handing every app I use a permanent link between my email address and my public transaction history.",
    contribution: [
      "I took that question into Herald, a personal Web3 project. I worked across the Solana registry, a TypeScript developer kit and a NestJS gateway to follow a single alert from the sender to the recipient.",
      "I paid particular attention to the sender’s side of that exchange. An app should be able to ask whether Herald accepted a notification and what happened to it afterwards, without ever needing the destination address.",
    ],
    decisions: [
      "The sender identifies the wallet. The gateway looks up its encrypted registration and checks whether the recipient opted in before putting the message in a queue.",
      "I separated accepting a request from sending the email. A background worker handles delivery, and the gateway records the outcome. That distinction matters when a mail provider is slow or an address bounces.",
      "A sender might retry after losing its connection just as the gateway accepts a request. A unique request ID lets the gateway recognise the second attempt before it queues another copy of the same warning.",
    ],
    delivered: [
      "The public repositories show both sides of the handoff. The TypeScript kit shows what an app supplies, and the gateway shows where Herald checks consent, resolves the destination and tracks delivery.",
    ],
    limitations: ["Email delivery still requires a readable address. Herald’s design confines decryption to a protected execution environment, but the mail provider still needs the address to deliver the message."],
  },
];

export const secondaryProjects: CaseStudy[] = [
  {
    title: "Loan Eligibility System", slug: "loan-eligibility-system", visibility: "public", role: "Author", status: "Applied research",
    media: "diagram", visual: "loan", alt: "XGBoost exports an ONNX model. Rust runs inference for a NestJS API that returns an eligibility result.",
    summary: "An experiment in running a loan eligibility model in Rust and explaining how each applicant’s details influenced the score.",
    stack: ["Python", "XGBoost", "ONNX", "Rust", "NestJS", "SHAP"], links: [repo("loan-eligibilty-system")],
    context: "Imagine swapping the columns for an applicant’s income and the amount they want to borrow. Both are numbers. A model could accept the request, return a plausible score and give you no reason to suspect the mix-up. When I moved prediction from Python to Rust, I needed both services to agree on exactly what each number meant.",
    contribution: [
      "I trained a decision tree model with XGBoost in Python and exported it to ONNX, a format the Rust service can load. That let me keep the training tools out of the process that scores each application.",
      "I built a NestJS gateway that asks Rust for a prediction and a separate Python service for an explanation. An application calling the API gets both answers in one response.",
    ],
    decisions: [
      "I put the order and encoding of the inputs in one shared file. Each service reads that definition, so the income field occupies the same position in training, prediction and explanation.",
      "I used SHAP to show how each input pushed an individual prediction above or below the model’s usual starting point. That answers a more useful question than a general ranking of the most important inputs across all applicants.",
      "If the explanation service is unavailable, the gateway can still return the prediction. That choice keeps the experiment running, but a lender that requires a reason for every decision would need a stricter policy.",
    ],
    delivered: [
      "The repository includes a sample application and response. You can trace the credit history field from the original request through the shared input definition to the reason returned by the API.",
    ],
    limitations: ["An explanation describes how this model reached a score. It cannot establish whether a lending policy is fair or whether the applicant will repay the loan."],
  },
  {
    title: "Solguard", slug: "solguard", visibility: "public", role: "Author", status: "Bounty prototype",
    media: "diagram", visual: "solguard", alt: "Solguard checks a leader window, times a Jito bundle and classifies the result before retrying.",
    summary: "A Solana developer tool that diagnoses why a group of transactions failed and weighs the cost of trying again.",
    stack: ["Solana", "Jito", "Claude"], links: [repo("solguard")],
    context: "A developer submits a group of Solana transactions through Jito and waits. The bundle never makes it into a block. Should the app offer a bigger tip? If the validator missed its turn to produce a block, the size of the tip might have had nothing to do with it.",
    contribution: [
      "For this bounty, I built Solguard around the decision a developer faces after a failed submission: try again, wait or stop. I connected the validator schedule, current tip prices and the outcome of each attempt.",
      "I exposed that workflow through a developer library and an HTTP API. I also built a terminal view so someone watching a submission can follow the same sequence of events the code sees.",
    ],
    decisions: [
      "If a validator misses its turn, Solguard waits for another validator that can process Jito bundles. Raising the tip wouldn’t have changed the outcome of the missed turn.",
      "A trade can also fail because the price has moved beyond what the trader agreed to pay. In that case, a fresh quote tells the application more than another submission at the old price.",
      "I gave the Claude agent a limited role. It recommends an action in a fixed format. The code checks any proposed tip against the remaining budget and records the recommendation so a developer can review it later.",
    ],
    delivered: [
      "The prototype includes a test that simulates consecutive failures as the tip budget runs down. Its decision log makes it possible to see when the agent recommends waiting or stopping and whether the proposed tip fits the budget.",
    ],
  },
  {
    title: "Solana Stablecoin Standard", slug: "solana-stablecoin-standard", visibility: "public", role: "Contributor", status: "Bounty contribution",
    media: "diagram", visual: "stablecoin", alt: "The CLI and dashboard expose token issuance and management backed by a Solana program and Token-2022.",
    summary: "My contribution to a Solana stablecoin toolkit: a dashboard for inspecting token supply, holder balances and account restrictions.",
    stack: ["Token-2022", "Solana", "TypeScript", "React Query"],
    links: [
      { ...repo("solana-stablecoin-standard"), label: "View my fork" },
      { label: "Dashboard changes", href: "https://github.com/unnamed-lab/solana-stablecoin-standard/commit/16ad68a234d1e63860beda3e86dd8e717ac1a56d" },
      { label: "React Query integration", href: "https://github.com/unnamed-lab/solana-stablecoin-standard/commit/7344ef298e651e4a40373ffd755d10ef15b855ac" },
    ],
    context: "Suppose a token holder asks why a transfer didn’t go through. An operator can look up the balance, but a healthy balance only answers part of the question. They also need to check whether the address has restrictions and what changed recently.",
    contribution: [
      "I contributed to the Solana Stablecoin Standard through a bounty submission. My work on the admin dashboard covered the supply overview, holder records, address checks and audit history.",
      "I added an API endpoint for recent activity and brought those events into the dashboard. That gave operators a place to start investigating a change before opening the full audit log.",
    ],
    decisions: [
      "I separated the current state of an account from its history. The compliance view answers whether an address is restricted now. The audit log helps an operator reconstruct how it got there.",
      "Several screens need the same information. I moved requests for supply, holders and activity into shared React Query hooks so each screen can reuse the same data without maintaining its own copy of the fetching logic.",
      "I kept routine checks accessible in the dashboard alongside the toolkit’s command line. An operator can inspect an address visually, while a developer can script a repeatable task from the terminal.",
    ],
    delivered: [
      "The two linked commits show the work in stages. The first introduces the operator views. The second connects those views to shared queries and adds recent activity to the API and interface.",
    ],
  },
];

export const archiveStudies: CaseStudy[] = [
  {
    title: "FutoNav", slug: "futonav", visibility: "public", role: "Author", status: "Mobile project",
    media: "diagram", visual: "futonav", alt: "Updates sync to a local SQLite cache for campus search and turn-by-turn directions.",
    summary: "An offline campus guide for students at the Federal University of Technology, Owerri. Search by nickname and get walking directions.",
    stack: ["Expo", "React Native", "SQLite", "Fuse.js", "Supabase"], links: [repo("futonav")],
    context: "Someone tells you to meet them at CSC. You’re new to campus, your phone has barely any signal, and you don’t know what those three letters stand for. A map that expects the full name of the department has already lost you before you’ve taken a step.",
    contribution: [
      "I built FutoNav around the two things a student needs on that walk: a way to find a place using the name they heard, and directions that still work when the connection drops.",
      "In the mobile app, I connected a local directory of campus locations to search and routing. I also worked on how the phone picks up changes to the directory when it gets back online.",
    ],
    decisions: [
      "Search runs on the phone. It checks names and tags, so typing “CSC” can bring up the Computer Science Department. Fuse.js also allows for small spelling mistakes.",
      "The app first looks for a recent route in SQLite. If it needs a new one, it asks the routing service. Without a connection, it can reuse an older route or work out a path from a map of campus roads stored on the device.",
      "I rounded the starting coordinates when looking up saved routes. GPS can put you a few metres away from where you were a moment ago, even when you’re standing still. That small drift shouldn’t force another download.",
    ],
    delivered: [
      "The mobile app can search its local directory, give turn-by-turn directions and sync changed locations when the phone reconnects. The repository includes a search test for that three-letter abbreviation.",
    ],
    limitations: ["Offline directions depend on mapped paths. If FutoNav can’t connect two points, it leaves the route unavailable rather than drawing a straight line through a building."],
  },
  {
    title: "Trading Analytics Dashboard", slug: "trading-analytics-dashboard", visibility: "public", role: "Author", status: "Analytics project",
    media: "diagram", visual: "trading", alt: "Sample data or wallet history feeds the trade calculator, which supplies the dashboard.",
    summary: "A Solana trading dashboard that pairs portfolio performance with a journal of the decisions behind individual trades.",
    stack: ["Next.js", "TypeScript", "React Query", "Solana"], links: [repo("trading-analytics-dashboard")],
    context: "A trader can finish the week in profit and still have a question worth investigating: why did the account lose so much value on Wednesday? The weekly total hides that dip. The chart shows when it happened. Neither can tell you what the trader was thinking at the time.",
    contribution: [
      "I built this dashboard for the Deriverse trading analytics bounty. I worked on the calculations behind the portfolio view and a trade journal where a trader can filter the history and attach notes to individual trades.",
      "The journal gives a trader somewhere to record why they opened a position. When they come back to it, they can compare that expectation with what the trade cost them.",
    ],
    decisions: [
      "I kept the calculations outside the chart components. The calculator works on a selection of trades, so a filtered view can report fees and profit for just those trades.",
      "I separated gross profit from what remains after fees and funding payments. A string of small wins can look very different once you account for the cost of each position.",
      "I used drawdown to describe how far the portfolio fell from a previous high. That puts Wednesday’s loss in the context of the whole week, even if the account recovered by Friday.",
    ],
    delivered: [
      "You can run the project locally and choose Demo Mode without connecting a wallet. Pick a dip in the portfolio chart, find the trades from that period in the journal and add a note to one of them.",
    ],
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
