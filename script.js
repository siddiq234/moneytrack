"use strict";

/* ============================================================
   MoneyTrack — personal finance dashboard
   Plain JavaScript. All data lives in localStorage.
   ============================================================ */

const EXPENSE_CATEGORIES = [
  "Housing",
  "Food & Dining",
  "Transport",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
];

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investments", "Other Income"];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const CATEGORY_COLORS = {
  Housing: "#3b82f6",
  "Food & Dining": "#f59e0b",
  Transport: "#10b981",
  Utilities: "#8b5cf6",
  Shopping: "#ec4899",
  Entertainment: "#06b6d4",
  Health: "#f87171",
  Other: "#94a3b8",
  Salary: "#34d399",
  Freelance: "#a3e635",
  Investments: "#facc15",
  "Other Income": "#818cf8",
};

const DEFAULT_BUDGETS = {
  Housing: 1400,
  "Food & Dining": 500,
  Transport: 220,
  Utilities: 260,
  Shopping: 300,
  Entertainment: 160,
  Health: 180,
  Other: 120,
};

const LS_KEYS = {
  transactions: "moneytrack_transactions_v1",
  budgets: "moneytrack_budgets_v1",
  goals: "moneytrack_goals_v1",
};

/* ---------------- State ---------------- */

let transactions = loadJSON(LS_KEYS.transactions, null);
let budgets = loadJSON(LS_KEYS.budgets, null);
let goals = loadJSON(LS_KEYS.goals, null);

if (!Array.isArray(transactions)) {
  transactions = seedTransactions();
  saveAll();
}
if (!budgets || typeof budgets !== "object") {
  budgets = { ...DEFAULT_BUDGETS };
  saveAll();
}
if (!Array.isArray(goals)) {
  goals = seedGoals();
  saveAll();
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function saveAll() {
  localStorage.setItem(LS_KEYS.transactions, JSON.stringify(transactions));
  localStorage.setItem(LS_KEYS.budgets, JSON.stringify(budgets));
  localStorage.setItem(LS_KEYS.goals, JSON.stringify(goals));
}

/* ---------------- Helpers ---------------- */

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const moneyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function fmt(n) {
  return moneyFmt.format(Number(n) || 0);
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
}

function todayISO() {
  return toISODate(new Date());
}

function isThisMonth(iso) {
  if (!iso) return false;
  const now = new Date();
  const [y, m] = iso.split("-").map(Number);
  return y === now.getFullYear() && m === now.getMonth() + 1;
}

function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------------- Seed data ---------------- */

function seedTransactions() {
  const rows = [
    ["Monthly salary", 3850, "income", "Salary", 1],
    ["Freelance design project", 640, "income", "Freelance", 6],
    ["Rent payment", 1350, "expense", "Housing", 2],
    ["Electric & water bill", 148.6, "expense", "Utilities", 3],
    ["Internet bill", 59.99, "expense", "Utilities", 4],
    ["Weekly groceries", 126.4, "expense", "Food & Dining", 2],
    ["Coffee with friends", 24.5, "expense", "Food & Dining", 5],
    ["Dinner out — Italian", 68.2, "expense", "Food & Dining", 8],
    ["Groceries — farmers market", 54.75, "expense", "Food & Dining", 11],
    ["Gas for the car", 52.3, "expense", "Transport", 4],
    ["Metro card top-up", 40, "expense", "Transport", 9],
    ["New running shoes", 89.99, "expense", "Shopping", 7],
    ["Online course book", 34.99, "expense", "Shopping", 13],
    ["Movie night tickets", 32, "expense", "Entertainment", 6],
    ["Streaming subscription", 15.99, "expense", "Entertainment", 10],
    ["Pharmacy essentials", 27.45, "expense", "Health", 12],
    ["Gym membership", 45, "expense", "Health", 3],
    ["Household supplies", 41.2, "expense", "Other", 14],
  ];
  return rows.map(([description, amount, type, category, ago]) => ({
    id: uid() + Math.random().toString(36).slice(2, 6),
    description,
    amount,
    type,
    category,
    date: daysAgo(ago),
  }));
}

function seedGoals() {
  return [
    { id: uid() + "a", name: "Emergency Fund", target: 5000, saved: 1750 },
    { id: uid() + "b", name: "New Laptop", target: 1600, saved: 640 },
    { id: uid() + "c", name: "Summer Vacation", target: 2200, saved: 310 },
  ];
}

/* ---------------- Derived data ---------------- */

function monthTx() {
  return transactions.filter((t) => isThisMonth(t.date));
}

function sumBy(list, type) {
  return list
    .filter((t) => t.type === type)
    .reduce((acc, t) => acc + Number(t.amount), 0);
}

function spentInCategory(category) {
  return monthTx()
    .filter((t) => t.type === "expense" && t.category === category)
    .reduce((acc, t) => acc + Number(t.amount), 0);
}

function sortedTx(list) {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });
}

