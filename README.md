# Desktop World Clocks

<p align="center">
  <img src="marketing/assets/desktop-world-clocks-icon.png" alt="Desktop World Clocks icon" width="160">
</p>

**Keep the times that matter visible on your GNOME desktop.**

Desktop World Clocks is for people who coordinate with teams, customers, friends, or family across time zones and want to avoid repeatedly opening another application or doing mental time-zone arithmetic. It places world clocks directly on the desktop, above the wallpaper and below application windows.

Create one compact group or arrange up to four independent groups across desktop corners and monitors. Each group can contain ten clocks, for a total of 40, with its own time zones, labels, layout, typography, colors, opacity, time format, and background.

**[Install Desktop World Clocks from the GNOME Extensions website](https://extensions.gnome.org/extension/10916/desktop-world-clocks/).** The published release supports GNOME Shell 49, 50, and 51. The screenshots and test results below show the upcoming update.

![Four world clocks with right-aligned times beside GNOME Text Editor](marketing/assets/ego-listing-screenshot.png)

[Watch the demonstration](marketing/assets/desktop-world-clocks-demo.mp4) · [View the animated preview](marketing/assets/desktop-world-clocks-demo.webp)

## Design philosophy

Desktop World Clocks is designed to provide a calm, always-visible view of global time without becoming another application to manage. The clocks stay beneath application windows, do not capture clicks, and can be as minimal as a transparent list or as detailed as four separately styled groups.

The extension follows the desktop instead of working around it. Time zones come from the installed system database, fonts come from GNOME, configuration uses native GTK and libadwaita controls, and every clock reads the existing system time and synchronization service.

Privacy and efficiency are part of the design. One shared timer updates only when needed and pauses during Overview, suspend, and full-screen use. The extension makes no network requests, collects no telemetry, performs no separate time synchronization, and starts no helper process or permanent background service. Settings and managed background images stay in the user’s account.

## Compatibility and tested platforms

Desktop World Clocks supports **GNOME Shell 49, 50, and 51**. The upcoming update passed on the following platforms on December 9, 2026.

| Platform | GNOME Shell | Coverage |
| --- | --- | --- |
| Fedora 43 | 49.9 | Core suite in a local container |
| Ubuntu 26.04.1 LTS | 50.1 | Full suite in two desktop VMs, including a fresh-install fixture |
| Fedora 44 Workstation | 50.6 | Full suite in two desktop VMs, including a fresh-install fixture |
| Fedora 45 Workstation | 51.1 | Full suite in a desktop VM |
| openSUSE Tumbleweed | 51.1 | Full suite in a desktop VM |

The full suite covers ZIP installation, activation, Preferences, all three appearance presets, right-aligned times, four independent groups with up to 40 clocks, saved settings, font fallback, image backgrounds, and repeated enable/disable. The GNOME 49 core run covered clock rendering and Preferences. Image handling and screenshot capture were exercised on GNOME 50 and 51.

The two Debian 13 test VMs run GNOME Shell 48.7, which falls outside the supported range. See [development notes](docs/DEVELOPMENT.md) for earlier validation and physical desktop coverage.

## Features

- Show one to four independent clock groups, each with its own clocks, corner, monitor, fonts, colors, opacity, layout, background, and time format.
- Choose from the installed IANA time-zone database, including aliases and UTC. Duplicate zones with different labels are supported.
- Add, remove, and reorder up to ten clocks per group. A blank description uses the selected location name, such as `America/New_York` → `New York`.
- Pick any font family available to GNOME using its native font chooser. If a saved font is unavailable, the chooser shows the installed fallback and keeps your saved choice. Set font size, text opacity, global color, and individual clock color overrides.
- Hide the time-zone abbreviation per clock, or hide all abbreviations with the global switch. Abbreviations follow daylight-saving rules; numeric zone names display as UTC offsets.
- Five layouts: inline, aligned time column, large time with label above, two-column grid, and a wrapping horizontal strip.
- Apply **Minimal**, **Aligned**, or **High contrast** from [Appearance](docs/appearance-presets.png). Each preset changes the selected group's style and keeps its clocks, font family, and per-clock colors.
- Four corner positions, monitor selection, edge margin, 12/24-hour time, optional seconds, optional date difference, and text shadow.
- Transparent, solid-color, or local-image backgrounds for the clock group. Text opacity is independent of the background. Images use centered cover cropping.
- An [About tab](docs/about.png) shows the license, build information, GNOME targets, GitHub repository, issue tracker, and time/privacy details.

Each clock group shrinks to fit when the selected font, labels, and clock count exceed the available desktop space. Grid and strip layouts adapt to monitor width. Monitor `−1` follows the primary monitor; nonnegative values select a monitor by its current index. A disconnected selection falls back to the primary monitor.

## Preferences

In the upcoming update, Preferences opens on **Clocks**. Use **Add clock** to pick a time zone or switch to **Appearance** to preview and apply a preset to the selected group.

<p>
  <img src="docs/preferences.png" alt="Preferences on Fedora 45 opens to Clocks, with the Add clock button and time zone list" width="340">
  <img src="docs/appearance-presets-ubuntu.png" alt="Appearance on Ubuntu shows the three preset previews and Noto Sans as the installed fallback" width="340">
</p>

[Clocks on Fedora 45](docs/preferences.png) · [Appearance on Ubuntu](docs/appearance-presets-ubuntu.png) · [Appearance on Fedora 45](docs/appearance-presets.png)

## Clocks in every corner

Open **Groups**, set **Number of groups** to 4, and use **Group to edit** to choose which group the **Clocks** and **Appearance** pages configure. Group 1 preserves your existing clocks and settings. New groups start with one UTC clock in the top-right, bottom-left, and bottom-right corners; customize their clocks as needed. Each group’s corner and monitor can be changed in Appearance.

Reducing the count hides the higher-numbered groups and retains their settings. Increasing it restores them. Large groups can overlap on small screens; reduce font size or clock count, or choose another layout or monitor.

![Four independent clock groups on a native GNOME desktop](docs/desktop-four-groups.png)

## Time synchronization and resource use

All clocks read the same **existing system clock**. The operating system's time service (for example, Fedora's chrony) handles synchronization and NTP source selection. The extension does not choose or guarantee the closest server, install a service, request administrator access, or run its own NTP client. Configure nearby pool or local NTP sources through the system's existing administration tools.

