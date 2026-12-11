# Insight Dashboard (customized Mazer)

A customized version of [Mazer](https://github.com/zuramai/mazer) (Bootstrap 5 admin template, MIT license) for the Front-End Skill Assessment. The dashboard is data-driven: its stat cards, charts, tables and team list are all rendered from a JSON file instead of hardcoded HTML.

---

## Note on the submission timeline

> The assignment message was posted on the placement blog at **12:10 AM**, with a submission deadline of **9:00 AM**. That is under nine hours, and the whole window falls in normal sleeping hours. For a task that involves forking an existing codebase, customizing the UI, binding it to data, committing cleanly and documenting everything, this is a very unusual timeframe, whether it was set by the placement cell or by the assessment itself. I am noting it here so that the scope below is read in that context.

---

## What I did

Everything below is committed to this repository with small, descriptive commits.

### 1. Setup
- Forked `zuramai/mazer`, cloned it and got the Vite dev server running.
- Worked around Windows install issues (Vite peer-dependency conflict, missing `@esbuild/win32-x64`).

### 2. Data layer: `data.json`
- Added `src/assets/static/data/data.json` containing `stats`, `profileVisits`, `visitors`, `regions` (with a `total` and `series` per region), `orders` and `users`.
- All dashboard values come from this file. Changing a number in it changes the dashboard.

### 3. Data binding: `dashboard.js`
- Rewrote `src/assets/static/js/pages/dashboard.js` so it fetches `data.json` and renders:
  - the four stat cards
  - the Profile Visit bar chart
  - the Visitors donut chart
  - the four regional area charts and their totals
- Added a visible error message if the data fails to load.
- Added element ids to `src/index.html` (`stat-*`, `total-*`) so values are filled in by JavaScript.

### 4. New component: Recent Orders table (`orders.js`)
- Search across all columns
- Click-to-sort columns (ascending/descending, with `aria-sort`)
- Pagination (5 rows per page)
- Export of the currently filtered and sorted rows to CSV
- Colored status badges (Paid, Pending, Cancelled)
- Error state if the data cannot be loaded

### 5. New component: Team Members card (`users.js`)
- Replaced the hardcoded "Latest Comments" card with a table built from the `users` array.

### 6. Layout and branding
- Cut the sidebar from 40+ demo links down to Dashboard, Orders, Team and Source Code (`src/sidebar-items.json`), with anchor links to the new sections.
- Replaced the logo with an "Insight" brand mark in `src/layouts/sidebar.html` and changed the page title in `vite.config.js`.
- Fixed the bar chart color.

### Not finished
- Theme color change and footer text
- Loading skeletons (currently plain "Loading..." text)
- Full dark-mode persistence check and a full responsive review on all breakpoints
- Optional extras from my plan: Express API with Redis cache, AI Insights card, Docker setup, deployment

---

## Setup

Requirements: Node.js 18 or newer, Git.

```bash
git clone https://github.com/SiyaRam5/mazer.git
cd mazer
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:5173.

On Windows, if the install fails with a missing esbuild package, run:

```bash
npm install @esbuild/win32-x64 --no-save --legacy-peer-deps
```

## How the data flow works

1. `src/assets/static/data/data.json` is the single source of data.
2. `dashboard.js`, `orders.js` and `users.js` each `fetch()` it and render into the page.
3. Rendering uses `textContent` and DOM methods, never `innerHTML`, so values from the JSON cannot inject markup.
4. To use a real API later, change the URL constants at the top of each script. The JSON shape stays the same.

## Files added or changed

| File | Change |
|---|---|
| `src/assets/static/data/data.json` | New: all dashboard data |
| `src/assets/static/js/pages/dashboard.js` | Rewritten to render stats and charts from JSON |
| `src/assets/static/js/pages/orders.js` | New: orders table logic |
| `src/assets/static/js/pages/users.js` | New: team members table |
| `src/assets/static/vendor/` | `apexcharts.min.js` and `perfect-scrollbar.min.js`, copied from `node_modules` |
| `src/index.html` | Element ids, orders section, team members card, script tags |
| `src/layouts/master.html` | Script path for Perfect Scrollbar |
| `src/layouts/sidebar.html` | Brand mark |
| `src/sidebar-items.json` | Simplified navigation |
| `vite.config.js` | Page title |

### Why the `vendor` folder exists
In my environment the dev server did not serve ApexCharts and Perfect Scrollbar from `/assets/extensions/`, so charts failed to load. Copying the two library files into `src/assets/static/vendor/` (a folder the static-copy plugin already serves) fixed it without changing the build configuration.

## Credits

Based on [Mazer](https://github.com/zuramai/mazer) by Saugi, released under the MIT License.
