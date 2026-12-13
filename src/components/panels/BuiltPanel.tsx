"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function BuiltPanel() {
  return (
    <div className="space-y-6">
      <p className="font-editorial text-[16px] m-0" style={{ color: "var(--ink-2)" }}>
        Open-source repositories, backend prototypes, and developer tooling built outside day-job systems.
      </p>

      <div className="divide-y" style={{ borderColor: "var(--rule)" }}>
        {PORTFOLIO_DATA.projects.map((project) => (
          <article
            key={project.id}
            className="py-5 first:pt-2"
            style={{ borderColor: "var(--rule)" }}
          >
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <span className="kicker">
                {project.id} · {project.language}
              </span>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-ui text-[11px] tracking-[0.1em] uppercase underline underline-offset-4"
                style={{ color: "var(--accent)" }}
              >
                GitHub
              </a>
            </div>

            <h3
              className="font-display text-[22px] leading-[1.18] m-0 mb-2"
              style={{ color: "var(--ink)" }}
            >
              {project.name}
            </h3>

            <p
              className="font-editorial text-[15.5px] leading-[1.55] m-0 mb-3"
              style={{ color: "var(--ink-2)" }}
            >
              {project.description}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-ui text-[10.5px] tracking-[0.06em] px-2 py-0.5 border"
                  style={{
                    borderColor: "var(--rule)",
                    color: "var(--ink-2)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
