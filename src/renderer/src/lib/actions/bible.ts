import { claimLiveIntent } from "@renderer/lib/actions/live-intent";
import {
  bibleVersionLabel,
  parallelAt,
  parallelChapter,
  parallelState,
  latestBrowseRequest,
  type LiveChapter,
  parallelVersionFor,
  sameVersification,
  twinChapterVerses,
  useBibleStore,
  warnParallelVersification,
} from "@renderer/stores/bible.store";
import { useProjectionStore } from "@renderer/stores/projection.store";
import { useProgramStore } from "@renderer/stores/program.store";
import { useSettingsStore } from "@renderer/stores/settings.store";
import { previewVerse } from "@renderer/lib/actions/preview";
import { usePreviewStore } from "@renderer/stores/preview.store";
import { api } from "@renderer/lib/api";
import type { DraggedVerse } from "@renderer/lib/dnd";
import { canonAbbrev } from "@shared/bible-canon";
import type { BibleSearchHit } from "@shared/types/bible";
import type { BibleParallel } from "@shared/types/projection";
import type { ProgramItemDTO } from "@shared/types/program";

export type BibleScheduleItem = Extract<ProgramItemDTO, { kind: "bible" }>;
/** Where a passage is: what `scheduleItemParallel` reads of a row, or of the Bible tab's verse. */
type PassageSource = Pick<BibleScheduleItem, "bibleVersionId" | "bibleBookId" | "chapter" | "verseFrom" | "verseTo">;

let parallelChoice = 0;

function liveSource() {
  const { base } = useProjectionStore.getState();
  return base?.kind === "bible" ? base.source : undefined;
}

/**
 * Chooses the parallel version: the Bible tab's chapter and PREVIEW at once, and the verse already live in place,
 * without a new scene, as a restyled verse (owner, 2026-11-19). A newer choice, or anything else going live
 * meanwhile, wins over a lookup still on its way.
 */
export async function chooseParallelVersion(versionId: number | null): Promise<void> {
  const choice = ++parallelChoice;
  await useBibleStore.getState().setParallelVersion(versionId);
  const live = useProjectionStore.getState().liveBible;
  if (live && choice === parallelChoice) {
    const { versionId, bookId, chapter } = live;
    const tab = useBibleStore.getState();
    const together = tab.verses === live.verses;
    const books = versionId === null || together || versionId === tab.versionId ? tab.books :
      await api.bible.books(versionId).catch(() => []);
    const update = together
      ? { parallelVersionId: tab.parallelVersionId, parallelVerses: tab.parallelVerses, parallelMismatch: tab.parallelMismatch }
      : parallelState(versionId === null || bookId === null || chapter === null ? null :
        await parallelChapter(tab.versions, versionId, books, bookId, chapter), live.verses);
    const current = useProjectionStore.getState().liveBible;
    if (current?.verses === live.verses && choice === parallelChoice) {
      useProjectionStore.setState({ liveBible: { ...current, ...update } });
    }
  }
  const source = liveSource();
  if (!source || choice !== parallelChoice) return;
  const parallel = await scheduleItemParallel(source);
  if (choice !== parallelChoice || liveSource() !== source) return;
  useProjectionStore.getState().setLiveParallel(parallel);
}

/**
 * A schedule row's passage in the parallel version, or `null`: none is set, it
 * is the row's own version, or that version lacks the passage. The row names
 * its book by id, so its own version's books give the abbrev every version
 * shares (`canonAbbrev`).
 */
export async function scheduleItemParallel(item: PassageSource): Promise<BibleParallel | null> {
  const { bibleBookId, bibleVersionId, chapter, verseFrom, verseTo } = item;
  const { versions } = useBibleStore.getState();
  const setting = useSettingsStore.getState().settings["bible.parallelVersionId"];
  const parallelId = parallelVersionFor(setting, versions, bibleVersionId);
  if (parallelId === null || bibleVersionId === null || bibleBookId === null) return null;
  if (chapter === null || verseFrom === null) return null;
  try {
    const books = await api.bible.books(bibleVersionId);
    const book = books.find((b) => b.id === bibleBookId);
    if (!book) return null;
    const [ours, twins] = await Promise.all([
      api.bible.chapter(book.id, chapter),
      twinChapterVerses(parallelId, books, book.id, chapter),
    ]);
    if (!sameVersification(ours, twins)) {
      warnParallelVersification(parallelId, bibleVersionLabel(versions, parallelId) ?? "", `${book.name} ${chapter}`);
      return null;
    }
    const abbrev = canonAbbrev(book, books.length);
    const passage = await api.bible.passage(parallelId, abbrev, chapter, verseFrom, verseTo ?? verseFrom);
    return passage && { ...passage, versionLabel: bibleVersionLabel(versions, parallelId) };
  } catch (error) {
    // The verse still goes out, alone.
    console.error("[bible] parallel lookup failed", error);
    return null;
  }
}