/* ---------------- View switching ---------------- */

function switchView(name) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === name);
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${name}`);
  });
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.goto));
});

document.getElementById("dash-add-btn").addEventListener("click", () => {
  switchView("transactions");
  document.getElementById("tx-desc").focus();
});

/* ---------------- Dashboard ---------------- */

function renderDashboard() {
  const now = new Date();
  document.getElementById("dashboard-month-label").textContent =
    now.toLocaleDateString("en-US", { month: "long", year: "numeric" }) +
    " overview · balance is all-time";

  const mt = monthTx();
  const income = sumBy(mt, "income");
  const expenses = sumBy(mt, "expense");
  const balance = sumBy(transactions, "income") - sumBy(transactions, "expense");

  document.getElementById("stat-balance").textContent = fmt(balance);
  document.getElementById("stat-income").textContent = fmt(income);
  document.getElementById("stat-expenses").textContent = fmt(expenses);
  document.getElementById("stat-income-count").textContent =
    `${mt.filter((t) => t.type === "income").length} transactions`;
  document.getElementById("stat-expense-count").textContent =
    `${mt.filter((t) => t.type === "expense").length} transactions`;

  const rateEl = document.getElementById("stat-savings-rate");
  rateEl.textContent =
    income > 0 ? `${Math.max(0, Math.round(((income - expenses) / income) * 100))}%` : "—";

  const net = income - expenses;
  const netEl = document.getElementById("sidebar-net");
  netEl.textContent = `${net >= 0 ? "+" : "−"}${fmt(Math.abs(net)).replace("-", "")}`;
  netEl.style.color = net >= 0 ? "var(--income)" : "var(--expense)";
  document.getElementById("sidebar-net-sub").textContent =
    net >= 0 ? "net cash flow — nice work" : "net cash flow — spending exceeds income";

  renderChart(expenses);
  renderRecent();
}

function renderChart(totalExpenses) {
  const canvas = document.getElementById("category-chart");
  const ctx = canvas.getContext("2d");
  const legend = document.getElementById("chart-legend");
  const emptyMsg = document.getElementById("chart-empty");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  legend.innerHTML = "";

  const byCategory = {};
  monthTx()
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + Number(t.amount);
    });

  const entries = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  if (entries.length === 0 || totalExpenses <= 0) {
    emptyMsg.hidden = false;
    ctx.fillStyle = "#22386a";
    ctx.beginPath();
    ctx.arc(150, 150, 105, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  emptyMsg.hidden = true;

  const cx = 150;
  const cy = 150;
  const outer = 118;
  const inner = 72;
  let start = -Math.PI / 2;

  entries.forEach(({ category, amount }) => {
    const angle = (amount / totalExpenses) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, start, start + angle);
    ctx.arc(cx, cy, inner, start + angle, start, true);
    ctx.closePath();
    ctx.fillStyle = CATEGORY_COLORS[category] || "#94a3b8";
    ctx.fill();
    start += angle;
  });

  // Center label
  ctx.fillStyle = "#eaf1ff";
  ctx.font = "700 19px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(fmt(totalExpenses), cx, cy - 2);
  ctx.fillStyle = "#93a5c9";
  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("spent this month", cx, cy + 18);

  entries.forEach(({ category, amount }) => {
    const pct = Math.round((amount / totalExpenses) * 100);
    const li = document.createElement("li");
    li.innerHTML =
      `<span class="swatch" style="background:${CATEGORY_COLORS[category] || "#94a3b8"}"></span>` +
      `<span>${escapeHTML(category)} · ${pct}%</span>` +
      `<span class="legend-amt">${fmt(amount)}</span>`;
    legend.appendChild(li);
  });
}

