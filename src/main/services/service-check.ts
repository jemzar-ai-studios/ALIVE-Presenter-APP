import { open, stat } from "node:fs/promises";
import type { ProgramItemUpsert } from "@shared/types/program";
import type { ServiceCheck } from "@shared/service-check";

type Background = { background: number | null };
export type ServiceLookup = {
  media(id: number): { path: string; linkedAudioPath: string | null } | null;
  deck(id: number): { current: boolean; path: string; size: number; mtime: number } | null;
  song(id: number): (Background & { file: string | null }) | null;
  scripture: number | null;
  utility(id: number): Background | null;
  plate(id: number): Background | null;
};

// Opening and sampling a regular file is stronger than an existence check.
// Never treat a successful read as a decoder or full-file integrity test.
async function inspect(path: string) {
  try {
    if (!(await stat(path)).isFile()) return null;
    const file = await open(path, "r");
    try {
      const info = await file.stat();
      return info.isFile() && (await file.read(Buffer.alloc(1), 0, 1, 0)).bytesRead === 1 ? info : null;
    } finally { await file.close(); }
  } catch { return null; }
}

/** Only IDs cross from the schedule into file lookups. Never open renderer-supplied paths. */
export async function checkService(items: ProgramItemUpsert[], db: ServiceLookup): Promise<ServiceCheck[]> {
  const checks = new Map<string, ServiceCheck>();
  items.forEach((item, index) => {
    function add(role: ServiceCheck["role"], path: string | null, assetId: number | null = null) {
      const key = JSON.stringify([role, assetId, path]);
      const found = checks.get(key);
      if (found) found.rows.push(index + 1);
      else checks.set(key, { role, path, assetId, rows: [index + 1], state: "failed" });
    }
    if (item.kind === "media" || item.kind === "ppt") {
      const id = item.mediaAssetId;
      const media = db.media(id);
      add("media", media?.path ?? null, id);
      if (item.kind === "ppt") {
        add("deck", media?.path ?? null, id);
        if (media?.linkedAudioPath) add("audio", media.linkedAudioPath);
      }
      return;
    }
    let background: number | null;
    if (item.kind === "bible") {
      if (!item.text.trim()) add("content", null);
      background = db.scripture;
    } else if (item.kind === "song") {
      const song = db.song(item.songId);
      if (!song) add("content", null);
      if (song?.file) add("source", song.file);
      background = item.backgroundAssetId ?? song?.background ?? null;
    } else {
      const scene = item.kind === "utility" ? db.utility(item.utilitySceneId) : db.plate(item.overlayPlateId);
      if (!scene) add("content", null);
      background = scene?.background ?? null;
    }
    if (background !== null) add("background", db.media(background)?.path ?? null, background);
  });

  // Bound concurrent file handles, even on a long service on a slow drive.
  const files = new Map<string, Awaited<ReturnType<typeof inspect>>>();
  for (const check of checks.values()) {
    const { path, role, assetId } = check;
    if (!path) continue;
    if (!files.has(path)) files.set(path, await inspect(path));
    const info = files.get(path);
    if (!info) {
      if (role === "source") check.state = "warning"; // words remain in the database
      continue;
    }
    if (role === "deck" && assetId !== null) {
      const deck = db.deck(assetId);
      if (!deck?.current || deck.path !== path || deck.size !== info.size || deck.mtime !== Math.trunc(info.mtimeMs)) {
        check.state = "warning";
        continue;
      }
    }
    check.state = "verified";
  }
  return [...checks.values()];
}
