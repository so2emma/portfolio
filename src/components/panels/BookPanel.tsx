import { PORTFOLIO_DATA } from "@/data/portfolio";

function requestTime(day: string, time: string) {
  const subject = `Call request for ${day} at ${time} WAT`;
  const body = `Hi Emmanuel,\n\nI’d like to schedule a call on ${day} at ${time} WAT (UTC+1).\n\nTopic: `;
  return `mailto:${PORTFOLIO_DATA.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function BookPanel() {
  return (
    <>
      <p>Choose a time in Lagos (WAT, UTC+1) to draft an email. I’ll confirm the date and time by email.</p>
      <div className="schedule">
        {PORTFOLIO_DATA.bookingSlots.map(row => (
          <div key={row.day}>
            <strong>{row.day}</strong>
            {row.slots.map(slot => (
              <a key={slot} href={requestTime(row.fullDay, slot)} aria-label={`Request ${row.fullDay} at ${slot} WAT`}>{slot}</a>
            ))}
          </div>
        ))}
      </div>
      <a href={`mailto:${PORTFOLIO_DATA.email}?subject=Suggesting%20a%20call%20time`}>Suggest another time by email</a>
    </>
  );
}
