# LAST BENCH 2.0
## Release notes, audit and verification

Live site
https://last-bench-studysprint-iaib26.creamlabel3.chatgpt.site/

Downloadable source and documentation
https://github.com/Anujkrr/-Last-bench-planner-

## Existing product review

The previous release used a React shell, a browser database, derived study metrics, a timestamp-based timer, a customizable dashboard, a calendar with goal threads and a prerecorded guided tour. It also offered theme, language, alarms, backup and a fictional workspace. The application stays on that stack and origin. No server account, cloud database or paid recommendation service is involved.

### Findings and fixes

- Session validation previously checked an individual entry in isolation. Creation and editing now check cumulative local-day capacity, future end times and timed overlaps. The edited row is excluded. The importer checks the full dataset before replacement. A warning identifies existing inconsistent dates. Legacy rows remain available for correction in Progress → History.
- Timer capture previously rounded to the nearest minute with a one-minute minimum. It now stores elapsed milliseconds and active spans. The review screen shows the recorded time with an explicit discard option. Breaks use separate alarms. The timer never marks an academic task finished on its own.
- The dashboard, floating timer and Study Lab used to expose repeated controls. One state drives pause, resume and stop. The floating controls yield to the full lab. The compact card is a link while the clock runs.
- Subject ranking used only self-ratings. The lowest individual rating and the number of sessions are explicit. Review suggestions can draw on test accuracy, recent confidence, mistakes and recall.
- The original one-line plans did not represent blocks, partial completion or missed work. An active plan can launch a timer. Logging, finishing, skipping and requesting a revision are separate decisions.
- Earlier navigation concentrated too much on the opening page. Today has the next action and daily plan. The customizable full dashboard remains under Progress → Dashboard and Settings → Classic dashboard. English, Hindi and Hinglish labels include count and validation corrections. Devanagari fonts load locally.
- The original buddy could sit over a primary phone action. Its default position now has reserved space and a contextual chapter link. Settings can hide it. Focus hides it automatically. The guide has 26 topics and 78 static tracks. Moving, appearance, naming, mute, pause and automatic advancement are preserved.
- Storage previously had no recovery point before a replacement. The app now keeps a previous local state when space allows, protects a pre-migration copy, checks for stale writes, listens for changes from other tabs and flags unreadable storage. Writes only update visible study records after the browser accepts the save.

## Start using it

1. From Today, create your first study plan. Choose your subjects, hours, weekly availability and optional holidays. All profile questions can be revisited. Start manually with Plan study if preferred.
2. Add your own syllabus in Syllabus → Add activity. Name your exam, subject, chapter and topic. A row represents one activity. Use the row actions to log time, plan work, add a test or revise. Completion counts explicitly completed activities. Archived items remain available separately.
3. Create a goal with a time budget and deadline. Link activities and study logs to it. Inspect the goal for linked hours, unfinished chapters, revisions, tests and the pace estimate. A goal reaching its hour target does not certify knowledge.
4. Choose a time and energy level on Today. Start the suggested task or cycle through alternatives. Focus also has Pomodoro, stopwatch, countdown, a distraction-free dialog, optional rain sound, completion sound and break reminders.
5. In Planner → Timetable, check today, the next seven dates, future tasks and backlog. Preview recovery, edit proposed dates or times, and apply only if the allocation fits. Use Undo immediately to restore the previous timetable. Adjust a missed deadline manually when it prevents all placement.
6. Use Revision to set intervals and review due topics. Rate recall, snooze or skip with a reason. In Progress → Tests, enter net marks and question counts. Send errors to Syllabus → Mistake notebook and revisit unresolved questions.
7. Use Settings → Export regularly. Use the resulting JSON on the other device via Import. CSV contains study history, while ICS contains pending study blocks and revision events. Neither replaces the full JSON backup.

## Calculations and assumptions

### Time, history and weekly goals

- Manual durations are positive whole minutes up to 1,440. A start time is optional. Without one, only the daily total can be checked. Timed sessions are treated as half-open intervals, so adjacent spans may meet. A midnight crossing produces one history row per local date. These rows can be corrected separately. Each dated row contributes a confidence observation.
- A local date starts at local midnight and ends at the next local midnight, or now for today. Daylight saving changes can produce 23 or 25 hours. The timer adds the difference between the current timestamp and the most recent resume time to stored active time, capped at the selected limit. Milliseconds are summed before formatting.
- The weekly window includes today and the previous six local dates. Percentage equals 100 × logged minutes divided by target minutes. Remaining time is floored at zero. The bar stops at 100%. With a ten-hour target, 180 minutes gives 30% with 420 minutes left. Adding 45 minutes gives 37.5% with 375 minutes left.
- Subject bars show a share of rolling time. The subject snapshot shows the average of all recorded ratings per subject. The lowest confidence panel includes every subject tied at the lowest individual rating across all sessions. A stronger practice flag requires at least three recent study records and at least two signals. Signals are mean confidence below 3 in up to five recent logs, average accuracy below 65% across at least two of three recent tests, two unresolved mistakes or two difficult or forgotten recalls among the latest three. These thresholds are practical heuristics.
- Alerts include subject inactivity from three local dates, target shortfall or completion, missed work, revision dates, goal deadlines, plan overload and falling test percentages. Missing Science history has its own message. Today shows at most three. Dismissals last for the current date and message.

