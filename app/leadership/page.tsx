import type { Metadata } from "next";
import { LeadershipPage } from "@/components/pages/leadership-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "Leadership",
  description: "Leadership initiatives, conference steering, society governance, and professional advisory roles of Dr. Neha Sharma.",
};

export default async function Leadership() {
  const data = await getPortfolioData();
  return <LeadershipPage data={data} />;
}
