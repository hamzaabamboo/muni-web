import axios from "axios";
import { mkdir, stat, writeFile } from "fs/promises";
import { groupBy } from "lodash";
import { join } from "path";
import { LeaderboardPoint, Tier } from "types/Leaderboard";
import { Event } from "../src/@types/Event";
import { fixWeirdNumbering, getApiUrl } from "../src/api/utils";
import { decrypt, encrypt } from "../src/utils/encryption";
import { groupByTime } from "../src/utils/groupByTime";

require("dotenv").config();

const RETRY_WINDOW = 7 * 24 * 60 * 60 * 1000;
const http = axios.create({ timeout: 120000 });

const serialize = (data: LeaderboardPoint[]) => {
  return data.map((item) => {
    const {
      id,
      eventid,
      rank,
      date,
      name,
      description,
      difference,
      points,
      playerid,
    } = item;
    return [
      id,
      eventid,
      rank,
      date,
      name,
      description,
      difference,
      points,
      playerid,
    ];
  });
};
async function archiveEvent(e: Event, en: boolean) {
  const path = join(
    __dirname,
    `../data/${en ? "en/" : ""}results/${e.eventid}`
  );
  const exists = await stat(path).then(
    () => true,
    () => false
  );
  if (exists && Date.now() - Date.parse(e.enddate) > RETRY_WINDOW) return;

  console.log("fetching", e.eventid, en ? "(en)" : "");
  const points = (
    await http.get<LeaderboardPoint[]>(
      getApiUrl(
        `/eventdata/t20?all=true&event=${e.eventid - 2}${en ? "&en=true" : ""}`
      )
    )
  ).data;
  if (!Array.isArray(points)) throw new Error("unexpected response");
  if (points.length === 0) {
    console.log("no data", e.eventid, en ? "(en)" : "");
    return;
  }

  const prunedPoints = Object.values(
    groupBy(points, (p) => p.rank as Tier)
  ).flatMap((g) =>
    groupByTime(g, 300000)
      .map((d) => d.data.slice(-1)[0])
      .filter((d) => !!d)
  );
  const data = JSON.stringify(serialize(prunedPoints));
  if (exists) {
    const previous = await decrypt(path);
    if (previous === data || JSON.parse(previous).length > prunedPoints.length)
      return;
  }
  await writeFile(path, await encrypt(data));
}

async function getEventData(en = false) {
  const events = (
    await http.get<Event[]>(getApiUrl(`/ev?all=true${en ? "&en=true" : ""}`))
  ).data.map(fixWeirdNumbering);
  await mkdir(join(__dirname, `../data/${en ? "en/" : ""}results`), {
    recursive: true,
  });

  for (const e of events.filter((e) => Date.parse(e.enddate) < Date.now())) {
    try {
      await archiveEvent(e, en);
    } catch (error) {
      console.error(e.eventid, en ? "(en)" : "", "failed", error.message);
      process.exitCode = 1;
    }
  }
}

async function main() {
  if (!process.env.MAGIC) throw new Error("MAGIC is required");
  await getEventData();
  await getEventData(true);
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
