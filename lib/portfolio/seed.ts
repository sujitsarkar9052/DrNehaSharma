// Canonical portfolio content snapshot.
//
// This is the ONE-TIME migration source: it mirrors the hardcoded content the
// site launched with. It serves two purposes:
//   1. Fallback content when the JSON database file does not exist yet.
//   2. Input for `npm run cms:seed`, which materializes `data/portfolio.json`.
//
// It is a static snapshot — it NEVER grows when the owner adds content.
// New content lives in data/portfolio.json, not here.
import type { PortfolioStatus } from "./types";

export interface SeedBlock {
  section: string;
  kicker?: string;
  title?: string;
  body?: string;
  imageUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
  tags?: string[];
  accent?: string;
}

export interface SeedPublication {
  category: string;
  citation: string;
  url: string;
  year?: number;
  isFeatured?: boolean;
  featureKicker?: string;
  featureBlurb?: string;
}

export const seedPortfolio = {
  slug: "drnehasharma",
  subdomain: "drnehasharma",
  displayName: "Dr. Neha Sharma",
  status: "published" as PortfolioStatus,
};

export const seedProfile = {
  fullName: "Dr. Neha Sharma",
  headline: "AI, Data Science & Research Leadership",
  biography:
    "Dr. Neha Sharma is an AI and data-science professional, researcher, educator, editor and community builder whose work connects industry, higher education, sustainability and societally useful technology.",
  profileImageUrl: "/Images/Main.png",
  bannerImageUrl: "",
  email: "nvsharma@rediffmail.com",
  location: "Pune, Maharashtra, India",
  websiteUrl: "https://www.drnehasharma.in",
  linkedinUrl: "https://www.linkedin.com/in/dr-neha-sharma-2127141b/",
  orcidId: "0000-0002-1976-7602",
  orcidUrl: "https://orcid.org/0000-0002-1976-7602",
  acmSpeakerUrl: "https://speakers.acm.org/speakers/sharma_13085",
  icdmaiUrl: "https://www.icdmai.org",
  brainUrl: "https://brainallianz.org/",
};

export const seedTexts: Record<string, string> = {
  hero_eyebrow: "Researcher · Educator · Editor",
  hero_title_a: "Artificial",
  hero_title_highlight: "Intelligence",
  hero_title_b: "&",
  hero_title_em: "Data Science",
  hero_intro:
    "I explore how artificial intelligence can advance higher education, strengthen research integrity, and promote sustainability. As a consultant at Tata Consultancy Services, I bridge academic research and industry practice.",
  mantra_eyebrow: "A guiding thought",
  mantra_a:
    "Research becomes meaningful when it moves beyond publication and creates ",
  mantra_em: "practical value.",
  mission_a: "Advance artificial intelligence as a force for ",
  mission_em: "inclusive and sustainable progress.",
  footer_a:
    "The future of artificial intelligence must be intelligent, inclusive and ",
  footer_em: "human-centred.",
  research_summary:
    "Selected verified work includes research on generative AI in Indian higher education, research integrity, sustainability and edited volumes in analytics and emerging AI.",
  interests_body:
    "Her areas of work include artificial intelligence, machine learning, data science, analytics, open data, data products, network analytics, blockchain, sustainability, climate action, research integrity and academic–industry integration.",
  philosophy_quote:
    "Research should ask not only “Can this be built?” but also “Who benefits, what changes and how responsibly can it be used?”",
  speaking_summary:
    "Dr. Sharma’s sessions combine technical knowledge, practical examples and accessible explanations for students, researchers, educators, professionals and institutional leaders.",
  engagement_body:
    "Documented international activity includes a webinar on “Journey from Data to Data Product” for the University of Technology and Applied Sciences, Oman; practice-oriented knowledge sharing connected with DHBW Heidenheim, Germany; and conference leadership for BRAINCON 2026 in Singapore.",
  recognition_summary:
    "Selected publicly documented honours and professional designations from ACM, IEEE, Springer biographies and conference materials.",
  leadership_summary:
    "Her leadership work has focused on professional communities, conferences, peer-reviewed publishing, technical education and responsible AI initiatives.",
  contact_title_a: "Begin a meaningful ",
  contact_title_em: "conversation.",
  contact_copy:
    "Dr. Neha Sharma welcomes professional enquiries related to speaking, research collaboration, editorial work, academic conferences, faculty development, responsible AI, data science, sustainability and institutional partnerships.",
  education_body:
    "Dr. Sharma previously served as Director of Zeal Education Society’s Zeal Institute of Business Administration, Computer Application and Research (ZIBACAR), Pune. Her work has consistently connected technology education with institutional development and real-world needs. She has been a Visiting Professor at The Duale Hochschule Baden-Württemberg Heidenheim, Germany since July 2018.",
  conference_body_a:
    "Dr. Sharma is credited with conceptualising ICDMAI, the flagship conference of the Society for Data Science. She served as Organising Chair for ICDMAI 2018 and Technical Programme Chair for ICDMAI 2023. The series has hosted participants from more than 20 countries and features collaborations with IBM, Springer, IIT-Guwahati, NIT-Durgapur, DIAT-Pune, IISER-Kolkata, NIELIT, the University of Arad (Romania), and the Naval Chief of India.",
  conference_body_b:
    "She led BRAINCON 2026 at S P Jain School of Global Management, Singapore, themed “Frugal, Sovereign, Societal Scale AI and Agentic AI”, and is listed as General Chair for BRAINCON 2027.",
  perspective_quote:
    "Leadership is measured by the people, institutions and opportunities we help build.",
  tags_education: [
    "PhD · Computer Science",
    "IIT (ISM) Dhanbad",
    "Former Director · ZIBACAR",
    "Visiting Professor · DHBW Germany",
    "Student mentoring",
  ].join("\n"),
  tags_interests: [
    "Responsible AI",
    "Generative AI",
    "Higher education",
    "Research integrity",
    "Open data",
    "Data products",
    "Network analytics",
    "Blockchain",
    "Sustainability",
    "Net-zero pathways",
  ].join("\n"),
  tags_engagement: [
    "Keynotes",
    "Academic conferences",
    "Faculty development",
    "Research workshops",
    "Student mentoring",
    "Panel discussions",
  ].join("\n"),
  tags_designations: [
    "ACM Distinguished Speaker",
    "Senior IEEE Member",
    "Fellow · FSASS",
    "President · BRAIN Foundation",
    "Ex Founder Secretary · S4DS",
    "Managing Editor · Transactions in AI & NextGen",
    "General Chair · BRAINCON 2026 & 2027",
    "Secretary · IEEE Pune Section 2021–2022",
    "Life Member · IWSA",
    "Life Member · CSI",
  ].join("\n"),
};

