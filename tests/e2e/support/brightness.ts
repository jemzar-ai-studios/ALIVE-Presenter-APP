import { execFileSync } from "node:child_process";
import type { Page } from "@playwright/test";
import { ffmpegBinary } from "./paths";

/** The projector's mean brightness, frame by frame, while `action` runs — read
 *  off the compositor (CDP screencast): a stray frame lives between two React
 *  renders, where no DOM probe can see it. */
export async function brightnessDuring(projector: Page, action: () => Promise<void>) {
  const cdp = await projector.context().newCDPSession(projector);
  const frames: Buffer[] = [];
  cdp.on("Page.screencastFrame", ({ data, sessionId }) => {
    frames.push(Buffer.from(data, "base64"));
    void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => undefined);
  });
  let mark: number;
  try {
    await cdp.send("Page.startScreencast", { format: "jpeg", maxWidth: 240, maxHeight: 135 });
    await projector.waitForTimeout(300);
    mark = frames.length;
    await action();
    await projector.waitForTimeout(900);
  } finally {
    await cdp.send("Page.stopScreencast").catch(() => undefined);
    await cdp.detach().catch(() => undefined);
  }
  // One grey byte per frame: FFmpeg averages each JPEG down to a single pixel.
  const args = "-hide_banner -loglevel error -f mjpeg -i - -vf scale=1:1:flags=area -f rawvideo -pix_fmt gray -";
  const luma = [...execFileSync(ffmpegBinary(), args.split(" "), { input: Buffer.concat(frames) })];
  return { before: luma[mark - 1] ?? 0, during: luma.slice(mark) };
}
