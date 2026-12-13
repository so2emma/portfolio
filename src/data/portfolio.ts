export type PanelId =
  | "work"
  | "built"
  | "resume"
  | "record"
  | "about"
  | "book"
  | "contact";

export interface IssueMeta {
  volume: string;
  title: string;
  date: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  mode: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  tags: string[];
}

export interface SystemCaseItem {
  id: string;
  title: string;
  org: string;
  period: string;
  summary: string;
  impact: string;
  stack: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  repo: string;
  description: string;
  tags: string[];
  githubUrl: string;
  language: string;
}

export interface EducationItem {
  title: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export interface TrackRecordItem {
  metric: string;
  label: string;
  context: string;
}

export interface SocialLink {
  label: string;
  href: string;
  type: "email" | "linkedin" | "github" | "x";
  display: string;
}

export interface BookingDay {
  day: string;
  fullDay: string;
  slots: string[];
}

export const PORTFOLIO_DATA = {
  name: "Emmanuel Oso",
  role: "Backend Software Engineer",
  location: "Lagos, Nigeria",
  email: "osoemmanuel1969@gmail.com",
  resumePdfUrl: "/resume.pdf",
  tagline: "I write Java and PHP for systems that move money.",
  issueMeta: {
    volume: "Vol. 26 — No. 11",
    title: "The Systems Issue",
    date: "December 2026",
  } as IssueMeta,

  about: {
    lead: "I write Java and PHP for systems that move money — building payment switching, enterprise API gateways, and institutional onboarding pipelines that banks and merchants rely on every day.",
    paragraphs: [
      "Currently at NIBSS, Nigeria's inter-bank settlement backbone, where I lead development of the National Payment Stack (NPS) sandbox environment and build centralized gateway infrastructure handling authentication, rate limiting, and upstream routing across 30+ financial institutions.",
      "Previously at eTranzact International, I built a real-time core banking simulator that cut merchant integration debugging time by 40% and refactored legacy PHP payment modules for dynamic tax and revenue-collection APIs.",
      "Outside production payment rails, I build open-source backend tooling in Java and Spring Boot — from API gateway prototypes to CLI microservice scaffolders.",
    ],
    skillGroups: [
      {
        label: "Languages & Frameworks",
        items: ["Java", "Spring Boot", "PHP", "Laravel", "Python", "TypeScript"],
      },
      {
        label: "Databases",
        items: ["PostgreSQL", "MySQL", "SQL"],
      },
      {
        label: "Payments & Architecture",
        items: [
          "Payment Switching",
          "Settlement",
          "Reconciliation",
          "Idempotency",
          "ISO 20022 / ISO 8583",
          "NIP",
          "API Gateways",
          "Microservices",
        ],
      },
      {
        label: "Tools",
        items: ["Docker", "Git", "GitLab", "REST APIs"],
      },
    ],
  },

  selectedSystems: [
    {
      id: "01",
      title: "National Payment Stack — Sandbox & Onboarding",
      org: "NIBSS",
      period: "2025 – Present",
      summary:
        "Led development of the self-service sandbox integration environment and automated onboarding pipeline for banks and financial institutions connecting to the National Payment Stack.",
      impact: "Cut institutional go-live from 4 weeks to 10 days across 30+ institutions.",
      stack: ["Java", "Spring Boot", "NPS", "PostgreSQL"],
    },
    {
      id: "02",
      title: "Centralized Enterprise API Gateway",
      org: "NIBSS",
      period: "2025 – Present",
      summary:
        "Built a unified gateway layer handling partner authentication, rate limiting, and upstream request routing across Nigeria's inter-bank switching platform.",
      impact: "Standardized ingress security and routing for bank-to-upstream traffic.",
      stack: ["Java", "Spring Boot", "API Gateway", "Microservices"],
    },
    {
      id: "03",
      title: "Core Banking Transaction Simulator",
      org: "eTranzact International",
      period: "2024 – 2025",
      summary:
        "Engineered a mock core banking application simulating real-time transaction processing so merchants could test payment flows without blocking on live bank environments.",
      impact: "Reduced merchant integration debugging time by 40%.",
      stack: ["Java", "PHP", "Payment Switching", "REST APIs"],
    },
    {
      id: "04",
      title: "Dynamic Tax & Revenue-Collection Modules",
      org: "eTranzact International",
      period: "2024 – 2025",
      summary:
        "Refactored legacy PHP payment modules to support dynamic tax and service-charge computation through external revenue-collection APIs.",
      impact: "Modernized legacy settlement paths without disrupting active merchant flows.",
      stack: ["PHP", "MySQL", "Settlement", "Reconciliation"],
    },
  ] as SystemCaseItem[],

  projects: [
    {
      id: "01",
      name: "Unc-Gateway",
      repo: "so2emma/Unc-Gateway",
      description:
        "Centralized API gateway prototype handling microservice request routing, security enforcement, and upstream redirection.",
      tags: ["Java", "Spring Boot", "API Gateway"],
      githubUrl: "https://github.com/so2emma/Unc-Gateway",
      language: "Java",
    },
    {
      id: "02",
      name: "scaffy",
      repo: "so2emma/scaffy",
      description:
        "Java-based CLI scaffolding and code-generation tool designed to standardize and accelerate backend microservice setup.",
      tags: ["Java", "CLI", "Developer Tools"],
      githubUrl: "https://github.com/so2emma/scaffy",
      language: "Java",
    },
    {
      id: "03",
      name: "rentflow-backend",
      repo: "so2emma/rentflow-backend",
      description:
        "Backend microservice for property lifecycle management and financial transaction workflows built in Spring Boot.",
      tags: ["Java", "Spring Boot", "REST API"],
      githubUrl: "https://github.com/so2emma/rentflow-backend",
      language: "Java",
    },
    {
      id: "04",
      name: "rentflow-frontend",
      repo: "so2emma/rentflow-frontend",
      description:
        "Web interface for the RentFlow property and payment management platform built with TypeScript and Next.js.",
      tags: ["TypeScript", "Next.js", "Tailwind CSS"],
      githubUrl: "https://github.com/so2emma/rentflow-frontend",
      language: "TypeScript",
    },
  ] as ProjectItem[],

  experiences: [
    {
      id: "01",
      role: "Software Engineer (Java)",
      company: "Nigerian Inter-Bank Settlement System (NIBSS)",
      mode: "Hybrid",
      startDate: "Jun 2025",
      endDate: "Present",
      bullets: [
        "Led development of the sandbox integration environment for the National Payment Stack (NPS), enabling banks and financial institutions to test and validate integrations independently.",
        "Built a centralized enterprise API gateway handling authentication, rate limiting, and request routing from partner banks to upstream services.",
        "Automated institutional onboarding for NPS, cutting go-live time from 4 weeks to 10 days by eliminating manual configuration.",
        "Streamlined integration workflows for 30+ financial institutions, reducing technical friction during connection.",
      ],
      tags: ["Java", "Spring Boot", "API Gateway", "NPS"],
    },
    {
      id: "02",
      role: "Software Engineer (Java / PHP)",
      company: "eTranzact International",
      mode: "Hybrid",
      startDate: "Jan 2024",
      endDate: "Jun 2025",
      bullets: [
        "Built a core banking simulator replicating real-time transaction processing, cutting merchant integration debugging time by 40%.",
        "Refactored legacy PHP payment modules to support dynamic tax and service-charge computation via revenue-collection APIs.",
      ],
      tags: ["Java", "PHP", "Payments"],
    },
    {
      id: "03",
      role: "Software Engineer Intern",
      company: "Qucoon Academy",
      mode: "Lagos",
      startDate: "Jan 2025",
      endDate: "Apr 2025",
      bullets: [
        "Designed RESTful APIs and layered microservices in Spring Boot with normalized MySQL schemas, complex queries, and stored procedures.",
      ],
      tags: ["Java", "Spring Boot", "MySQL"],
    },
    {
      id: "04",
      role: "Backend Developer Intern (PHP / Laravel)",
      company: "Astract 9 Designs",
      mode: "Remote",
      startDate: "Sep 2022",
      endDate: "Aug 2023",
      bullets: [
        "Built RESTful API endpoints in Laravel using resource controllers, structuring routes and controllers for reuse and maintainability.",
        "Implemented request validation and structured error handling to prevent invalid submissions and improve API reliability.",
        "Designed relational schemas with migrations, seeders, and Eloquent relationships, collaborating via GitLab merge requests.",
      ],
      tags: ["PHP", "Laravel", "MySQL"],
    },
  ] as ExperienceItem[],

  education: {
    degrees: [
      {
        title: "Master's in AI and Technology Management",
        institution: "Nexford University",
        period: "Oct 2026 – In View",
      },
      {
        title: "BSc Computer Science",
        institution: "Covenant University, Ota",
        period: "Sep 2019 – Aug 2023",
      },
    ] as EducationItem[],
    certifications: [
      { title: "Software Engineering", issuer: "TeSA", year: "2025" },
      { title: "Software Architecture", issuer: "TeSA", year: "2025" },
      { title: "Basic Accounting", issuer: "TeSA", year: "2025" },
      { title: "Presentation Skills", issuer: "TeSA", year: "2025" },
    ] as CertificationItem[],
  },

  trackRecord: [
    {
      metric: "4w → 10d",
      label: "Institutional go-live",
      context:
        "Automated onboarding on Nigeria's National Payment Stack (NIBSS), removing manual setup.",
    },
    {
      metric: "−40%",
      label: "Debugging time",
      context:
        "Built a real-time core banking simulator at eTranzact for merchant integration testing.",
    },
    {
      metric: "30+",
      label: "Financial institutions",
      context:
        "Streamlined bank and fintech integration workflows across the NPS sandbox and switching stack.",
    },
    {
      metric: "~3 yrs",
      label: "Payment rails",
      context:
        "Production Java, Spring Boot, and PHP backend infrastructure across NIBSS and eTranzact.",
    },
  ] as TrackRecordItem[],

  bookingSlots: [
    { day: "Mon", fullDay: "Monday", slots: ["10:00", "13:00", "16:00"] },
    { day: "Tue", fullDay: "Tuesday", slots: ["10:00", "13:00", "16:00"] },
    { day: "Wed", fullDay: "Wednesday", slots: ["10:00", "13:00", "16:00"] },
    { day: "Thu", fullDay: "Thursday", slots: ["10:00", "13:00", "16:00"] },
    { day: "Fri", fullDay: "Friday", slots: ["10:00", "13:00", "16:00"] },
  ] as BookingDay[],

  socials: [
    {
      label: "Email",
      href: "mailto:osoemmanuel1969@gmail.com",
      type: "email",
      display: "osoemmanuel1969@gmail.com",
    },
    {
      label: "GitHub",
      href: "https://github.com/so2emma",
      type: "github",
      display: "github.com/so2emma",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/emmanuel-oso-308980215/",
      type: "linkedin",
      display: "linkedin.com/in/emmanuel-oso-308980215",
    },
    {
      label: "X",
      href: "https://x.com/so2emma",
      type: "x",
      display: "@so2emma",
    },
  ] as SocialLink[],
};
