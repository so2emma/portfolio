"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function ResumePanel() {
  const linkedIn = PORTFOLIO_DATA.socials.find((s) => s.type === "linkedin");

  return (
    <div className="space-y-8">
      {/* Top quick actions */}
      <div className="flex flex-wrap gap-3">
        <a
          href={PORTFOLIO_DATA.resumePdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-ui text-[11.5px] tracking-[0.12em] uppercase px-4 py-2.5 border inline-flex items-center gap-2 transition-colors"
          style={{
            backgroundColor: "var(--accent-fill)",
            borderColor: "var(--accent-fill)",
            color: "var(--on-accent)",
          }}
        >
          Open full résumé (PDF)
        </a>
        {linkedIn && (
          <a
            href={linkedIn.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui text-[11.5px] tracking-[0.12em] uppercase px-4 py-2.5 border inline-flex items-center transition-colors"
            style={{
              borderColor: "var(--rule-strong)",
              color: "var(--ink)",
            }}
          >
            LinkedIn
          </a>
        )}
      </div>

      {/* Experience */}
      <section>
        <div className="editorial-rule pb-2 mb-4">
          <h3 className="kicker m-0" style={{ color: "var(--ink)" }}>
            Experience
          </h3>
        </div>

        <div className="space-y-6">
          {PORTFOLIO_DATA.experiences.map((exp) => (
            <div
              key={exp.id}
              className="pb-5 border-b last:border-b-0 last:pb-0"
              style={{ borderColor: "var(--rule)" }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                <span className="kicker">
                  {exp.startDate} – {exp.endDate}
                </span>
                <span className="kicker">{exp.mode}</span>
              </div>
              <h4
                className="font-display text-[20px] leading-[1.2] m-0"
                style={{ color: "var(--ink)" }}
              >
                {exp.company}
              </h4>
              <p
                className="font-editorial italic text-[15px] m-0 mb-2.5"
                style={{ color: "var(--accent)" }}
              >
                {exp.role}
              </p>
              <ul className="list-disc pl-4 m-0 space-y-1.5">
                {exp.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="font-editorial text-[15px] leading-[1.5]"
                    style={{ color: "var(--ink-2)" }}
                  >
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section>
        <div className="editorial-rule pb-2 mb-4">
          <h3 className="kicker m-0" style={{ color: "var(--ink)" }}>
            Education
          </h3>
        </div>
        <div className="space-y-4">
          {PORTFOLIO_DATA.education.degrees.map((deg) => (
            <div key={deg.institution}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4
                  className="font-display text-[18px] leading-[1.2] m-0"
                  style={{ color: "var(--ink)" }}
                >
                  {deg.institution}
                </h4>
                <span className="kicker">{deg.period}</span>
              </div>
              <p
                className="font-editorial text-[15px] m-0 mt-0.5"
                style={{ color: "var(--ink-2)" }}
              >
                {deg.title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section>
        <div className="editorial-rule pb-2 mb-4">
          <h3 className="kicker m-0" style={{ color: "var(--ink)" }}>
            Certifications — TeSA, 2025
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PORTFOLIO_DATA.education.certifications.map((cert) => (
            <div
              key={cert.title}
              className="px-3 py-2 border font-editorial text-[14.5px]"
              style={{
                borderColor: "var(--rule)",
                backgroundColor: "var(--paper-2)",
                color: "var(--ink)",
              }}
            >
              {cert.title}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
