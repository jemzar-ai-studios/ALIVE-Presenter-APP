import fs from "node:fs";
import path from "node:path";
import { expect, relaunch, test, type WorshipApp } from "./support/app";
import type { Locator } from "@playwright/test";

const JUAN_3_16 = "Porque de tal manera amó Dios al mundo";
const JUAN_3_17 = "Porque no envió Dios á su Hijo al mundo";
const JOHN_3_16 = "For God so loved the world.";
const JOHN_3_17 = "For God did not send his Son into the world to judge the world.";

/** A second version, in another language: what «En paralelo» is for. John 3 whole, as RV 1909 numbers
 *  it: a twin chapter that ends elsewhere goes out in one column (`sameVersification`). */
async function importEnglish(app: WorshipApp) {
  const file = path.join(app.profile, "English.xml");
  fs.writeFileSync(
    file,
    `<?xml version="1.0" encoding="UTF-8"?>
<XMLBIBLE biblename="English">
  <BIBLEBOOK bnumber="43" bname="John">
    <CHAPTER cnumber="3">
${Array.from({ length: 36 }, (_, i) => i + 1)
  .map((n) => `      <VERS vnumber="${n}">${n === 16 ? JOHN_3_16 : n === 17 ? JOHN_3_17 : `John 3:${n}.`}</VERS>`)
  .join("\n")}
    </CHAPTER>
  </BIBLEBOOK>
</XMLBIBLE>`,
  );
  await app.control.getByRole("button", { name: "Configuración" }).click();
  const settings = app.control.getByRole("dialog", { name: "Configuración" });
  await settings.getByRole("tab", { name: "Biblia" }).click();
  await app.answerOpenDialog(file);
  await settings.getByRole("button", { name: "Importar", exact: true }).click();
  await expect(app.control.getByRole("status").filter({ hasText: "Se importó English" })).toBeVisible();
  await settings.getByRole("button", { name: "Volver" }).click();
}

/** Both columns of a monitor's verse: the two verses start on the same line,
 *  each with its own reference in its own language. */
async function expectSideBySide(monitor: Locator, texts: [string, string], references: [string, string]) {
  // The last: during a scene's fade the verse leaving is still there, under it.
  const block = monitor.locator("[data-bible-parallel]").last();
  for (const text of [...texts, ...references]) await expect(block).toContainText(text);
  const verses = block.locator('p[dir="auto"]');
  await expect(verses).toHaveCount(2);
  const [left, right] = [await verses.nth(0).boundingBox(), await verses.nth(1).boundingBox()];
  expect(left && right && Math.abs(left.y - right.y) < 1 && left.x < right.x).toBe(true);
}

