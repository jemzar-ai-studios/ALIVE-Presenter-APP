# ALIVE Presenter v1.0.1

ALIVE Presenter is free and open-source under GPL-3.0-or-later, with no mandatory payments or subscriptions. It is based on Himnova Live by Nicolas Amorosi and its contributors.

## Changes

- **PowerPoint** keeps a complete frame visible during rapid slide changes. Random-bars transitions reveal one copy of the arriving slide, reducing work on picture-heavy decks.
- **Timers** can be positioned by dragging the text in the scene editor. Use **Reset to center** to start again. A transparent overlay keeps counting when you switch the Live background.
- **Text contrast** can be set to **Original**, **Auto**, or **Invert** independently in Preview and Live for text drawn by ALIVE Presenter.
- **Displays** use native fullscreen on the selected external Windows display. The projector window is movable on a single monitor. Press **F11** to toggle fullscreen in the focused operator or external projection window and **Escape** to exit fullscreen.
- **Simple Lyrics** lets you single-click to select a Preview row and double-click to send it Live. A single click in Live projects that row. Preview and Live remember their own navigation views.
- **Memory** improvements reduce slide and PDF cache budgets and release inactive PDF and video rendering resources sooner.

## Windows x64 downloads

- `ALIVE-Presenter-1.0.1-win-x64.exe` is the **unsigned installer**. Windows SmartScreen may show an unknown publisher warning.
- `ALIVE-Presenter-1.0.1-Windows-x64-Portable.zip` is the no-install package. Extract it in full and open **ALIVE Presenter.exe** inside **win-unpacked**.
- `SHA256SUMS.txt` contains SHA-256 checksums for both downloads.

See the [installation and checksum instructions](https://github.com/andresjemzar-source/ALIVE-Presenter/tree/v1.0.1#install-and-set-up-projection). The in-app operator guide is under **Settings → About**.

## Verification status

The PPTX rendering fix passed automated Windows checks with a generated 70-slide image deck, including rapid navigation, the Live monitor and a local projector window. External display placement and reconnect were exercised with a simulated display role. A [later candidate passed HDMI monitor tests on Windows and Linux](release-notes-v1.0.1-hardening.md#hdmi-monitor-tests). A physical projector, mixed scaling and recovery after reconnecting the cable remain unverified. The installer was verified by extracting and comparing its payload. The interactive install wizard remains unverified.

The [tagged source](https://github.com/andresjemzar-source/ALIVE-Presenter/tree/v1.0.1) includes license notices and the [Bible editions' redistribution terms and attribution](https://github.com/andresjemzar-source/ALIVE-Presenter/blob/v1.0.1/resources/bibles/NOTICE.txt).
