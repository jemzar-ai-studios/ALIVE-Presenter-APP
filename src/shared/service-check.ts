import { projectorDisplayFor, stageSharesProjector } from "./display-roles";

export type CheckState = "verified" | "failed" | "warning" | "untested";
export type ServiceCheck = {
  role: "media" | "background" | "audio" | "deck" | "source" | "content";
  state: CheckState;
  rows: number[];
  path: string | null;
  assetId: number | null;
};

export function displayChecks(ids: number[], operator: number, projector: number | null, stage: number | null): [CheckState, CheckState] {
  const target = projectorDisplayFor(ids, operator, projector, stage);
  const missing = target === null || (projector !== null && !ids.includes(projector));
  return [
    missing ? "failed" : target === operator ? "warning" : "verified",
    stage === null ? "untested" : !ids.includes(stage) || stageSharesProjector(target, stage, operator)
      ? "failed" : stage === operator ? "warning" : "verified",
  ];
}