test("«En paralelo»: a verse of the tab and a schedule row go out in two versions side by side, after a restart too", async ({
  app,
}) => {
  const { control } = app;
  await importEnglish(app);
  await app.openChapter("Juan 3");
  const tab = control.getByRole("tabpanel", { name: "Biblia" });
  await tab.getByRole("listitem").filter({ hasText: JUAN_3_16 }).click();
  await expect(app.previewColumn().locator("[data-bible-parallel]")).toHaveCount(0);

  // Chosen with a verse in PREVIEW: PREVIEW shows it at once.
  await tab.getByRole("button", { name: "En paralelo" }).click();
  await control.getByRole("menuitemradio", { name: "English" }).click();
  await expectSideBySide(app.previewColumn(), [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);

  await app.goLive();
  await expectSideBySide(app.liveColumn(), [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);
  const projector = await app.projector();
  await expectSideBySide(projector.locator("body"), [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);

  // A schedule row: its passage looked up in the parallel version as it goes live.
  await tab.getByRole("listitem").filter({ hasText: JUAN_3_17 }).click();
  await tab.getByRole("button", { name: "Agregar al programa" }).click();
  await control.getByRole("main").getByRole("list").first().getByRole("listitem").filter({ hasText: "Juan 3:17" }).click();
  await app.goLive();
  await expectSideBySide(app.liveColumn(), [JUAN_3_17, JOHN_3_17], ["Juan 3:17", "John 3:17"]);

  // The choice is kept.
  await app.quit();
  const again = await relaunch(app);
  await again.openChapter("Juan 3");
  await again.control.getByRole("tabpanel", { name: "Biblia" }).getByRole("listitem").filter({ hasText: JUAN_3_16 }).click();
  await again.goLive();
  await expectSideBySide(again.liveColumn(), [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);

  // «Ninguna» brings the one column back.
  await again.control.getByRole("tabpanel", { name: "Biblia" }).getByRole("button", { name: "En paralelo" }).click();
  await again.control.getByRole("menuitemradio", { name: "Ninguna" }).click();
  await again.control.getByRole("tabpanel", { name: "Biblia" }).getByRole("listitem").filter({ hasText: JUAN_3_17 }).dblclick();
  await expect(again.liveColumn().getByText(JUAN_3_17, { exact: false }).first()).toBeVisible();
  await expect(again.liveColumn().locator("[data-bible-parallel]")).toHaveCount(0);

  // Chosen while a verse is live: that verse gets it in place, on the projector too (owner, 2026-11-19).
  await again.control.getByRole("tabpanel", { name: "Biblia" }).getByRole("button", { name: "En paralelo" }).click();
  await again.control.getByRole("menuitemradio", { name: "English" }).click();
  await expectSideBySide(again.liveColumn(), [JUAN_3_17, JOHN_3_17], ["Juan 3:17", "John 3:17"]);
  await expectSideBySide((await again.projector()).locator("body"), [JUAN_3_17, JOHN_3_17], ["Juan 3:17", "John 3:17"]);
});

test("«En paralelo» with a version that numbers the chapter otherwise: one column and a word to the operator", async ({ app }) => {
  // The bundled Diodati 1885 numbers 1 Samuel 24 as the Hebrew does: its 24:1 is RV 1909's 23:29. Paired
  // by number, the congregation read two different verses as the same one (2026-11-10 review, agent4-02).
  await app.invoke("bible:installBundled", { code: "diodati1885" });
  await app.control.reload();
  await expect(app.control.getByRole("button", { name: "EN VIVO", exact: true })).toBeVisible();
  await app.openChapter("1 Samuel 24");
  const tab = app.control.getByRole("tabpanel", { name: "Biblia" });
  await tab.getByRole("button", { name: "En paralelo" }).click();
  await app.control.getByRole("menuitemradio", { name: "Diodati 1885" }).click();
  await tab.getByRole("listitem").filter({ hasText: "Y como Saúl volvió de los Filisteos" }).dblclick();
  const projector = await app.projector();
  await expect(projector.getByText("Y como Saúl volvió de los Filisteos")).toBeVisible();
  await expect(projector.locator("[data-bible-parallel]")).toHaveCount(0);
  await expect(projector.getByText("POI Davide", { exact: false })).toHaveCount(0);
  await expect(app.control.getByRole("status").filter({ hasText: "numera 1 Samuel 24 de otra forma" })).toBeVisible();
});

test("F6 reveals Bible search and T hides both versions without touching Preview or emergency covers", async ({ app }) => {
  const { control } = app;
  await importEnglish(app);
  await app.openResources("Canciones");
  await control.getByRole("button", { name: "Foco en vivo" }).click();
  await control.keyboard.press("F6");
  const search = control.getByRole("textbox", { name: "Libro, capítulo y versículo…" });
  await expect(search).toBeFocused({ timeout: 3000 });
  await search.fill("Juan 3:16");
  await control.getByRole("listitem").filter({ hasText: /^Juan 3:16$/ }).click();
  await expect(app.previewColumn()).toContainText(JUAN_3_16);
  expect(app.hasProjector()).toBe(false);
  await control.getByRole("button", { name: "En paralelo" }).click();
  await control.getByRole("menuitemradio", { name: "English" }).click();
  await expect(app.previewColumn().locator("[data-bible-parallel]")).toContainText(JOHN_3_16);
  await app.goLive();
  const room = (await app.projector()).locator("body");
  await expectSideBySide(room, [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);
  await search.focus();
  await control.keyboard.type("tbl");
  await expect(room).toContainText(JOHN_3_16);
  await control.keyboard.press("Escape");
  await control.getByRole("button", { name: "OCULTAR TEXTO", exact: true }).click();
  await expect(room).toHaveText("");
  // The Windows frame takes space outside the 1000px workspace under test.
  await app.electron.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().endsWith("index.html"))!.setContentSize(1000, 700));
  await expect.poll(() => control.evaluate(() => innerWidth)).toBe(1000);
  const send = await control.getByRole("button", { name: "EN VIVO", exact: true }).first().boundingBox();
  const show = await control.getByRole("button", { name: "MOSTRAR TEXTO", exact: true }).boundingBox();
  expect(show!.x).toBeGreaterThan(send!.x + send!.width);
  await control.keyboard.press("b");
  await control.keyboard.press("ArrowRight");
  await expect(app.liveColumn()).toContainText("Juan 3:17");
  await expect(control.getByRole("button", { name: "NEGRO", exact: true })).toHaveAttribute("aria-pressed", "true");
  await control.keyboard.press("b");
  await expect(room).toHaveText("");
  await control.keyboard.press("t");
  await expectSideBySide(room, [JUAN_3_17, JOHN_3_17], ["Juan 3:17", "John 3:17"]);

  // 3:16 was hidden when it was saved. Back must respect the current SHOW choice.
  const back = control.getByRole("button", { name: "Volver atrás", exact: true });
  await back.click();
  await expectSideBySide(room, [JUAN_3_16, JOHN_3_16], ["Juan 3:16", "John 3:16"]);
  await control.keyboard.press("t");
  await expect(room).toHaveText("");
  await back.click();
  await expect(app.liveColumn()).toContainText("Juan 3:17");
  await expect(room).toHaveText("");
  await control.keyboard.press("t");
  await expectSideBySide(room, [JUAN_3_17, JOHN_3_17], ["Juan 3:17", "John 3:17"]);
});
