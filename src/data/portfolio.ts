export type PanelId =
  | "work"
  | "built"
  | "resume"
  | "record"
  | "about"
  | "book"
  | "contact";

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
  about: {
    lead: "I’m Emmanuel, a backend engineer in Lagos.",
    paragraphs: [
      "I build the software that connects banks to Nigeria’s payment network. At NIBSS, I lead development of the National Payment Stack sandbox, where banks can test their integrations before they go live.",
      "At eTranzact, merchants used to wait for a live bank environment to test payments. I built a simulator so they could reproduce failures on their own. It cut debugging time by 40%.",
      "Outside work, I build open source tools in Java and Spring Boot. My projects include an API gateway and a command-line tool for setting up new services.",
    ],
    skillGroups: [
      {
        label: "Languages and frameworks",
        items: ["Java", "Spring Boot", "PHP", "Laravel", "Python", "TypeScript"],
      },
      {
        label: "Databases",
        items: ["PostgreSQL", "MySQL", "SQL"],
      },
      {
        label: "Payments and architecture",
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
      title: "National Payment Stack sandbox",
      org: "NIBSS",
      period: "2025 – Present",
      summary:
        "I built a testing environment where banks can check their own integrations and automated the setup for each institution.",
      impact: "More than 30 institutions could go live in 10 days instead of four weeks.",
      stack: ["Java", "Spring Boot", "NPS", "PostgreSQL"],
    },
    {
      id: "02",
      title: "API gateway for partner banks",
      org: "NIBSS",
      period: "2025 – Present",
      summary:
        "I built a gateway that checks each bank’s credentials, limits traffic and routes requests to the right service.",
      impact: "Each service now uses the same access rules.",
      stack: ["Java", "Spring Boot", "API Gateway", "Microservices"],
    },
    {
      id: "03",
      title: "Core banking simulator",
      org: "eTranzact International",
      period: "2024 – 2025",
      summary:
        "I built a simulator so merchants could test payments without waiting for a live bank connection.",
      impact: "They spent 40% less time debugging integrations.",
      stack: ["Java", "PHP", "Payment Switching", "REST APIs"],
    },
    {
      id: "04",
      title: "Tax and service charges",
      org: "eTranzact International",
      period: "2024 – 2025",
      summary:
        "I updated PHP payment modules to calculate tax and service charges using external revenue collection APIs.",
      impact: "Merchants continued taking payments during the change.",
      stack: ["PHP", "MySQL", "Settlement", "Reconciliation"],
    },
  ] as SystemCaseItem[],

  projects: [
    {
      id: "01",
      name: "Unc-Gateway",
      repo: "so2emma/Unc-Gateway",
      description:
        "An API gateway prototype that checks requests and forwards them to the right microservice.",
      tags: ["Java", "Spring Boot", "API Gateway"],
      githubUrl: "https://github.com/so2emma/Unc-Gateway",
      language: "Java",
    },
    {
      id: "02",
      name: "scaffy",
      repo: "so2emma/scaffy",
      description:
        "A command-line tool that generates the starting files for a Java microservice.",
      tags: ["Java", "CLI", "Developer Tools"],
      githubUrl: "https://github.com/so2emma/scaffy",
      language: "Java",
    },
    {
      id: "03",
      name: "rentflow-backend",
      repo: "so2emma/rentflow-backend",
      description:
        "A Spring Boot service for managing rental properties and tracking payments.",
      tags: ["Java", "Spring Boot", "REST API"],
      githubUrl: "https://github.com/so2emma/rentflow-backend",
      language: "Java",
    },
    {
      id: "04",
      name: "rentflow-frontend",
      repo: "so2emma/rentflow-frontend",
      description:
        "The web interface for managing properties and payments in RentFlow.",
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
        title: "Master’s in AI and Technology Management",
        institution: "Nexford University",
        period: "Oct 2026 – Present",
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
      metric: "4 weeks to 10 days",
      label: "Time to go live",
      context:
        "Automated onboarding on Nigeria’s National Payment Stack (NIBSS), removing manual setup.",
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
        "Banks and fintechs tested their integrations in the National Payment Stack sandbox.",
    },
    {
      metric: "Since 2024",
      label: "Work in payments",
      context:
        "I build payment services in Java and PHP, first at eTranzact and now at NIBSS.",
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
      href: "https://www.linkedin.com/in/emmanuel-oso/",
      type: "linkedin",
      display: "linkedin.com/in/emmanuel-oso",
    },
    {
      label: "X",
      href: "https://x.com/so2emma",
      type: "x",
      display: "@so2emma",
    },
  ] as SocialLink[],
};
