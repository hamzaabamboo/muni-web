import axios from "axios";
import { LeaderboardPoint } from "types/Leaderboard";
import { fixWeirdNumbering, getApiUrl } from "./utils";

export const getAllLeaderboard = (server = "jp") => async (event: number) => {
  const res = await axios.get<LeaderboardPoint[]>(
    getApiUrl(
      `/eventdata/t20?all=true&event=${event - 2}${
        server === "en" ? "&en=true" : ""
      }`
    )
  );
  // The API sends no id; sort by time so points are in the order they were recorded.
  return res.data
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .map(fixWeirdNumbering);
};
