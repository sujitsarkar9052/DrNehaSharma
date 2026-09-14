import type { Metadata } from "next";
import { RecognitionPage } from "@/components/pages/recognition-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "Recognition & Awards",
  description: "Honors, awards, distinctions, and professional society recognitions conferred on Dr. Neha Sharma.",
};

export default async function Recognition() {
  const data = await getPortfolioData();
  return <RecognitionPage data={data} />;
}
