# StudySprint release verification

## 2.1.1 verification · 19 December 2026

The release uses fictional data. The 33 Node checks include eight new regression cases in [release.test.js](../tests/release.test.js). They cover active timers, imported plans near midnight, inconsistent backups, subsecond completion, touching and overlapping blocks, remaining study capacity, subject/date filters, and translated custom names.

Manual Chrome preview checks included the following flows.

- Set a 10-hour target. Reject a blank subject, zero minutes, a future date, and missing confidence. Save 60 minutes three days ago, 120 minutes six days ago, and 100 minutes seven days ago. History shows 4h 40m while the seven-day total shows 3h and 30%.
- Check the inactivity alert and shortfall. Reverse the date filters, then use matching dates. Rename the only session for a selected subject, verify the obsolete filter clears, then delete that entry and check the weekly total.
- Save a plan at 07:30 for 30 minutes, reject an overlapping 07:45 start, and accept 08:00. Preview recovery, apply and undo.
- Run the study room stopwatch across reload, pause, resume, stop and save. Confirm 11s in the yearly heatmap and a 7h 59m 49s shortfall after the other edits.
- Reject a duplicate habit, create a weekly habit, mark it and verify persistence. Export JSON, change the target to 12 hours and restore the original backup. Check the 10-hour target, 11s session and weekly check-in.
- Inspect 320 and 990 CSS pixel layouts across the main views, including the day dial, study room, journey and habit tracker. Recheck compact weekday labels and timer mode buttons. The year grid scrolls horizontally inside its own panel. Check Hindi labels and switch back to English.

The historic checks below describe the previous release. The full automated Playwright matrix and physical Safari devices were not rerun for this patch.


## Earlier release · 18 December 2026

Tested on 18 December 2026 with fictional records. Local production builds used Node 24.22.3, npm 11.19.1, Playwright, Linux Chromium 156 and Playwright WebKit. The main browser fixture fixes the clock at 16:27 IST on 13 March 2026. CSS viewport emulation does not certify physical phones or installed Safari.

## Mandatory checks

| Feature | Result | Evidence and reproduction |
| --- | --- | --- |
| F1. Entry | Pass | [Model](../tests/model.test.js) rejects impossible dates, nonpositive or fractional manual durations and out-of-range ratings. [Browser](../tests/core.js) exercises blank subject, future date, zero, negatives and missing confidence. Valid entries saved on 320 px and 1366 px displays. |
| F2. History | Pass | [Core](../tests/core.js) checks newest first and reload. [Reopen](../tests/reopen.js) closes Chromium, starts a new process with the same disposable profile and finds the 45-minute Algebra entry in History. |
| F3. Changes | Pass | [Brief journey](../tests/brief.js) adds, edits and removes a Science entry and checks alerts and progress. [Confidence](../tests/f5.js) checks changes to tied subjects. |
| F4. Filters | Pass | Two Science sessions, text sci, Science selected and both bounds set to 10 March leave one 60-minute entry. Clear restores all rows. |
| F5. Dashboard | Pass | Science ratings of 2 and 5 average 3.5. Science and Maths both reach a minimum of 2 and both appear. Editing Science from 2 to 4 leaves Maths alone. Removing Maths leaves Science at 4. Time, subject distribution, percentage and target are computed separately. |
| F6. Alerts | Pass after fix | [320 px evidence](alerts.png) shows both required alerts. [Brief journey](../tests/brief.js) exercises demo, local date rollover, goal change, edit and deletion on both engines at 320 and 1366 px. |

## Independent calculation

With a 10-hour goal, the window is 7–13 March inclusive. Maths on 6 March contributes zero. Maths on 7 March adds 120 minutes. Science on 10 March adds 60.

| Action | Minutes in window | Progress | Time left | Science reminder |
| --- | ---: | ---: | ---: | --- |
| Initial | 180 | 30% | 7h | 3 days |
| Log 45 minutes today | 225 | 37.5% | 6h 15m | Cleared |
| Edit to 30 minutes | 210 | 35% | 6h 30m | Cleared |
| Delete that entry | 180 | 30% | 7h | 3 days |
| Change target to 2 hours | 180 | 150%, bar capped at 100% | 0 | 3 days |
| Restore 10 hours and advance to 14 March | 60 | 10% | 9h | 4 days |

## Defects and regression checks

- **LB-09, S2, Chromium and WebKit.** Open Explore demo and read the first three Smart alerts. All three were daily pace suggestions, hiding the weekly and inactivity messages behind View all. The list was sliced in insertion order. Weekly status and the longest subject gaps now precede optional suggestions. Both browsers passed the original failing test.
- **LB-10, S2, documentation.** The README described the lowest average even though the app uses the lowest individual rating. It also linked to a source archive absent from the live build. The README now gives the tested definition and points to GitHub. Screenshots, weather notes and the voice asset count were refreshed.

17 Node tests passed. Browser checks included 13 views across ten widths from 320 to 1920 px, three language options with enlarged text, timers, full-screen rotation, planning, alerts, alarms, backup validation, duplicate restores, corrupted storage, quota exceptions, two tabs, 78 tour audio files, and a 26-step Hindi tour with automatic progression. A production dependency audit reported no known vulnerabilities. These checks cover the listed paths, not every browser or operating system.

## Limits

An open tab can be suspended. Location and live weather require user opt-in. Data and recovery copies stay in the same browser and can be lost if site storage is cleared. No automatic cross-device sync, long-term uptime test, hardware test or screen-reader certification was performed. The ready-to-host application and the external competition submission have separate requirements. See [submission notes](SUBMISSION.md).
