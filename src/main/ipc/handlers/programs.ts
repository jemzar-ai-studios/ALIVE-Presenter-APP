import { checkService } from "../../services/service-check";
import { getMediaRepo, getSettingsRepo, getUtilityRepo, getOverlaysRepo, getSongsRepo } from "../../services/repos";
import { isCurrentDeck } from "../../db/repositories/slides.repo";
import { effectiveSongTheme, type SongBackground } from "@shared/types/song";
import { isTimerOverlay } from "@shared/types/utility";
import type { Handlers } from "../register";
import { getDbHandle, getProgramsRepo, getSlidesRepo } from "../../services/repos";
import { writeDurably } from "../../db/client";
import { pinDecks } from "../../slides/deck-service";
import type { ProgramDTO } from "@shared/types/program";

/** The program the operator opened, whose decks are pinned. */
let currentProgramId: number | null = null;

/**
 * Protects the loaded service's decks from LRU eviction.
 *
 * `pinDecks`'s `"program"` reason once had no caller, so a deck sitting in the open order of
 * service was evictable mid-service, exactly what the pin exists to prevent —
 * masked only by `evictIfOverCap`'s 24h recency grace.
 *
 * Pins are by deck id, so an unconverted PPT contributes nothing yet — that is
 * correct: there is no cache directory to protect until it converts, and
 * conversion is what `loadProgram`'s prewarm (renderer side, `"program"` lane)
 * is already asking for.
 */
/** The exact inverse of `adoptProgram`: nothing is the current program any
 *  more, so the program's decks go back to being ordinary eviction candidates. */
function releaseCurrentProgram(): void {
  currentProgramId = null;
  pinDecks("program", []);
}

function adoptProgram(program: ProgramDTO): ProgramDTO {
  currentProgramId = program.id;
  const assetIds = program.items
    .filter((item) => item.kind === "ppt")
    .map((item) => item.mediaAssetId);
  const statuses = getSlidesRepo().statusesByAsset(assetIds);
  pinDecks("program", [...statuses.values()].map((row) => row.deckId));
  return program;
}

export const programsHandlers: Pick<
  Handlers,
  | "programs:check"
  | "programs:list"
  | "programs:load"
  | "programs:peek"
  | "programs:save"
  | "programs:delete"
  | "programs:releaseCurrent"
  | "programs:updateMeta"
  | "programs:duplicate"
  | "programs:setFavorite"
  | "programs:reorder"
> = {
  "programs:check": (items) => {
    const settings = getSettingsRepo();
    const themes = getSongsRepo().listThemes();
    const asset = (bg: SongBackground) => "assetId" in bg ? bg.assetId : null;
    return checkService(items, {
      media: (id) => getMediaRepo().forService(id),
      deck: (id) => {
        const deck = getSlidesRepo().findDeckByAsset(id);
        return deck && {
          current: isCurrentDeck(deck) && deck.status === "ready" && deck.slideCount > 0,
          path: deck.sourcePath, size: deck.sourceSizeBytes, mtime: deck.sourceMtimeMs,
        };
      },
      song: (id) => {
        const song = getSongsRepo().get(id);
        return song && {
          file: song.file,
          background: asset(effectiveSongTheme(song, themes, settings.get("songs.defaultThemeId")).background),
        };
      },
      scripture: asset(settings.get("bible.style").background),
      utility: (id) => {
        const scene = getUtilityRepo().get(id);
        return scene && { background: isTimerOverlay(scene) ? null : asset(scene.style.background) };
      },
      plate: (id) => {
        const plate = getOverlaysRepo().get(id);
        return plate && { background: plate.imageAssetId };
      },
    });
  },
  "programs:list": () => getProgramsRepo().list(),
  "programs:load": ({ id }) => adoptProgram(getProgramsRepo().load(id)),
  // Deliberately NOT `adoptProgram`: the programs modal opens its preview
  // panel on a single click, and routing that through `programs:load` moved
  // the anti-eviction deck pins onto a program the
  // operator was only looking at — while `program.store.currentProgramId` in
  // the renderer never changed, leaving main and renderer disagreeing about
  // which program is open.
  "programs:peek": ({ id }) => getProgramsRepo().peek(id),
  "programs:save": (input) => {
    const summary = writeDurably(getDbHandle().sqlite, () => getProgramsRepo().save(input));
    // Saving is also how an unsaved service first gets an id, and its decks their pin.
    adoptProgram(getProgramsRepo().load(summary.id));
    return summary;
  },
  "programs:delete": ({ id }) => {
    getProgramsRepo().delete(id);
    // Deleting the open program left its decks pinned against eviction
    // forever, since nothing ever replaced the `"program"` set.
    if (id === currentProgramId) releaseCurrentProgram();
  },

  "programs:releaseCurrent": () => {
    releaseCurrentProgram();
  },
  "programs:updateMeta": (input) => writeDurably(getDbHandle().sqlite, () => getProgramsRepo().updateMeta(input)),
  "programs:duplicate": (input) => getProgramsRepo().duplicate(input),
  "programs:setFavorite": ({ id, favorite }) => getProgramsRepo().setFavorite(id, favorite),
  "programs:reorder": ({ ids }) => getProgramsRepo().reorder(ids),
};