export const seedBlocks: SeedBlock[] = [
  // ---- Home: about paragraphs (ordered) ----
  {
    section: "home_about_para",
    body: "Dr. Neha Sharma is a distinguished AI and Data Science crusader, passionately driving its application to achieve sustainable goals, address societal, governmental and business challenges, and promote the adoption of open data ecosystems.",
  },
  {
    section: "home_about_para",
    body: "With over 26 years of rich experience across academia and industry, she currently works with Tata Consultancy Services and is the Founder President of Bharat Research in AI and NextGen (BRAIN). She also serves as AI Advisor to SatyaBodhi.AI.",
  },
  {
    section: "home_about_para",
    body: "Earlier, she held leadership roles in academia, including serving as Director of a premier institute in Pune offering postgraduate programs such as MCA and MBA, where she successfully bridged the gap between education and industry. An alumna of the College of Engineering and Technology, Bhubaneswar, she earned her PhD in Data Mining for Oral Cancer Detection and Prevention from the Indian Institute of Technology (ISM) Dhanbad.",
  },
  {
    section: "home_about_para",
    body: "Dr. Sharma is a Senior IEEE Member, ACM Distinguished Speaker, and has contributed as Secretary of IEEE Pune Section (2021–2022). Her work has been recognised with honours including the Best PhD Thesis Award, Best Paper Presenter Award at the national level, and the Golden Book Award 2023 for her book “Towards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways.”",
  },
  {
    section: "home_about_para",
    body: "Widely respected in IT and academic circles, she is known for her strategic vision, professional expertise and thought leadership — aligning education with industry needs and steering countless students toward successful careers.",
  },
  // ---- Home: verified profile links (ordered) ----
  { section: "verified_link", title: "BRAIN", linkUrl: "https://brainallianz.org/" },
  { section: "verified_link", title: "IEEE TEMS Pune", linkUrl: "https://ieeesystemscouncil.org/chapter/pune-section-joint-chapter" },
  {
    section: "verified_link",
    title: "LinkedIn",
    linkUrl: "https://www.linkedin.com/in/dr-neha-sharma-2127141b/",
  },
  {
    section: "verified_link",
    title: "ACM Speaker",
    linkUrl: "https://speakers.acm.org/speakers/sharma_13085",
  },
  { section: "verified_link", title: "ORCID", linkUrl: "https://orcid.org/0000-0002-1976-7602" },
  { section: "verified_link", title: "TCS", linkUrl: "https://www.tcs.com/" },
  { section: "verified_link", title: "DHBW Heidenheim", linkUrl: "https://www.heidenheim.dhbw.de/" },
  { section: "verified_link", title: "CSI", linkUrl: "https://www.csi-india.org/" },
  { section: "verified_link", title: "IWSA", linkUrl: "https://iwsa.net/" },
  // ---- Home: contribution cards (ordered) ----
  {
    section: "contribution",
    kicker: "Institution building",
    title: "Building research communities that connect ideas with action.",
    body: "Leadership across BRAIN Foundation, the Society for Data Science, IEEE, ACM, ICDMAI and BRAINCON.",
    linkUrl: "/leadership",
    accent: "dark wide",
  },
  {
    section: "contribution",
    kicker: "Research & editorial work",
    title: "From data to meaningful knowledge.",
    body: "Work spanning generative AI, higher education, research integrity, data products and sustainability.",
    linkUrl: "/research",
    accent: "yellow narrow",
  },
  {
    section: "contribution",
    kicker: "Knowledge sharing",
    title: "Making complex technology understandable.",
    body: "ACM Distinguished Speaker lectures, international webinars, workshops and invited sessions.",
    linkUrl: "/speaking",
    accent: "blue narrow",
  },
  {
    section: "contribution",
    kicker: "Professional journey",
    title: "26 years across industry, academia and research leadership.",
    body: "A career shaped by education, mentoring, analytics, community development and responsible AI adoption.",
    linkUrl: "/recognition",
    accent: "wide",
  },
  // ---- About: guiding principles ----
  {
    section: "principle",
    title: "Purpose",
    body: "Technology should address meaningful problems and create measurable institutional or societal value.",
  },
  {
    section: "principle",
    title: "Participation",
    body: "Innovation grows through collaboration among researchers, educators, students, industries and communities.",
  },
  {
    section: "principle",
    title: "Responsibility",
    body: "Artificial intelligence must be transparent, accountable, inclusive and mindful of human consequences.",
  },
  {
    section: "principle",
    title: "Impact",
    body: "Research should travel from ideas and publications to useful implementation and sustainable outcomes.",
  },
  // ---- About: professional memberships ----
  {
    section: "membership",
    title: "ACM",
    body: "Association for Computing Machinery, Membership No. 9900596 since 2015. ACM Distinguished Speaker.",
  },
  {
    section: "membership",
    title: "IEEE",
    body: "Institute of Electrical and Electronics Engineers, Membership No. 91280666 since 2011. Senior Member.",
  },
  {
    section: "membership",
    title: "CSI",
    body: "Computer Society of India, Membership No. N1045928 since 2009. CSI Life Member: I1504186.",
  },
  {
    section: "membership",
    title: "IWSA",
    body: "Life Member of Indian Women Scientists’ Association since 2 July 2024.",
  },
  {
    section: "membership",
    title: "FSASS",
    body: "Fellow of Scholars Academic and Scientific Society (FSASS since 27 May 2019). Life Membership No. SAS/FSASS-81.",
  },
  {
    section: "membership",
    title: "S4DS",
    body: "Ex Founder Secretary of the Society for Data Science (not-for-profit professional society, founded 2018).",
  },
  // ---- About: institution affiliations (ordered) ----
  {
    section: "affiliation",
    title: "Bharat Research in AI and NextGen",
    imageUrl: "/Logos/brain-official.png",
    accent: "#E8760A",
  },
  {
    section: "affiliation",
    title: "The Duale Hochschule Baden-Württemberg Heidenheim, Germany",
    imageUrl: "/Logos/dhbw-heidenheim-official.png",
    accent: "#E2001A",
  },
  {
    section: "affiliation",
    title: "IEEE - Institute of Electrical and Electronics Engineers",
    imageUrl: "/Logos/ieee.jpg",
    accent: "#00629B",
  },
  {
    section: "affiliation",
    title: "ACM - Association for Computing Machinery",
    imageUrl: "/Logos/acm.jpg",
    accent: "#008AC0",
  },
  {
    section: "affiliation",
    title: "CSI - Computer Society of India",
    imageUrl: "/Logos/csi.jpg",
    accent: "#E76F00",
  },
  {
    section: "affiliation",
    title: "Indian Women Scientists’ Association",
    imageUrl: "/Logos/indian-women-scientists-association.jpg",
    accent: "#1B3A8F",
  },
  {
    section: "affiliation",
    title: "Scholars Academic and Scientific Society",
    imageUrl: "/Logos/scholars-academic-scientific-society.jpg",
    accent: "#2B6CB0",
  },
  // ---- About: biography copy (first 3 render left, rest right) ----
  {
    section: "about_copy",
    body: "Dr. Neha Sharma is a Pune-based artificial intelligence and data-science professional associated with Tata Consultancy Services as Consultant, and Founder President of BRAIN Foundation.",
  },
  {
    section: "about_copy",
    body: "Her professional journey spans 26 years across industry, academic leadership, research, student mentoring, data science and AI adoption, starting as a Software Engineer at Tata Refractories Ltd. in 1999.",
  },
  {
    section: "about_copy",
    body: "She holds a PhD in Computer Science from the Indian Institute of Technology (Indian School of Mines), Dhanbad, an MCA from College of Engineering & Technology, Bhubaneswar (79%, 1999), and a B.Sc. from Sambalpur University (78.6%, 1996).",
  },
  {
    section: "about_copy",
    body: "She serves as Founder President of BRAIN Foundation, Ex Founder Secretary of the Society for Data Science, Managing Editor of Transactions in AI & NextGen, ACM Distinguished Speaker and Senior IEEE Member.",
  },
  {
    section: "about_copy",
    body: "Her work promotes ethical, inclusive, sovereign, frugal and human-centred AI, with attention to education, sustainability, public value and academic collaboration. She is a Visiting Professor at The Duale Hochschule Baden-Württemberg Heidenheim, Germany.",
  },
  // ---- Leadership: stats ----
  {
    section: "stat",
    title: "26",
    body: "Years of experience across industry, academia, research and professional leadership.",
  },
  {
    section: "stat",
    title: "9",
    body: "ICDMAI editions organised since 2017, growing from 8 countries to 20+.",
  },
  {
    section: "stat",
    title: "2",
    body: "Consecutive years as Secretary of IEEE Pune Section (2021–2022).",
  },
  {
    section: "stat",
    title: "Global",
    body: "Engagement through conferences, lectures and professional communities across India, Germany, Malaysia, Czech Republic, Singapore and Oman.",
  },
  // ---- Leadership: roles ----
  {
    section: "leadership_role",
    title: "BRAIN Foundation",
    body: "As Founder President of BRAIN Foundation (Bharat Research in AI and NextGen Foundations), Dr. Sharma leads initiatives in responsible, frugal, sovereign, inclusive and societally useful artificial intelligence. She is Managing Editor of the Foundation’s peer-reviewed journal Transactions in AI & NextGen, and served as General Chair for BRAINCON 2026 (Singapore) and is listed as General Chair for BRAINCON 2027.",
    tags: [
      "Founder President",
      "Managing Editor · Transactions in AI & NextGen",
      "BRAINCON 2026 & 2027",
    ],
  },
  {
    section: "leadership_role",
    title: "Society for Data Science",
    body: "As Ex Founder Secretary of the Society for Data Science (S4DS), she built a professional platform for data-science research, education, innovation and collaboration. The Society is the organising body behind the ICDMAI conference series, which has grown from a national event to one attracting participants from more than 20 countries and partnerships with IBM, Springer, IITs, NITs and defence institutions.",
    tags: ["Ex Founder Secretary", "ICDMAI ecosystem", "Community development"],
  },
  {
    section: "leadership_role",
    title: "IEEE",
    body: "Dr. Sharma is a Senior IEEE Member. She served as Secretary of IEEE Pune Section in 2021 and 2022, and was identified as Immediate Past Secretary in 2023. She has been active in the IEEE education, joint technical chapter and humanitarian activities, and received the IEEE R10 Outstanding Volunteer Award in 2022.",
    tags: ["Senior Member", "Secretary 2021–2022", "IEEE R10 Outstanding Volunteer 2022"],
  },
  {
    section: "leadership_role",
    title: "ACM",
    body: "As an ACM Distinguished Speaker, she delivers accessible lectures on data science, data products, network analytics, blockchain and open data for sustainable communities. Her profile is publicly listed on the ACM Speaker Directory.",
    tags: ["Distinguished Speaker", "Technical communication", "International audiences"],
  },
  {
    section: "leadership_role",
    title: "Transactions in AI & NextGen",
    body: "As Managing Editor of BRAIN Foundation’s peer-reviewed journal, she contributes to research quality, editorial development and opportunities for emerging scholars working in artificial intelligence and next-generation technologies.",
    tags: ["Managing Editor", "Peer-reviewed research", "Emerging technologies"],
  },
  {
    section: "leadership_role",
    title: "Bureau of Indian Standards (BIS)",
    body: "Member of the Data Panel for Software and Systems Engineering under LITD 14 (Bureau of Indian Standards), contributing to Indian Standard IS 18838:2024 — Information Technology: Adequacy of Organizational Data Governance and Management Practices.",
    tags: ["BIS LITD 14", "IS 18838:2024", "Data governance standards"],
  },
  {
    section: "leadership_role",
    title: "IEEE SA P3493.1",
    body: "Member of the IEEE SA P3493.1 Working Group on Secure, Compliant, Coordinated, and Inclusive Healthcare Data Recycling.",
    tags: ["IEEE Standards Association", "Healthcare data", "Working group"],
  },
  {
    section: "leadership_role",
    title: "NASSCOM",
    body: "Member of the NASSCOM team that evaluated Open Data at data.gov.in.",
    tags: ["NASSCOM", "Open data", "Government data initiative"],
  },
  // ---- Leadership: advisory roles ----
  {
    section: "advisory_role",
    title: "Pimpri Chinchwad University, Pune",
    body: "Member of Advisory Board",
  },
  {
    section: "advisory_role",
    title: "Symbiosis Skills and Professional University, Pune",
    body: "Member of Board of Studies — School of Data Science",
  },
  {
    section: "advisory_role",
    title: "Nirma University, Ahmedabad",
    body: "Member of Research Advisory Committee",
  },
  {
    section: "advisory_role",
    title: "Pimpri Chinchwad College of Engineering, Pune",
    body: "Industry Mentor — AI-ML Special Interest Group",
  },
  {
    section: "advisory_role",
    title: "Delhi Entrepreneurship Skills University (DESU)",
    body: "Advisory Member",
  },
  {
    section: "advisory_role",
    title: "MIT-World Peace University, Pune",
    body: "Academic Mentor — RISE Initiative, PG Program in Data Science",
  },
  {
    section: "advisory_role",
    title: "Noida Institute of Engineering and Technology, Greater Noida",
    body: "Board of Studies Member — Information Technology",
  },
  {
    section: "advisory_role",
    title: "Vishwakarma Institute of Information Technology, Pune",
    body: "Board of Studies Member — Data Science",
  },
  {
    section: "advisory_role",
    title: "Sharnbasva University, Gulbarga, Karnataka",
    body: "Board of Studies Member — Artificial Intelligence and Machine Learning",
  },
  {
    section: "advisory_role",
    title: "RubiVersity (Rubiscape / Inteliment Technologies)",
    body: "Advisory Board Member — EdTech product division",
  },
  {
    section: "advisory_role",
    title: "Vidyavardhaka College of Engineering, Mysuru",
    body: "External Advisor — Blockchain Community, Dept. of CSE",
  },
  // ---- Speaking: talks ----
  {
    section: "talk",
    kicker: "ACM lecture 01",
    title: "Demystifying Data Science",
    body: "An accessible introduction to the foundations, applications and growing influence of data science.",
  },
  {
    section: "talk",
    kicker: "ACM lecture 02",
    title: "Journey from Data to Data Product",
    body: "How raw data becomes useful intelligence, services and products that create organisational value.",
  },
  {
    section: "talk",
    kicker: "ACM lecture 03",
    title: "Network Analytics",
    body: "Understanding relationships, structures and influence within complex networks.",
  },
  {
    section: "talk",
    kicker: "ACM lecture 04",
    title: "Unchain the Block Chain",
    body: "A practical introduction to blockchain, distributed ledgers, opportunities and limitations.",
  },
  {
    section: "talk",
    kicker: "ACM lecture 05",
    title: "Use of Open Data for Sustainable Community",
    body: "How public data can support governance, sustainability and evidence-based community development.",
  },
  {
    section: "talk",
    kicker: "Sustainability session",
    title: "Data Science for Net-Zero Pathways",
    body: "Using AI, machine learning and open data for climate mitigation, energy efficiency and long-term sustainability planning.",
  },
  // ---- Recognition: awards ----
  {
    section: "award",
    kicker: "2023",
    title: "Women Scientist of the Year 2023",
    body: "Felicitation by Shri Mahalakshmi Mandir Trust, Pune, recognising outstanding contribution to science and technology.",
  },
  {
    section: "award",
    kicker: "2023",
    title: "Golden Book Awards",
    body: "Recognised for the book “Towards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways” by Wings Publication International.",
  },
  {
    section: "award",
    kicker: "2022",
    title: "IEEE R10 Outstanding Volunteer Award",
    body: "Awarded by IEEE Region 10 for exceptional volunteer contributions to the professional community.",
  },
  {
    section: "award",
    kicker: "2021–2022",
    title: "GHR Award for Volunteering & Special Efforts",
    body: "Recognised for volunteering and special efforts at the IEEE Pune Section.",
  },
  {
    section: "award",
    kicker: "2021",
    title: "Research Excellence in Industry Category",
    body: "IEI BLC-FCRIT Excellence Award by Fr. C. Rodrigues Institute of Technology, Vashi, during ICNTE 2021.",
  },
  {
    section: "award",
    kicker: "2019",
    title: "SAS Best Women Entrepreneurship Award",
    body: "Awarded by Scholar Academic and Scientific Society on 9th June 2019.",
  },
  {
    section: "award",
    kicker: "2018",
    title: "Indo Global Excellence Award",
    body: "For contribution in the field of Data Mining and Analytics by Indo Global Chamber of Commerce, Industries and Agriculture (IGCCIA), 22nd February 2018.",
  },
  {
    section: "award",
    kicker: "2017–2018",
    title: "Best Paper Presenter Award",
    body: "At the Annual National Convention of the Computer Society of India: CSI-2017, held in Kolkata, January 2018.",
  },
  {
    section: "award",
    kicker: "2016–2017",
    title: "Best PhD Thesis Award",
    body: "At the 51st Annual Convention of the Computer Society of India: CSI-2016, Coimbatore, January 2017.",
  },
  {
    section: "award",
    kicker: "2014–2015",
    title: "Best Paper Presenter Award",
    body: "At the 50th Golden Jubilee Annual Convention of the Computer Society of India: CSI-2015, Delhi, December 2015.",
  },
  {
    section: "award",
    kicker: "2013–2014",
    title: "Best Accredited CSI Student Branch Award",
    body: "Awarded by the Computer Society of India for the year 2013–2014.",
  },
  {
    section: "award",
    kicker: "2013–2014",
    title: "Longest Continuous Student Branch Counselor Award",
    body: "Awarded by the Computer Society of India for continuous service as student branch counselor.",
  },
  {
    section: "award",
    kicker: "2014",
    title: "Best College Award",
    body: "Awarded by the University of Pune in 2014.",
  },
  {
    section: "award",
    kicker: "2013",
    title: "Most Promising Institute for Computer Application",
    body: "With Excellent Industry Interface & Infrastructure in Central India, awarded by TIME RESEARCH in 2013.",
  },
  {
    section: "award",
    kicker: "Certification",
    title: "Dell Certification – Associate",
    body: "Data Science and Big Data Analytics v2 Exam.",
  },
  // ---- Contact: details ----
  { section: "contact_detail", title: "Location", body: "Pune, Maharashtra, India" },
  {
    section: "contact_detail",
    title: "Professional",
    body: "Tata Consultancy Services · BRAIN Foundation · Society for Data Science",
  },
  { section: "contact_detail", title: "Email", body: "nvsharma@rediffmail.com" },
];

