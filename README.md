# Dueline

A student-maintained, open-source deadline tracker for the
Tools in Data Science (TDS) course at IIT Madras BS.

Dueline consolidates assignment deadlines, project milestones,
individual question deadlines and peer-review windows into a
single chronological dashboard.

🌐 [Live Website](https://dueline-tds.vercel.app/)

> Independent student project. Always verify deadlines
> against official course announcements.

## Why

TDS deadlines are phased. Some questions of a graded assignment close this Sunday, the rest next week, and a single project question can have two phases a few days apart. They are easy to lose track of. Dueline puts them in one list, soonest first, with a "Next up" line and a countdown.

## Using the checklist

- **Upcoming** shows unfinished deadlines in IST, soonest first. Yellow marks take-home projects and orange marks graded assignments. Choose **All**, **Assignments**, or **Projects** to filter this list.
- **Next up** highlights every upcoming deadline due today in IST. If none are due today, it highlights the first upcoming deadline in the selected view. Each countdown turns red when 24 hours or less remain.
- **Mark done** moves that question or phase to **Completed**. If you checked it by mistake, choose **Undo**. It returns to **Upcoming** if it is still open, or to **Earlier deadlines** if its deadline has passed.
- **Earlier deadlines** is a read-only list of past deadlines you haven’t marked done.

Your checklist is saved in this browser on this device. Clearing the site’s data resets it. Another browser or device has its own checklist.

## How it works

- Vue 3 + Vite, no backend and no database.
- Deadlines are read in the browser from one XML file, `public/deadlines.xml`.
- Hosted on Vercel; every push to GitHub redeploys the site.
- All times are IST.

## Editing `deadlines.xml`

Add one element per question or phase inside the `<deadlines>` element in [public/deadlines.xml](public/deadlines.xml). When copying an entry to create a new deadline, give the copy a fresh `id`. When rescheduling an existing deadline, keep its original `id` so students retain their progress.

```xml
<deadline id="2026-t3-ga3-q1-6" date="2026-10-25" time="23:59" kind="assignment" title="GA3" part="Questions 1–6" note="Show your working for Question 2." />
```

| Attribute | Meaning |
| --- | --- |
| `id` | Unique checklist ID for this term and phase. Keep it when editing dates or notes. |
| `date` | `YYYY-MM-DD`, in IST |
| `time` | `HH:MM`, 24-hour, in IST. Optional, defaults to `23:59`. Note that `11:59` is 11:59 AM |
| `kind` | `assignment` or `project` |
| `title` | e.g. `GA3`, `Project 1` |
| `part` | which questions or phase (optional) |
| `note` | optional text shown only for this deadline. Omit it or leave it blank to hide the note |
| `marks` | Optional mark value displayed on the card |
| `url` | Optional HTTP or HTTPS course link opened from the card title |

Commit and push, and Vercel redeploys. Entries with the same title, part, date and time are shown once. An entry with an invalid date or time is skipped, and a warning naming it appears in the browser console.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Found an error?

Send a gchat to 24f2005600@ds.study.iitm.ac.in