function renderRecent() {
  const list = document.getElementById("recent-list");
  const empty = document.getElementById("recent-empty");
  const recent = sortedTx(transactions).slice(0, 6);
  list.innerHTML = "";
  empty.hidden = recent.length > 0;
  recent.forEach((t) => {
    const li = document.createElement("li");
    const sign = t.type === "income" ? "+" : "−";
    li.innerHTML =
      `<span class="tx-dot" style="background:${CATEGORY_COLORS[t.category] || "#94a3b8"}"></span>` +
      `<span class="tx-meta"><span class="tx-desc">${escapeHTML(t.description)}</span>` +
      `<span class="tx-sub">${escapeHTML(t.category)} · ${prettyDate(t.date)}</span></span>` +
      `<span class="tx-amt ${t.type}">${sign}${fmt(t.amount).replace("-", "")}</span>`;
    list.appendChild(li);
  });
}

/* ---------------- Transactions ---------------- */

const txForm = document.getElementById("tx-form");
const txTypeSel = document.getElementById("tx-type");
const txCategorySel = document.getElementById("tx-category");
const filterCategorySel = document.getElementById("filter-category");

function categoriesForType(type) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function fillCategorySelect(select, categories, keepValue) {
  const previous = keepValue ? select.value : null;
  select.innerHTML = "";
  categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
  if (previous && categories.includes(previous)) select.value = previous;
}

fillCategorySelect(txCategorySel, EXPENSE_CATEGORIES, false);
ALL_CATEGORIES.forEach((c) => {
  const opt = document.createElement("option");
  opt.value = c;
  opt.textContent = c;
  filterCategorySel.appendChild(opt);
});

txTypeSel.addEventListener("change", () => {
  fillCategorySelect(txCategorySel, categoriesForType(txTypeSel.value), false);
});

document.getElementById("tx-date").value = todayISO();

function resetTxForm() {
  txForm.reset();
  document.getElementById("tx-id").value = "";
  document.getElementById("tx-date").value = todayISO();
  fillCategorySelect(txCategorySel, EXPENSE_CATEGORIES, false);
  document.getElementById("tx-form-title").textContent = "Add transaction";
  document.getElementById("tx-submit-btn").textContent = "Add transaction";
  document.getElementById("tx-cancel-edit").hidden = true;
}

document.getElementById("tx-cancel-edit").addEventListener("click", resetTxForm);

txForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("tx-id").value;
  const data = {
    description: document.getElementById("tx-desc").value.trim(),
    amount: parseFloat(document.getElementById("tx-amount").value),
    type: txTypeSel.value,
    category: txCategorySel.value,
    date: document.getElementById("tx-date").value,
  };
  if (!data.description || !(data.amount > 0) || !data.date) {
    toast("Please fill in a description, a positive amount, and a date.");
    return;
  }
  if (id) {
    const idx = transactions.findIndex((t) => t.id === id);
    if (idx >= 0) transactions[idx] = { ...transactions[idx], ...data };
    toast("Transaction updated.");
  } else {
    transactions.push({ id: uid(), ...data });
    toast("Transaction added.");
  }
  saveAll();
  resetTxForm();
  renderAll();
});

