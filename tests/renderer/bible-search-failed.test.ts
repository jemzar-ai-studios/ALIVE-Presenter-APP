/**
 * A failed Bible text search must not read as «no results»: mid-service, a
 * database hiccup publishing an empty result set is indistinguishable from
 * «that verse is not in this version», and the operator gives up on a verse
 * that is actually there. Failure gets its own state — the cause, and a
 * Retry that runs the same search again.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BibleBrowser } from "@renderer/components/pages/resources/bible-browser";
import { I18nProvider } from "@renderer/lib/i18n/i18n-provider";
import { useBibleStore } from "@renderer/stores/bible.store";
import { usePreviewStore } from "@renderer/stores/preview.store";
import { useSettingsStore } from "@renderer/stores/settings.store";
import { DEFAULT_SETTINGS } from "@shared/types/settings";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView = () => undefined;

const roots: Root[] = [];
const hosts: HTMLElement[] = [];
const initialBible = useBibleStore.getState();

let searchBehavior: "fail" | "hit" = "fail";

const VERSION = { id: 1, code: "rv1960", name: "RV 1960", language: "es", year: 1960, source: "bundled" };
const BOOK = { id: 43, name: "Juan", abbrev: "Jn", chapterCount: 21, testament: "NT" };
const VERSE = { id: 1, bookId: 43, bookName: "Juan", chapter: 3, verse: 16, text: "Porque de tal manera amó Dios al mundo" };

function worshipInvoke(channel: string): Promise<unknown> {
  switch (channel) {
    case "bible:versions":
      return Promise.resolve({ ok: true, data: [VERSION] });
    case "bible:books":
      return Promise.resolve({ ok: true, data: [BOOK] });
    case "bible:chapter":
      return Promise.resolve({ ok: true, data: [VERSE] });
    case "bible:search":
      return searchBehavior === "fail"
        ? Promise.reject(new Error("db gone"))
        : Promise.resolve({ ok: true, data: [{ ...VERSE, snippet: VERSE.text }] });
    default:
      return Promise.resolve({ ok: true, data: null });
  }
}

function mount(): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  hosts.push(host);
  const root = createRoot(host);
  roots.push(root);
  act(() =>
    root.render(createElement(I18nProvider, { locale: "es", children: createElement(BibleBrowser) })),
  );
  return host;
}

function setInputValue(input: HTMLInputElement, value: string): void {
  act(() => {
    Reflect.set(HTMLInputElement.prototype, "value", value, input);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

beforeEach(async () => {
  searchBehavior = "fail";
  (window as unknown as { worship: unknown }).worship = {
    invoke: worshipInvoke,
    on: () => () => {},
  };
  useBibleStore.setState(initialBible, true);
  usePreviewStore.getState().clear();
  useSettingsStore.setState({ settings: DEFAULT_SETTINGS });
  // App.tsx loads the versions at startup; the browser assumes them loaded.
  await useBibleStore.getState().loadVersions();
});

afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  for (const host of hosts.splice(0)) host.remove();
});

test("a failed text search says so, with the cause and a Retry that recovers", async () => {
  const host = mount();
  // Wait for the version/chapter load to settle, then switch to text search.
  await vi.waitFor(() => expect(host.querySelector("input")?.placeholder).toBeTruthy(), { timeout: 4000 });
  const textMode = [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Texto");
  expect(textMode, "the text-search mode button").toBeDefined();
  await act(async () => {
    textMode!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await Promise.resolve();
  });

  const input = [...host.querySelectorAll("input")].find((i) => i.placeholder === "Buscar texto…");
  expect(input, "the text search field").toBeDefined();
  setInputValue(input!, "amor");

  await vi.waitFor(() => expect(host.textContent).toContain("La búsqueda falló"), { timeout: 4000, interval: 50 });
  expect(host.textContent).toContain("db gone");
  expect(host.textContent).not.toContain("Sin resultados");

  // Retry runs the same search again — now the backend answers.
  searchBehavior = "hit";
  const retry = [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Reintentar");
  expect(retry, "the retry button").toBeDefined();
  await act(async () => {
    retry!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await Promise.resolve();
  });
  await vi.waitFor(() => expect(host.textContent).toContain("Porque de tal manera"), { timeout: 4000, interval: 50 });
  expect(host.textContent).not.toContain("La búsqueda falló");
});

test("a superseded reference stays quiet but a missing verse still warns", async () => {
  const { api } = await import("@renderer/lib/api");
  const { useToastStore } = await import("@renderer/stores/toast.store");
  const host = mount();
  const input = host.querySelector("input")!;
  const choose = async (ref: string) => {
    setInputValue(input, ref);
    await act(async () => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      await Promise.resolve();
    });
  };
  let finish!: (verses: typeof VERSE[]) => void;
  const pending = new Promise<typeof VERSE[]>((resolve) => { finish = resolve; });
  const chapter = vi.spyOn(api.bible, "chapter").mockReturnValueOnce(pending);
  const warnings = () => useToastStore.getState().toasts.filter((t) => t.message === "Ese pasaje no está en esta versión");
  try {
    await choose("Juan 3:16");
    expect(chapter).toHaveBeenCalledTimes(1);
    await choose("Juan 3:16");
    expect(usePreviewStore.getState().target).toMatchObject({ kind: "verse", verseIndex: 0 });
    await act(async () => { finish([VERSE]); await pending; });
    expect(warnings()).toHaveLength(0);
    await choose("Juan 3:17");
    expect(warnings()).toHaveLength(1);
  } finally { chapter.mockRestore(); }
});
