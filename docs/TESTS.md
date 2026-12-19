> Archived v1 results. See [the current report](REPORT.md) for v2.

# Verification report

Local production build in headless Chromium with Playwright, fresh contexts, Asia/Kolkata, controlled 13 March 2026. Model checks use 2 March 2026. The browser tests use fictional records.

| Brief checks | Result and evidence |
| --- | --- |
| 1–6 | Passed. Valid session, whitespace, invalid minutes, future date, missing rating and reload in browser. Impossible dates, nonfinite minutes, out-of-range ratings and leap years in model tests. |
| 7–12 | Passed. Newest-first list, edits, deletion, subject, inclusive dates and text filters. |
| 13–20 | Passed. 10 hours with 180 minutes gave 30% and 420 minutes remaining. Adding 45 gave 37.5% and 375 remaining. Editing reached 100%, deletion returned 30%. Day −6 included and day −7 excluded. Subject minutes, weakest subject, Science inactivity, updated alert and linked totals verified. |
| 21–23 | Passed. Home, Calendar, Goals, History, Alarms, Workspace and Settings checked at widths 320, 375, 390, 768, 1024, 1280, 1366 and 1671 CSS pixels. Additional large-text Home sweep over 20 widths in three languages. |
| 24–26 | Passed for Ctrl+K, Escape, theme persistence, Hindi form errors and saving, English and Hinglish switching. |
| 27–29 | Passed. Stopwatch recovered at six minutes, paused two minutes and resumed for one, then logged seven. February 29, month navigation, day/week/year and changing a goal from six days to four verified. |
| 30 | Passed. A new nonpersistent Chromium context opened the public HTTPS deployment without signing in and passed tests/core.js. Downloaded ZIP returned HTTP 200 and passed archive validation. |

A test caught stale elapsed time on a rapid stop, and another found a four-pixel overflow at 768 px. Both were corrected and rerun. No page errors or console errors appeared in the passing browser runs. No physical device, Safari, Firefox, screen-reader, notification delivery under operating-system sleep or long-term hosting test was performed.
 
Additional checks passed for JSON export, confirmed workspace reset, successful restore, invalid import rejection and isolation from personal records.
Pomodoro expiration, manual saving, the optional break alarm and persistent activity symbol choices also passed in Chromium at 375 px.

## Calendar and reminder regression tests
- tests/regressions.js runs at 320, 390 and 1366 px. It checks fullscreen close by button, Escape and minimize, a nested day dialog, a January 31 to February 29 move, the selected plan date, completion after editing and logging a plan only once.
- tests/alerts.js uses a controlled clock at 375 px. It checks a dismissed reminder after rescheduling, a new alarm while a silent reminder is open, snoozing, marking complete and persistence of dismissal across reload.

## Tour Bot

All 21 stages passed in Chromium at 1366 × 810, 375 × 812, 320 × 568, 844 × 390, 1024 × 700, 568 × 320 and 1280 × 720. The tests cover English, Hindi and Hinglish, check spotlight placement against the target and guide, and verify that closing or finishing restores the search filter and leaves browser storage unchanged. Keyboard controls, topic selection, automatic advancement, pause and a running stopwatch passed.

## Buddies and audio

The Chromium test in tests/buddy.js disables Web Speech and checks real media playback time in all three languages. It tests mute across topics, replay, language changes, interruption on exit, recovery from blocked playback, all five characters, style selection, name editing, shuffle, Escape and persistence after reload. A separate check decodes all 63 MP3 tracks and measures duration and audio signal. These checks cover browser playback, not speaker hardware or device mute settings.

## Phone colors

tests/colors.js checks two fresh Chromium profiles at 320 and 390 CSS pixels. It verifies the default accent and the focus button color, switching into and out of Monochrome, access to the color picker, saved accent after reload, and system light and dark preferences.

## Continuous narration

tests/continuous.js exercises the entire Hindi tour at phone width. It accelerates playback of the real audio files, switches languages, pauses and resumes, interrupts media on the third step and checks all 21 end events in order. The test never presses Next. tests/tour.js also checks the automatic first transition at normal speed.

## Buddy movement

tests/move.js checks dragging with a mouse and emulated touch input, tapping immediately after dragging, the corner shortcut, keyboard movement, persistence after reload, screen rotation, tour panel movement, saved expression and reduced motion. The checks run in Chromium.
