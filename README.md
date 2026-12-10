# ALIVE Presenter

ALIVE Presenter is free and open-source church presentation software. There are no mandatory payments or subscriptions. It is an independent project based on [Himnova Live](https://github.com/NicolasAmorosi/himnova-live) by Nicolas Amorosi and its contributors.

Build a service schedule, check each item in Preview, then send it Live to a separate display. Present song lyrics, Scripture, PowerPoint and PDF slides, images, video and audio. Use countdowns and overlays, or show lyrics and chords on a separate stage display.

## Download for Windows

| v1.0.1 for Windows 10 or 11 (64-bit) | File |
| --- | --- |
| Windows installer | [Download installer](https://github.com/andresjemzar-source/ALIVE-Presenter/releases/download/v1.0.1/ALIVE-Presenter-1.0.1-win-x64.exe) |
| Portable ZIP | [Download portable ZIP](https://github.com/andresjemzar-source/ALIVE-Presenter/releases/download/v1.0.1/ALIVE-Presenter-1.0.1-Windows-x64-Portable.zip) |
| SHA-256 checksums | [Download SHA256SUMS.txt](https://github.com/andresjemzar-source/ALIVE-Presenter/releases/download/v1.0.1/SHA256SUMS.txt) |

### Install and set up projection

1. Download the installer or ZIP. To verify the download, open PowerShell in your Downloads folder and run `Get-FileHash -Algorithm SHA256 .\ALIVE-Presenter-1.0.1-win-x64.exe`. For the ZIP, substitute its filename. Compare the result with `SHA256SUMS.txt`.
2. Run the installer and follow its prompts. The installer is **unsigned**, so Windows SmartScreen may show an unknown publisher warning. If you trust the download and the checksum matches, you can choose **More info → Run anyway**, where Windows offers that option.
3. For the portable version, extract the entire ZIP and open **ALIVE Presenter.exe** inside **win-unpacked**. Keep that folder together. This is a no-install package. User settings and library data still go to the Windows user profile.
4. Connect your second display, select **Extend** in Windows, then choose the display in **Settings → Screens**. Select an item, check it in **Preview**, then choose **Go Live**. The offline operator guide is under **Settings → About**.

Download updates manually from [GitHub Releases](https://github.com/andresjemzar-source/ALIVE-Presenter/releases).

## Screenshots

**Operator workspace** with separate Preview and Live views using a sample song.

![ALIVE Presenter operator workspace showing song lyrics staged in Preview and a different slide on Live](docs/screenshots/alive/operator.png)

**Projector output** as seen by the audience.

![ALIVE Presenter projector window showing the live song slide](docs/screenshots/alive/projection.png)

## What changed in v1.0.1

This update improves PowerPoint image rendering, timer placement and overlays, Preview and Live text contrast, display controls, and Simple Lyrics navigation. The PPTX fix passed automated checks on Windows. **Physical HDMI and projector verification remains pending.** [Read the v1.0.1 release notes](docs/release-notes-v1.0.1.md).

## Develop and contribute

Use Node.js 24 and run `npm ci` and `npm run dev`. Setup fetches Electron and the pinned Himnova media engine for your platform. From source, run `npm run typecheck`, `npm run lint` and `npm test` to check changes. The Windows packaging command is `npm run package:win`.

See the [architecture guide](docs/knowledge/01-architecture.md) and [contribution guide](CONTRIBUTING.md). Report ALIVE Presenter issues in this repository. [Open an issue](https://github.com/andresjemzar-source/ALIVE-Presenter/issues).

## License and attribution

ALIVE Presenter is licensed under [GNU GPL v3 or later](LICENSE). It is based on [Himnova Live v2.16.0](https://github.com/NicolasAmorosi/himnova-live/tree/v2.16.0), originally developed by Nicolas Amorosi and its contributors. ALIVE Presenter has its own branding and release channel.

The bundled Bible resources are public-domain or redistributable editions. The edition-specific notices include the Creative Commons attribution for Versión Biblia Libre and Bíblia Livre, and the GPL notice for the Almeida 1911 digitization. [Bible sources, licenses and attribution](resources/bibles/NOTICE.txt).

The tag for each release provides its application source. The bundled media engine comes from Himnova Live's `engine-11` release. Its pinned source and build script are available upstream. [Media engine notices](resources/engine-NOTICE.txt) · [Corresponding engine source](https://github.com/NicolasAmorosi/himnova-live/tree/b69df7197274d366c6f7ff584922900a8fa8068a/native).

The Windows engine includes libmpv built from mpv revision `e471496c56`. [mpv source](https://github.com/mpv-player/mpv/tree/e471496c56) · [Windows build scripts and dependency sources](https://github.com/shinchiro/mpv-winbuild-cmake/tree/20261021) · [Build release](https://github.com/shinchiro/mpv-winbuild-cmake/releases/tag/20261021). See also the [legacy PowerPoint shapes notice](resources/ooxml/mso-shapes-NOTICE.txt). Electron and Chromium notices are included with the Windows packages.
