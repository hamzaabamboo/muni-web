import axios from "axios";
import { Leaderboard, LeaderboardConfig } from "types/Leaderboard";
import { fixWeirdNumbering, getApiUrl } from "./utils";

export const getMiniLeaderboardOverview = async (
  eventid: number,
  server = "jp"
) => {
  const res = await axios.get<
    {
      eventid: string;
      leaderboardtype: string;
      leaderboardid: string;
    }[]
  >(
    getApiUrl(
      `/event/leaderboard?eventid=${eventid}&overview=true${
        server === "en" ? "&en=true" : ""
      }`
    )
  );
  return res.data
    .map((d) => ({
      eventid: Number(d.eventid),
      leaderboardType: Number(d.leaderboardtype),
      leaderboardId: Number(d.leaderboardid),
    }))
    .map(fixWeirdNumbering);
};

export const getLeaderboardUrls = (server = "jp") =>
  ["t20", "t50"].map((board) =>
    getApiUrl(`/eventdata/${board}${server === "en" ? "?en=true" : ""}`)
  );

export const getLeaderboardData =
  (server = "jp") =>
  async (config?: LeaderboardConfig): Promise<Leaderboard> => {
    if (!config) {
      const res = await Promise.all(
        getLeaderboardUrls(server).map((url) => axios.get<Leaderboard>(url))
      );
      return res
        .map((e) => e.data)
        .reduce((acc, curr) => [...acc, ...curr])
        .sort((a, b) => a.rank - b.rank)
        .map(fixWeirdNumbering);
    } else {
      // Always name the event: without an id the API uses the active event, and
      // returns nothing between one event ending and the next one starting.
      const res = await Promise.all([
        axios.get<Leaderboard>(
          getApiUrl(
            `/event/leaderboard?eventid=${config.eventid - 2}&leaderboardType=${
              config.leaderboardType
            }&leaderboardId=${config.leaderboardId}${
              server === "en" ? "&en=true" : ""
            }`
          )
        ),
      ]);
      return res
        .map((e) => e.data)
        .reduce((acc, curr) => [...acc, ...curr])
        .sort((a, b) => a.rank - b.rank)
        .map(fixWeirdNumbering);
    }
  };
