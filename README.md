# AutoMake website

AutoMake runs automations on a schedule and sends a message to your phone when something matters. This is its website, where people create schedules and choose their alerts. It can be installed as an app on phones and computers. It's built with React, TypeScript, MUI and Vite, and hosted on GitHub Pages.

The API it uses isn't public, so you can run this on your own computer but you can't sign in without that API.

## Run it

You need Node 22.12 or newer.

1. Copy `.env.example` to `.env`, and set `REACT_APP_API_BASE_URL` to the API's address, such as `http://localhost:8080`.
2. Run `npm ci`.

| Command | What it does |
|---|---|
| `npm start` | Runs the site at http://localhost:3000/auto-make-frontend/ and updates it as you edit |
| `npm run build` | Checks types, then builds the site into `build` |
| `npm run preview` | Shows the finished build at the same address |

Any setting that starts with `REACT_APP_` ends up in the site, where everyone can read it. Never put a secret in one.

## Publish it

A merge to `main` builds the site. It goes live once someone approves the `github-pages` deployment in **Actions**.

An open page keeps running the version it started with. So when someone comes back to it or goes to another page, `src/hooks/useUpdates.ts` checks for a newer version and reloads. It waits while a pop-up is open or something isn't saved.

If you add a form, set `data-unsaved` on it while it has changes that aren't saved, like `src/Alerts/AlertForm.tsx` does. Otherwise a reload can lose them.

A page can also stay open for days. If something depends on today's date, get it from `src/hooks/useToday.ts`, which moves on at midnight.

## Words used in the code

| Word | What it means |
|---|---|
| Automation | Something AutoMake can do, such as checking hotel prices. The API lists them, with the settings that each one needs |
| Job | A schedule: an automation, its settings, and when to run it |
| Message | Something a person was told. The Notifications page lists them, and `public/sw.js` shows them as notifications. Both link to the schedule and its alert, using the addresses in `src/hooks/useLinked.ts` |
| Device | A browser that gets someone's notifications. `src/push.ts` looks after this one |
| Criteria | A schedule's alert, which says when to send a message |
