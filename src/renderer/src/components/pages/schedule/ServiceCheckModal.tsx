import { useEffect, useMemo, useState } from "react";
import { Modal, ModalTitle } from "@renderer/components/shared/modal";
import { Button, DialogContent, DialogFooter, DialogHeader } from "@renderer/components/ui";
import { api } from "@renderer/lib/api";
import { relocateAsset } from "@renderer/lib/actions/relocate-asset";
import { useT } from "@renderer/lib/i18n/i18n-provider";
import { useProgramStore } from "@renderer/stores/program.store";
import { useLibraryStore } from "@renderer/stores/library.store";
import { useDeckStore } from "@renderer/stores/deck.store";
import { useDisplayStore } from "@renderer/stores/display.store";
import { useSongStore } from "@renderer/stores/song.store";
import { useOverlayStore } from "@renderer/stores/overlay.store";
import { useUtilityStore } from "@renderer/stores/utility.store";
import { useSettingsStore } from "@renderer/stores/settings.store";
import { useUiStore, type SettingsSection } from "@renderer/stores/ui.store";
import { displayChecks, type CheckState, type ServiceCheck } from "@shared/service-check";
import { projectorDisplayFor } from "@shared/display-roles";

function Status({ state }: { state: CheckState }) {
  const t = useT();
  const tone = { verified: "text-success-ink", warning: "text-warning-ink", failed: "text-danger-ink", untested: "text-muted-foreground" };
  return <strong className={tone[state]}>{t(`check_${state}` as const)}</strong>;
}

export function ServiceCheckModal({ close }: { close: () => void }) {
  const t = useT();
  const items = useProgramStore((s) => s.items);
  const name = useProgramStore((s) => s.currentProgramName);
  const screens = useDisplayStore((s) => s.displays);
  const settings = useSettingsStore((s) => s.settings);
  const assets = useLibraryStore((s) => s.byKind);
  const folders = useLibraryStore((s) => s.folderAssets);
  const songs = useSongStore((s) => s.songs);
  const themes = useSongStore((s) => s.themes);
  const scenes = useUtilityStore((s) => s.scenes);
  const plates = useOverlayStore((s) => s.plates);
  const epoch = useDeckStore((s) => s.readyEpoch);
  const decks = useDeckStore((s) => s.byAssetId);
  const [revision, refresh] = useState(0);
  // Invalidate at render time, including the gap before an old request's effect cleanup.
  const snapshot = useMemo(() => ({ items, assets, folders, songs, themes, scenes, plates, epoch, decks, settings, revision }),
    [items, assets, folders, songs, themes, scenes, plates, epoch, decks, settings, revision]);
  const [result, setResult] = useState<{ snapshot: typeof snapshot; checks: ServiceCheck[] | null }>();
  useEffect(() => {
    let current = true;
    void api.programs.check(snapshot.items).then(
      (checks) => { if (current) setResult({ snapshot, checks }); },
      () => { if (current) setResult({ snapshot, checks: null }); },
    );
    return () => { current = false; };
  }, [snapshot]);
  const checks = result?.snapshot === snapshot ? result.checks : undefined;
  const ids = screens.map((s) => s.id);
  const operator = screens.find((s) => s.operator)?.id ?? -1;
  const stage = settings["stage.displayId"];
  const preferred = settings["projection.displayId"];
  const projector = projectorDisplayFor(ids, operator, preferred, stage);
  const states = displayChecks(ids, operator, preferred, stage);
  const go = (section: SettingsSection) => {
    close();
    useUiStore.getState().openSettings(section);
  };
  const again = () => refresh((r) => r + 1);
  return (
    <Modal open onOpenChange={close} size="sm" className="max-w-3xl">
      <DialogHeader>
        <ModalTitle className="truncate">{t("checkService")} · {name || t("schedule.title")}</ModalTitle>
        <Button variant="ghost" onClick={close}>{t("common.close")}</Button>
      </DialogHeader>
      <DialogContent className="space-y-3 text-sm">
        <div className="grid grid-cols-3 gap-2 rounded-md border border-border p-3">
          {([projector, stage, null] as const).map((id, i) => {
            const screen = screens.find((s) => s.id === id);
            return (
              <div key={i}>
                <div>{[t("settings.screens.roles.projector"), t("settings.screens.roles.stage"), t("servicePlayback")][i]}</div>
                <Status state={states[i] ?? "untested"} />
                {screen && <div className="text-xs text-muted-foreground">{screen.name} {screen.bounds.width}×{screen.bounds.height}</div>}
              </div>
            );
          })}
        </div>
        <p className="text-muted-foreground">{t("serviceScope")}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => go("screens")}>{t("settings.sections.screens")} · {t("settings.screens.identify")}</Button>
          <Button variant="outline" onClick={() => go("system")}>{t("settings.sections.system")} · {t("settings.probe")}</Button>
        </div>
        <h3 className="pt-2 font-semibold">{t("serviceFiles")}</h3>
        <p className="text-muted-foreground">{t("serviceCopy")}</p>
        <div aria-live="polite">
          {checks === undefined ? t("serviceBusy") : checks === null ? t("serviceFailed") : !checks.length ? t("serviceEmpty") :
            checks.map(({ state, role, assetId, path, rows }, index) => (
              <div key={index} className="flex items-center gap-3 border-t border-border py-2">
                <div className="min-w-0 flex-1">
                  <div>#{rows.join(", ")} · {t(`role_${role}` as const)} · <Status state={state} /></div>
                  {path && role !== "deck" && <div className="select-text [overflow-wrap:anywhere] text-muted-foreground">{path}</div>}
                  {state !== "verified" && <div>{t(role === "deck" ? "serviceDeckFix" : role === "audio" ? "serviceAudioFix" :
                    role === "source" ? "serviceSourceFix" : "serviceFix")}</div>}
                </div>
                {state === "failed" && assetId !== null && path && role !== "deck" &&
                  <Button variant="outline" onClick={() => void relocateAsset(assetId).then(again)}>{t("library.relocate")}</Button>}
              </div>
            ))}
        </div>
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => go("backups")}>{t("settings.sections.backups")}</Button>
        <Button onClick={again}>{t("againService")}</Button>
      </DialogFooter>
    </Modal>
  );
}
