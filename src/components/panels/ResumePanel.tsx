import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export function ResumePanel() {
  const { resumePdfUrl, experiences, education } = PORTFOLIO_DATA;
  return (
    <>
      <div className="actions">
        <a href={resumePdfUrl} target="_blank" rel="noreferrer" className="action">Open résumé (PDF) <ArrowUpRight /></a>
        <a href="#contact">Contact me</a>
      </div>
      <section>
        <h3>Experience</h3>
        {experiences.map(exp => (
          <article key={exp.id}>
            <h4>{exp.company}</h4>
            <p>{exp.role}</p>
            <p className="meta">{exp.startDate} – {exp.endDate}, {exp.mode}</p>
            <ul>{exp.bullets.map(text => <li key={text}>{text}</li>)}</ul>
          </article>
        ))}
      </section>
      <section>
        <h3>Education</h3>
        {education.degrees.map(degree => (
          <article key={degree.institution}>
            <h4>{degree.institution}</h4>
            <p>{degree.title}</p>
            <p className="meta">{degree.period}</p>
          </article>
        ))}
      </section>
      <section>
        <h3>Certifications</h3>
        <p>TeSA, 2025</p>
        <ul>{education.certifications.map(cert => <li key={cert.title}>{cert.title}</li>)}</ul>
      </section>
    </>
  );
}
