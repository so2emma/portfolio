import { PORTFOLIO_DATA } from "@/data/portfolio";

export function WorkPanel() {
  return (
    <>
      <div className="actions"><a href="#built">Open source</a><a href="#record">Results</a></div>
      {PORTFOLIO_DATA.selectedSystems.map(item => (
        <article key={item.id}>
          <h3>{item.title}</h3>
          <p className="meta">{item.org}, {item.period}</p>
          <p>{item.summary} {item.impact}</p>
          <p className="meta">{item.stack.join(", ")}</p>
        </article>
      ))}
    </>
  );
}
