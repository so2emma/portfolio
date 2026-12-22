import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export function BuiltPanel() {
  return PORTFOLIO_DATA.projects.map(project => (
    <article key={project.id}>
      <h3><a href={project.githubUrl} target="_blank" rel="noreferrer">{project.name}<ArrowUpRight /></a></h3>
      <p>{project.description}</p>
      <p className="meta">{project.tags.join(", ")}</p>
    </article>
  ));
}
