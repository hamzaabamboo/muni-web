import { Button, Flex } from "@chakra-ui/react";
import Link from "next/link";
import { useRouter } from "next/router";

// JP and EN share the same pages; EN ones live under /en.
const paths = [
  {
    label: "Muniboard",
    url: "/",
  },
  {
    label: "Player",
    url: "/player",
  },
  {
    label: "Graph",
    url: "/graph",
  },
  {
    label: "Analyze",
    url: "/analyze",
  },
  {
    label: "Live",
    url: "/live",
  },
  {
    label: "Daily",
    url: "/daily",
  },
  {
    label: "Other Leaderboards",
    url: "/leaderboards",
  },
];
export const Navigation = ({ en }: { en?: boolean }) => {
  const router = useRouter();
  return (
    <Flex py={2} mb={2} justifyContent={["center", "start"]} flexWrap="wrap">
      {paths
        .map((p) =>
          en ? { ...p, url: p.url === "/" ? "/en" : `/en${p.url}` } : p
        )
        .map((p) => (
          // Link wraps the button so the whole button is clickable, not just its text.
          <Link href={p.url} passHref key={p.url}>
            <Button
              as="a"
              mx={2}
              p={2}
              rounded="md"
              colorScheme="blue"
              variant={router.pathname === p.url ? "solid" : "outline"}
              fontSize="lg"
            >
              {p.label}
            </Button>
          </Link>
        ))}
    </Flex>
  );
};
