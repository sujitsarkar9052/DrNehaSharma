import type { Metadata } from "next";
import { ResearchPage } from "@/components/pages/research-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "Research & Publications",
  description: "Research publications, bibliography, citations, and editorial work by Dr. Neha Sharma across AI, data science, and healthcare.",
};

export default async function Research() {
  const data = await getPortfolioData();
  return <ResearchPage data={data} />;
}
