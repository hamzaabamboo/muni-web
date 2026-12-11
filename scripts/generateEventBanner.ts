import { getWeirdEventType } from "../src/api/utils";
import axios from "axios";
import { createCanvas, loadImage } from "canvas";
import { max } from "lodash";
import { DateTime } from "luxon";
import { Event } from "../src/@types/Event";
import { DJServer } from "../src/@types/Server";
import { EventImageKind, getEventImage } from "../src/utils/eventImages";

// Downloads one of the event's images from d4dj-images. EN events without their own art use
// the JP image for the same event number, like the site does.
const loadEventImage = async (
  eventid: number,
  kind: EventImageKind,
  server: DJServer
) => {
  const servers: DJServer[] = server === "en" ? ["en", "jp"] : ["jp"];
  for (const s of servers) {
    const url = getEventImage(eventid, kind, s);
    const res = await axios.get<ArrayBuffer>(url, {
      responseType: "arraybuffer",
      validateStatus: (status) => status === 200 || status === 404
    });
    if (res.status === 200) return loadImage(Buffer.from(res.data));
  }
  throw new Error(`No ${kind} image for ${server} event ${eventid}`);
};

// Builds the share (og:image) banner for an event: its banner over its darkened background,
// with the name and dates underneath. Returns a PNG stream.
export const generateEventBanner = async (
  event: Event,
  server: DJServer = "jp"
) => {
  const img = await loadEventImage(event.eventid, "banner", server);
  const bg = await loadEventImage(event.eventid, "background", server);
  const width = max([612, img.width]);
  const height = 315;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const imgWidth = 1 * img.width;
  const imgHeight = 1 * img.height;
  ctx.drawImage(bg, 0, 0, bg.width, bg.height, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, img.width, height);
  ctx.putImageData(darken(imageData), 0, 0);
  const mt = 0;
  ctx.drawImage(
    img,
    0,
    0,
    img.width,
    img.height,
    getCenter([0, imgWidth], [0, width]),
    mt,
    imgWidth,
    imgHeight
  );
  ctx.font = "bold 30px Impact";
  const text = event.name;
  const textSize = ctx.measureText(text);
  ctx.fillStyle = "white";
  ctx.fillText(
    text,
    getCenter([0, textSize.width], [0, width]),
    mt + imgHeight + textSize.actualBoundingBoxAscent + 20
  );
  const desc = `${DateTime.fromISO(event.startdate)
    .setZone("Asia/Tokyo")
    .toFormat("yyyy/MM/dd")} - ${DateTime.fromISO(event.enddate)
    .setZone("Asia/Tokyo")
    .toFormat("yyyy/MM/dd")} | ${Math.round(
    DateTime.fromISO(event.enddate)
      .diff(DateTime.fromISO(event.startdate))
      .as("hours")
  )} hours | ${getWeirdEventType(event)}`;
  ctx.font = "24px Impact";
  ctx.fillStyle = "white";
  const descSize = ctx.measureText(desc);
  ctx.fillText(
    desc,
    getCenter([0, descSize.width], [0, width]),
    mt +
      imgHeight +
      textSize.actualBoundingBoxAscent +
      20 +
      descSize.actualBoundingBoxAscent +
      20
  );
  return canvas.createPNGStream();
};

const getCenter = (
  img: [number, number],
  container: [number, number]
): number => {
  const wg = (container[1] - container[0] - (img[1] - img[0])) / 2;
  return wg;
};
const darken = <T extends { data: Uint8ClampedArray }>(
  id: T,
  amount: number = 0.7
) => {
  const data = id.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    data[i] = r * amount;
    data[i + 1] = g * amount;
    data[i + 2] = b * amount;
  }
  return id;
};
