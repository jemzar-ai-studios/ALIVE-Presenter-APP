# ALIVE Presenter

ALIVE Presenter is free and open-source church presentation software for Windows and Linux, built with church volunteers and smaller ministries in mind. Prepare an order of service, check the next item in **Preview**, then send it **Live** to the congregation’s display.

Present worship lyrics, Scripture, PowerPoint and PDF slides, images, video, audio, and timers. Your library and schedules live on your computer, and the core presentation workflow works offline after setup. The project builds on [Himnova Live](https://github.com/NicolasAmorosi/himnova-live) by Nicolas Amorosi and its contributors.

## Launch film

[![Download the ALIVE Presenter launch film](docs/screenshots/alive/launch-film.jpg)](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.1-hardening/ALIVE-Presenter-launch-1080p.mp4)

[Download MP4 (1080p, 52 seconds)](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.1-hardening/ALIVE-Presenter-launch-1080p.mp4)

## Download

Release **v1.0.2** (Windows and Linux x64):

| Platform | File |
| --- | --- |
| Windows 10 or 11 (64-bit) installer | [Download installer](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.2/ALIVE-Presenter-1.0.2-win-x64.exe) |
| Linux AppImage (portable) | [Download AppImage](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.2/ALIVE-Presenter-1.0.2-linux-x86_64.AppImage) |
| Linux .deb (Debian/Ubuntu) | [Download .deb](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.2/ALIVE-Presenter-1.0.2-linux-amd64.deb) |
| SHA-256 checksums | [Download SHA256SUMS.txt](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases/download/v1.0.2/SHA256SUMS.txt) |

### Install and set up projection

**Windows:** run the installer and follow its prompts. The installer is **unsigned**, so Windows SmartScreen may show an unknown publisher warning. If the SHA-256 from `SHA256SUMS.txt` matches (PowerShell: `Get-FileHash -Algorithm SHA256 .\ALIVE-Presenter-1.0.2-win-x64.exe`), choose **More info → Run anyway**.

**Linux:** for the AppImage, make it executable and run it (`chmod +x ALIVE-Presenter-1.0.2-linux-x86_64.AppImage` then `./ALIVE-Presenter-1.0.2-linux-x86_64.AppImage`); no install needed. Or install the package: `sudo dpkg -i ALIVE-Presenter-1.0.2-linux-amd64.deb`.

Connect your second display (**Extend** on Windows; your display manager's extend mode on Linux), then choose the display in **Settings → Screens**. Select an item, check it in **Preview**, then choose **Go Live**. The offline operator guide is under **Settings → About**, and the **?** button in the top bar opens help with a searchable shortcut table.

Download updates manually from [GitHub Releases](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/releases).

## Screenshots

These screenshots come from the packaged v1.0.1-hardening Linux application, using a demonstration Sunday service. The public-domain hymn is *Holy, Holy, Holy* by Reginald Heber. Scripture is from the World English Bible, and the sermon deck was prepared for this demonstration.

**In the booth.** The schedule is ready, the hymn’s opening lines are Live, and the next lines are selected in Preview. The operator can cover the projector with BLACK or LOGO and recover the previous item from the Live header.

![Sunday service schedule with the next hymn lines in Preview and the opening lines Live](docs/screenshots/alive/operator.png)

**On the projector.** The congregation sees the same opening lines shown in the Live monitor.

![The actual projector window showing warm-white hymn lyrics on a dark graphite background](docs/screenshots/alive/projection.png)

**From Scripture to sermon.** Philippians 2:5 is still Live while the operator cues *The Mind of Christ* in Preview.

![Philippians 2:5 on the Live monitor and a sermon title slide cued in Preview](docs/screenshots/alive/scripture-sermon.png)

## What changed in v1.0.2

Press **T** to hide lyrics or Scripture while a video keeps playing. Use **F6** to cue a passage while continuing to advance the one on screen. **Low power** reduces motion on the Live monitor and regular stage. The song editor shows how many saved schedules use a song. **Check service** flags missing files and lists the media to copy alongside a backup.

This update also fixes a white flash during rapid changes between full-slide PowerPoint photos. The operator confirmed clean changes on an HP HDMI monitor on Windows and Linux. [Read the release notes and verification details](docs/release-notes-v1.0.2.md).

## What changed in v1.0.1-hardening

Use BLACK or LOGO to cover the projector, including from an open editor. The B and L shortcuts pause while you type in a text field. **Back to previous** in the Live header restores the previous item, repeated sends of the same pending deck are ignored, and **Clear** asks before emptying the schedule. Lists support keyboard navigation, live items carry a LIVE label, and failed Bible searches and saves can be retried. The app remembers column sizes and offers Live focus, a collapsible sound strip, grouped Settings, and searchable help under **?**. [Read the v1.0.1-hardening release notes](docs/release-notes-v1.0.1-hardening.md).

On Linux and Windows the in-window menu bar is gone (the top bar you see is the app's own); text fields still copy and paste as usual. On macOS the system menu bar remains.

## What changed in v1.0.1

This update improves PowerPoint image rendering, timer placement and overlays, Preview and Live text contrast, display controls, and Simple Lyrics navigation. The PPTX fix passed automated checks on Windows. [Read the v1.0.1 release notes](docs/release-notes-v1.0.1.md).

## Develop and contribute

Use Node.js 24 and run `npm ci` and `npm run dev`. Setup fetches Electron and the pinned Himnova media engine for your platform. From source, run `npm run typecheck`, `npm run lint` and `npm test` to check changes. The Windows packaging command is `npm run package:win`.

See the [architecture guide](docs/knowledge/01-architecture.md) and [contribution guide](CONTRIBUTING.md). Report ALIVE Presenter issues in this repository. [Open an issue](https://github.com/jemzar-ai-studios/ALIVE-Presenter-APP/issues).

## License and attribution

ALIVE Presenter is licensed under [GNU GPL v3 or later](LICENSE). It is based on [Himnova Live v2.16.0](https://github.com/NicolasAmorosi/himnova-live/tree/v2.16.0), originally developed by Nicolas Amorosi and its contributors. ALIVE Presenter has its own branding and release channel.

The bundled Bible resources are public-domain or redistributable editions. The edition-specific notices include the Creative Commons attribution for Versión Biblia Libre and Bíblia Livre, and the GPL notice for the Almeida 1911 digitization. [Bible sources, licenses and attribution](resources/bibles/NOTICE.txt).

The tag for each release provides its application source. The bundled media engine comes from Himnova Live's `engine-11` release. Its pinned source and build script are available upstream. [Media engine notices](resources/engine-NOTICE.txt) · [Corresponding engine source](https://github.com/NicolasAmorosi/himnova-live/tree/b69df7197274d366c6f7ff584922900a8fa8068a/native).

The Windows engine includes libmpv built from mpv revision `e471496c56`. [mpv source](https://github.com/mpv-player/mpv/tree/e471496c56) · [Windows build scripts and dependency sources](https://github.com/shinchiro/mpv-winbuild-cmake/tree/20261021) · [Build release](https://github.com/shinchiro/mpv-winbuild-cmake/releases/tag/20261021). See also the [legacy PowerPoint shapes notice](resources/ooxml/mso-shapes-NOTICE.txt). Electron and Chromium notices are included with the Windows packages.
