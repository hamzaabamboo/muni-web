import { Box } from "@chakra-ui/react";
import { EventInfo } from "components/EventInfo";
import { MiniLeaderboard } from "components/MiniLeaderboard";
import { MiniLeaderboardPicker } from "components/MiniLeaderboardPicker";
import { Navigation } from "components/Navigation";
import { DateTime } from "luxon";
import router from "next/router";
import React, { useContext, useEffect } from "react";
import { EventContext } from "src/contexts/EventContext";
import { MiniLeaderboardProvider } from "src/contexts/MiniLeaderboardContext";

import { PageProps } from "types/PageProps";

export const getStaticProps = async () => {
  return {
    props: {
      server: "en",
      head: {
        title: `Muni Web | Groovy Mix EN server`,
      },
    } as PageProps,
  };
};

export default function Home() {
  const { event } = useContext(EventContext);

  return (
    <>
      <EventInfo />
      <Navigation en />
      <Box px={2} w="full">
        <MiniLeaderboardProvider>
          <MiniLeaderboardPicker mode="event" />
          <MiniLeaderboard />
        </MiniLeaderboardProvider>
      </Box>
    </>
  );
}
