import { PORTFOLIO_DATA } from "@/data/portfolio";

export function RecordPanel() {
  return (
    <>
      {PORTFOLIO_DATA.trackRecord.map(item => (
        <article key={item.label}>
          <h3>{item.label}</h3>
          <p className="metric">{item.metric}</p>
          <p>{item.context}</p>
        </article>
      ))}
      <a href="#work">See the systems behind these results</a>
    </>
  );
}
