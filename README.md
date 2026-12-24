# budgy

> track smart, spend calm.

**budgy** is a playful, student-focused monthly budget tracker built as a static web app. Log expenses in seconds, watch a live category chart update automatically, track daily habits on an interactive calendar, unlock 12 gamified badges, and export monthly reports — all with zero backend required.

---

## features

- **live spending breakdown:** interactive **Chart.js** doughnut chart that animates and redraws on every add, edit, or delete.
- **monthly budget & gamified usage bar:** customizable monthly budget (`step="100"`, blur/enter validation), animated striped bar, moving Lucide status marker, milestones (`0%–100%`), and dynamic warnings at `80%` and `100%+`.
- **add, edit, delete & recurring expenses:** inline editing, custom categories (`+ add category`), optional monthly recurring templates (`repeat every month`), and full `localStorage` persistence.
- **category goals:** optional monthly spending caps per category with mini progress bars.
- **calendar & monthly analysis:** interactive monthly grid highlighting high-spending days, daily expense drill-down, month-over-month category comparisons, one-click demo data for last month, and collapsible saving tips.
- **what if i skip... simulator:** slider (`₺25–₺500`) with quick presets (`coffee`, `takeout`, `taxi`) and frequency toggles (`every day`, `3x a week`, `every weekend`) showing `1 month`, `6 months`, and `1 year` savings.
- **badges & achievements (dedicated page):** isolated view with 12 badges (including month-end time-locked `savings master` and `home chef`), progress bar, `all / unlocked / locked` filters, and a privacy-first **friends badge leaderboard** (badge counts only — no spending or budget info shared).
- **monthly wrapped:** 4-slide interactive end-of-month summary modal (`the big picture`, `top category`, `rhythm of the month`, `your money persona & badges`).
- **multi-currency & themes:** live FX conversion (`try`, `usd`, `eur`, `gbp` via `open.er-api.com` with offline fallback) plus `cream`, `dark mode`, `lavender`, and `mint` themes.
- **export reports:** download monthly expenses as **Excel (`.csv`)** or print/save a clean **PDF** summary.
- **optional cloud auth (firebase):** built-in **Firebase Auth + Firestore** sync layer with graceful `localStorage` fallback and a local demo account.

---

## demo account

Open **`sign in`** in the top-right corner and click **`use demo account`**, or enter:

- **email:** `student@budgy.app`
- **password:** `demo1234`

*(works locally without configuring firebase.)*

---

## technologies

- **HTML5 / CSS3 / Vanilla JavaScript** — static, framework-free, GitHub Pages ready
- **Tailwind CSS** — utility-first paper-cut collage styling
- **Chart.js (v4.4.7)** — live animated doughnut chart
- **Lucide Icons** — clean, emoji-free iconography
- **Firebase Auth & Firestore (v10.12.5, optional)** — cloud login & sync
- **localStorage** — offline persistence for budgets, expenses, categories, goals, badges, theme, and currency

---

## getting started

1. Open `index.html` in a modern browser (or serve the folder with any static server).
2. *(Optional)* To enable cloud login and Firestore sync, paste your Firebase Web App config into `firebase-config.js`.
3. To publish on **GitHub Pages**, push this folder to a GitHub repository and enable **Settings → Pages → Deploy from branch**.

---

## notes

- Browser `localStorage` data is stored per browser unless Firebase cloud sync is configured.
- Live exchange rates are fetched from `https://open.er-api.com/v6/latest/TRY` and cached locally; offline fallback rates are used if unreachable.
