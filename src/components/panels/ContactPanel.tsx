import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { LagosClock } from "../workspace/RoomEntrance";

export function ContactPanel() {
  const [status, setStatus] = useState<"Copy email" | "Copying…" | "Copied" | "Try again">("Copy email");

  async function copyEmail() {
    setStatus("Copying…");
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.email);
      setStatus("Copied");
    } catch {
      setStatus("Try again");
    }
  }

  return (
    <>
      <section>
        <p>For engineering roles or questions about my work, email me at</p>
        <a href={`mailto:${PORTFOLIO_DATA.email}`}>{PORTFOLIO_DATA.email}</a>
        <div className="actions">
          <button className="action copy" onClick={copyEmail} disabled={status === "Copying…"}>{status}</button>
          <a href="#book">Request a call</a>
        </div>
        <p role="status">
          {status === "Try again" && "The browser couldn’t copy my email. Select the address above and copy it manually."}
          {status === "Copied" && "Email address copied."}
        </p>
      </section>
      <LagosClock />
      <div className="actions">
        {PORTFOLIO_DATA.socials.filter(item => item.type !== "email").map(item => (
          <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={17} /></a>
        ))}
      </div>
    </>
  );
}
