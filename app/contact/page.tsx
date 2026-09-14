import type { Metadata } from "next";
import { ContactPage } from "@/components/pages/contact-page";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Dr. Neha Sharma for speaking engagements, research collaborations, advisory, and partnerships.",
};

export default async function Contact() {
  const data = await getPortfolioData();
  return <ContactPage data={data} />;
}
