import { Button, HStack, Text } from "@chakra-ui/react";
import { getMiniLeaderboardOverview } from "api/getLeaderboardData";
import { getWeirdEventType } from "api/utils";
import { usePromiseEffect } from "hooks/usePromiseEffect";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EventContext } from "src/contexts/EventContext";
import { MiniLeaderboardContext } from "src/contexts/MiniLeaderboardContext";
import { ServerContext } from "src/contexts/ServerProvider";
import { LeaderboardConfig } from "types/Leaderboard";

interface IEventAggregationMap {
  eventId: number;
  aggregationType: string;
  pointTypeName: string;
  pointTypeIconName: string;
}

// "daily": boards with a non-zero index, one per event day.
// "event": index 0 boards, which depend on the event type.
export type MiniLeaderboardMode = "daily" | "event";

// Names for index 0 boards by event type. Types not listed keep the default name.
const eventBoardNames: Record<string, string> = {
  Poker: "Poker Coin Rankings",
};

export const MiniLeaderboardPicker = ({
  mode,
}: {
  mode: MiniLeaderboardMode;
}) => {
  const { server } = useContext(ServerContext);
  const { event } = useContext(EventContext);
  const { lbConfig, setLbConfig } = useContext(MiniLeaderboardContext);
  const [allBoards, setAllBoards] = useState<LeaderboardConfig[]>();
  const [labelsMap, setLablesMap] = useState<Record<string, any>>();
  const fn = useCallback(
    () =>
      event
        ? getMiniLeaderboardOverview(event.eventid - 2, server)
        : Promise.resolve(undefined),
    [event, server]
  );
  const fn2 = useCallback(
    () => import("../constants/eventAggregration.json"),
    []
  );
  usePromiseEffect(fn2, setLablesMap);
  usePromiseEffect(fn, setAllBoards);

  const data = useMemo(
    () =>
      (allBoards ?? [])
        .filter((d) =>
          mode === "daily" ? d.leaderboardId !== 0 : d.leaderboardId === 0
        )
        .sort(
          (a, b) =>
            a.leaderboardType - b.leaderboardType ||
            a.leaderboardId - b.leaderboardId
        ),
    [allBoards, mode]
  );

  useEffect(() => {
    if (!lbConfig && data.length > 0) {
      // Daily: start on the latest day. Event: start on the first board.
      setLbConfig(mode === "daily" ? data[data.length - 1] : data[0]);
    }
  }, [data]);

  const eventType = event ? String(getWeirdEventType(event)) : undefined;

  const getLabel = (d: LeaderboardConfig) => {
    if (mode === "daily") return `Day ${d.leaderboardId}`;
    if (eventType in eventBoardNames) return eventBoardNames[eventType];
    return labelsMap && d.leaderboardType in labelsMap
      ? getLabels(labelsMap[d.leaderboardType], d.leaderboardId)
      : `(${d.leaderboardType}, ${d.leaderboardId})`;
  };

  if (allBoards && data.length === 0)
    return (
      <Text py={4} textAlign="center">
        {mode === "daily"
          ? "No daily leaderboards for this event."
          : "No other leaderboards for this event."}
      </Text>
    );

  return (
    <HStack flexWrap="wrap">
      {data.map((d) => {
        const label = getLabel(d);
        const isSelected =
          d.leaderboardType === lbConfig?.leaderboardType &&
          d.leaderboardId === lbConfig?.leaderboardId;
        return (
          <Button
            variant={isSelected ? "solid" : "default"}
            key={`${d.leaderboardType}-${d.leaderboardId}`}
            onClick={() => setLbConfig(d)}
          >
            {label}
          </Button>
        );
      })}
    </HStack>
  );
};

const getLabels = (map: IEventAggregationMap, id?: number) => {
  switch (map?.aggregationType) {
    case "MainAddPoint":
      return "Overall";
    default:
      return `${map?.pointTypeName ?? ""}${id !== 0 ? ` ${id}` : ""}`;
  }
};
