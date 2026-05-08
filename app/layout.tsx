import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScoutFlow — AI-Powered Talent Scouting",
  description:
    "ScoutFlow is a modular hybrid AI recruiter workflow that takes a raw job description and produces a ranked, reasoned shortlist with personalized outreach and interest simulation.",
  keywords: ["AI recruiting", "talent scouting", "candidate shortlist", "recruiter tool"],
  openGraph: {
    title: "ScoutFlow — AI-Powered Talent Scouting",
    description: "Discover, evaluate, and engage top candidates with an AI recruiter workflow.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
