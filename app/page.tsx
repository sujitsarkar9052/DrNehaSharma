import { HomePage } from "@/components/pages/home-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export default async function Home() {
  const data = await getPortfolioData();
  return <HomePage data={data} />;
}
