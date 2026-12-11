import { Image, ImageProps } from "@chakra-ui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DJServer } from "types/Server";
import { EventImageKind, getEventImageSources } from "utils/eventImages";

type EventImageProps = Omit<ImageProps, "src"> & {
  eventid: number;
  kind: EventImageKind;
  server?: DJServer;
};

// An event's banner or logo from d4dj-images. Falls back from EN to JP art, and renders nothing
// when no image exists, instead of a broken image.
export const EventImage = ({
  eventid,
  kind,
  server = "jp",
  ...props
}: EventImageProps) => {
  const sources = useMemo(
    () => getEventImageSources(eventid, kind, server),
    [eventid, kind, server]
  );
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => setIndex(0), [sources]);

  // Move to the next source, once per failed URL even if both checks below see it fail.
  const failed = (src: string) =>
    setIndex((i) => (sources[i] === src ? i + 1 : i));

  // On a statically rendered page the image can fail before React hydrates and attaches
  // onError, so check after mount as well.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) failed(sources[index]);
  }, [index, sources]);

  if (index >= sources.length) return null;

  const src = sources[index];
  return <Image {...props} ref={ref} src={src} onError={() => failed(src)} />;
};
