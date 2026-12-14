# ALIVE Presenter v1.0.1-hardening

ALIVE Presenter is free and open-source under GPL-3.0-or-later, with no mandatory payments or subscriptions. It is based on Himnova Live by Nicolas Amorosi and its contributors.

This is the Phase 1-to-5 hardening update from the Impeccable review: the running order is the same, but the moments that used to be dangerous, hard to see, or hard to find on a Sunday morning are now safe, labelled, and reachable.

## Safety valves

- **Cover from anywhere.** `B` and `L` (and the remote's blank key) work with a dialog or editor open, except while typing in a text field. The editor bar carries plain BLACK and LOGO buttons beside the live indicator, so hiding a mistake never needs closing the editor.
- **Back to previous.** Sending something new live remembers what was on the projector a moment before. The LIVE header shows **Volver atrás**, which returns to it (with its slide or verse position and, for a deck, its music), and toggles back and forth.
- **No double sends.** A second GO LIVE press on the same target while a deck is still being read no longer starts a second send; a different target still supersedes instantly, exactly as before.
- **Clear always asks.** **Vaciar** confirms first, naming the program it is about to empty, whether the program is saved or not. The saved copy stays in Saved schedules, and the Undo toast remains as a second defence.

## Accessibility and clarity

- **Keyboard lists.** The schedule, Bible chapter, song list, utilities and overlays are real keyboard lists: one Tab stop, arrows move the selection (and preview), Enter sends. They keep plain list semantics, as the slide grids already do.
- **Live is not colour alone.** In PREVIEW the tile that is on the projector now wears a LIVE chip and keeps the selection ring for the preview cursor; the LIVE grid keeps the full on-air ring.
- **Bigger verse text.** Verse tiles hold a 13 px floor, and chapter verses wrap to two lines so verses with similar openings can be told apart at a glance.
- **Disabled means explained.** Greyed GO LIVE and LIVE buttons say why beside them ("Pick something to show first", "Nothing on the projector yet").
- **Keyboard signs stay visible.** Both monitor columns carry the essentials permanently: Enter sends, arrows drive preview and live, B/L cover.
- **Preview vs Live clicks.** A click in PREVIEW never projects; a click in the LIVE grid jumps the projector—and those tiles now say so in their hover title. **Back** undoes a stray jump in one press.

## Workspace and layout

- **Contrast where you look.** The text-contrast selects moved out of the TopBar into each monitor's header, labelled for that monitor. The projector words stay whole at the 1000 px minimum width.
- **Your columns, remembered.** Drag the column edges (or focus one and use the arrows) to size Preview and Live your way; proportions persist across launches.
- **Live focus.** The columns icon in the TopBar folds the resource tabs away during the service, leaving the schedule, Preview and Live the screen. The tabs stay mounted; nothing is lost.
- **Sound strip folds.** The stereo strip collapses to mute plus a numeric level in dB, remembered per bus; expanded, the level is said in dB in the open, not only on hover.
- **First steps docked.** The checklist sits at the foot of the left column instead of floating over the LIVE grid, and folds itself after the first successful send.
- **Visible backgrounds.** A song row without a background offers a **Set background** button that picks, adds and assigns the file. Dropping a file on the row's middle still works.
- **Settings grouped.** The ten sections are now Output (Projection, Screens, Streaming), Content (Bible, Songs, Slides) and App (Sound, System, Backups, About), so projector setup is one door.

## Reliability

- **Failed searches say so.** A Bible text search that fails shows the cause with a Retry button, instead of reading as "no results" mid-service. A genuine miss still says no results.
- **Failed saves stay and explain.** Save failures in programs, songs and scenes now show the reason, offer Retry that re-runs the same save, and stay until the save lands or they are dismissed.

## Onboarding and help

- **Help in the shell.** The `?` button in the TopBar opens help with the basics (click previews, the button sends) and a searchable keyboard-shortcut table, reachable without leaving the service. The full operator guide and the welcome review are one click away from there.
- **What's New updated.** The post-update screen lists these changes.

## Downloads (v1.0.1-hardening)

- `ALIVE-Presenter-1.0.1-win-x64.exe` — Windows 10/11 (64-bit) installer. **Unsigned:** SmartScreen may warn; choose **More info → Run anyway** if the checksum matches `SHA256SUMS.txt`.
- `ALIVE-Presenter-1.0.1-linux-x86_64.AppImage` — portable Linux build. Make it executable (`chmod +x`) and run it; no install needed.
- `ALIVE-Presenter-1.0.1-linux-amd64.deb` — Linux package for Debian/Ubuntu: `sudo dpkg -i ALIVE-Presenter-1.0.1-linux-amd64.deb`.
- `SHA256SUMS.txt` — SHA-256 checksums for all three downloads.

## Verification status

Unit suite: 1529 passed, 1 pre-existing failure at HEAD (Portuguese quote-rule test for `whatsNew.done.also.stageLyrics`), 22 skipped. Typecheck and lint clean. End-to-end on Linux: 402 passed, 1 failed, 46 skipped — the sanctuary contrast spec's engine-video canvas for its mp4 fixture on Linux (the identical assertion passes in ministry-workflow on the same machine); flagged for a Mac confirmation run, as that suite's home platform is macOS and CI never runs E2E. The Windows packaged build was tested by the owner on Windows.

## HDMI monitor tests

On 14 December 2026 the operator confirmed clean rapid slide changes on an HP V22v G5 monitor over HDMI at 1920 × 1080 and 60 Hz using Windows 11 and Linux Mint. These results cover the development candidate `26b42c52` with the desktop extended and the operator controls on the laptop.

### Linux HDMI retest

The operator spotted occasional white flashes during fast PowerPoint navigation. A new frame check reproduced the problem in both the original candidate and the published Linux hardening package on a virtual display. The v1.0.1-hardening Linux package still contains this issue.

The corrected candidate keeps the previous full-slide photo visible until the next photo paints. In two HDMI runs we advanced through 70 picture slides, stepped back 14 and forward 10, then opened a PDF. We found no white flashes in 1,684 samples of the projection window. The operator watched the second run on the HP and confirmed clean slide changes.

### Windows HDMI retest

The packaged Windows app passed three rapid runs with the same 70-slide deck. All 351 sampled frames stayed below the brightness threshold. The operator also confirmed the picture on both displays during a separate replay.

Windows unit tests recorded 1,551 passes and 22 skips. Of 15 additional packaged workflow tests, 14 passed. The F6 test failed twice because it requested a 1,000-pixel outer window and expected 1,000 pixels inside. Windows provided 984. A separate check requesting a 1,000-pixel content area passed on the same package.

Windows detected the cable removal and the app hid the projection. A USB storage interruption ended the live test before recovery could be confirmed. The simulated reconnect passed. Physical reconnect recovery, mixed scaling, a physical projector and the interactive installer remain unverified. The offline check used simulated network loss.
