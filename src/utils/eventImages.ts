import { DJServer } from "types/Server";

// Event art (banner, title logo, background) is served from the d4dj-images repo:
//   <base>/events/<jp|en>/<eventid>/<file>
// where <eventid> is the event number muni-web uses (after fixWeirdNumbering).
const EVENT_IMAGE_BASE = (
  process.env.NEXT_PUBLIC_EVENT_IMAGE_URL || "https://d4dj-images.pages.dev"
).replace(/\/$/, "");

const FILES = {
  banner: "banner_event.png",
  logo: "title_logo.png",
  background: "background.jpg",
} as const;

export type EventImageKind = keyof typeof FILES;

export const getEventImage = (
  eventid: number,
  kind: EventImageKind,
  server: DJServer = "jp"
) => `${EVENT_IMAGE_BASE}/events/${server}/${eventid}/${FILES[kind]}`;

// The URLs to try in order: EN art first for EN events, then the JP art for the same event
// number (EN events share their numbers with the JP event they come from).
export const getEventImageSources = (
  eventid: number,
  kind: EventImageKind,
  server: DJServer = "jp"
) =>
  server === "en"
    ? [getEventImage(eventid, kind, "en"), getEventImage(eventid, kind, "jp")]
    : [getEventImage(eventid, kind, "jp")];

// The JP art for the same event, for an EN image that does not exist.
export const getFallbackImage = (src: string) => {
  const fallback = src.replace("/events/en/", "/events/jp/");
  return fallback === src ? undefined : fallback;
};
