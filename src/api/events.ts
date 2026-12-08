import axios from "axios";
import { Event } from "types/Event";
import { fixWeirdNumbering, getApiUrl } from "./utils";

export const getEventData = (server = "jp") => async (): Promise<Event> => {
  const res = await axios.get<Event>(
    getApiUrl(`/ev?${server === "en" ? "en=true" : ""}`)
  );
  return fixWeirdNumbering(res.data);
};

export const getAllEvents = (server = "jp") => async (): Promise<Event[]> => {
  const res = await axios.get<Event[]>(
    getApiUrl(
      `/ev?all=true${
        server === "en" ? "&en=true" : ""
      }`
    )
  );
  return res.data.map(fixWeirdNumbering);
};