function startEdit(id) {
  const t = transactions.find((x) => x.id === id);
  if (!t) return;
  switchView("transactions");
  document.getElementById("tx-id").value = t.id;
  document.getElementById("tx-desc").value = t.description;
  document.getElementById("tx-amount").value = t.amount;
  txTypeSel.value = t.type;
  fillCategorySelect(txCategorySel, categoriesForType(t.type), false);
  txCategorySel.value = t.category;
  document.getElementById("tx-date").value = t.date;
  document.getElementById("tx-form-title").textContent = "Edit transaction";
  document.getElementById("tx-submit-btn").textContent = "Save changes";
  document.getElementById("tx-cancel-edit").hidden = false;
  document.getElementById("tx-desc").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteTx(id) {
  const t = transactions.find((x) => x.id === id);
  if (!t) return;
  if (!confirm(`Delete "${t.description}" (${fmt(t.amount)})?`)) return;
  transactions = transactions.filter((x) => x.id !== id);
  saveAll();
  renderAll();
  toast("Transaction deleted.");
}

function renderTransactions() {
  const search = document.getElementById("tx-search").value.trim().toLowerCase();
  const typeFilter = document.getElementById("filter-type").value;
  const catFilter = filterCategorySel.value;

  const filtered = sortedTx(
    transactions.filter((t) => {
      if (search && !t.description.toLowerCase().includes(search)) return false;
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (catFilter !== "all" && t.category !== catFilter) return false;
      return true;
    })
  );

  const body = document.getElementById("tx-table-body");
  body.innerHTML = "";
  filtered.forEach((t) => {
    const tr = document.createElement("tr");
    const sign = t.type === "income" ? "+" : "−";
    tr.innerHTML =
      `<td>${prettyDate(t.date)}</td>` +
      `<td>${escapeHTML(t.description)}</td>` +
      `<td>${escapeHTML(t.category)}</td>` +
      `<td><span class="pill ${t.type}">${t.type}</span></td>` +
      `<td class="num ${t.type}">${sign}${fmt(t.amount).replace("-", "")}</td>` +
      `<td class="row-actions">` +
      `<button class="icon-btn" data-edit="${t.id}">Edit</button>` +
      `<button class="icon-btn danger" data-delete="${t.id}">Delete</button>` +
      `</td>`;
    body.appendChild(tr);
  });

  document.getElementById("tx-empty").hidden = filtered.length > 0;
  const totalShown = filtered.reduce(
    (acc, t) => acc + (t.type === "income" ? Number(t.amount) : -Number(t.amount)),
    0
  );
  document.getElementById("tx-count").textContent =
    `${filtered.length} shown · net ${totalShown >= 0 ? "+" : "−"}${fmt(Math.abs(totalShown)).replace("-", "")}`;
}

document.getElementById("tx-table-body").addEventListener("click", (e) => {
  const editId = e.target.dataset ? e.target.dataset.edit : null;
  const deleteId = e.target.dataset ? e.target.dataset.delete : null;
  if (editId) startEdit(editId);
  if (deleteId) deleteTx(deleteId);
});

["tx-search", "filter-type", "filter-category"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderTransactions);
  document.getElementById(id).addEventListener("change", renderTransactions);
});

/* ---------------- CSV export ---------------- */

