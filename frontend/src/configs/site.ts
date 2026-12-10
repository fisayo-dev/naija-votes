export const siteConfig = {
  name: "NaijaVotes",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  description:
    "A simulation of Nigeria's 2027 general election. Verify with your voter's card, cast one vote per race, and watch results update live.",
  electionDate: "2027-01-16",
  nav: [
    { label: "Elections", href: "/elections" },
    { label: "Vote", href: "/vote" },
    { label: "FAQ", href: "/#faq" },
  ],
} as const;

export const PAGE_SIZE = 20;
