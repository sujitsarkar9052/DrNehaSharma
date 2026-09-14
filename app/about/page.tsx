import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "About",
  description: "Academic journey, background, guiding principles, and institutional affiliations of Dr. Neha Sharma.",
};

export default async function About() {
  const data = await getPortfolioData();
  return <AboutPage data={data} />;
}