function csvEscape(value) {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

document.getElementById("export-csv-btn").addEventListener("click", () => {
  const header = ["Date", "Description", "Category", "Type", "Amount"];
  const lines = sortedTx(transactions).map((t) =>
    [t.date, t.description, t.category, t.type, Number(t.amount).toFixed(2)]
      .map(csvEscape)
      .join(",")
  );
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "moneytrack-transactions.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast(`Exported ${lines.length} transactions to CSV.`);
});

/* ---------------- Budgets ---------------- */

function renderBudgets() {
  const wrap = document.getElementById("budget-list");
  wrap.innerHTML = "";
  EXPENSE_CATEGORIES.forEach((category) => {
    const limit = Number(budgets[category]) || 0;
    const spent = spentInCategory(category);
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const barPct = limit > 0 ? Math.min(100, pct) : 0;
    let level = "ok";
    if (limit > 0 && pct >= 100) level = "over";
    else if (limit > 0 && pct >= 80) level = "warn";

    let status;
    if (limit <= 0) status = "No limit set yet — add one below.";
    else if (level === "over") status = `Over budget by ${fmt(spent - limit)} this month.`;
    else if (level === "warn") status = `Careful — ${fmt(limit - spent)} left this month.`;
    else status = `${fmt(limit - spent)} remaining this month.`;

    const card = document.createElement("article");
    card.className = "budget-card";
    card.innerHTML =
      `<div class="budget-card-head"><h3>` +
      `<span class="tx-dot" style="background:${CATEGORY_COLORS[category]}"></span>${escapeHTML(category)}</h3>` +
      `<span class="muted small">${pct}% used</span></div>` +
      `<p class="budget-amounts"><strong>${fmt(spent)}</strong> spent of ${fmt(limit)}</p>` +
      `<div class="progress"><div class="progress-bar ${level === "ok" ? "" : level}" style="width:${barPct}%"></div></div>` +
      `<p class="budget-status ${level}">${status}</p>` +
      `<div class="budget-edit"><span>Monthly limit $</span>` +
      `<input type="number" min="0" step="1" value="${limit}" data-budget-input="${escapeHTML(category)}" aria-label="Monthly limit for ${escapeHTML(category)}" />` +
      `<button class="btn btn-secondary small-btn" data-budget-save="${escapeHTML(category)}">Save</button></div>`;
    wrap.appendChild(card);
  });
}

document.getElementById("budget-list").addEventListener("click", (e) => {
  const category = e.target.dataset ? e.target.dataset.budgetSave : null;
  if (!category) return;
  const input = document.querySelector(`[data-budget-input="${CSS.escape(category)}"]`);
  const value = parseFloat(input.value);
  if (Number.isNaN(value) || value < 0) {
    toast("Budget limit must be 0 or more.");
    return;
  }
  budgets[category] = Math.round(value * 100) / 100;
  saveAll();
  renderBudgets();
  toast(`${category} budget set to ${fmt(budgets[category])}/month.`);
});

/* ---------------- Goals ---------------- */

document.getElementById("goal-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("goal-name").value.trim();
  const target = parseFloat(document.getElementById("goal-target").value);
  const start = parseFloat(document.getElementById("goal-start").value) || 0;
  if (!name || !(target > 0) || start < 0) {
    toast("Give the goal a name and a positive target.");
    return;
  }
  goals.push({ id: uid(), name, target, saved: Math.min(start, target) });
  saveAll();
  e.target.reset();
  renderGoals();
  toast(`Goal "${name}" created.`);
});

function renderGoals() {
  const wrap = document.getElementById("goal-list");
  wrap.innerHTML = "";
  document.getElementById("goal-empty").hidden = goals.length > 0;
  goals.forEach((g) => {
    const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
    const done = g.saved >= g.target;
    const card = document.createElement("article");
    card.className = "goal-card";
    card.innerHTML =
      `<div class="budget-card-head"><h3>${escapeHTML(g.name)}</h3>` +
      `<button class="icon-btn danger" data-goal-delete="${g.id}">Delete</button></div>` +
      `<p class="goal-amounts"><strong>${fmt(g.saved)}</strong> of ${fmt(g.target)} · <span class="goal-pct">${pct}%</span></p>` +
      `<div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>` +
      (done
        ? `<p class="goal-done">🎉 Goal reached — great work!</p>`
        : `<div class="goal-actions"><span class="muted small">Add $</span>` +
          `<input type="number" min="0.01" step="0.01" placeholder="50.00" data-goal-amount="${g.id}" aria-label="Amount to add to ${escapeHTML(g.name)}" />` +
          `<button class="btn btn-primary small-btn" data-goal-add="${g.id}">Add funds</button></div>`);
    wrap.appendChild(card);
  });
}

document.getElementById("goal-list").addEventListener("click", (e) => {
  const addId = e.target.dataset ? e.target.dataset.goalAdd : null;
  const deleteId = e.target.dataset ? e.target.dataset.goalDelete : null;

  if (addId) {
    const goal = goals.find((g) => g.id === addId);
    const input = document.querySelector(`[data-goal-amount="${CSS.escape(addId)}"]`);
    const amount = parseFloat(input.value);
    if (!goal || !(amount > 0)) {
      toast("Enter an amount greater than 0.");
      return;
    }
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    saveAll();
    renderGoals();
    toast(`Added ${fmt(amount)} to "${goal.name}".`);
  }

  if (deleteId) {
    const goal = goals.find((g) => g.id === deleteId);
    if (!goal) return;
    if (!confirm(`Delete the goal "${goal.name}"?`)) return;
    goals = goals.filter((g) => g.id !== deleteId);
    saveAll();
    renderGoals();
    toast("Goal deleted.");
  }
});

/* ---------------- Init ---------------- */

function renderAll() {
  renderDashboard();
  renderTransactions();
  renderBudgets();
  renderGoals();
}

renderAll();
