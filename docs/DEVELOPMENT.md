# Development and validation

## Structure

- `extension.js`: enable/disable entry point; no objects or signal connections at module scope.
- `shell/manager.js`: owns up to four controllers, one shared update source, and common desktop/sleep signals.
- `shell/controller.js`: owns one group’s desktop actors, bounded zone cache, visibility, and positioning.
- `shared/groups.js`: bounded group selection and logical-to-prefixed key mapping; Group 1 preserves its original keys.
- `prefs.js`, `prefs/window.js`, `prefs/zones.js`, `prefs/images.js`: separate GTK/libadwaita process; native font/color/file choosers, cancellable database/image/status reads, and GSettings edits.
- `shared/model.js`: formatting, date comparisons, input normalization, and scheduling arithmetic. Imports GLib only.
- `schemas/`: persistent clock and appearance settings.
- `scripts/package.py`: compiles the schema strictly and archives runtime files only. No browser prototype, npm dependencies, tests, or build tools are shipped.

The only private Shell integration is adding one actor to `Main.layoutManager._backgroundGroup`. This places it above the wallpaper and below application windows. GNOME has no stable extension API for a desktop overlay. That ownership/layering was source-reviewed in upstream `js/ui/layout.js` at tags **49.0, 50.4, and 51.rc**; it must still be checked on every supported Shell release. The extension does not modify Shell methods or manipulate individual wallpaper actors.

## Checks completed on 2026-09-04

Environment: Fedora 44, GNOME Shell/Mutter 50.4, GTK 4.22, libadwaita 1.9. Isolated virtual 1280 × 720 Wayland monitor and software rendering.

- ESLint: undefined names, unused variables, unreachable code, duplicate keys, strict equality, and line-length checks.
- Strict GSettings schema compilation and runtime-only ZIP packaging.
- 25 GLib model checks: US/UK DST boundaries, fractional offsets including Nepal and Chatham, calendar-year day differences, custom/default descriptions, color validation, abbreviation switches, record limits, and boundary scheduling.
- Read the installed time-zone database, including 598 identifiers/aliases on this system. The count is environment-dependent, not hard-coded.
- Load the installed ZIP in a real isolated GNOME Shell. Exercise all five layouts, global/per-clock styling, background/text opacity separation, optional seconds, widget reuse, Overview pause/resume, compact right placement, ten large clocks fitting the monitor, and zero timers for an empty list.
- Five repeated enable/disable cycles: verify timer sources removed, external signal list cleared, actors/settings released, and only one clock surface after re-enabling.
- Native preferences: system zone list, font and color widgets, blank-description fallback, individual abbreviation setting, saved clock records, bounded local image preparation, unique replacement image URI, and previous-copy cleanup.
- Capture and visually inspect the native desktop and preferences window. Screenshots are examples, not performance benchmarks.

The test session emits some host portal/service warnings because it has no PipeWire server, document-portal FUSE mount, or session systemd manager. These are isolated-session limitations. No extension JavaScript error is accepted as a passing result.

## Running tests

