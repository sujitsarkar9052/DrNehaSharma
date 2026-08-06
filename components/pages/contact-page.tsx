import { ContactForm } from "@/components/contact-form";
import { linkedinUrl } from "@/components/portfolio-data";

const contactDetails = [
  ["Location", "Pune, Maharashtra, India"],
  ["Professional", "Tata Consultancy Services · BRAIN Foundation · Society for Data Science"],
  ["Email", "nvsharma@rediffmail.com"],
] as const;

export function ContactPage() {
  return (
    <div className="page-inner">
      <section className="contact-layout">
        <div>
          <p className="eyebrow">Contact & collaboration</p>
          <h1 className="contact-title">Begin a meaningful <em>conversation.</em></h1>
          <p className="contact-copy">Dr. Neha Sharma welcomes professional enquiries related to speaking, research collaboration, editorial work, academic conferences, faculty development, responsible AI, data science, sustainability and institutional partnerships.</p>
          <dl className="contact-list">
            {contactDetails.map(([label, text]) => <div className="contact-item" key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
            <div className="contact-item"><dt>LinkedIn</dt><dd><a href={linkedinUrl} target="_blank" rel="noreferrer">linkedin.com/in/dr-neha-sharma-2127141b</a></dd></div>
          </dl>
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
