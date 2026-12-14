# ALIVE Presenter v1.0.2

## Operator Quality of Life Update

Keep the current passage on screen while you find the next one. Check the service before people arrive, and hide words without stopping a moving background.

### During the service

- **Hide words with T.** Use **HIDE TEXT** for a song or Scripture, including parallel translations. The background keeps playing. Words stay hidden as you advance within the same song or passage. Press **T** again or select **SHOW TEXT** to bring them back.
- **Find a verse with F6.** Open Bible search, choose a passage and check Preview. Search results stay off the audience screen until you send them live.
- **Advance Live independently.** With John 3:16 live, cue Romans 8:1 in Preview. You can advance John to 3:17 while Romans waits.
- **Reduce video motion on the operator side.** Turn on **Settings → System → Low power** to show still video frames on the Live monitor and regular stage. The projector, copies of the projector and Preview keep their usual playback. Turn the setting off to restore your preferences.
- **PowerPoint.** Fixed a brief white flash during fast changes between full-slide photos.

### Before the service

- **Edit shared songs with confidence.** The editor shows how many saved schedules use the song. Choose **Duplicate** for a separate arrangement or save your change to the shared version.
- **Check service.** Look for missing media, backgrounds, linked audio, slides that need preparation and display assignments. The check leaves public output closed. Use **Identify** to confirm screens and **Test video** to check playback.
- **Keep the media with your backup.** Save the schedule, then look under **External files by schedule row** in **Check service**. Copy those files separately alongside the database backup. Recheck after moving files.

### After updating

Existing users see these highlights once. Reopen them in **Settings → About → See what's new**. New users start with the welcome guide. The notes are available in English, Spanish, Italian and Portuguese.

### Downloads

Choose the Windows x64 installer, Linux x86-64 AppImage or Debian/Ubuntu amd64 package. Verify your download against `SHA256SUMS.txt`. The Windows installer is unsigned.

### Verification

The operator confirmed clean rapid navigation on a physical HP V22v G5 HDMI monitor at 1080p and 60 Hz on Windows 11 and Linux Mint. Those checks used candidate `26b42c52` before the version and release notes changed. [Read the monitor test results](release-notes-v1.0.1-hardening.md#hdmi-monitor-tests).

For v1.0.2, 1,552 unit tests passed and 22 were skipped. All 26 selected packaged Linux checks passed on a virtual display, including the rapid PowerPoint test. The upgrade check also passed from the extracted AppImage and Debian package. The notes appeared once after an upgrade from v1.0.1-hardening, remained available in Settings and preserved the test profile’s song and Bible.

The Windows candidate passed 14 of 15 workflow checks. A test requested a 1,000-pixel outer window and expected 1,000 pixels inside. A separate check that set the content width passed on the same package. The test now requests the content size directly and passed on Linux. The final Windows installer was cross-built on Linux. The earlier Windows run did not exercise this installer.

Physical projector output, mixed display scaling, live cable recovery and the interactive installer remain unverified. A USB storage interruption ended the Windows reconnect test. Windows offline testing used a simulated network outage.

ALIVE Presenter is free and open source under GPL-3.0-or-later. It builds on Himnova Live by Nicolas Amorosi and its contributors.