export const seedPublications: SeedPublication[] = [
  // ---- Featured publication cards ----
  {
    category: "Featured",
    citation: "Frugal, Strategic, Societal Scale and Agentic AI, Volume 1",
    url: "",
    year: 2026,
    isFeatured: true,
    featureKicker: "Forthcoming edited volume · Springer · 2026",
    featureBlurb:
      "Edited with Seema Purohit, Mrityunjoy Panday and Rachna Sable. The volume explores artificial intelligence that is affordable, strategic, scalable and socially relevant, including the growing role of agentic systems.",
  },
  {
    category: "Featured",
    citation:
      "Impact of Generative Artificial Intelligence Systems on Higher Education in India: A Delphi Study",
    url: "https://doi.org/10.1007/s42979-025-04449-5",
    year: 2025,
    isFeatured: true,
    featureKicker: "Peer-reviewed research · 2025",
    featureBlurb:
      "A study examining expert perspectives on the opportunities, challenges and institutional implications of generative AI in Indian higher education. SN Computer Science 6, 910.",
  },
  {
    category: "Featured",
    citation: "Enhancing Research Integrity Through Academic Libraries",
    url: "https://doi.org/10.1080/0194262X.2025.2502407",
    year: 2025,
    isFeatured: true,
    featureKicker: "Peer-reviewed research · 2025",
    featureBlurb:
      "Research examining how academic libraries can strengthen responsible scholarly practices, credible knowledge access and institutional research integrity. Science & Technology Libraries, Taylor and Francis.",
  },
  {
    category: "Featured",
    citation: "Data Management, Analytics and Innovation",
    url: "https://doi.org/10.1007/978-981-97-3242-5",
    year: 2024,
    isFeatured: true,
    featureKicker: "Edited proceedings",
    featureBlurb:
      "Proceedings associated with ICDMAI, including the 2018 volume and publicly indexed editorial associations across later conference editions.",
  },
  {
    category: "Featured",
    citation: "World of Business with Data and Analytics",
    url: "https://doi.org/10.1007/978-981-19-5689-8",
    year: 2022,
    isFeatured: true,
    featureKicker: "Co-edited book",
    featureBlurb:
      "Co-edited with Mandar Bhatavdekar, the book explores how data and analytics influence strategy, operations, decision-making and innovation.",
  },
  // ---- Books & edited volumes ----
  {
    category: "Books & edited volumes",
    citation:
      'N. Sharma and Upasani N., "Analysis and Design of Industrial Projects", ISBN: 978-81-921768-5-7, June 2011.',
    url: "https://scholar.google.com/scholar?q=Analysis+and+Design+of+Industrial+Projects+Sharma",
  },
  {
    category: "Books & edited volumes",
    citation:
      'N. Sharma and N. Upasani, "Core Concepts of Computer Application", ISBN: 978-81-921768-1-9, June 2012.',
    url: "https://scholar.google.com/scholar?q=Core+Concepts+of+Computer+Application+Sharma+Upasani",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Chakrabarti, Sharma, Balas (eds) (2016), Advances in Computing Applications, ISBN 978-981-10-2629-4, ISBN 978-981-10-2630-0 (e-book), DOI 10.1007/978-981-10-2630-0, Springer Nature.",
    url: "https://doi.org/10.1007/978-981-10-2630-0",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Balas V., Sharma N., Chakrabarti A. (eds) (2019) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2018. Advances in Intelligent Systems and Computing, Vol 1, Series Vol 808. Springer Nature, Singapore. DOI: 10.1007/978-981-13-1402-5",
    url: "https://doi.org/10.1007/978-981-13-1402-5",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Balas V., Sharma N., Chakrabarti A. (eds) (2019) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2018. Advances in Intelligent Systems and Computing, Vol 2, Series Vol 839. Springer Nature, Singapore. DOI: 10.1007/978-981-13-1274-8",
    url: "https://doi.org/10.1007/978-981-13-1274-8",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma N., Chakrabarti A., Balas V. (eds) (2020) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2019. Advances in Intelligent Systems and Computing, Vol 1, Series Vol 1042. Springer Nature, Singapore. DOI: 10.1007/978-981-32-9949-8",
    url: "https://doi.org/10.1007/978-981-32-9949-8",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma N., Chakrabarti A., Balas V. (eds) (2020) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2019. Advances in Intelligent Systems and Computing, Vol 2, Series Vol 1016. Springer Nature, Singapore. DOI: 10.1007/978-981-13-9364-8",
    url: "https://doi.org/10.1007/978-981-13-9364-8",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Chakrabarti, A., Balas, V.E., Martinovic, J. (Eds.) (2021) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2020. Advances in Intelligent Systems and Computing, Vol 1, Series Vol 1174. Springer Nature, Singapore. DOI: 10.1007/978-981-15-5616-6",
    url: "https://doi.org/10.1007/978-981-15-5616-6",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Chakrabarti, A., Balas, V.E., Martinovic, J. (Eds.) (2021) Data Management, Analytics and Innovation. Proceedings of ICDMAI 2020. Advances in Intelligent Systems and Computing, Vol 2, Series Vol 1175. Springer Nature, Singapore. DOI: 10.1007/978-981-15-5619-7",
    url: "https://doi.org/10.1007/978-981-15-5619-7",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma N., Ghosh S., Saha M. (2021) Open Data for Sustainable Community. Advances in Sustainability Science and Technology. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-33-4312-2_10",
  },
  {
    category: "Books & edited volumes",
    citation:
      'Sharma N., Chakrabarti A., Balas A.E., and Bruckstein A.M. editors "Data Management, Analytics and Innovation, Proceedings of ICDMAI 2021, Volume 1", Lecture Notes on Data Engineering and Communications Technologies, Vol 70, Springer Nature Singapore.',
    url: "https://doi.org/10.1007/978-981-16-2934-1",
  },
  {
    category: "Books & edited volumes",
    citation:
      'Sharma N., Chakrabarti A., Balas A.E., and Bruckstein A.M. editors "Data Management, Analytics and Innovation, Proceedings of ICDMAI 2021, Volume 2", Lecture Notes on Data Engineering and Communications Technologies, Vol 71, Springer Nature Singapore.',
    url: "https://doi.org/10.1007/978-981-16-2937-2",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Bhatavdekar, M. (eds) (2022) World of Business with Data and Analytics. Studies in Autonomic, Data-driven and Industrial Computing. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-19-5689-8",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., De, P.K. (2023). Towards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways. Advances in Sustainability Science and Technology. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-19-5244-9",
  },
  {
    category: "Books & edited volumes",
    citation:
      'Sharma N., Goje A., Chakrabarti A., and Bruckstein A.M. editors "Data Management, Analytics and Innovation, Proceedings of ICDMAI 2023", Lecture Notes in Networks and Systems, Vol 662, Springer Nature Singapore.',
    url: "https://doi.org/10.1007/978-981-99-1414-2",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, Neha & Verma, Jai & Gautam, Sunil & Balas, Valentina & Krishnan, Saravanan. (2024). Green Computing for Sustainable Smart Cities: A Data Analytics Applications Perspective. CRC Press.",
    url: "https://doi.org/10.1201/9781003388814",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Goje, A.C., Chakrabarti, A., Bruckstein, A.M. (eds) Data Management, Analytics and Innovation. ICDMAI 2024. Lecture Notes in Networks and Systems, vol 997. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3242-5",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Goje, A.C., Chakrabarti, A., Bruckstein, A.M. (eds) Data Management, Analytics and Innovation. ICDMAI 2024. Lecture Notes in Networks and Systems, vol 998. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3245-6",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Sharma, N., Krishnan, S., De, P. K., Patil, S., & Panday, M. (2026). The power of large language models and AI in the digital age: Technologies, applications, security and ethics. Institution of Engineering and Technology.",
    url: "https://doi.org/10.1049/PBPC077E",
  },
  {
    category: "Books & edited volumes",
    citation:
      "Seema Purohit, Mrityunjoy Panday, Rachna Sable and Neha Sharma (eds) (2026). Frugal, Strategic, Societal Scale and Agentic AI, Volume 1. Springer.",
    url: "https://scholar.google.com/scholar?q=Frugal+Strategic+Societal+Scale+Agentic+AI+Sharma+Springer+2026",
  },
  // ---- Book chapters ----
  {
    category: "Book chapters",
    citation:
      'N. Sharma, Hari Om, "Predictive Data mining for Oral Cancer," Case Studies in Intelligent Computing – Achievements and Trends, CRC Press, Taylor and Francis Group, pp 303–328 (Chapter 15), Aug. 2014.',
    url: "https://doi.org/10.1201/b17333-19",
  },
  {
    category: "Book chapters",
    citation:
      'N. Sharma, Hari Om, "Performance of Statistical and Neural Network Method for Prediction of Survival of Oral Cancer Patients", Advances in Computing and Management, Springer, pp 263–284 (Chapter 16), December 2016.',
    url: "https://doi.org/10.1007/978-981-10-2630-0_16",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Shamkuwar M. (2019) Big Data Analysis in Cloud and Machine Learning. In: Mittal M., Balas V., Goyal L., Kumar R. (eds) Big Data Processing Using Spark in Cloud. Studies in Big Data, vol 43, pp 51–85. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-13-0550-4_3",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Shamkuwar M., Singh I. (2019) The History, Present and Future with IoT. In: Balas, V.E., et al. (Eds.) Internet of Things and Big Data Analytics for Smart Generation. Intelligent Systems Reference Library, vol 154, pp 27–51. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-3-030-04203-5",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Patil M., Shamkuwar M. (2019) Why Big Data and What is It? Basic to Advanced Big Data Journey for the Medical Industry. In: Balas, V.E., et al. (Eds.) Internet of Things in Biomedical Engineering 1st Edition, pp 189–212. Academic Press, Elsevier.",
    url: "https://doi.org/10.1016/b978-0-12-817356-5.00010-3",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Shamkuwar M. (2019) Social Entrepreneurship: A Case Study on Appropriate Ecosystem of Skills, Employment, Economy and Environment. In: Singh, A., Rajkumar, Gupta, O.J. (Eds.) Entrepreneurship Today: A Case Study Approach, pp 285–302. Manakin Press Pvt. Ltd.",
    url: "https://scholar.google.com/scholar?q=Social+Entrepreneurship+Case+Study+Sharma+Shamkuwar+Manakin+Press",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Joshi K., Patil M. (2019) Defect Tracking. In: A Nayyar (Ed) Instant Approach to Software Testing: Principles, Applications, Techniques, and Practices, pp 227–251. BPB Publications.",
    url: "https://scholar.google.com/scholar?q=Defect+Tracking+Sharma+Joshi+Patil+BPB+Publications",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Sunil Kumar Gautam, Azriel A. Henry, Abhimanyu Kumar (2020) Application of Big Data and Machine Learning. In Uma N. Dulhare, Khaleel Ahmad and Khairol Amali Bin Ahmad (eds.) Machine Learning and Big Data: Concepts, Algorithms, Tools and Applications, pp 305–334. Scrivener Publishing LLC.",
    url: "https://doi.org/10.1002/9781119654834.ch12",
  },
  {
    category: "Book chapters",
    citation:
      "Sharma N., Shamkuwar M., Ramdasi P. (2021) Digital Dimensions of Industry 4.0: Opportunities for Autonomic Computing and Applications. In: Choudhury T., et al. (eds) Autonomic Computing in Cloud Resource Management in Industry 4.0. EAI/Springer Innovations in Communication and Computing. Springer, Cham.",
    url: "https://doi.org/10.1007/978-3-030-71756-8_19",
  },
  {
    category: "Book chapters",
    citation:
      "Neha Sharma, Madhavi Shamkuwar, Sakthi Kumaresh, Inderjit Singh, Amol Goje (2021) Chapter 10 – Introduction to blockchain and distributed systems: fundamental theories and concepts. In: Saravanan Krishnan et al. (eds) Blockchain for Smart Cities, pp 183–210. Elsevier, ISBN 9780128244463.",
    url: "https://doi.org/10.1016/b978-0-12-824446-3.00002-8",
  },
  {
    category: "Book chapters",
    citation:
      "Sakthi Kumaresh, Neha Sharma, Krishna Balu Priya Iyer (2023) Chapter 1 – Utilizing the Blockchain Technology to improve the Clinical Trial. In: Nilayam Kumar Kamila, Sujata Dash, Subhendu Kumar Pani (eds) Blockchain Technology in Healthcare: Concepts, Methodologies, and Applications. Applied Artificial Intelligence in Data Science, vol 1, pp 1–33. Bentham Science.",
    url: "https://doi.org/10.2174/97898151651971230101",
  },
  {
    category: "Book chapters",
    citation:
      "Chourey, Vaishali & Mehta, Riya & Sharma, Neha & Gautam, Sunil. (2024). The Impact of Green Smart Cities on Socio-Economic Growth. Green Computing for Sustainable Smart Cities. CRC Press, pp 38–58.",
    url: "https://doi.org/10.1201/9781003388814-3",
  },
  {
    category: "Book chapters",
    citation:
      "Maniyar, Kaushal & Verma, Jai & Sharma, Neha. (2024). Bike Sharing Systems. Green Computing for Sustainable Smart Cities. CRC Press, pp 150–171.",
    url: "https://doi.org/10.1201/9781003388814-10",
  },
  {
    category: "Book chapters",
    citation:
      'K. Pradheep Kumar; Neha Sharma; Juergen Seitz (2024), "Designing a Quantum Computer to Gear up Artificial Intelligence for Industry 4.0," in Topics in Artificial Intelligence Applied to Industry 4.0, Wiley, pp 239–255.',
    url: "https://doi.org/10.1002/9781394216147.ch13",
  },
  // ---- Journal papers ----
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, "Predicting Malignancy in thyroid using Data Mining Technique," International Journal of Computer Application and Business Intelligence, Vol. 1(1), pp. 15–22, Jan 2010.',
    url: "https://scholar.google.com/scholar?q=Predicting+Malignancy+thyroid+Data+Mining+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, N. Upasani, R. Choudhary, "Impact of Faculty Performance on Student\'s Result," International Journal of Commerce and Management Studies, Special Issue, pp. 01–06, Jan 2012.',
    url: "https://scholar.google.com/scholar?q=Impact+Faculty+Performance+Student+Result+Sharma+Upasani+Choudhary",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, R. Math, N. Sable, "E-Commerce Evolution: A Study from Indian Context," International Journal of Advances in Computing and Management, Vol. 1(1), pp. 47–52, Jan 2012.',
    url: "https://scholar.google.com/scholar?q=E-Commerce+Evolution+Study+Indian+Context+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Framework for Early Detection and Prevention of Oral Cancer Using Data Mining," International Journal of Advances in Engineering and Technology, Vol. 4(2), pp. 302–310, Sep. 2012.',
    url: "https://scholar.google.com/scholar?q=Framework+Early+Detection+Prevention+Oral+Cancer+Data+Mining+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Usage of Data Mining Techniques for Early Detection and Prevention of Oral Cancer: Literature Review," International Journal of Advanced Computing, Recent Science, Vol. 34(10), pp. 301–309, Dec. 2012.',
    url: "https://scholar.google.com/scholar?q=Data+Mining+Early+Detection+Oral+Cancer+Literature+Review+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Data mining models for predicting oral cancer survivability," Network Modeling Analysis in Health Informatics and Bioinformatics, Springer Vienna, Vol. 2(5), pp. 285–295, Oct. 2013.',
    url: "https://doi.org/10.1007/s13721-013-0045-7",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Using Data Mining for Oral Cancer Risk Stratification in terms of Age, Gender and Socioeconomic Status," Advances in Medical Informatics, Bioinfo Publications, Vol. 3(1), pp. 37–40, Dec. 2013.',
    url: "https://scholar.google.com/scholar?q=Data+Mining+Oral+Cancer+Risk+Stratification+Age+Gender+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Significant Patterns for Oral Cancer Detection: Association Rule on Clinical Examination and History Data," Network Modeling Analysis in Health Informatics and Bioinformatics, Springer Verlag Wien, Vol. 03, Article 50, Dec. 2013.',
    url: "https://doi.org/10.1007/s13721-014-0050-5",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Early Detection and Prevention of Oral Cancer: Association Rule Mining on Investigations," WSEAS Transactions on Computers, Vol. 13, pp. 1–8, Feb. 2014.',
    url: "https://scholar.google.com/scholar?q=Early+Detection+Oral+Cancer+Association+Rule+Mining+Investigations+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Extracting Significant Patterns for Oral Cancer Detection Using Apriori Algorithm," Intelligent Information Management, Scientific Research Publishing, Vol. 6(2), pp. 30–37, Mar. 2014.',
    url: "https://doi.org/10.4236/iim.2014.62005",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Comparing the Performance of Data Mining Tools: WEKA and DTREG," International Journal of Scientific and Engineering Research, Vol. 5(4), pp. 911–918, Mar. 2014.',
    url: "https://scholar.google.com/scholar?q=Comparing+Performance+Data+Mining+Tools+WEKA+DTREG+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Cascade Correlation Neural Network Model for Classification of Oral Cancer," WSEAS Transactions on Biology and Biomedicine, Vol. 11, pp. 45–51, Apr. 2014.',
    url: "https://scholar.google.com/scholar?q=Cascade+Correlation+Neural+Network+Oral+Cancer+Classification+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Using MLP and SVM for Predicting Survival Rate of Oral Cancer Patients," Network Modeling Analysis in Health Informatics and Bioinformatics, Springer Verlag Wien, Vol. 3, Article 58, May 2014.',
    url: "https://doi.org/10.1007/s13721-014-0058-x",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, R. Math, "Big Data Analytics: In Service Industry," International Journal of Emerging Trends in Engineering and Development, Vol. 3, Issue 4, pp. 948–955, May 2014.',
    url: "https://scholar.google.com/scholar?q=Big+Data+Analytics+Service+Industry+Sharma+Math",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Usage of Probabilistic and General Regression Neural Network for Early Detection-Prevention of Oral Cancer," Scientific World Journal, Hindawi, Volume 2015, Article ID 234191, pp 1–11, May 2015.',
    url: "https://doi.org/10.1155/2015/234191",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "GMDH Polynomial and RBF Neural Network for Oral Cancer Classification," Network Modeling Analysis in Health Informatics and Bioinformatics, Springer Verlag Wien, Vol. 04, Issue 1, June 2015.',
    url: "https://doi.org/10.1007/s13721-015-0085-2",
  },
  {
    category: "Journal papers published",
    citation:
      'N. Sharma, Hari Om, "Hybrid Framework using Data Mining Techniques for Early Detection and Prevention of Oral Cancer," International Journal of Advanced Intelligence Paradigm, Inderscience, Vol. 09, Nos 5/6, pp. 604–622, Nov 2017.',
    url: "https://doi.org/10.1504/ijaip.2017.088153",
  },
  {
    category: "Journal papers published",
    citation:
      'G.S. Mani, Neha Sharma, Sanjeevani Joglekar, "Partnering with Museum for an experimental project on holistic education," International Journal of Digital Technologies (IJDT), Volume 2, Issue 1, pp. 59–66, March 2023, ISSN: 2583-6099.',
    url: "https://scholar.google.com/scholar?q=Partnering+Museum+experimental+project+holistic+education+Mani+Sharma",
  },
  {
    category: "Journal papers published",
    citation:
      "Kraenzle, Holger & Rampp, Maximilian & Werner, Daniel & Seitz, Jürgen & Sharma, Neha. (2023). Prediction of the Growth of Renewable Energies in the European Union using Time Series Analysis. WSEAS Transactions on Computers. 22. 225–232.",
    url: "https://doi.org/10.37394/23205.2023.22.26",
  },
  {
    category: "Journal papers published",
    citation:
      "Mani, G. S., Sharma, N., Jain, R., & Pohekar, S. D. (2025). Enhancing Research Integrity Through Academic Libraries: An Investigative Survey on Plagiarism Understanding Among Active Indian Data Scientists. Science & Technology Libraries, Taylor and Francis, 1–21.",
    url: "https://doi.org/10.1080/0194262X.2025.2502407",
  },
  {
    category: "Journal papers published",
    citation:
      "Mani, G.S., Sharma, N., Jain, R., Pohekar, S. P. (2025). Impact of Generative Artificial Intelligence Systems on Higher Education in India – A Delphi Study. SN Computer Science. 6, 910.",
    url: "https://doi.org/10.1007/s42979-025-04449-5",
  },
  // ---- Conference papers ----
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, "Comparing the Performance of Data Mining Techniques for Oral Cancer Prediction," International Conference on Communication, Computing & Security (ICCCS 2011), ACM Digital Library, pp. 433–438, Feb 12–14 2011.',
    url: "https://doi.org/10.1145/1947940.1948029",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, D. Sawai, "Suggested Methodologies for Enhancing SAD," 4th International Conference on Emerging Trends in Engineering & Technology (ICETET), G. H. Raisoni College of Engineering, Nagpur, IEEE Xplore, pp. 1–4, Nov 18–20 2011.',
    url: "https://doi.org/10.1109/icetet.2011.49",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, N. Upasani, R. Choudhary, "Impact of Faculty Performance on Student\'s Result," International Conference on Advances in Computing & Management, Jan 2012.',
    url: "https://scholar.google.com/scholar?q=Impact+Faculty+Performance+Student+Result+Sharma+conference+2012",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, R. Math, N. Sable, "E-Commerce Evolution: A Study from Indian Context," International Conference on Advances in Computing & Management, ISBN 978-81-921768-0-2, Jan 2012.',
    url: "https://scholar.google.com/scholar?q=E-Commerce+Evolution+Indian+Context+Sharma+conference+2012",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, Hari Om, "Significant Patterns Extraction to Find Most Effective Treatment for Oral Cancer Using Data Mining," 37th National Systems Conference, IIT Jodhpur, Springer, Lecture Notes in Electrical Engineering, Vol. 327, pp. 385–396, Dec. 2013.',
    url: "https://doi.org/10.1007/978-81-322-2141-8_33",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, Hari Om, "Predicting Oral Cancer Survivability using LR and PNN/GRNN Models," 8th Int. Conf. on Data Mining and Warehousing (ICDM), Bangalore, Conference Proc. published by Elsevier, pp. 43–51, July 25–27 2014.',
    url: "https://scholar.google.com/scholar?q=Predicting+Oral+Cancer+Survivability+LR+PNN+GRNN+Sharma",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, "Using Data mining for Early detection and Prevention of Oral Cancer," Innovation-2015, Regional Research Conference, BCUD, Savitribai Phule Pune University, July 08 2015.',
    url: "https://scholar.google.com/scholar?q=Using+Data+mining+Early+detection+Prevention+Oral+Cancer+Sharma+2015",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Sharma, D. Sawai, G. Surve, "Big Data Analytics: Impacting Business in Big Way," IEEE International Conference on Data Management, Analytics and Innovation (ICDMAI 2017), Zeal Institute, Pune, IEEE Xplore.',
    url: "https://doi.org/10.1109/ICDMAI.2017.8073494",
  },
  {
    category: "Conference papers presented",
    citation:
      "Sawai M., Sawai D., Sharma N. (2019) 6-Tier Design Framework for Smart Solution as a Service (SSaaS) Using Big Data. In: Data Management, Analytics and Innovation. Advances in Intelligent Systems and Computing, vol 839. Springer, Singapore, pp 89–98.",
    url: "https://doi.org/10.1007/978-981-13-1274-8_7",
  },
  {
    category: "Conference papers presented",
    citation:
      "Vivek Kedia, Zubayr Khalid, Saptarsi Goswami, Neha Sharma, Kavita Suryawanshi, Portfolio Generation for Indian Stock Markets Using Unsupervised Machine Learning, 2018 Fourth International Conference on Computing Communication Control and Automation (ICCUBEA), IEEE Xplore.",
    url: "https://doi.org/10.1109/ICCUBEA.2018.8697771",
  },
  {
    category: "Conference papers presented",
    citation:
      "Patrick A. Assibong, et al. including Neha Sharma, The Politics of Artificial Intelligence Behaviour and Human Rights Violation Issues in 2016 US Presidential Elections: An Appraisal, 3rd ICDMAI, Lincoln University College, Malaysia, Springer AISC Series.",
    url: "https://doi.org/10.1007/978-981-13-9364-8",
  },
  {
    category: "Conference papers presented",
    citation:
      "Patil M., Sharma N. (2019) Sports Data Analytics: A Case Study of Off-field Behavior of Players using Statistical Approach, 3rd ICDMAI, Lincoln University College, Malaysia, Springer AISC Series.",
    url: "https://doi.org/10.1007/978-981-13-9364-8",
  },
  {
    category: "Conference papers presented",
    citation:
      "Ramdasi P.P., Kolee A., Sharma N. (2020) Digital Transformation of Information Resource Center of an Enterprise Using Analytical Services. In: Data Management, Analytics and Innovation, AISC vol 1175, pp 21–34. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-15-5619-7_2",
  },
  {
    category: "Conference papers presented",
    citation:
      "Eck M., Germani J., Sharma N., Seitz J., Ramdasi P.P. (2020) Prediction of Stock Market Performance Based on Financial News Articles and Their Classification. In: Data Management, Analytics and Innovation, AISC vol 1175, pp 35–44. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-15-5619-7_3",
  },
  {
    category: "Conference papers presented",
    citation:
      "Sil A., Sharma M., Jhamb M., Marathe A., Sharma N. (2021) Exploring the Correlation Between Green Cover and Air Pollution by Data Democratization: A Case Study. In: ICDMAI 2021, LNDECT vol 70. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-16-2934-1_19",
  },
  {
    category: "Conference papers presented",
    citation:
      "Nair V., Joshi S., Patil M., Sharma N. (2021) Supply Chain Management During the Time of Pandemic. In: ICDMAI 2021, LNDECT vol 70. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-16-2934-1_20",
  },
  {
    category: "Conference papers presented",
    citation:
      "Saha A., Ghose A., Pande A., Tambe V., Sharma N. (2021) Analyzing the Supply of Healthcare Human Resource and Infrastructure of India to Handle COVID-19 Cases and Building a Prediction Model. In: ICDMAI 2021, LNDECT vol 70. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-16-2934-1_25",
  },
  {
    category: "Conference papers presented",
    citation:
      'K. U. R. Khan, G. H. Bisen, P. K. De and N. Sharma, "Multivariate Regression Analysis of Investments by Banks in Fossil Fuel Sectors to Predict Climate Change Consequences," IEEE TEMSMET 2021.',
    url: "https://doi.org/10.1109/TEMSMET53515.2021.9768677",
  },
  {
    category: "Conference papers presented",
    citation:
      'Abhay Deshpande, Tanmay Belsare, Neha Sharma, Prithwis De, "Univariate Time Series Forecasting of Indian Agriculture Emissions," ICACDS 2022, CCIS vol 1614. Springer, Cham.',
    url: "https://doi.org/10.1007/978-3-031-12641-3_28",
  },
  {
    category: "Conference papers presented",
    citation:
      "Chadha, A.S., Shinde, Y., Sharma, N., De, P.K. (2023). Predicting CO₂ Emissions by Vehicles Using Machine Learning. In: ICDMAI 2022, LNDECT vol 137. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-19-2600-6_14",
  },
  {
    category: "Conference papers presented",
    citation:
      "Sood, A., Oza, H., Sharma, N., De, P.K. (2023). Impact of Energy Sector on Climate Change in India Using Forecasting Models. In: ICDMAI 2022, LNDECT vol 137. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-19-2600-6_16",
  },
  {
    category: "Conference papers presented",
    citation:
      "Khandelwal, S., Sharma, N., De, P.K. (2023). Real Time Carbon Emissions Calculator for Personal Computers. In: ICDMAI 2022, LNDECT vol 137. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-19-2600-6_46",
  },
  {
    category: "Conference papers presented",
    citation:
      "Belsare, T., Deshpande, A., Sharma, N. and De, P. (2023). Application of k-Means Method for Finding Varying Groups of Primary Energy Household Emissions in the Indian States. In Optimization Techniques in Engineering, Wiley.",
    url: "https://doi.org/10.1002/9781119906391.ch24",
  },
  {
    category: "Conference papers presented",
    citation:
      "Hutter, S., Winkler, N., Sharma, N., Seitz, J. (2023). Economic Growth Prediction and Performance Analysis of Developed and Developing Countries Using ARIMA, PCA, and k-Means Clustering. In: ICDMAI 2023, LNNS vol 662. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-99-1414-2_18",
  },
  {
    category: "Conference papers presented",
    citation:
      "Sharma, N., Pal, D., Taitwale, S., Seitz, J. (2023). Data Correlation Analysis to Curb Road Accidents. In: NICE-DT 2023, LNNS vol 676. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-99-1699-3_3",
  },
  {
    category: "Conference papers presented",
    citation:
      'B. Choudhury, K. Chakraborty, U. P. Singha, D. Kuri, M. Handique and N. Sharma, "Study of Sea Surface Temperature Prediction and Oceanographic Exploration Using Deep Learning," TENCON 2023 – IEEE Region 10 Conference, Chiang Mai, Thailand.',
    url: "https://doi.org/10.1109/TENCON58879.2023.10322451",
  },
  {
    category: "Conference papers presented",
    citation:
      'N. Kallivalappil, K. D\'souza, A. Deshmukh, C. Kadam and N. Sharma, "Empath.ai: a Context-Aware Chatbot for Emotional Detection and Support," 2023 14th ICCCNT, Delhi, India.',
    url: "https://doi.org/10.1109/ICCCNT56998.2023.10306584",
  },
  {
    category: "Conference papers presented",
    citation:
      'G. Mani and N. Sharma, "Fostering a Holistic Approach to Engineering Education: An Experimental Perspective," 2023 IEEE Frontiers in Education Conference (FIE), College Station, TX, USA.',
    url: "https://doi.org/10.1109/FIE58773.2023.10343061",
  },
  {
    category: "Conference papers presented",
    citation:
      "Maier, L., Hoch, S., Hutter, S., Sharma, N., Seitz, J. (2024). Agricultural Indicators as Predictors of Annual Water Quality: Analysis Using Machine Learning. In: ICDMAI 2024, LNNS vol 997, pp 151–167. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3242-5_12",
  },
  {
    category: "Conference papers presented",
    citation:
      "Varma, D., Yajnik, C.S., Thorave, A., Sharma, N. (2024). Handling Missing Data in Longitudinal Anthropometric Data Using Multiple Imputation Method. In: ICDMAI 2024, LNNS vol 997, pp 273–287. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3242-5_19",
  },
  {
    category: "Conference papers presented",
    citation:
      "Wüst, M., Hopfensitz, R., Sharma, N., Seitz, J. (2024). Analyzing UNO Statistics on Land Use of Agricultural Practices by Using k-Means Clustering and SARIMA. In: ICDMAI 2024, LNNS vol 997, pp 317–332. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3242-5_22",
  },
  {
    category: "Conference papers presented",
    citation:
      "Chakraborty, K., Choudhury, B., Alom, I., Das, S., Handique, M., Sharma, N. (2024). Harnessing the Power of LSTM-XGBoost Ensemble Model for Prediction of Sea Surface Temperature Anomalies in the Indian Ocean. In: ICDMAI 2024, LNNS vol 997, pp 501–520. Springer, Singapore.",
    url: "https://doi.org/10.1007/978-981-97-3242-5_34",
  },
  {
    category: "Conference papers presented",
    citation:
      'Oam Bhanushali, Aditya Mer, Rishikesh Giridhar, Bhavormi Somaiya, Arish Manasia, Shivam Singh, Neha Sharma, Mrityunjoy Panday, et al., "Towards Mitigating Misinformation: A Structured Dataset of Fact-Checked Claims from News Media," 2024 IEEE Region 10 Symposium (TENSYMP), New Delhi, India.',
    url: "https://doi.org/10.1109/TENSYMP61132.2024.10752132",
  },
  {
    category: "Conference papers presented",
    citation:
      'B. Aarathisree, S. Sarkar, B. D. Dammala, M. Panday and N. Sharma, "Revolutionizing the Future of Automated Subjective Answer Sheet Evaluation System with Machine Learning and LLMs," IEEE PuneCon 2024.',
    url: "https://doi.org/10.1109/PuneCon63413.2024.10895748",
  },
  {
    category: "Conference papers presented",
    citation:
      'Y. Chawale, P. Prasanna, R. Dewani, A. More, V. Jadhav, M. Pandey, N. Sharma, "Extracting Valuable Insights from The Handwritten Feedback," IEEE PuneCon 2024.',
    url: "https://doi.org/10.1109/PuneCon63413.2024.10895196",
  },
  {
    category: "Conference papers presented",
    citation:
      "Prasad D. Devkar, Nalini Ajwani, Sudarshan Malla, Aasttha Bhatt, Mahiman Dave, Neha Sharma, Mrityunjoy Panday, and Chittaranjan S Yajnik. (2025). Topological Analysis of Dermatoglyphic Patterns using Synthetic and Real Data. In Proceedings of ICDCN '25, ACM, New York, NY, USA, pp 295–301.",
    url: "https://doi.org/10.1145/3700838.3703694",
  },
  {
    category: "Conference papers presented",
    citation:
      "Kapure, N., Joshi, H., Mistri, R., Kumari, P., Mali, M., Purohit, S., Sharma, N., Panday, M., & Yajnik, C. S. (2025). Predicting fetal birthweight from high dimensional data using advanced machine learning. arXiv preprint.",
    url: "https://arxiv.org/abs/2502.14270",
  },
  {
    category: "Conference papers presented",
    citation:
      'S. Sarkar, R. Jayadevan, N. Sharma and M. Pandey, "Enhancing Handwritten Answer Sheet Evaluation Through Large Language Models and Multi-Agent Reasoning," IEEE PuneCon 2025.',
    url: "https://doi.org/10.1109/PuneCon67554.2025.11379082",
  },
  // ---- Posters ----
  {
    category: "Posters presented",
    citation:
      'N. Sharma, "Using Data mining for Early detection and Prevention of Oral Cancer," Innovation-2014, Regional Research Conference, BCUD, UoP, Sinhgad Institute of Business Administration and Computer Application, Lonavala, May 3–4 2014.',
    url: "https://scholar.google.com/scholar?q=Data+mining+Early+detection+Oral+Cancer+Sharma+Innovation+2014",
  },
  {
    category: "Posters presented",
    citation:
      'N. Sharma, Ajay Mahar, Abhishek Gupta, "Trouble Informer," Avishkar-2014, Zonal Level Research Project Competition, BCUD, SPPU, September 24 2014.',
    url: "https://scholar.google.com/scholar?q=Trouble+Informer+Sharma+Mahar+Gupta+Avishkar+2014",
  },
  // ---- Reviewer & editorial roles ----
  {
    category: "Reviewer & journal editorial roles",
    citation: "The Scientific World Journal, Hindawi — Reviewer.",
    url: "https://scholar.google.com/scholar?q=The+Scientific+World+Journal+Hindawi",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation: "Asian Journal of Mathematics and Computer Research — Reviewer.",
    url: "http://www.ikpress.org/journal/44",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation:
      "Network Modeling Analysis in Health Informatics and Bioinformatics (NHIB), Springer — Reviewer.",
    url: "https://scholar.google.com/scholar?q=Network+Modeling+Analysis+Health+Informatics+Bioinformatics+Springer",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation:
      "Special Interest Group-IE Magazine, Computer Society of India — Associate Editor.",
    url: "https://scholar.google.com/scholar?q=Computer+Society+of+India+Special+Interest+Group+IE+Magazine",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation: "Sustainable Cities and Society, Elsevier — Reviewer.",
    url: "https://scholar.google.com/scholar?q=Sustainable+Cities+and+Society+Elsevier",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation: "African Educational Research Journal — Reviewer.",
    url: "https://scholar.google.com/scholar?q=African+Educational+Research+Journal",
  },
  {
    category: "Reviewer & journal editorial roles",
    citation:
      "IJIRASE (International Journal of Innovative Research and Advanced Studies) — Associate Editor.",
    url: "https://scholar.google.com/scholar?q=IJIRASE+journal",
  },
  // ---- Patents & projects ----
  {
    category: "Patents & research projects",
    citation:
      "Decision Support System for Energy and Environment Saving. Patent Application Number 202041040604, Journal Number 40/2020, Journal Date 02/10/2020.",
    url: "http://ipindia.nic.in/writereaddata/Portal/IPOJournal/1_4912_1/Part-1.pdf",
  },
  {
    category: "Patents & research projects",
    citation:
      "Automatic system for identifying crop disease and recommending solutions based on CNN and IoT. Application number 202221062007, Publication date 2022/10, Patent office IN, Patent number 213873.",
    url: "https://scholar.google.com/scholar?q=automatic+system+crop+disease+CNN+IoT+Sharma+202221062007",
  },
  {
    category: "Patents & research projects",
    citation:
      "Design Patent – Artificial Intelligence Based Solar Powered Smart Hat for Physically Challenged.",
    url: "https://scholar.google.com/scholar?q=AI+Solar+Powered+Smart+Hat+Physically+Challenged+Sharma+design+patent",
  },
  {
    category: "Patents & research projects",
    citation:
      'BCUD (Savitribai Phule Pune University) sponsored research project "Using Data Mining Techniques for Early Detection and Prevention of Oral Cancer," Research Proposal Number 13MGM001123, 2013.',
    url: "https://scholar.google.com/scholar?q=Using+Data+Mining+Early+Detection+Prevention+Oral+Cancer+BCUD+Sharma",
  },
];