### Recommendations and recovery

- The engine starts with user records. Due reviews, missed work and today's tasks have higher base priority than open mistakes, unfinished activities, active goals and general subject review. Signals, priority, deadlines within seven days, coverage gaps, session fit, selected difficulty and energy adjust ranking. Reasons appear beside the recommendation. At most three distinct choices are returned. The ranking weights are in src/learning.js.
- Defaults before personalization are 120 minutes per day, 09:00–21:00 local, all weekdays, and 25 minutes of focus. The automatic planner places one block per listed subject, splitting when needed. It checks daily budgets, remaining daylight in the study window, holidays, occupied intervals, deadlines and five-minute gaps. Blocks are at most 50 minutes. Reduced recovery plans add at most 30 minutes per date. Unallocated work appears in the preview. Completed and skipped work stays in place.
- The remaining minutes specified at partial completion replace the original estimate in the recovery queue. Without a revised estimate, the task retains its full budget because time spent alone cannot establish what is left.
- Revision intervals start at 1, 3, 7, 14 and 30 days and can be changed. Forgot returns tomorrow. Difficult moves back one stage with a maximum delay of two days. Good advances one stage. Easy advances two. The last configured interval repeats. Initial automatic scheduling looks for a lighter date if four reviews are already due. Manual scheduling can override that load. A single pending review is kept per normalized subject, chapter and topic.

### Goals and test results

- Goal time includes only sessions explicitly linked to the goal within its inclusive dates. Remaining work equals target time less logged time, floored at zero. An explicit completion ends the workload forecast. Available dates respect study hours, selected weekdays, holidays, today's remaining window and time already used. Required daily minutes round up. The recent daily average uses all seven calendar dates, including dates with no records.
- An estimated finish requires linked logs on two different recent dates. The model spreads the recent total over available or studied dates in that window, projects the pace onto future available dates and caps each date at remaining capacity. The shortfall compares required time per available date with this pace. Dates beyond the 3,660-day planning horizon do not receive a finish estimate. Each goal is evaluated independently. Competing goals may need manual rebalancing. No marks or mastery prediction is made.
- Percentage equals net marks divided by maximum marks × 100. Accuracy uses correct answers divided by attempted answers. Attempt rate uses attempted answers divided by total questions. Time per attempt uses total seconds divided by attempted questions. A zero denominator displays a dash. Net marks should already include the penalty. Questions may have different weights. Percentages are grouped by subject, chapter and difficulty. Changes are shown in percentage points.

## Data protection and limitations

The original browser keys lastbench.v1 and lastbench.v1.demo remain separate. Version 1 data is read into version 2 in memory, adding collections and carrying forward the earlier logged-plan completion state. A successful write saves version 2. The app attempts to preserve the previous raw version and an additional v1 copy. Snapshots are limited by browser storage and subsequent writes. Import replaces the workspace only after validation and confirmation. Recovery files and backups are unencrypted. A legacy demo file that lacks the demo marker may need checking before import.

The update contains no personal data. Actual private browser profiles were not inspected. We verified migration with fixtures. Browser data belongs to one origin and profile. No cloud sync is provided. A simultaneous write race remains possible across tabs because localStorage has no compare-and-swap transaction. Avoid editing one record concurrently. Device clock changes can affect timers. Legacy paused timers have elapsed time but no detailed pre-upgrade pause history. A time-zone change can flag dated spans for review.

Notifications are opt-in. Keep the site open. A sleeping device, restricted browser or closed tab can delay or suppress alerts and audio. The tour is rule-based, uses prepared audio and has no open-ended chat. Autoplay restrictions may require a tap. A deliberately dragged buddy can be placed over content. Move it via the grip, reset with Home or hide it in Settings. Native date pickers, the fullscreen API and keyboard behavior depend on the device. Some compact units, dates, imported strings and subject names keep their original forms.


## Verification report

