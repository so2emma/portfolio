import { PORTFOLIO_DATA } from "@/data/portfolio";

export function AboutPanel() {
  const { about } = PORTFOLIO_DATA;
  return (
    <>
      <section>
        <h3>{about.lead}</h3>
        {about.paragraphs.map(text => <p key={text}>{text}</p>)}
      </section>
      <section>
        <h3>Skills</h3>
        {about.skillGroups.map(group => (
          <p key={group.label}><strong>{group.label}</strong><br />{group.items.join(", ")}</p>
        ))}
      </section>
      <div className="actions"><a href="#resume">Read my résumé</a><a href="#contact">Contact me</a></div>
    </>
  );
}
