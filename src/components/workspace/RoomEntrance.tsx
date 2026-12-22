import Image from "next/image";
import { ArrowRight, ArrowUpRight, Globe2 } from "lucide-react";
import { useEffect, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export function LagosClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit",
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const id = window.setInterval(update, 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="clock">
      <Globe2 size={19} /> {PORTFOLIO_DATA.location}
      <span>{time && `${time} WAT`}</span>
    </span>
  );
}

export function RoomEntrance() {
  return (
    <>
      <main className="cover">
        <div className="intro">
          <h1>Emmanuel <em>Oso
            <svg viewBox="0 0 225 25" aria-hidden="true" fill="currentColor">
              <path d="M2 17C43 6 164 -1 216 6Q225 7 222 9C159 7 63 12 8 22Q0 22 2 17Z"/>
              <path d="M44 22Q111 10 188 12Q196 14 189 15Q131 15 47 24Z"/>
            </svg>
          </em></h1>
          <p>I’m a backend engineer at NIBSS. {PORTFOLIO_DATA.tagline}</p>
          <a className="action" href="#work">View my work <ArrowRight /></a>
        </div>
        <a href="#room" className="illustration" aria-label="Explore my room in 3D">
          <Image src="/desk.webp" width={1402} height={1122} priority unoptimized
            alt="An ink drawing of my desk overlooking the Lagos lagoon and Lekki bridge" />
          <span>Explore my room in 3D
            <svg width="72" height="52" viewBox="0 0 72 52" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path strokeWidth="1.8" d="M2 43C39 48 65 28 62 5M51 19Q58 11 62 4Q66 13 70 18" />
            </svg>
          </span>
        </a>
      </main>
      <footer>
        <LagosClock />
        <div className="socials">
          {PORTFOLIO_DATA.socials.filter(item => item.type !== "x").map(item => (
            <a key={item.type} href={item.href} target={item.type === "email" ? undefined : "_blank"} rel="noreferrer">
              {item.label} <ArrowUpRight size={17} />
            </a>
          ))}
        </div>
      </footer>
    </>
  );
}
