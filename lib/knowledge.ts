export interface KnowledgeChunk {
  id: string;
  text: string;
  metadata: {
    section: string;
    title: string;
    type: string;
  };
}

export function getPortfolioChunks(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];

  // ── About / Profile ──────────────────────────────────────────
  chunks.push({
    id: "about-profile",
    text: `Ahmad Rifqa Nurmisuari is a Senior Software Engineer based in Jakarta, Indonesia, with six years of experience building and shipping production software. He is known for caring about thoughtful architecture, secure systems, measurable performance, and collaborative teams. Key stats: 6 years building and shipping software, 10M+ users supported in digital banking, 40% operational efficiency improvement at Sabasior International. He is interested in senior engineering roles at the intersection of software and AI. Contact: ahmadrifka@gmail.com. LinkedIn: https://www.linkedin.com/in/ahmad-rifqa-nurmisuari-53b6901b0`,
    metadata: { section: "about", title: "Profile — Ahmad Rifqa Nurmisuari", type: "profile" },
  });

  // ── Contact ──────────────────────────────────────────────────
  chunks.push({
    id: "contact",
    text: `Contact Ahmad Rifqa Nurmisuari directly at ahmadrifka@gmail.com. He is based in Jakarta, Indonesia. LinkedIn profile: https://www.linkedin.com/in/ahmad-rifqa-nurmisuari-53b6901b0. He is open to senior engineering roles at the intersection of software and AI.`,
    metadata: { section: "contact", title: "Contact Information", type: "contact" },
  });

  // ── Skills / Capabilities ────────────────────────────────────
  const skills = [
    {
      id: "skill-product-engineering",
      title: "Product Engineering",
      copy: "From mobile interfaces to web platforms—building clear, dependable experiences that hold up in production.",
      tags: ["Flutter", "React", "Next.js", "TypeScript"],
    },
    {
      id: "skill-mobile-systems",
      title: "Mobile Systems",
      copy: "Shipping critical customer journeys in digital banking, including onboarding, identity verification and product workflows.",
      tags: ["Flutter", "Kotlin", "React Native"],
    },
    {
      id: "skill-backend-infrastructure",
      title: "Backend & Infrastructure",
      copy: "Designing secure APIs and distributed services with a focus on reliability, observability and scale.",
      tags: ["Node.js", "GCP", "PostgreSQL", "Kafka"],
    },
    {
      id: "skill-ai-engineering",
      title: "AI Engineering",
      copy: "Trained on the full stack of building AI systems from scratch at Rework Academy—model training, fine-tuning, RAG, vector databases, and LLM orchestration—applied with a production engineer's rigour.",
      tags: ["Model training", "RAG", "Fine-tuning", "LLM pipelines", "Vector DBs"],
    },
  ];

  for (const skill of skills) {
    chunks.push({
      id: skill.id,
      text: `Capability: ${skill.title}. ${skill.copy} Technologies: ${skill.tags.join(", ")}.`,
      metadata: { section: "capabilities", title: skill.title, type: "skill" },
    });
  }

  // Additional skills footer
  chunks.push({
    id: "skill-additional",
    text: "Additional technical areas: databases, security, observability, distributed systems, CI/CD.",
    metadata: { section: "capabilities", title: "Additional Skills", type: "skill" },
  });

  // ── Experience ───────────────────────────────────────────────
  const experiences = [
    {
      id: "experience-rework-academy",
      period: "2026",
      org: "Rework Academy",
      role: "AI Engineering Bootcamp · Graduate",
      title: "AI Engineering Bootcamp",
      story: "Completed an intensive AI engineering programme covering the full stack of building AI systems from scratch—model training fundamentals, fine-tuning, retrieval-augmented generation (RAG), vector databases, LLM orchestration, and productionising AI pipelines. Bridging six years of production software engineering with hands-on AI system design.",
      tags: ["Model training", "RAG", "Fine-tuning", "Vector DBs", "LLM pipelines"],
    },
    {
      id: "experience-dkatalis-senior",
      period: "Jan 2023 — Present",
      org: "Dkatalis Lab",
      role: "Senior Software Engineer",
      title: "Digital banking platform",
      story: "Architected and shipped multi-pocket banking, Sharia products, biometric verification and e-KYC. Partnered across mobile, backend and core banking teams to deliver secure customer journeys for a platform serving 10M+ users.",
      tags: ["Flutter", "TypeScript", "GCP", "PostgreSQL", "Grafana", "Datadog"],
    },
    {
      id: "experience-dkatalis-se",
      period: "Dec 2019 — 2023",
      org: "Dkatalis Lab",
      role: "Software Engineer",
      title: "People Experience apps",
      story: "Built an employee platform spanning onboarding, leave management, learning and development, and back-office operations—digitizing workflows for 100+ employees across five integrated HR modules.",
      tags: ["Flutter", "Node.js", "Firebase", "Cloud Functions"],
    },
    {
      id: "experience-sabasior",
      period: "Oct 2020 — Present",
      org: "Sabasior International",
      role: "Software Engineer Lead · Remote",
      title: "IoT online monitoring",
      story: "Led delivery of a real-time monitoring and device-management system. Added RBAC and proactive alerts, improving operational efficiency by 40% and reducing response time by 30%; mentored engineers through reviews and technical guidance.",
      tags: ["Next.js", "Node.js", "Redis", "GCP", "ESP32"],
    },
  ];

  for (const exp of experiences) {
    chunks.push({
      id: exp.id,
      text: `Experience: ${exp.title} at ${exp.org} (${exp.role}), ${exp.period}. ${exp.story} Technologies: ${exp.tags.join(", ")}.`,
      metadata: { section: "experience", title: `${exp.title} — ${exp.org}`, type: "experience" },
    });
  }

  // ── Projects (Selected work) ──────────────────────────────────
  const projects = [
    {
      id: "project-digital-banking",
      num: "01",
      label: "Digital Banking",
      org: "Jago · Dkatalis Lab",
      title: "Banking for 10M+ users",
      copy: "Built customer-facing banking capabilities including multi-pocket accounts, Sharia products, biometric verification and e-KYC—serving one of Indonesia's fastest-growing digital banks.",
      tags: ["Flutter", "TypeScript", "GCP", "PostgreSQL"],
      url: null,
    },
    {
      id: "project-enterprise-hr",
      num: "02",
      label: "Enterprise HR",
      org: "People Experience · Dkatalis Lab",
      title: "One platform for employee journeys",
      copy: "Delivered integrated onboarding, leave management, learning & development, and back-office operations—digitizing end-to-end HR workflows for 100+ employees across five modules.",
      tags: ["Flutter", "Node.js", "Firebase", "Cloud Functions"],
      url: null,
    },
    {
      id: "project-iot-monitoring",
      num: "03",
      label: "IoT Monitoring",
      org: "Sabasior International",
      title: "Operational visibility, in real time",
      copy: "Led delivery of a real-time monitoring and device-management system with RBAC and proactive alerts—improving operational efficiency by 40% and reducing response time by 30%.",
      tags: ["Next.js", "Node.js", "Redis", "GCP", "ESP32"],
      url: null,
    },
    {
      id: "project-openview",
      num: "04",
      label: "Market Intelligence",
      org: "OpenView",
      title: "Indonesian capital market intelligence",
      copy: "Full-stack market intelligence platform for Indonesian equity ownership and energy sector data. Multi-service architecture with cross-app SSO, Supabase-backed projections, and an Energy Intelligence console spanning Migas, Minerba and Renewables.",
      tags: ["Next.js", "NestJS", "Supabase", "Redis", "GCP"],
      url: "https://openview.id",
    },
    {
      id: "project-fresherlab",
      num: "05",
      label: "Job Platform",
      org: "FresherLab",
      title: "Career platform for fresh graduates",
      copy: "End-to-end job application platform with Stripe subscription billing, plan tiers, referral boosts, and webhook-verified fulfillment—built across NestJS microservices with Firebase Auth and Kubernetes-ready CI/CD.",
      tags: ["NestJS", "Stripe", "Firebase Auth", "PostgreSQL", "Docker"],
      url: "https://fresherlab.id",
    },
  ];

  for (const p of projects) {
    const urlPart = p.url ? ` Live site: ${p.url}.` : " (Proprietary — no public URL.)";
    chunks.push({
      id: p.id,
      text: `Project ${p.num} — ${p.label}: "${p.title}" (${p.org}). ${p.copy} Technologies: ${p.tags.join(", ")}.${urlPart}`,
      metadata: { section: "work", title: `${p.title} — ${p.org}`, type: "project" },
    });
  }

  // ── Side Projects ────────────────────────────────────────────
  const sideProjects = [
    {
      id: "side-project-openview",
      label: "Market Intelligence · OpenView",
      title: "Indonesian capital market intelligence",
      copy: "Full-stack platform for exploring Indonesian equity ownership, market data, and energy sector intelligence. Multi-service architecture: Next.js frontend, NestJS APIs, Supabase, Redis, cross-app SSO. Modules include Market Intel (equity/ownership graphs), Energy Intelligence console (Migas, Minerba, Renewables), and a shared design system.",
      tags: ["Next.js", "NestJS", "Supabase", "PostgreSQL", "Redis", "GCP"],
      url: "https://openview.id",
    },
    {
      id: "side-project-fresherlab",
      label: "Job Platform · FresherLab",
      title: "Career platform for fresh graduates",
      copy: "End-to-end job application platform targeting fresh graduates. Subscription billing via Stripe with plan tiers, referral boosts, and webhook-verified fulfillment. NestJS microservices, Firebase Auth, TypeORM/PostgreSQL, Kubernetes-ready CI/CD via GitHub Actions.",
      tags: ["NestJS", "Firebase Auth", "Stripe", "PostgreSQL", "Redis", "Docker", "Kubernetes"],
      url: "https://fresherlab.id",
    },
  ];

  for (const sp of sideProjects) {
    chunks.push({
      id: sp.id,
      text: `Side Project — ${sp.label}: "${sp.title}". ${sp.copy} Technologies: ${sp.tags.join(", ")}. Live site: ${sp.url}.`,
      metadata: { section: "side-projects", title: sp.title, type: "side-project" },
    });
  }

  return chunks;
}
