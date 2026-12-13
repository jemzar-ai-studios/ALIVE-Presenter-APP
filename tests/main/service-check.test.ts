import { expect, test } from "vitest";
import { mkdtempSync, rmSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkService, type ServiceLookup } from "../../src/main/services/service-check";
import { displayChecks } from "../../src/shared/service-check";

test("inspect just this service, including overrides, missing linked files and stale decks", async () => {
  const dir = mkdtempSync(join(tmpdir(), "service-"));
  try {
    const path = join(dir, "deck.pdf");
    writeFileSync(path, "sample");
    const missing = join(dir, "absent.mp3");
    const lookup: ServiceLookup = {
      media: (id) => ({ path: id === 3 ? dir : path, linkedAudioPath: id === 1 ? missing : null }),
      deck: () => ({ current: true, path, size: 6, mtime: Math.trunc(statSync(path).mtimeMs) }),
      song: (id) => id === 2 ? { background: 7, file: missing } : null,
      scripture: 4,
      utility: () => ({ background: 5 }),
      plate: () => ({ background: 6 }),
    };
    const song = { kind: "song", songId: 2, title: null } as const;
    const deck = { kind: "ppt", mediaAssetId: 1, title: null } as const;
    const checks = await checkService([
      deck, deck, { ...song, backgroundAssetId: 3 }, { ...song, songId: 8 },
      { kind: "bible", bibleVersionId: null, bibleBookId: null, chapter: null, verseFrom: null, verseTo: null, reference: "John", text: "verse" },
      { kind: "plate", overlayPlateId: 1, title: null }, { kind: "utility", utilitySceneId: 1, title: null },
    ], lookup);
    expect(checks.filter((c) => c.role === "media")).toEqual([expect.objectContaining({ path, rows: [1, 2], state: "verified" })]);
    expect(checks).toContainEqual(expect.objectContaining({ role: "audio", state: "failed", path: missing }));
    expect(checks).toContainEqual(expect.objectContaining({ role: "source", state: "warning" }));
    expect(checks).toContainEqual(expect.objectContaining({ role: "content", state: "failed", rows: [4] }));
    expect(checks.filter((c) => c.role === "background").map((c) => c.assetId)).toEqual([3, 4, 6, 5]);
    expect(checks).toContainEqual(expect.objectContaining({ assetId: 3, state: "failed" }));
    expect(checks).toContainEqual(expect.objectContaining({ role: "deck", state: "verified" }));
    expect(await checkService([song], lookup)).toContainEqual(expect.objectContaining({ assetId: 7 }));
    writeFileSync(path, "");
    expect(await checkService([deck], lookup)).toContainEqual(expect.objectContaining({ role: "media", state: "failed" }));
    writeFileSync(path, "changed");
    expect(await checkService([deck], { ...lookup, deck: () => ({ current: true, path, size: 6, mtime: 0 }) }))
      .toContainEqual(expect.objectContaining({ role: "deck", state: "warning" }));
    expect(await checkService([deck], { ...lookup, deck: () => null }))
      .toContainEqual(expect.objectContaining({ role: "deck", state: "warning" }));
  } finally { rmSync(dir, { force: true, recursive: true }); }
});

test("display fallback and role collisions cannot pass as verified", () => {
  expect(displayChecks([1, 2, 3], 1, 2, 3)).toEqual(["verified", "verified"]);
  expect(displayChecks([1, 2], 1, 2, 2)).toEqual(["verified", "failed"]);
  expect(displayChecks([1], 1, null, null)).toEqual(["warning", "untested"]);
  expect(displayChecks([1, 2], 1, 4, 5)).toEqual(["failed", "failed"]);
  expect(displayChecks([], 1, null, null)[0]).toBe("failed");
});
