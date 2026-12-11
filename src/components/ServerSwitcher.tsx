import { Button, ButtonGroup, HStack, Text } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useContext } from "react";
import { ServerContext } from "src/contexts/ServerProvider";
import { getAbsolutePath } from "utils/assets";

// Pages that exist on both servers: switching keeps you on the same page.
const sharedPages = [
  "/",
  "/player",
  "/graph",
  "/analyze",
  "/live",
  "/daily",
  "/leaderboards",
  "/event",
];

const getTargetPath = (pathname: string, target: "jp" | "en") => {
  const jpPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  const page = sharedPages.includes(jpPath) ? jpPath : "/";
  if (target === "jp") return page;
  return page === "/" ? "/en" : `/en${page}`;
};

const servers = [
  { id: "jp", label: "JP" },
  { id: "en", label: "EN" },
] as const;

export const ServerSwitcher = () => {
  const { server } = useContext(ServerContext);
  const { pathname } = useRouter();
  const current = server === "en" ? "en" : "jp";

  return (
    <HStack spacing={2} role="group" aria-label="Game server">
      <Text fontSize="sm" fontWeight="semibold" color="gray.500">
        Server
      </Text>
      <ButtonGroup size="sm" isAttached colorScheme="blue">
        {servers.map((s) => {
          const isCurrent = s.id === current;
          return (
            <Button
              key={s.id}
              as="a"
              href={getAbsolutePath(getTargetPath(pathname, s.id))}
              variant={isCurrent ? "solid" : "outline"}
              aria-current={isCurrent ? "page" : undefined}
              // The current server is not a link target, just a highlighted state.
              pointerEvents={isCurrent ? "none" : undefined}
              minW="44px"
            >
              {s.label}
            </Button>
          );
        })}
      </ButtonGroup>
    </HStack>
  );
};
