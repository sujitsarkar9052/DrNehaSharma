import type { Metadata } from "next";
import { SpeakingPage } from "@/components/pages/speaking-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "Speaking & Talks",
  description: "Keynotes, panel discussions, international conference talks, and workshops delivered by Dr. Neha Sharma.",
};

export default async function Speaking() {
  const data = await getPortfolioData();
  return <SpeakingPage data={data} />;
}
