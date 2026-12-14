# ALIVE Presenter · Astra’s Windows test

**14 December 2026 · Local testing only.** Build from the supplied `qol/operator-confidence` source. The public download and older Windows installers predate this fix. Keep the existing installation, songs, settings and schedules intact. No upload, merge, publication or deployment.

## What changed

Fast navigation through a PowerPoint deck of full-screen pictures briefly exposed a white background. The native slide renderer now reuses the same image element between plain full-slide photos from one deck. Slides with text or graphics still get a fresh drawing tree to protect the earlier right-edge repaint fix. See `ModelSlide.tsx` and the 70-slide test in `tests/e2e/sanctuary-update.spec.ts`.

On Linux Mint 22.3, the published hardening package and the original candidate both produced a peak frame brightness of 255 in a virtual display test. The corrected candidate peaked at 137. The HP V22v G5 at 1920 × 1080, 60 Hz showed no flash on the operator’s replay. Two HDMI runs yielded zero white frames in 1,684 projection-window samples. Windows results remain open.

## Build in a clean folder

Use 64-bit Windows, Git, Node.js 24 with npm, and FFmpeg on PATH for Playwright. Setup downloads dependencies and pinned binaries. Disconnect from the network later for the offline check. Extract the transfer ZIP to a short writable path. Open PowerShell in the directory containing `ALIVE.bundle` and `REVISION.txt`. Run commands in order and stop on a failed command. Keep each log and the first failure.

```powershell
$kit = (Get-Location).Path
git --version
node --version
ffmpeg -version
git clone --config core.autocrlf=false --branch qol/operator-confidence .\ALIVE.bundle .\ALIVE-test
Set-Location .\ALIVE-test
if ((git rev-parse HEAD) -ne (Get-Content ..\REVISION.txt -Raw).Trim()) { throw 'Wrong candidate' }
git status --short --branch
Remove-Item Env:ELECTRON_RUN_AS_NODE,Env:E2E_NO_FIXTURES,Env:FIELD_BASELINE -ErrorAction SilentlyContinue
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test -- --maxWorkers=3
npm.cmd run package:win
$exe = (Resolve-Path '.\release\win-unpacked\ALIVE Presenter.exe').Path
Get-FileHash $exe, '.\release\win-unpacked\resources\app.asar' -Algorithm SHA256
Get-ChildItem .\release -Filter *.exe | Get-FileHash -Algorithm SHA256
```

## Check the packaged app

Use a private test screen. The suite opens real output windows and uses fresh profiles with Spanish labels. Keep the external display in Extend mode. The first command exercises rapid navigation, Live and the PDF switch three times. The next command includes a **simulated** Windows disconnect. Keep physical observations separate.

```powershell
$env:WORSHIP_E2E_EXECUTABLE = $exe
.\node_modules\.bin\playwright.cmd test tests/e2e/sanctuary-update.spec.ts --grep 'a 70-slide picture deck' --workers=1 --repeat-each=3 --output=..\rapid-results 2>&1 | Tee-Object ..\rapid.log
.\node_modules\.bin\playwright.cmd test --workers=1 --grep 'Windows places native fullscreen|operator fullscreen is opt-in|a PowerPoint random-bars|a PDF is a deck|NEGRO over a deck|NEGRO and LOGO cover|F6 reveals Bible|John stays navigable|HIDE TEXT keeps|shared song counts|readiness lists only|a copy made now is restored|timer canvas drag persists|a running transparent countdown' --output=..\workflow-results 2>&1 | Tee-Object ..\workflows.log
```

Record the actual passed, failed and skipped totals. The 70-slide test checks both sides of selected slides and requires more than five captured frames with a peak below 210 for this specific colored deck. A white slide in a different deck can be intentional. The historical hardening notes include a Linux MP4 contrast failure. Check both MP4 and AVI here.

## Watch the physical screen

Launch the English app using a disposable profile. Keep the whole unpacked directory together.

```powershell
$profilePath = Join-Path $env:TEMP ("ALIVE-QA-" + [guid]::NewGuid())
& $exe "--user-data-dir=$profilePath" --lang=en-US --no-system-folders --no-auto-projector --no-update-check --no-welcome --no-whats-new
```

1. Record Windows version, GPU, driver, display models, scaling, resolution and refresh rate. Use **Win + P → Extend**. Identify the audience screen in ALIVE. Keep controls on the PC.
2. Import `Test-media\Sanctuary QA.pptx` from the kit. Preview, then Go Live. Run slides 1–70 rapidly, back 14, forward 10 to slide 66. Watch both the monitor and Live. Look for white flashes, a stale right edge, clipping, freezes or control windows appearing on the audience display.
3. Switch to `Test-media\deck.pdf`. The blue page with a white square is intentional. Check readable text with `Sunday Slides.pdf`. Try BLACK and LOGO, then return to the slide. Test the same setup offline.
4. On an isolated setup try different Windows scaling on the two displays, then physically unplug and reconnect HDMI. Check which screen receives output before continuing. Restore the original display settings. Log each unperformed case as untested. Check the installer wizard separately on a disposable Windows setup to avoid replacing the working app.
5. Check English operator tasks. Use F6 to cue Romans 8:1 while John 3:16 stays live, advance John to 3:17, then explicitly send Romans. Try T over a song video and parallel Scripture, verify BLACK and LOGO precedence, and check that normal typing stays in the editor.

Report the source SHA, package hashes, test totals, brightness peaks, physical observations, any failure with steps and relevant screenshots, and the remaining untested cases. A monitor result only covers that monitor. Keep the candidate on hold for any unexplained flash, stale image, private window exposure, crash or data loss. Leave release decisions to the Chairman.
