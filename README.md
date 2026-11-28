# 💰 MoneyTrack — Personal Finance Dashboard

A complete, polished personal finance dashboard built with plain HTML, CSS and JavaScript. Track your balance, transactions, monthly budgets and savings goals — everything runs in the browser and your data is stored locally, no account or server needed.

![Theme](https://img.shields.io/badge/theme-dark%20navy-122344) ![Tech](https://img.shields.io/badge/tech-HTML%20%7C%20CSS%20%7C%20JavaScript-3b82f6) ![Dependencies](https://img.shields.io/badge/dependencies-none-success)

## ✨ Features

- **Dashboard** — total balance, this month's income and expenses, and savings-rate summary cards, plus a hand-coded canvas doughnut chart of spending by category and a recent-transactions list
- **Transactions** — add, edit and delete transactions (description, amount, income/expense type, category, date), with live search and filters by category and type
- **Budgets** — per-category monthly limits with progress bars that turn amber near the limit and red when you go over; limits are editable and saved
- **Savings goals** — create goals, add funds, watch progress bars fill, and delete goals when plans change
- **CSV export** — download all transactions as a spreadsheet-ready CSV file in one click
- **Persistent data** — everything is saved in `localStorage`, seeded with realistic sample data on first run so the dashboard is alive immediately
- **Professional dark UI** — navy/blue theme, sidebar navigation, fully responsive down to mobile

## 🛠️ Tech

- Plain **HTML5**, **CSS3** (grid/flexbox, custom properties) and **vanilla JavaScript**
- Canvas 2D API for the spending chart — no chart library
- `localStorage` for persistence, Blob API for the CSV download
- No build step, no dependencies, no API keys

## 🚀 How to run

Just open `index.html` in any modern browser — double-click the file, or serve the folder with any static server, e.g.:

```bash
npx serve .
# or
python3 -m http.server
```

To start fresh at any time, clear the site's local storage in your browser dev tools (keys start with `moneytrack_`).

## 📁 File structure

```
moneytrack/
├── index.html   # Page structure: sidebar nav + Dashboard / Transactions / Budgets / Goals views
├── style.css    # Dark navy theme, layout, cards, progress bars, responsive rules
├── script.js    # State, localStorage, CRUD, filters, canvas chart, budgets, goals, CSV export
└── README.md    # This file
```

## 🔮 Future ideas

- Recurring transactions (rent, subscriptions) that post automatically each month
- Month-over-month comparison and a 6-month cash-flow trend chart
- Multiple accounts (checking, savings, credit card) with per-account balances
- Import transactions from a bank CSV
- Optional cloud sync so data follows you across devices
- Budget rollover for categories you underspend

---

Built as a portfolio project — a new larger build every weekend, daily mini projects in the [`mini`](https://github.com/siddiq234/mini) repo.
