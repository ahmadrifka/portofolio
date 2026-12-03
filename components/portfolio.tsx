"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Bot, Code2, Database, Smartphone, Server } from "lucide-react";

const reveal = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: .6 } } };
const stagger = { show: { transition: { staggerChildren: .11 } } };

const skills = [
  { title: "Product engineering", copy: "From mobile interfaces to web platforms—building clear, dependable experiences that hold up in production.", tags: ["Flutter", "React", "Next.js", "TypeScript"], Icon: Code2 },
  { title: "Mobile systems", copy: "Shipping critical customer journeys in digital banking, including onboarding, identity verification and product workflows.", tags: ["Flutter", "Kotlin", "React Native"], Icon: Smartphone },
  { title: "Backend & infrastructure", copy: "Designing secure APIs and distributed services with a focus on reliability, observability and scale.", tags: ["Node.js", "GCP", "PostgreSQL", "Kafka"], Icon: Server },
  { title: "AI engineering", copy: "Trained on the full stack of building AI systems from scratch at Rework Academy—model training, fine-tuning, RAG, vector databases, and LLM orchestration—applied with a production engineer's rigour.", tags: ["Model training", "RAG", "Fine-tuning", "LLM pipelines", "Vector DBs"], Icon: Bot },
];

const projects = [
  { num: "01", label: "DIGITAL BANKING", org: "Jago · Dkatalis Lab", title: "Banking for 10M+ users", copy: "Built customer-facing banking capabilities including multi-pocket accounts, Sharia products, biometric verification and e-KYC—serving one of Indonesia's fastest-growing digital banks.", tags: ["Flutter", "TypeScript", "GCP", "PostgreSQL"] },
  { num: "02", label: "ENTERPRISE HR", org: "People Experience · Dkatalis Lab", title: "One platform for employee journeys", copy: "Delivered integrated onboarding, leave management, learning & development, and back-office operations—digitizing end-to-end HR workflows for 100+ employees across five modules.", tags: ["Flutter", "Node.js", "Firebase", "Cloud Functions"] },
  { num: "03", label: "IOT MONITORING", org: "Sabasior International", title: "Operational visibility, in real time", copy: "Led delivery of a real-time monitoring and device-management system with RBAC and proactive alerts—improving operational efficiency by 40% and reducing response time by 30%.", tags: ["Next.js", "Node.js", "Redis", "GCP", "ESP32"] },
  { num: "04", label: "MARKET INTELLIGENCE", org: "OpenView", title: "Indonesian capital market intelligence", copy: "Full-stack market intelligence platform for Indonesian equity ownership and energy sector data. Multi-service architecture with cross-app SSO, Supabase-backed projections, and an Energy Intelligence console spanning Migas, Minerba and Renewables.", tags: ["Next.js", "NestJS", "Supabase", "Redis", "GCP"], url: "https://openview.id" },
  { num: "05", label: "JOB PLATFORM", org: "FresherLab", title: "Career platform for fresh graduates", copy: "End-to-end job application platform with Stripe subscription billing, plan tiers, referral boosts, and webhook-verified fulfillment—built across NestJS microservices with Firebase Auth and Kubernetes-ready CI/CD.", tags: ["NestJS", "Stripe", "Firebase Auth", "PostgreSQL", "Docker"], url: "https://fresherlab.id" },
];

const sideProjects = [
  {
    label: "MARKET INTELLIGENCE · OPENVIEW",
    title: "Indonesian capital market intelligence",
    copy: "Full-stack platform for exploring Indonesian equity ownership, market data, and energy sector intelligence. Multi-service architecture: Next.js frontend, NestJS APIs, Supabase, Redis, cross-app SSO. Modules include Market Intel (equity/ownership graphs), Energy Intelligence console (Migas, Minerba, Renewables), and a shared design system.",
    tags: ["Next.js", "NestJS", "Supabase", "PostgreSQL", "Redis", "GCP"],
    url: "https://openview.id",
  },
  {
    label: "JOB PLATFORM · FRESHERLAB",
    title: "Career platform for fresh graduates",
    copy: "End-to-end job application platform targeting fresh graduates. Subscription billing via Stripe with plan tiers, referral boosts, and webhook-verified fulfillment. NestJS microservices, Firebase Auth, TypeORM/PostgreSQL, Kubernetes-ready CI/CD via GitHub Actions.",
    tags: ["NestJS", "Firebase Auth", "Stripe", "PostgreSQL", "Redis", "Docker", "Kubernetes"],
    url: "https://fresherlab.id",
  },
];

