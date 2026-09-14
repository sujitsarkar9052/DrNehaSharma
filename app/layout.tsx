import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPortfolioData } from "@/lib/portfolio/repository";

export const metadata: Metadata = {
  title: {
    default: "Dr. Neha Sharma | AI, Data Science & Research Leadership",
    template: "%s | Dr. Neha Sharma",
  },
  description: "Professional portfolio of Dr. Neha Sharma—AI and data science leader, researcher, educator, editor and community builder.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = await getPortfolioData();
  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter
            statementLead={data.texts.footer_a}
            statementEm={data.texts.footer_em}
            linkedinUrl={data.profile.linkedinUrl}
          />
        </div>
      </body>
    </html>
  );
}
