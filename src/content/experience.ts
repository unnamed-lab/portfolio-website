export interface ExperienceEntry {
  title: string;
  organization: string;
  period: string;
  location: string;
  kind: "Employment" | "Education";
  description: string;
}

/**
 * Titles and dates as listed on the previous public portfolio.
 * Self-reported percentage claims from that version were removed;
 * owner confirmation of wording is tracked in docs/portfolio-audit.md.
 */
export const experience: ExperienceEntry[] = [
  {
    title: "Backend Developer",
    organization: "BunchBay",
    period: "May 2025 — March 2026",
    location: "Lagos, Nigeria (Remote)",
    kind: "Employment",
    description:
      "Built backend services for client products with NestJS, TypeORM and Prisma — API design, data modelling and delivery alongside the product team.",
  },
  {
    title: "Frontend Developer",
    organization: "Petit",
    period: "August 2024 — February 2025",
    location: "Budapest, Hungary (Remote)",
    kind: "Employment",
    description:
      "Designed interfaces for the React Native app and Next.js website, working with other React developers to reuse interaction patterns across both platforms.",
  },
  {
    title: "Frontend Developer Intern",
    organization: "Agumwami Enterprise",
    period: "January — March 2024",
    location: "Lagos, Nigeria (Remote)",
    kind: "Employment",
    description:
      "Contributed the user interface for an educational web application and built websites with a small team of React and Laravel developers, working in short agile cycles with daily reporting.",
  },
  {
    title: "Community Manager",
    organization: "Blocksultancy",
    period: "March — October 2023",
    location: "London, United Kingdom (Remote)",
    kind: "Employment",
    description:
      "Managed crypto Telegram communities for three clients, coordinating in-house events and promotions and representing the company in client meetings.",
  },
  {
    title: "BTech, Computer Science",
    organization: "Federal University of Technology, Owerri",
    period: "2022 — 2026",
    location: "Owerri, Nigeria",
    kind: "Education",
    description:
      "A computer science curriculum pairing theoretical foundations with practical software projects — the base for the engineering work above.",
  },
];
