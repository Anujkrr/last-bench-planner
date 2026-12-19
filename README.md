# LAST BENCH
**Know what to study next.** IAIB 2026 · StudySprint · Smart Study Planner · v2.1.1

Students often have a timetable but little evidence about how they spent the last seven days. Last Bench connects completed sessions, planned work, self-rated confidence and study goals in one browser workspace. It works without an account or remote database.

**[Open LAST BENCH](https://last-bench-planner.vercel.app/)** · [GitHub repository](https://github.com/Anujkrr/last-bench-planner) · [Source ZIP](https://github.com/Anujkrr/last-bench-planner/archive/refs/heads/main.zip) · [Release checks](docs/QA.md)

## Try the six features

Select **Explore demo** to see fictional examples without changing personal records. For a manual check, start with an empty workspace and set a weekly target of 10 hours. Log 60 minutes of Science three days ago with confidence 2, then 120 minutes of Maths yesterday with confidence 4. Today should show 3 hours, 30%, a 7-hour shortfall and a Science reminder. Log a recent Science session to clear the reminder. Go to **Progress → History** to search, filter, edit or delete it.

## Earlier dashboard screenshots

![Demo dashboard](docs/desktop.png)
<img src="docs/phone.png" width="320" alt="Mobile dashboard"> <img src="docs/form.png" width="274" alt="Study entry on a 320 pixel phone"> <img src="docs/alerts.png" width="246" alt="7 hours remaining and Science last studied three days ago">

## Your first ten minutes

1. Open **Today → Create your first study plan**. Enter subjects separated by commas, then choose available days and a time window. Check the generated blocks before applying. You can also skip straight to manual planning.
2. Choose your available minutes under **What should I study now?**. See why the suggestion appeared. Start a focus timer or schedule it for later.
3. On stopping, record what you did and whether the task still needs work. Save a revision if useful.
4. Check **Planner → Timetable → Backlog** when you miss a day. Recovery mode proposes new blocks and shows unscheduled minutes. Keep an eye on the confirmation with Undo.
5. Add your own chapters under **Syllabus**. Record tests and review logs in **Progress**. Manage goal hours and inspect pace under **Goals**. For the earlier layout, enable **Settings → Classic dashboard**.

[Read the engineering report](docs/REPORT.md) for calculations, migration, testing, limitations and the original requirements.

## Try Tour Bot
Select **Tour Bot**, initially at the bottom right. Drag the buddy anywhere on screen or tap the six dots to switch corners. Hear 26 illustrated steps in English, Hindi or Hinglish. Select the face and pencil to [choose a buddy](docs/buddy.png), edit the name, pick an expression and add glasses, a crown or a bow. Mute and replay work on each step. The tour advances after each recording. Use **Pause** and **Resume** to control playback, or open the step counter to jump to a topic. Close with × or Escape. The read-only examples use fictional records and leave the current workspace open underneath. [Desktop tour](docs/tour.png) · [Phone tour in Hindi](docs/tour-phone.png)

## Six required functions
1. **Log study** accepts a past or current local date, nonblank subject, 1–1,440 whole minutes and confidence 1–5. Add chapter, topic, notes, activity and an optional goal.
2. **History** persists locally, newest date first. Creation time breaks ties.
3. **Edit and delete** recalculate derived views from one session list. Confirm before deleting. Undo is available briefly.
4. **Filter and search** combines inclusive dates, subject and text in subject, chapter or topic.
5. **Weekly target** covers today and six preceding local calendar dates. Today shows logged time, remaining time, percentages, subject bars, and every subject tied for lowest individual confidence rating ever logged. The separate subject averages and latest ratings do not decide this ranking. All confidence values are self-reports.
6. **Smart alerts** show the current shortfall or completion. Today prioritizes the weekly goal and gaps of at least three local dates. **View all** opens the full list. Missing Science history has its own message.

## Start
Use Node.js 24 and npm. Run `npm ci` and `npm run dev`, then open the address Vite prints. Run `npm run build` to make a static `dist/` directory. Publish its contents to a static host. Keep the same origin to retain local data. Serve it over HTTP or HTTPS. The source files contain JSX and require the build step. No environment variables or service keys are needed.

Use **Explore demo** for separate fictional records anchored to your current day. **Exit demo** returns to personal records. [Sample backup](docs/sample.json) is a fixed-date example. Import replaces the selected workspace after confirmation.

## Deploy on Vercel

Use [Import Git Repository](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FAnujkrr%2Flast-bench-planner) with the repository root and the production branch set to `main`. Choose the Vite preset and Node.js 24. The checked-in [configuration](vercel.json) installs the locked dependencies with `npm ci`, runs the Node tests before building, and publishes only `dist/`. No API keys are required. When Git integration is enabled, pushing to `main` triggers a production build. A failing test stops that build. Review the deployment status before sharing its production URL.

Study history belongs to each site's browser storage. When switching hostnames, export the original profile first. On the new site, open Settings and import the JSON into an empty profile. Import replaces data in the selected workspace.

## More features
See the [feature guide](docs/FEATURES.md) for the interactive calendar, timekeeping, alerts, academic tree, goal threads, themes, Hindi, Hinglish and accessible layout controls. [Test report](docs/REPORT.md), [video script](docs/VIDEO.md), [submission checklist and tool disclosure](docs/SUBMISSION.md), [design review](design-qa.md).

## Verify
`npm test` runs deterministic Node tests. `npm run check` also builds and runs Playwright with a fresh Chromium context per script. For WebKit, install `npx playwright install --with-deps webkit` on a supported host, then run `ENGINE=webkit node tests/screens.js`. Set CHROME to the installed executable if it differs from /usr/bin/chromium. The offline harness fulfills requests from dist. For a real HTTPS deployment set LIVE to its root URL including the trailing slash and run `node tests/core.js`. Run `node tests/capture.js` for screenshots. Tests use a controlled local date in Asia/Kolkata.

## Local sky and flip clock

Select Settings → Atmosphere → Follow local time. Use my location requests a one-time browser position. You can enter coordinates manually instead. The app calculates approximate sunrise and sunset locally using the NOAA solar equations and a standard −0.833° horizon. This ignores local terrain and unusual atmospheric refraction. Without a position the illustration uses 06:00–18:00. The clock can show UTC, while Settings uses the device time zone.

The optional Live weather checkbox sends only approximate coordinates rounded to 0.1° and weather parameters to [Open-Meteo](https://open-meteo.com/) over HTTPS. The provider also sees the network address. The sky illustrates modelled current conditions such as cloud cover, wind, fog, snow and rain. Requests refresh about every 30 minutes in a visible tab. Weather failure leaves the local solar calculation available. Study data is never attached. Location is held in memory, outside study backups. Session storage holds only the tab's location and weather choices so an existing permission can be reused at refresh. Forget location clears them. Switch off motion with Reduce motion. Tap the clock or timer to open the fullscreen flip display. Switch between Clock and Timer, rotate the screen, pause, resume or close it without resetting the timer. Browsers with fullscreen disabled use the available viewport.

## Privacy and limits
Student data stays in versioned localStorage, scoped to the browser profile, device and site origin. There is no account or automatic device sync. Use Settings → Export, then Import on another device. JSON backups contain unencrypted notes. Keep them private. Private browsing, clearing site data, browser eviction or changing hosting origins can remove access to records. Back up often and avoid simultaneous edits in multiple tabs.

Timers recover from timestamps. The student must confirm study time before it enters History. Browser alarms and notifications need the page to remain open and active. A muted tab, blocked permission, device sleep or browser suspension can delay or suppress reminders. Enable sound after reopening for audio playback. Use a device alarm for critical deadlines.

## Tools and libraries
OpenAI ChatGPT and Codex for code, design and QA, OpenAI Image Gen for the original mountain, bench, journey and rainy room artwork, Codex Cloud on Linux, Sites hosting and preview tooling, Vercel CLI for deployment setup, Git, GitHub connector, GitHub API and GitHub CLI for repository access and publication, Bash, Python 3, python-docx for brief review, ImageMagick, Node.js, npm, Vite with Rolldown, React and React DOM for synchronized interactive panels, Lucide React for icons, Fontsource variable Inter, Manrope and Noto Sans Devanagari, modern HTML, CSS, JavaScript modules and JSX, native progress elements and CSS charts, Intl, localStorage, Web Audio, HTML audio, optional on-device Web Speech synthesis, Piper TTS with ONNX Runtime and FFmpeg for offline voice tracks and the Hindi video, FFprobe for media checks, browser Notifications, Chromium, Playwright WebKit, Playwright, node:test, Node assert, Prettier, curl, unzip and tar. Optional weather uses Open-Meteo. The app uses local rules for recommendations and does not call an AI service. See [licenses](public/THIRD-PARTY.txt) and package-lock.json for the dependency tree.

## Version 2.1.1
Today pairs recommendations with a short agenda. Open Planner → Timetable for full controls or Planner → Day dial for a 24-hour schedule. Settings still offers the classic dashboard. Syllabus → Journey maps active syllabus activities in their existing order, five per view. Focus → Study room uses the regular timer, logging and optional rain sound.

Progress → Habit tracker supports manual check-ins, including past dates. Weekly habits count distinct days from Monday through Sunday. A streak holds until the current period closes. Changing frequency recalculates history. The seven-day study target still uses a rolling window. The yearly heatmap switches between study logs (intensity changes at 30, 60, 120 minutes) and habit check-ins (1, 2, 3, 4+). Use arrow keys on the grid to inspect dates. Habit marks never count as study time. Older JSON backups open with three empty starter habits. Fictional examples are confined to demo mode.