Preferences show the system-reported synchronization status, with a manual refresh and an **Open Date & Time** button. Status can be unavailable on systems without the standard time-status service; clocks continue displaying system time. No server, offset, accuracy, or last-sync measurements are invented.

The desktop component has one shared timer, aligned to minute boundaries by default. The same timer serves all four groups. If any visible group shows seconds, it wakes once per second, while minute-only groups skip formatting until the minute changes. It caches up to ten zone objects per group (40 total), reuses clock widgets, and changes text only when needed. It pauses updates in Overview and during suspend. Groups on a monitor with a full-screen application pause independently. Empty or hidden groups consume no clock timer; hidden groups release their desktop actors. Disabling the extension removes its timer, signals, D-Bus subscription, and actors. The desktop component starts no web view, network polling, telemetry, helper process, or Node.js runtime. Native preferences may use the operating system’s own image-decoder and portal services.

The native preferences process loads fonts and the time-zone list only when needed. Selected PNG/JPG/WebP images must be local regular files and at most 10 MB; bounded reads and raster-signature checks enforce that limit before decoding; preferences prepare a copy no larger than 2048 × 2048 pixels in `$XDG_DATA_HOME/desktop-world-clocks` (normally `~/.local/share/desktop-world-clocks`). Replacing a group’s image removes its previous managed copy if no other group references it. The original stays untouched. Missing images render without an image and can be replaced in preferences.

These resource controls and the measured observations recorded in the [development notes](docs/DEVELOPMENT.md) are not CPU or memory guarantees. Leave seconds off and use a transparent background for the lowest update and image-memory cost.

## Installation

Install Desktop World Clocks from the **[GNOME Extensions website](https://extensions.gnome.org/extension/10916/desktop-world-clocks/)**, then open its preferences in the GNOME Extensions app. If GNOME’s global extensions switch is off, turn it on before enabling Desktop World Clocks.

Desktop World Clocks requires GNOME Shell 49–51. Normal GNOME installations provide the required runtime libraries and time-zone data.

### Manual installation from source

Building from this repository additionally requires GJS, GTK 4.20 or later, libadwaita 1.8 or later, GLib, the system `tzdata` package with `/usr/share/zoneinfo/tzdata.zi`, the GNOME Extensions command-line tool, Python 3, and `glib-compile-schemas`. Node.js is used only for development linting.

From this repository:

```sh
python3 scripts/package.py
gnome-extensions install --force dist/desktop-world-clocks@infamous-pattern.github.io.shell-extension.zip
```

On Wayland, log out and back in after the first installation or a code update. Then enable and configure:

```sh
gnome-extensions enable desktop-world-clocks@infamous-pattern.github.io
gnome-extensions prefs desktop-world-clocks@infamous-pattern.github.io
```

You can also enable it and open preferences through the GNOME Extensions app. Version validation should remain enabled. Clocks are click-through and configured from preferences. They are not displayed on the lock screen.

To stop or uninstall:

```sh
gnome-extensions disable desktop-world-clocks@infamous-pattern.github.io
gnome-extensions uninstall desktop-world-clocks@infamous-pattern.github.io
```

Uninstalling leaves saved preferences and the managed image available for a future installation.

## Development

```sh
npm ci
npm run lint
npm test
npm run test:security
python3 scripts/test-shell.py
npm run pack
```

The Shell test creates a disposable software-rendered Wayland session with separate settings and data directories; it does not install into or alter the active desktop. See [development notes](docs/DEVELOPMENT.md) for test requirements and scope.

The implementation follows the [GNOME Extension Developer Guide](https://gjs.guide/extensions/), including synchronous lifecycle cleanup, separate Shell and GTK processes, modern ES modules, GSettings, cancellable preferences I/O, and a runtime-only distribution. The maintainer reviewed the runtime source, confirmed that they understand it, and accepted responsibility for maintaining it. Version 2 was approved by the GNOME Extensions review team on September 20, 2026, and is available from the [official extension listing](https://extensions.gnome.org/extension/10916/desktop-world-clocks/).

The approved browser concept remains in [design/preview.html](design/preview.html); its time-source controls are historical mockups. The actual extension uses the existing system service as selected during implementation. See [design decisions](design/DESIGN.md).

## Support

If Desktop World Clocks makes coordinating across time zones easier, you can [buy me a coffee](https://buymeacoffee.com/infamouspattern) to support its continued development.

<a href="https://buymeacoffee.com/infamouspattern"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy me a coffee" width="218" height="61"></a>

## Credits

Project concept, product direction, desktop testing, and maintenance: **James Senecal**.

Extension coding, tests, documentation, and build tooling: **OpenAI Codex**, working collaboratively with and under the review of James Senecal.

License: GPL-2.0-or-later. See [LICENSE](LICENSE).