/** Only an explicit send takes a chapter from Preview. */
export function projectVerse(index: number): void {
  const { bookId, chapter, versionId, verses, parallelVersionId, parallelVerses, parallelMismatch } = useBibleStore.getState();
  sendVerse({ bookId, chapter, versionId, verses, parallelVersionId, parallelVerses, parallelMismatch, currentVerseIndex: index });
}

/** The tab's marker is only meaningful when its chapter is the one on air. */
export function markLiveVerse(): void {
  const { liveBible } = useProjectionStore.getState();
  const tab = useBibleStore.getState();
  const same = liveBible && tab.bookId === liveBible.bookId && tab.chapter === liveBible.chapter && tab.versionId === liveBible.versionId;
  const n = same ? liveBible.verses[liveBible.currentVerseIndex]?.verse : undefined;
  const at = n === undefined ? -1 : tab.verses.findIndex((v) => v.verse === n);
  tab.setCurrentVerseIndex(at < 0 ? null : at);
}

function sendVerse(bible: LiveChapter): void {
  const { versions, recordRecent } = useBibleStore.getState();
  const { bookId, chapter, versionId, verses, currentVerseIndex: index } = bible;
  const verse = verses[index];
  if (!verse) return;
  const reference = `${verse.bookName} ${verse.chapter}:${verse.verse}`;
  // Resolved HERE and stored in `base`, not looked up at push time:
  // `selectOutput` is a pure function of the projection store and cannot reach
  // into this one. See `BaseContent`'s `bible` variant.
  const versionLabel = bibleVersionLabel(versions, versionId);
  // Claimed here rather than in `goLive()` alone, because `advanceVerse` is a
  // second entry point: ←/→ moves what the congregation is reading, exactly
  // like `advanceSlide` does for a deck, and a deck finishing its conversion
  // must not land on top of it. See `live-intent.ts`.
  claimLiveIntent();
  // A verse of the tab is never a schedule row: ←/→ from a row's verse that
  // went live must take the row's on-air rail down with it.
  useProgramStore.getState().setActive(null);
  // Already loaded beside the chapter, so ←/→ never waits for it.
  const parallel = parallelAt({ ...bible, versions }, index);
  if (bible.parallelMismatch && bible.parallelVersionId !== null) {
    warnParallelVersification(
      bible.parallelVersionId,
      bibleVersionLabel(versions, bible.parallelVersionId) ?? "",
      `${verse.bookName} ${verse.chapter}`,
    );
  }
  useProjectionStore.getState().setBase({
    kind: "bible", text: verse.text, reference, versionLabel, parallel,
    source: { bibleVersionId: versionId, bibleBookId: bookId, chapter, verseFrom: verse.verse, verseTo: verse.verse },
  }, bible);
  markLiveVerse();
  if (bookId !== null && chapter !== null) recordRecent(bookId, chapter, verse.verse, verse.verse);
}

/** Live navigation: the arrows move what the congregation sees, not the
 *  preview — consistent with a deck, where they drive the live slide too. */
export function advanceVerse(direction: 1 | -1): void {
  const { liveBible } = useProjectionStore.getState();
  if (liveBible) jumpLiveVerse(liveBible.currentVerseIndex + direction);
}

export function jumpLiveVerse(index: number): void {
  const { base, liveBible } = useProjectionStore.getState();
  if (base?.kind === "bible" && liveBible) sendVerse({ ...liveBible, currentVerseIndex: index });
}

/** A search hit lives outside the loaded chapter: load it, then preview the
 *  verse the operator actually clicked. */
export async function previewSearchHit(hit: BibleSearchHit): Promise<void> {
  await previewPassage(hit.bookId, hit.chapter, hit.verse);
}

/** A newer operator choice cancels a pending reference without reporting a missing verse. */
export async function previewPassage(bookId: number, chapter: number, verse: number): Promise<"previewed" | "missing" | "cancelled"> {
  const load = useBibleStore.getState().setBookAndChapter(bookId, chapter);
  const request = latestBrowseRequest();
  const revision = await load;
  if (request !== latestBrowseRequest() || revision !== usePreviewStore.getState().selectionRevision) return "cancelled";
  const index = useBibleStore.getState().verses.findIndex((v) => v.verse === verse);
  if (index < 0) return "missing";
  previewVerse(index);
  return "previewed";
}