export default function Portfolio() {
  return (
    <main>
      {/* ── Nav ─────────────────────────────────────── */}
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#home">AR<span style={{ color: "#555" }}>.</span></a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#about">About</a>
            <a href="#experience">Experience</a>
            <a href="#capabilities">Capabilities</a>
            <a href="#work">Work</a>
            <a href="#side-projects">Projects</a>
          </nav>
          <a className="nav-cta" href="#contact">Let's talk</a>
        </div>
      </header>

      {/* ── Hero (dark) ──────────────────────────────── */}
      <section className="wrap hero" id="home">
        <motion.div initial="hidden" animate="show" variants={reveal}>
          <div className="kicker">Senior software engineer · Jakarta, Indonesia</div>
          <h1>Building systems<br />people rely on.</h1>
          <p>Six years shipping production software across digital banking, enterprise platforms and IoT. AI Engineering graduate of Rework Academy—trained on model building, RAG, and LLM pipelines—now bringing that engineering discipline to AI-powered products.</p>
          <div className="actions">
            <a className="button" href="#work">Explore selected work <ArrowUpRight size={14} /></a>
            <a className="text-link" href="mailto:ahmadrifka@gmail.com">Get in touch</a>
          </div>
        </motion.div>

        <div className="stage" aria-label="A laptop opening to reveal Ahmad's portfolio">
          <div className="float-label one">ENGINEERED FOR SCALE</div>
          <div className="float-label two">SOFTWARE → AI</div>
          <div className="laptop">
            <div className="screen">
              <div className="screen-content">
                <span>Ahmad Rifqa Nurmisuari</span>
                <b>Engineer<span style={{ color: "#444" }}>.</span></b>
              </div>
            </div>
            <div className="base" />
          </div>
        </div>
      </section>

      {/* ── About (light) ───────────────────────────── */}
      <section className="section section-light" id="about">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="mono">Profile</div>
              <h2>Production first.<br />Curious by design.</h2>
            </div>
            <p>I care about the details that make software dependable: thoughtful architecture, secure systems, measurable performance and teams that deliver together.</p>
          </div>
          <div className="stats">
            <div className="stat"><strong>6 yrs</strong><span>Building and shipping software</span></div>
            <div className="stat"><strong>10M+</strong><span>Users supported in digital banking</span></div>
            <div className="stat"><strong>40%</strong><span>Operational efficiency improvement</span></div>
          </div>
        </div>
      </section>

      {/* ── Experience (dark) ───────────────────────── */}
      <section className="section section-dark" id="experience">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="mono">Experience</div>
              <h2>Built in production.</h2>
            </div>
            <p>Product engineering across regulated finance, enterprise HR and connected-device operations.</p>
          </div>
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: .12 }} variants={stagger}>
            <motion.article className="story" variants={reveal}>
              <div className="story-meta">2026<br />Rework Academy<br />AI Engineering Bootcamp · Graduate</div>
              <div>
                <h3>AI Engineering Bootcamp</h3>
                <p>Completed an intensive AI engineering programme covering the full stack of building AI systems from scratch—model training fundamentals, fine-tuning, retrieval-augmented generation (RAG), vector databases, LLM orchestration, and productionising AI pipelines. Bridging six years of production software engineering with hands-on AI system design.</p>
                <div className="tags"><span className="tag">Model training</span><span className="tag">RAG</span><span className="tag">Fine-tuning</span><span className="tag">Vector DBs</span><span className="tag">LLM pipelines</span></div>
              </div>
            </motion.article>
            <motion.article className="story" variants={reveal}>
              <div className="story-meta">Jan 2023 — Present<br />Dkatalis Lab<br />Senior Software Engineer</div>
              <div>
                <h3>Digital banking platform</h3>
                <p>Architected and shipped multi-pocket banking, Sharia products, biometric verification and e-KYC. Partnered across mobile, backend and core banking teams to deliver secure customer journeys for a platform serving 10M+ users.</p>
                <div className="tags"><span className="tag">Flutter</span><span className="tag">TypeScript</span><span className="tag">GCP</span><span className="tag">PostgreSQL</span><span className="tag">Grafana</span><span className="tag">Datadog</span></div>
              </div>
            </motion.article>
            <motion.article className="story" variants={reveal}>
              <div className="story-meta">Dec 2019 — 2023<br />Dkatalis Lab<br />Software Engineer</div>
              <div>
                <h3>People Experience apps</h3>
                <p>Built an employee platform spanning onboarding, leave management, learning and development, and back-office operations—digitizing workflows for 100+ employees across five integrated HR modules.</p>
                <div className="tags"><span className="tag">Flutter</span><span className="tag">Node.js</span><span className="tag">Firebase</span><span className="tag">Cloud Functions</span></div>
              </div>
            </motion.article>
            <motion.article className="story" variants={reveal}>
              <div className="story-meta">Oct 2020 — Present<br />Sabasior International<br />Software Engineer Lead · Remote</div>
              <div>
                <h3>IoT online monitoring</h3>
                <p>Led delivery of a real-time monitoring and device-management system. Added RBAC and proactive alerts, improving operational efficiency by 40% and reducing response time by 30%; mentored engineers through reviews and technical guidance.</p>
                <div className="tags"><span className="tag">Next.js</span><span className="tag">Node.js</span><span className="tag">Redis</span><span className="tag">GCP</span><span className="tag">ESP32</span></div>
              </div>
            </motion.article>
          </motion.div>
        </div>
      </section>

      {/* ── Capabilities (light) ────────────────────── */}
      <section className="section section-light" id="capabilities">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="mono">Capabilities</div>
              <h2>From interface<br />to intelligence.</h2>
            </div>
            <p>A broad engineering toolkit, grounded in the practical work of making products reliable at scale.</p>
          </div>
          <div className="skill-grid">
            {skills.map(({ title, copy, tags, Icon }, i) => (
              <motion.article className="skill-card" key={title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * .08, duration: .55 }}>
                <div className="illustration" aria-hidden="true"><Icon strokeWidth={.9} /></div>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <div className="tags" style={{ marginTop: 18 }}>{tags.map(t => <span className="tag" key={t}>{t}</span>)}</div>
                </div>
              </motion.article>
            ))}
          </div>
          <div className="skills-footer mono">
            <Database size={12} style={{ verticalAlign: "middle", marginRight: 7, opacity: .5 }} />
            Databases · security · observability · distributed systems · CI/CD
          </div>
        </div>
      </section>

      {/* ── Selected work (dark) ────────────────────── */}
      <section className="section section-dark" id="work">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="mono">Selected work</div>
              <h2>Systems with<br />real stakes.</h2>
            </div>
            <p>Five products shipped across banking, enterprise HR, IoT, market intelligence and career tech. Details are intentionally high-level to respect proprietary systems.</p>
          </div>
          <div className="work-list">
            {projects.map((p, i) => (
              <motion.article className="work-item" key={p.title}
                initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .2 }} transition={{ duration: .6 }}>
                <div className="work-num">{p.num}</div>
                <div className="work-meta">
                  <span className="work-label">{p.label}</span>
                  <span className="work-org">{p.org}</span>
                </div>
                <div className="work-body">
                  <h3>{p.title}</h3>
                  <p>{p.copy}</p>
                  <div className="tags" style={{ marginTop: 20 }}>{p.tags.map(t => <span className="tag" key={t}>{t}</span>)}</div>
                </div>
                <div className="work-action">
                  {"url" in p && p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className="work-link">
                      Visit site <ArrowUpRight size={14} />
                    </a>
                  ) : (
                    <span className="work-link work-link-muted">Proprietary</span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Side projects (light) ────────────────────── */}
      <section className="section section-light" id="side-projects">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="mono">Side projects</div>
              <h2>Built outside<br />the day job.</h2>
            </div>
            <p>Personal products built end-to-end—architecture, backend, frontend and infrastructure—from scratch.</p>
          </div>
          <div className="project-grid project-grid-2">
            {sideProjects.map((p, i) => (
              <motion.article className="project" key={p.title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * .1, duration: .55 }} style={{ minHeight: 340 }}>
                <div>
                  <div className="mono" style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>{p.label}</span>
                    <span style={{ opacity: .35 }}>PERSONAL</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.copy}</p>
                  <div className="tags" style={{ marginTop: 18 }}>{p.tags.map(t => <span className="tag" key={t}>{t}</span>)}</div>
                </div>
                <div className="project-footer">
                  <div className="mono">ARCHITECTURE · FULLSTACK · PRODUCTION</div>
                  <a href={p.url} target="_blank" rel="noreferrer" className="visit-link">
                    Visit site <ArrowUpRight size={12} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact (dark) ───────────────────────────── */}
      <section className="section section-dark" id="contact">
        <div className="wrap">
          <div className="contact-layout">
            <div>
              <div className="mono">Next chapter</div>
              <h2>Let's build<br />something useful.</h2>
              <p style={{ opacity: .55, fontSize: 13, lineHeight: 1.75, marginTop: 16, maxWidth: 460 }}>
                Interested in senior engineering roles at the intersection of software and AI.
              </p>
            </div>
            <div className="contact-panel">
              <div className="contact-email-label mono">Reach me directly</div>
              <a className="contact-email" href="mailto:ahmadrifka@gmail.com">ahmadrifka@gmail.com <ArrowUpRight size={16} /></a>
              <div className="contact-links">
                <a href="https://www.linkedin.com/in/ahmad-rifqa-nurmisuari-53b6901b0" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────── */}
      <footer className="wrap footer">
        <span>Contact: <a href="mailto:ahmadrifka@gmail.com">ahmadrifka@gmail.com</a></span>
        <span>Jakarta, Indonesia</span>
      </footer>
    </main>
  );
}
