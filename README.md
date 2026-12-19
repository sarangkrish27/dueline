# Dueline

A student-maintained, open-source deadline tracker for the
Tools in Data Science (TDS) course at IIT Madras BS.

Dueline consolidates assignment deadlines, project milestones,
individual question deadlines and peer-review windows into a
single chronological dashboard.

🌐 [Live Website](https://dueline-tds.vercel.app/)

> Independent student project. Always verify deadlines
> against official course announcements.

![Dueline dashboard](screenshots/dashboard.png)

## Why

TDS deadlines are phased. Some questions of a graded assignment close this Sunday, the rest next week, and a single project question can have two phases a few days apart. They are easy to lose track of. Dueline puts them in one list, soonest first, with a "Next up" line and a countdown.

## Using the checklist

- **Upcoming** shows unfinished deadlines in IST, soonest first. Yellow marks take-home projects and orange marks graded assignments. Choose **All**, **Assignments**, or **Projects** to filter this list.
- **Next up** highlights every upcoming deadline due today in IST. If none are due today, it highlights the first upcoming deadline in the selected view. Each countdown turns red when 24 hours or less remain.
- **Mark done** moves that question or phase to **Completed**. If you checked it by mistake, choose **Undo**. It returns to **Upcoming** if it is still open, or to **Earlier deadlines** if its deadline has passed.
- **Earlier deadlines** is a read-only list of past deadlines you haven’t marked done.

Your checklist is saved in this browser on this device. Clearing the site’s data resets it. Another browser or device has its own checklist.

## Maintenance

Dueline is actively maintained throughout the academic term.

- Monitoring course announcements and deadline changes.
- Updating assignment schedules and project milestones.
- Tracking individual question deadlines and review windows.
- Fixing bugs and improving usability.
- Incorporating feedback from fellow students.

## Usage statistics

According to Vercel Web Analytics, as of December 19, 2026,
Dueline recorded the following activity over the last 30 days:

- **Visitors:** 404
- **Page views:** 567

Analytics tracking was enabled on December 9, 2026.


## How it works

- Vue 3 + Vite, no backend and no database.
- Deadlines are read in the browser from one XML file, `public/deadlines.xml`.
- Hosted on Vercel; every push to GitHub redeploys the site.
- All times are IST.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Editing `deadlines.xml`

Add one `<deadline>` element per question, phase, or overall deadline
inside the `<deadlines>` element in [public/deadlines.xml](public/deadlines.xml).

### Example

```xml
<deadline
  id="deadline-ebda8a16-88f3-49e3-87c4-aeffb1bc3fbc"
  kind="assignment"
  title="GA 7"
  date="2026-12-21"
  time="23:59"
  part="Overall deadline"
  marks="11"
  url="https://exam.sanand.workers.dev/tds-2026-09-ga7"
/>
```

### Attributes

| Attribute | Required | Description |
| --- | --- | --- |
| `id` | Yes | Unique identifier for each deadline, using the `deadline-<UUID>` format. |
| `kind` | Yes | Type of deadline. Either `assignment` or `project`. |
| `title` | Yes | Name of the assignment or project, e.g. `GA 7` or `Project 2`. |
| `date` | Yes | Deadline date in `YYYY-MM-DD` format (IST). |
| `time` | Yes | Deadline time in 24-hour `HH:MM` format (IST). |
| `part` | Yes | Specific question, phase, review window, or overall deadline. |
| `marks` | No | Marks allocated to the assignment, project, or question. |
| `url` | No | Direct HTTP or HTTPS link to the corresponding course page. |

### Guidelines

- Generate a new unique `id` when adding a deadline.
- Preserve the existing `id` when rescheduling or updating a deadline
  to retain students' checklist progress.
- All dates and times must follow Indian Standard Time (IST).
- Use `23:59` for 11:59 PM and `11:59` for 11:59 AM.
- Omit `marks` and `url` when unavailable.

Commit and push your changes to the main branch. Vercel will
automatically redeploy the website.

## Roadmap

- [ ] Deadline reminder notifications

## Contributing

Contributions are welcome!

You can contribute by:

- Reporting incorrect or missing deadlines.
- Suggesting new features and usability improvements.
- Improving documentation.
- Submitting bug fixes and enhancements.

To contribute code, fork the repository, create a new
branch and submit a pull request describing your changes.

For deadline corrections, please include a reference to
the official course announcement whenever possible.


## Found an error?

If you notice an incorrect or missing deadline, you can:

- [Open a GitHub Issue](https://github.com/sarangkrish27/dueline/issues)

## License

This project is licensed under the [MIT License](LICENSE).

Copyright © 2026 Sarang Balakrishnan.