/** Load a saved reading for Preview. Live already owns its chapter. */
async function openItemChapter(item: BibleScheduleItem, stillWanted: () => boolean): Promise<boolean> {
  const { bibleBookId, bibleVersionId, chapter } = item;
  if (bibleBookId === null || chapter === null) return false;
  const { setVersion, versionId } = useBibleStore.getState();
  if (bibleVersionId !== null && bibleVersionId !== versionId) await setVersion(bibleVersionId);
  if (!stillWanted()) return false;
  const tab = useBibleStore.getState();
  if (tab.bookId !== bibleBookId || tab.chapter !== chapter) await tab.setBookAndChapter(bibleBookId, chapter);
  const loaded = useBibleStore.getState();
  if (!stillWanted() || loaded.bookId !== bibleBookId || loaded.chapter !== chapter) return false;
  markLiveVerse();
  return true;
}

/**
 * A schedule row's verse, walked like one of the Bible tab (owner, 2026-11-06:
 * PREVIEW shows the row's whole chapter): the chapter is loaded there and that
 * verse previewed — only for a verse that exists (↓ on a chapter's last verse
 * must not reload it for nothing), and only while the operator is still on
 * that row.
 */
export async function previewItemVerse(item: BibleScheduleItem, verse: number): Promise<void> {
  const { bibleBookId, chapter } = item;
  if (bibleBookId === null || chapter === null) return;
  const target = usePreviewStore.getState().target;
  const stillHere = () => usePreviewStore.getState().target === target;
  const verses = await api.bible.chapter(bibleBookId, chapter);
  if (!verses.some((v) => v.verse === verse) || !stillHere()) return;
  if (!(await openItemChapter(item, stillHere))) return;
  const index = useBibleStore.getState().verses.findIndex((v) => v.verse === verse);
  if (index >= 0) previewVerse(index, item);
}

/** A scheduled reading can be followed even when a different verse is waiting.
 * Keep the existing tab handoff only when the operator has not moved on. */
export async function handLiveItemToTab(item: BibleScheduleItem): Promise<void> {
  const { bibleBookId: bookId, chapter } = item;
  const source = liveSource();
  if (!source || bookId === null || chapter === null) return;
  const tab = useBibleStore.getState();
  const request = latestBrowseRequest();
  const versionId = item.bibleVersionId ?? tab.versionId;
  try {
    const books = versionId === null || versionId === tab.versionId ? tab.books : await api.bible.books(versionId);
    const [verses, parallel] = await Promise.all([
      tab.bookId === bookId && tab.chapter === chapter && tab.verses.length ? tab.verses : api.bible.chapter(bookId, chapter),
      versionId === null ? null : parallelChapter(tab.versions, versionId, books, bookId, chapter),
    ]);
    if (liveSource() !== source) return;
    const currentVerseIndex = verses.findIndex((v) => v.verse === (item.verseTo ?? item.verseFrom));
    if (currentVerseIndex < 0) return;
    const liveBible = { bookId, chapter, versionId, verses, currentVerseIndex, ...parallelState(parallel, verses) };
    useProjectionStore.setState({ liveBible });
    if (request === latestBrowseRequest() && usePreviewStore.getState().target?.kind !== "verse") {
      useBibleStore.setState({ ...liveBible, books });
    } else markLiveVerse();
  } catch (error) {
    // The row's saved text remains live if its installed version is gone.
    console.error("[bible] live chapter unavailable", error);
  }
}

/** Builds the drag/schedule payload for the verse at `index` of the loaded
 *  chapter — shared by the click-to-add footer button and the draggable row,
 *  so both add exactly the same item. */
export function buildVerseDrag(index: number): DraggedVerse | null {
  const { bookId, chapter, verses, versionId } = useBibleStore.getState();
  const verse = verses[index];
  if (!verse || versionId === null || bookId === null || chapter === null) return null;
  return {
    bibleVersionId: versionId,
    bibleBookId: bookId,
    chapter,
    verseFrom: verse.verse,
    verseTo: verse.verse,
    reference: `${verse.bookName} ${verse.chapter}:${verse.verse}`,
    text: verse.text,
  };
}

/** Adds the verse at `index` of the loaded chapter to the program. */
export function addVerseToSchedule(index: number): void {
  const payload = buildVerseDrag(index);
  if (!payload) return;
  useProgramStore.getState().addItem({ kind: "bible", ...payload });
}