The [Security and validation workflow](../.github/workflows/security.yml) runs on pull requests and on pushes to `main` and `preview/*` branches. It audits the npm lockfile, scans Git history for secrets with redacted output, runs lint and the GJS model and input checks, and builds and verifies the GNOME submission ZIP. Use the results for the exact candidate commit alongside the [GNOME desktop validation](../README.md#compatibility-and-tested-platforms) before submission.

Use Node.js 22.13+ for ESLint 10; the lockfile pins dependencies. `npm test` uses the actual GJS/GLib runtime and a memory-backed settings object. It does not depend on Node for clock calculations.

`python3 scripts/test-shell.py` requires a Linux GNOME installation with `gnome-shell`, `gjs`, `dbus-run-session`, and software-rendering support. It uses the compositor's built-in automation-script interface. The preferences harness registers the installed Shell resources and includes the standard Fedora/Debian Shell typelib locations. Other distributions may need a `GI_TYPELIB_PATH` adjustment. Results and screenshots are written to ignored `test-results/`; the temporary installed extension/settings/data are removed after the run.

## Remaining release gates

The owner's ongoing physical-desktop checks and the aligned-column correction are tracked in [DESKTOP-ACCEPTANCE.md](DESKTOP-ACCEPTANCE.md).

The GNOME 49 core run still needs image and physical-session coverage. The full automated suite has passed on stable GNOME 51.1; see the validation record below for its scope.

On physical desktops, verify suspend/resume, lock/unlock, full-screen applications, monitor hotplug, multiple-monitor selection, fractional/HiDPI scaling, desktop-icon extensions, wallpaper changes, and image selection through the file portal. Confirm the operating system's actual time status independently. The isolated tests cover Overview and timer ownership, but do not establish these hardware/session behaviors or real NTP accuracy.

Measure idle CPU, wakeups, and incremental Shell memory with 0/1/10 clocks, seconds off/on, and backgrounds disabled/enabled. Include a repeated-settings and enable/disable soak test. No numerical resource budget has been claimed without those measurements.

## Guide review

Reviewed against the [extension guide](https://gjs.guide/extensions/), [review guidelines](https://gjs.guide/extensions/review-guidelines/review-guidelines.html), [best practices](https://gjs.guide/extensions/review-guidelines/best-practices.html), and porting notes for [49](https://gjs.guide/extensions/upgrading/gnome-shell-49.html), [50](https://gjs.guide/extensions/upgrading/gnome-shell-50.html), and [51](https://gjs.guide/extensions/upgrading/gnome-shell-51.html).

Cleanup is synchronous, including for GNOME 51. There are no removed backend/GLSL APIs, legacy `imports` in the extension, GTK imports in Shell code, Shell imports in preferences, root commands, network clients, or permanent background processes. Runtime strings use gettext, but translated catalogs have not yet been supplied.

## Submission-preparation follow-up (2026-09-04)

The [submission checklist](GNOME-SUBMISSION.md) maps the current guide to code and remaining manual gates. Packaging now uses an explicit 11-file allowlist and a separate submission mode that refuses unreviewed AI notices. Security checks now include 27 adversarial input checks, bounded clock-settings parsing, managed image-path policy, bounded image reads, and raster-signature checks. The native preferences suite additionally rejects remote, directory, symbolic-link, malformed, disguised SVG, and oversized inputs and verifies cancellation. Screenshot capture uses an isolated plain-color desktop.

## Cross-version container results

The revised model suite (25 checks) and security suite (27 checks) passed under GJS in Fedora 43 with **GNOME 49.9** and Fedora development with **GNOME 51.beta**. Real headless Shell and native preferences also passed the explicitly partial `--core-only` suite: layouts, colors, opacity, scheduling, repeated cleanup, zone selection, clock editing, and font/color controls. The default/full suite remains the required image test; it passed on the host's GNOME 50.4.

The full container runs exposed an environment restriction: GdkPixbuf's Glycin encoder/decoder could not create its nested Bubblewrap user mapping. Image encoding therefore failed before the chosen image could load. Codec inspection confirmed PNG/JPEG/WebP support was installed. Image testing was not counted as passed, and no runtime image sandbox was disabled. A `--core-only` run explicitly excludes image operations and screenshots in both its command and PASS output.

The test harness now ends the process group it created before deleting temporary files, because container-activated metadata services could briefly outlive Shell. This does not affect the user's desktop or the extension runtime.

`scripts/Containerfile` provides the Fedora test environment. Use `FEDORA=43` for GNOME 49 or `FEDORA=45` for stable GNOME 51. Use a **temporary source copy**, never mount the active desktop or home directory. Example (replace the temporary path with your own copy):

```sh
podman build --build-arg FEDORA=43 -t localhost/world-clocks-gnome-test:49 -f scripts/Containerfile .
podman run --rm --network=none --cap-drop=ALL --security-opt=no-new-privileges \
  -e DBUS_SYSTEM_BUS_ADDRESS=unix:path=/tmp/world-clocks-system-bus \
  -v /tmp/world-clocks-container-49:/work:Z \
  localhost/world-clocks-gnome-test:49 /bin/bash -c \
  'dbus-daemon --session --fork --address=unix:path=/tmp/world-clocks-system-bus && python3 scripts/test-shell.py --core-only'
```

The private bus is a test transport, not a running systemd/logind/time service. These containers do not validate suspend, lock, real time synchronization, or physical monitor behavior. Complete those checks in a normal desktop or VM. Container tags are local test tools and are excluded from the extension ZIP.

## Aligned-column follow-up (2026-09-04)

Time and day labels now use end alignment within the shared time column. A regression check measures the rendered text's right edges with unequal time widths and visible day labels. The full GNOME 50.4 suite passes with this correction, along with lint, 25 model checks, and 27 adversarial checks. The same regression check fails against the previous controller, confirming it detects the reported left-alignment behavior. The earlier 49.9/51.beta core results predate this correction.

One initial isolated run crashed in GNOME's native text-shadow paint pipeline (`st_label_paint_node`); a subsequent attempt exposed a startup timing assumption. The harness now waits up to five seconds for the extension controller after Shell startup. Two subsequent full runs passed, including shadow rendering. The native crash was not reproduced and is not claimed to be fixed by the startup wait; investigate further if it recurs.

## Four independent groups (2026-09-04)

The schema keeps Group 1 at the original path and adds three child settings paths with inherited keys. Group count is constrained to 1–4. Removing a group releases its controller, signals, and actors while preserving its settings. Preferences unbind replaced controls and cancel file selection/image imports when switching groups. Image replacement checks all four saved groups before deleting a managed file.

The manager shares one timer and one system sleep subscription across all groups. A visible seconds group enables second-boundary wakeups; minute-only groups only reformat when the minute changes. Empty/hidden groups never keep the timer alive. The group suite tests 40 clocks, distinct styling, original settings preservation, group hiding/restoration, mixed refresh rates, sleep/Overview pause, and full cleanup.

The four-group build passed the full GNOME 50.4 native suite, including image handling and screenshot capture, and the core suite on GNOME 49.9 and 51.beta. The core runs exclude image tests and physical-session behavior. Lint, 25 model checks, 33 adversarial checks, the dependency audit (zero known vulnerabilities), and the directory secret scan (zero findings) also passed. All 13 packaged files match the recorded runtime hashes.

## About tab (2026-09-04)

The native About page displays the GPL-2.0-or-later license, metadata version (or Development build), declared GNOME targets, project and issue links, and a short time/privacy description. Link buttons only open their destinations on user activation. The page remains available when switching clock groups. The full GNOME 50.4 suite and lint pass; the native screenshot was visually checked. The runtime allowlist now contains 14 files. No desktop timer or clock rendering code changed for this addition.

## Physical acceptance, clean logs, and resource observation (2026-09-08)

The owner confirmed clock controls, description fallback, abbreviation toggles, global/per-clock colors, all background modes, group independence, lock/unlock, suspend/resume, Overview, full-screen behavior, display scaling, time-status controls, and settings persistence across login. The available physical system has one 5120 x 2160 monitor, so a multi-monitor arrangement was not available.

The physical Time sync test exposed GNOME 50's migration of `Gio.DesktopAppInfo` to `GioUnix.DesktopAppInfo`; the preferences launcher now uses the platform-specific API. The isolated test log also exposed an unsupported `background-position: center` declaration. St already centers an image when no position is set, so the rejected declaration was removed without changing the accepted image-background appearance. The harness now fails on that exact invalid-length warning. Lint, 25 model checks, 33 adversarial checks, the full GNOME 50.4 suite, and the GNOME 49.9/51.beta core suites pass after both corrections.

A 45-second enabled/disabled observation used the current physical one-group, eight-clock, minute-only configuration. Because the clocks run inside GNOME Shell, the readings cover the whole Shell service and normal desktop activity. Enabled CPU time was 7.799 seconds (17.3% of one core); disabled CPU time was 8.415 seconds (18.7%). The sample therefore found no measurable incremental extension CPU cost. Whole-service memory after re-enabling was approximately 1.8 MiB above the disabled endpoint. GNOME Shell reported zero extension errors. These bounded observations must not be presented as isolated extension benchmarks.


## GNOME automated-review follow-up (2026-09-12)

The experimental Shexli report on Version 1 produced three errors and one warning. The corrected archive omits `schemas/gschemas.compiled` and uses one fixed-path schema whose filename matches its ID. Group 1 keeps its original key names; Groups 2–4 use prefixed keys through a lightweight adapter that filters settings-change signals. This resolves EGO-P-002, EGO-P-004, and EGO-P-006. Groups 2–4 from the unreviewed Version 1 test build reset to defaults once because retaining or reading the rejected pathless schemas would preserve the submission problem.

Shexli 0.2.1 still emits EGO-M-004 for the valid `51` target because its rule implementation treats every major version above 50 as future. GNOME’s current metadata documentation requires major-only version strings for GNOME 40 and later, and the live extensions catalog already publishes active Shell 51 versions. The archive therefore retains `49`, `50`, and `51` for reviewer attention instead of changing correct metadata to satisfy an outdated bound.

The revised build passes strict schema compilation, ESLint, 25 model checks, 39 adversarial checks, the complete isolated GNOME 50.4 suite, and the core suites on GNOME 49.9 and 51.beta. The 13-file archive has no duplicate or unsafe paths, every member byte-matches the reviewed source, and the dependency audit reports zero known vulnerabilities. The direct-extraction test now mirrors GNOME 45+ installation by compiling the shipped XML inside its disposable extension directory.

## Stable GNOME 51 validation (2026-11-04)

Tested the runtime from commit `78dec07`. All ten JavaScript modules, the settings schema and the license matched the [active version 2 download](https://extensions.gnome.org/extension/10916/desktop-world-clocks/) byte for byte. Only metadata differed (description and catalog-generated fields); both declare Shell 49, 50 and 51. The [51 porting guide](https://gjs.guide/extensions/upgrading/gnome-shell-51.html) requires synchronous disable and removes the old St widget orientation property. The extension already uses synchronous cleanup and explicit Clutter orientation. The Shell tests exercised the private desktop background group on 51.1.

- **Fedora 45 VM:** Shell and Mutter 51.1, GJS 1.90.1. The full headless Wayland suite passed: five layouts, right-edge alignment, four groups and 40 clocks, shared scheduling, Overview, five disable/enable cycles, native preferences, managed image import/replacement, seven image rejection/cancellation checks, and screenshots. No extension JavaScript errors appeared. The VM ran on a disposable disk overlay with the normal image decoder sandbox enabled.
- **Fedora 45 container:** 25 model and 39 adversarial checks passed, as did the Shell/preferences core suite. The full container attempt stopped at screenshot capture; the full-suite result above comes from the VM.
- **Regression and packaging:** the full suite also passed on Shell 50.6. Strict schema compilation, submission packaging (13 runtime files), and lint passed. A clean npm install and audit reported zero known vulnerabilities after refreshing lint-only dependencies. The minimatch override selects the patched major until ESLint and its config-array dependency accept it directly; revisit the override when upgrading ESLint. No npm packages ship with the extension.

To reproduce the VM run, use a disposable Fedora 45 workstation with the test prerequisites above. From the repository, run:

```sh
dbus-run-session -- sh -c 'export DBUS_SYSTEM_BUS_ADDRESS="$DBUS_SESSION_BUS_ADDRESS" GTK_A11Y=none GDK_DEBUG=no-portals GDK_BACKEND=wayland XDG_SESSION_TYPE=wayland; unset XDG_SESSION_ID XDG_SESSION_CLASS; python3 scripts/test-shell.py'
```

This isolates the test compositor from the login session. It exercises the image pipeline but not an interactive file portal, real sleep/lock events, physical display changes, fractional scaling, or NTP accuracy. Those remain manual checks on 51.

## GNOME 48 compatibility (2026-12-14)

The GNOME 48 candidate adds `48` to the Shell versions in `metadata.json`. It keeps the same UUID, JavaScript, and settings schema as the v3 source.

- **Debian 13, GNOME Shell 48.7:** The full suite passed on a fresh VM with GJS 1.82.3, GTK 4.18.6, and libadwaita 1.7.6, and on a disposable copy of an existing Debian 13 fixture. It covered all five layouts, the three appearance presets, font fallback, image import and validation, four clock groups, and repeated enable/disable. In the fresh VM's normal Wayland session, the ZIP installed and activated with version validation enabled. The extension recovered after lock/unlock and retained the layout, corner, and font size after sign-out and sign-in. Preferences opened to Clocks, and the Date & Time launcher entry resolved.
- **Regression checks:** GNOME Shell 49.10 and 50.6 passed the core Shell and Preferences suites. GNOME Shell 51.2 passed the full isolated suite on Fedora 45.
- **Packaging and security:** Strict schema compilation, ESLint, 25 model checks, 39 input validation checks, and the dependency and secret scans passed.