// ---------------------------------------------------------------------------
// JSON-database snapshot builder. Produces the exact object shape stored in
// data/portfolio.json: stable seed IDs, per-section sort orders, everything
// visible. Used by the file store (first-run materialization), the cms:seed
// script, and the repository fallback.
export interface SeedSnapshotBlock {
  id: string;
  section: string;
  kicker: string;
  title: string;
  body: string;
  imageUrl: string;
  linkUrl: string;
  linkLabel: string;
  tags: string[];
  accent: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface SeedSnapshotPublication {
  id: string;
  category: string;
  citation: string;
  url: string;
  year: number | null;
  isFeatured: boolean;
  featureKicker: string;
  featureBlurb: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface SeedSnapshot {
  version: 1;
  portfolios: {
    id: string;
    slug: string;
    subdomain: string;
    displayName: string;
    status: PortfolioStatus;
    profile: {
      id: string;
      fullName: string;
      headline: string;
      biography: string;
      profileImageUrl: string;
      bannerImageUrl: string;
      email: string;
      location: string;
      websiteUrl: string;
      linkedinUrl: string;
      orcidId: string;
      orcidUrl: string;
      acmSpeakerUrl: string;
      icdmaiUrl: string;
      brainUrl: string;
    };
    texts: Record<string, string>;
    blocks: SeedSnapshotBlock[];
    publications: SeedSnapshotPublication[];
  }[];
}

export function buildSeedSnapshot(): SeedSnapshot {
  const counters: Record<string, number> = {};
  const blocks: SeedSnapshotBlock[] = seedBlocks.map((b, index) => {
    const order = counters[b.section] ?? 0;
    counters[b.section] = order + 1;
    return {
      id: `seed-block-${index}`,
      section: b.section,
      kicker: b.kicker ?? "",
      title: b.title ?? "",
      body: b.body ?? "",
      imageUrl: b.imageUrl ?? "",
      linkUrl: b.linkUrl ?? "",
      linkLabel: b.linkLabel ?? "",
      tags: b.tags ?? [],
      accent: b.accent ?? "",
      sortOrder: order,
      isVisible: true,
    };
  });
  const pubOrder: Record<string, number> = {};
  const publications: SeedSnapshotPublication[] = seedPublications.map((p, index) => {
    const order = pubOrder[p.category] ?? 0;
    pubOrder[p.category] = order + 1;
    return {
      id: `seed-pub-${index}`,
      category: p.category,
      citation: p.citation,
      url: p.url,
      year: p.year ?? null,
      isFeatured: p.isFeatured === true,
      featureKicker: p.featureKicker ?? "",
      featureBlurb: p.featureBlurb ?? "",
      sortOrder: order,
      isVisible: true,
    };
  });
  return {
    version: 1,
    portfolios: [
      {
        id: "seed-portfolio",
        slug: seedPortfolio.slug,
        subdomain: seedPortfolio.subdomain,
        displayName: seedPortfolio.displayName,
        status: seedPortfolio.status,
        profile: { id: "seed-profile", ...seedProfile },
        texts: { ...seedTexts },
        blocks,
        publications,
      },
    ],
  };
}
