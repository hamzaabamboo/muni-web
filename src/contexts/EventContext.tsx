import { getEventData } from "api/events";
import { usePromiseEffect } from "hooks/usePromiseEffect";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Event } from "types/Event";
import { getEventImage } from "utils/eventImages";
import { ServerContext } from "./ServerProvider";
import { ThemeContext } from "./ThemeContext";

export const EventContext = createContext<{
  event?: Event;
}>({});

export const EventProvider: React.FC<{
  event?: Event;
  children: React.ReactNode;
}> = ({ event, children }) => {
  const { setBgImage } = useContext(ThemeContext);
  const [_event, setEvent] = useState<Event>(event);
  const { server } = useContext(ServerContext);
  const getData = useCallback(getEventData(server ?? "jp"), [server]);
  if (!event) usePromiseEffect(getData, setEvent);

  const res = useMemo(() => _event || event, [_event, event]);

  useEffect(() => {
    if (res) {
      setBgImage(getEventImage(res.eventid, "background", server ?? "jp"));
    }
  }, [res, server]);

  return (
    <EventContext.Provider value={{ event: res }}>
      {children}
    </EventContext.Provider>
  );
};
