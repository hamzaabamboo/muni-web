// Prints the events that have started on each server, one line per server, e.g.
//   jp 1,2,...,270
//   en 1,2,...,270
// The deploy workflow compares this with the copy saved at the last deploy, so a
// scheduled run rebuilds the site (and its events lists) once a new event starts.
// Event numbers match the site's (API eventid + 2). Exits 1 if the API can't be read.

const base = (
  process.env.NEXT_PUBLIC_EVENT_API_URL || "https://150-136-80-37.sslip.io"
).replace(/\/$/, "");

const startedIds = async (en) => {
  const res = await fetch(`${base}/ev?all=true${en ? "&en=true" : ""}`, {
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`${res.status} from /ev (${en ? "en" : "jp"})`);
  const events = await res.json();
  if (!Array.isArray(events)) throw new Error("unexpected /ev response");
  const now = Date.now();
  return events
    .filter((e) => Date.parse(e.startdate) <= now)
    .map((e) => Number(e.eventid) + 2)
    .sort((a, b) => a - b);
};

try {
  const [jp, en] = await Promise.all([startedIds(false), startedIds(true)]);
  console.log(`jp ${jp.join(",")}`);
  console.log(`en ${en.join(",")}`);
} catch (error) {
  console.error(`Could not list started events: ${error.message}`);
  process.exit(1);
}