See [release verification](QA.md) for the latest brief-specific checks.

The tests use synthetic records in isolated browser contexts. Local browser runs use the production build served through Playwright routing. Calendar tests fix the clock in Asia/Kolkata. A separate Node test changes the time zone to America/New_York.

| Status | Area | What was exercised |
| --- | --- | --- |
| PASS | Model | 17 Node tests across original metrics, validation, precise spans, local dates, DST, scheduling, recall, recommendations, marks and forecasts |
| PASS | A · Study records | Empty and invalid fields, negative, zero, decimal and over-limit minutes, cumulative cap, elapsed today, future logs, edit exclusion, Hindi text, midnight splitting, overlap, editing, confirmed deletion, undo, search and inclusive filters |
| PASS | B · Timers | Start, pause, refresh, resume, stop, discard, reset, short 13-second save, countdown cap, Pomodoro break reminder, navigation, two-tab state, one primary Pause control and retained linked time |
| PASS | C · Planning | Profile, schedule preview and application, task editing and completion, partial completion with 12 minutes left, conflict rejection, recovery and undo, syllabus completion, test validation, linked mistakes, recall rating, snooze and duplicate revision rejection |
| PASS | D · Dynamic alerts | No history, three-day Science gap, 7-hour target shortfall, recalculation after adding and deleting 45 minutes, completed, paused, expired and edited goals, due review, alarm and plan priority, daily recurrence, snooze and dismissal |
| PASS | E · Storage | Refresh, JSON export and confirmed import, demo isolation, malformed and duplicate import, previous save, simulated storage quota rejection, historical conflict preservation, v1 migration and two tabs |
| PASS | F · Layout | Chromium and Linux WebKit each checked 13 views across 320, 375, 390, 430, 768, 820, 1024, 1280, 1440 and 1920 pixels for horizontal overflow. Additional Chromium checks covered three languages, larger text, color, monochrome, system theme, calendar controls, shortcuts, dialogs and reduced motion |
| PASS | Tour | 78 recordings decoded with an audio signal. The 26 Hindi tracks advanced in order through pause and simulated interruption. Seven viewport and language scenarios checked targets and card placement. Mouse, simulated touch, keyboard and buddy persistence were exercised |
| PASS | Second browser engine | WebKit also ran tests/core.js and tests/student.js, including planner, timer, syllabus, tests, recovery, CSV and calendar downloads |
| FAIL → PASS | Issues found in development | A phone reminder intercepted the completion control. An early build missed newly generated guide clips. A partial-task value was passed to the session schema as text. The affected paths were corrected, rebuilt and exercised again |

| NOT TESTED | Hardware and long-term behavior | Physical iPhone, Android and iPad hardware, installed Safari, OS suspension, real notification delivery, audible speaker quality, six months of continuous usage, physical virtual keyboards, screen reader certification and every permutation of every control |
| NOT TESTED | External systems | Third-party calendar import, browser eviction, live private profiles, simultaneous same-instant writes, external competition submission and uptime through the judging date |

The server-free design cannot guarantee reminders with the browser closed. The simulated time jumps test timestamp recovery, not physical device suspension. Some validation comes from native form controls, whose messages follow browser language settings.

## Original requirement checklist

- [x] F1. Validated study entry with confidence, optional details and inline feedback.
- [x] F2. Browser persistence and newest-first history.
- [x] F3. Edit, confirmed delete, undo, recalculated dashboard and linked views.
- [x] F4. Search, subject filter, inclusive dates, counts and clear action.
- [x] F5. Positive weekly target, rolling seven days, completed and remaining hours, progress, subject distribution, lowest all-time confidence with counts.
- [x] F6. Date-based inactivity and weekly shortfall that update with actual logs. No-history state is distinguished.
- [x] No account or required backend. Fictional demo separated from personal records. Responsive UI and local data export.
- [x] README, source, screenshots, sample, tests, deployment instructions and tool disclosure included.
- [ ] Check the video link, official form, separate participation rules and ongoing hosting availability. See [submission notes](SUBMISSION.md).

## Setup and deployment

Use Node 24 and run npm ci followed by npm run dev. No secrets are required. Use npm test for the model and npm run check for the build and Chromium browser scripts. Set CHROME to an installed Chromium executable if necessary. For the second engine, install Playwright WebKit with its platform dependencies and run ENGINE=webkit node tests/screens.js.

Build with npm run build. Serve dist on HTTPS. Preserve the current origin for access to existing browser data. Copying the site to another domain requires JSON export and import. Recheck the deployed root in a clean browser and run LIVE=https://your-domain.example/ node tests/student.js against your deployment.
