// js/app.js — akan diisi pada tahap berikutnya

// === State ===
let expenses = [];
let incomes  = [];

// === Constants ===
const CATEGORIES = ["Food", "Transport", "Fun", "Education", "Health", "Housing"];

const CATEGORY_COLORS = {
  Food:      "#e74c3c",
  Transport: "#3498db",
  Fun:       "#f39c12",
  Education: "#9b59b6",
  Health:    "#2ecc71",
  Housing:   "#1abc9c"
};

// === Storage ===
function loadFromStorage() {
  try {
    expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    incomes  = JSON.parse(localStorage.getItem("incomes"))  || [];
    // Pastikan hasilnya array; jika tidak, reset ke array kosong
    if (!Array.isArray(expenses)) expenses = [];
    if (!Array.isArray(incomes))  incomes  = [];
  } catch (e) {
    expenses = [];
    incomes  = [];
  }
}

// === Storage ===
function saveToStorage() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  localStorage.setItem("incomes",  JSON.stringify(incomes));
}

// === Formatting ===
/**
 * Formats an integer amount into Indonesian Rupiah string.
 * Uses dot "." as thousands separator, no decimal places.
 * Example: 25000 → "Rp25.000", 1500000 → "Rp1.500.000"
 *
 * Requirements: 2.3, 4.2, 7.2, 8.4
 */
function formatRupiah(amount) {
  const str = String(Math.trunc(amount));
  const formatted = str.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return "Rp" + formatted;
}

// === Computation Layer ===

function calcTotalExpenses() {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

function calcTotalIncomes() {
  return incomes.reduce((sum, income) => sum + income.amount, 0);
}

function calcBalance() {
  return calcTotalIncomes() - calcTotalExpenses();
}

function calcCategoryTotals() {
  return expenses.reduce((totals, expense) => {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
    return totals;
  }, {});
}

function calcMonthlySummary() {
  const map = {};

  incomes.forEach(income => {
    const month = income.date.slice(0, 7); // "YYYY-MM"
    if (!map[month]) map[month] = { month, totalIncome: 0, totalExpense: 0, balance: 0 };
    map[month].totalIncome += income.amount;
  });

  expenses.forEach(expense => {
    const month = expense.date.slice(0, 7); // "YYYY-MM"
    if (!map[month]) map[month] = { month, totalIncome: 0, totalExpense: 0, balance: 0 };
    map[month].totalExpense += expense.amount;
  });

  return Object.values(map)
    .map(row => ({ ...row, balance: row.totalIncome - row.totalExpense }))
    .sort((a, b) => b.month.localeCompare(a.month)); // terbaru ke terlama
}

// === Render: Summary ===
/**
 * Updates the Summary section DOM elements with current computed values.
 * - Displays balance, total income, and total expenses formatted as Rupiah.
 * - Adds CSS class "negative" to the balance element when balance < 0,
 *   removes it when balance >= 0.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4
 */
function renderSummary() {
  const balance       = calcBalance();
  const totalIncome   = calcTotalIncomes();
  const totalExpenses = calcTotalExpenses();

  const balanceEl = document.getElementById("balance-value");
  document.getElementById("total-income-value").textContent   = formatRupiah(totalIncome);
  document.getElementById("total-expenses-value").textContent = formatRupiah(totalExpenses);

  balanceEl.textContent = formatRupiah(balance);

  if (balance < 0) {
    balanceEl.classList.add("negative");
  } else {
    balanceEl.classList.remove("negative");
  }
}

// === Validation ===
/**
 * Validates expense form fields before adding a new expense entry.
 *
 * Rules:
 * - name must not be empty or whitespace only
 * - amount must be a number greater than 0
 * - category must be one of the values in CATEGORIES
 * - date must not be empty
 *
 * Returns { valid: boolean, errors: string[] }.
 *
 * Requirements: 3.3, 3.4
 */
function validateExpense(name, amount, category, date) {
  const errors = [];

  if (!name || name.trim() === "") {
    errors.push("Item Name harus diisi");
  }

  if (!amount || isNaN(amount) || Number(amount) <= 0) {
    errors.push("Amount harus lebih dari 0");
  }

  if (!CATEGORIES.includes(category)) {
    errors.push("Kategori tidak valid");
  }

  if (!date || date === "") {
    errors.push("Tanggal harus diisi");
  }

  return { valid: errors.length === 0, errors };
}

// === Expense CRUD ===

/**
 * Creates a new Expense object and persists it to storage.
 *
 * @param {string} name
 * @param {number} amount  - stored as integer
 * @param {string} category
 * @param {string} date    - "YYYY-MM-DD"
 *
 * Requirements: 3.1, 3.5
 */
function addExpense(name, amount, category, date) {
  const expense = {
    id:       String(Date.now()),
    name:     name,
    amount:   parseInt(amount, 10),
    category: category,
    date:     date
  };
  expenses.push(expense);
  saveToStorage();
}

// === Expense Form Handler ===

/**
 * Handles the Expense Form submit event.
 * - Prevents default form submission.
 * - Reads field values and validates them via validateExpense().
 * - On failure: displays error messages (joined by <br>) in #expense-error.
 * - On success: calls addExpense(), clears all fields, clears errors,
 *   then calls renderAll() to refresh the UI.
 *
 * Requirements: 3.1, 3.3, 3.4, 3.5, 3.6, 3.7
 */
function handleExpenseSubmit(e) {
  e.preventDefault();

  const name     = document.getElementById("expense-name").value;
  const amount   = document.getElementById("expense-amount").value;
  const category = document.getElementById("expense-category").value;
  const date     = document.getElementById("expense-date").value;

  const { valid, errors } = validateExpense(name, amount, category, date);

  const errorEl = document.getElementById("expense-error");

  if (!valid) {
    errorEl.innerHTML = errors.join("<br>");
    return;
  }

  addExpense(name, amount, category, date);

  // Clear form fields
  document.getElementById("expense-name").value     = "";
  document.getElementById("expense-amount").value   = "";
  document.getElementById("expense-category").value = "";
  document.getElementById("expense-date").value     = "";

  // Clear error message
  errorEl.innerHTML = "";

  renderAll();
}

// === Render: Expense Table ===
/**
 * Renders the expense table, sorted by the given sortOrder.
 *
 * Sort orders:
 *   "amount-desc" – highest amount first
 *   "amount-asc"  – lowest amount first
 *   "category"    – alphabetical by category
 *
 * Each row contains: Name, Amount (Rupiah), Category, Date, Delete button.
 * When expenses is empty, displays a single row spanning 5 columns.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */
function renderExpenseTable(sortOrder) {
  const tbody = document.getElementById("expense-tbody");

  if (expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">Belum ada data pengeluaran</td></tr>';
    return;
  }

  // Sort a shallow copy so the original array order is preserved
  const sorted = [...expenses].sort((a, b) => {
    if (sortOrder === "amount-asc")  return a.amount - b.amount;
    if (sortOrder === "amount-desc") return b.amount - a.amount;
    if (sortOrder === "category")    return a.category.localeCompare(b.category);
    return 0; // fallback: no sort
  });

  tbody.innerHTML = sorted.map(expense => `
    <tr>
      <td>${expense.name}</td>
      <td>${formatRupiah(expense.amount)}</td>
      <td>${expense.category}</td>
      <td>${expense.date}</td>
      <td>
        <button class="delete-btn" data-id="${expense.id}">Delete</button>
      </td>
    </tr>
  `).join("");

  // Attach delete event listeners
  tbody.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      handleExpenseDelete(btn.dataset.id);
    });
  });
}

// === Delete Expense ===

/**
 * Removes the expense with the given id from the expenses array
 * and persists the updated array to storage.
 *
 * Requirements: 4.6
 */
function deleteExpense(id) {
  expenses = expenses.filter(expense => expense.id !== id);
  saveToStorage();
}

/**
 * Handles a delete action triggered from the expense table.
 * Calls deleteExpense() then refreshes the entire UI via renderAll().
 *
 * Requirements: 4.6
 */
function handleExpenseDelete(id) {
  deleteExpense(id);
  renderAll();
}

// === Sort Handler ===

/**
 * Handles the "change" event on the Sort By dropdown (#sort-select).
 * Reads the selected sort key and re-renders the expense table with that order.
 *
 * Requirements: 4.6
 */
function handleSortChange(e) {
  renderExpenseTable(e.target.value);
}

// === Render: Pie Chart ===

/**
 * Module-level reference to the active Chart.js instance.
 * Stored here so it can be destroyed before creating a new one.
 */
let pieChartInstance = null;

/**
 * Renders (or updates) the pie chart showing expenses per category.
 *
 * Behaviour:
 * - If `expenses` is empty: hides the canvas and shows the #pie-chart-empty text.
 * - If `expenses` is non-empty: hides the empty text, shows the canvas,
 *   destroys any existing Chart instance, and creates a fresh one.
 * - Only categories with amount > 0 are included in the chart data.
 * - If Chart.js is not available (CDN failed), displays a fallback message
 *   without throwing or stopping the rest of the application.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */
function renderPieChart() {
  const canvas   = document.getElementById("pie-chart");
  const emptyMsg = document.getElementById("pie-chart-empty");

  if (expenses.length === 0) {
    // Empty state: hide canvas, show "No data yet"
    canvas.style.display   = "none";
    emptyMsg.style.display = "block";

    // Destroy any existing chart so it doesn't linger in memory
    if (pieChartInstance) {
      pieChartInstance.destroy();
      pieChartInstance = null;
    }
    return;
  }

  // Non-empty state: show canvas, hide empty message
  canvas.style.display   = "block";
  emptyMsg.style.display = "none";

  // Build chart data — only categories with amount > 0
  const categoryTotals = calcCategoryTotals();
  const labels = [];
  const data   = [];
  const colors = [];

  CATEGORIES.forEach(cat => {
    const total = categoryTotals[cat] || 0;
    if (total > 0) {
      labels.push(cat);
      data.push(total);
      colors.push(CATEGORY_COLORS[cat]);
    }
  });

  try {
    if (typeof Chart === "undefined") {
      throw new Error("Chart is not defined");
    }

    // Destroy existing instance before creating a new one
    if (pieChartInstance) {
      pieChartInstance.destroy();
      pieChartInstance = null;
    }

    pieChartInstance = new Chart(canvas, {
      type: "pie",
      data: {
        labels: labels,
        datasets: [{
          data:            data,
          backgroundColor: colors,
          borderWidth:     1
        }]
      },
      options: {
        plugins: {
          legend: {
            display:  true,
            position: "bottom",
            labels: {
              usePointStyle: true
            }
          }
        }
      }
    });

  } catch (err) {
    // Chart.js unavailable or failed — show fallback text without crashing
    canvas.style.display   = "none";
    emptyMsg.style.display = "block";
    emptyMsg.textContent   = "Chart.js tidak tersedia";
  }
}

// === Income Validation ===
/**
 * Validates income form fields before adding a new income entry.
 *
 * Rules:
 * - source must not be empty or whitespace only
 * - amount must be a number greater than 0
 * - date must not be empty
 *
 * Returns { valid: boolean, errors: string[] }.
 *
 * Requirements: 6.2, 6.3
 */
function validateIncome(source, amount, date) {
  const errors = [];

  if (!source || source.trim() === "") {
    errors.push("Source harus diisi");
  }

  if (!amount || isNaN(amount) || Number(amount) <= 0) {
    errors.push("Amount harus lebih dari 0");
  }

  if (!date || date === "") {
    errors.push("Tanggal harus diisi");
  }

  return { valid: errors.length === 0, errors };
}

// === Income CRUD ===

/**
 * Creates a new Income object and persists it to storage.
 *
 * @param {string} source
 * @param {number} amount  - stored as integer
 * @param {string} date    - "YYYY-MM-DD"
 *
 * Requirements: 6.1, 6.5
 */
function addIncome(source, amount, date) {
  const income = {
    id:     String(Date.now()),
    source: source,
    amount: parseInt(amount, 10),
    date:   date
  };
  incomes.push(income);
  saveToStorage();
}

// === Income Form Handler ===

/**
 * Handles the Income Form submit event.
 * - Prevents default form submission.
 * - Reads field values and validates them via validateIncome().
 * - On failure: displays error messages (joined by <br>) in #income-error.
 * - On success: calls addIncome(), clears all fields, clears errors,
 *   then calls renderAll() to refresh the UI.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */
function handleIncomeSubmit(e) {
  e.preventDefault();

  const source = document.getElementById("income-source").value;
  const amount = document.getElementById("income-amount").value;
  const date   = document.getElementById("income-date").value;

  const { valid, errors } = validateIncome(source, amount, date);

  const errorEl = document.getElementById("income-error");

  if (!valid) {
    errorEl.innerHTML = errors.join("<br>");
    return;
  }

  addIncome(source, amount, date);

  // Clear form fields
  document.getElementById("income-source").value = "";
  document.getElementById("income-amount").value = "";
  document.getElementById("income-date").value   = "";

  // Clear error message
  errorEl.innerHTML = "";

  renderAll();
}

// === Delete Income ===

/**
 * Removes the income entry with the given id from the incomes array
 * and persists the updated array to storage.
 *
 * Requirements: 7.1, 7.3
 */
function deleteIncome(id) {
  incomes = incomes.filter(income => income.id !== id);
  saveToStorage();
}

/**
 * Handles a delete action triggered from the income table.
 * Calls deleteIncome() then refreshes the entire UI via renderAll().
 *
 * Requirements: 7.1, 7.3
 */
function handleIncomeDelete(id) {
  deleteIncome(id);
  renderAll();
}

// === Render: Income Table ===
/**
 * Renders the income table body (#income-tbody).
 *
 * Each row contains: Source, Amount (Rupiah), Date, Delete button.
 * When incomes is empty, displays a single row spanning 4 columns
 * with the text "Belum ada data pemasukan".
 *
 * Requirements: 7.1, 7.2
 */
function renderIncomeTable() {
  const tbody = document.getElementById("income-tbody");

  if (incomes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Belum ada data pemasukan</td></tr>';
    return;
  }

  tbody.innerHTML = incomes.map(income => `
    <tr>
      <td>${income.source}</td>
      <td>${formatRupiah(income.amount)}</td>
      <td>${income.date}</td>
      <td>
        <button class="delete-btn" data-id="${income.id}">Delete</button>
      </td>
    </tr>
  `).join("");

  // Attach delete event listeners
  tbody.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      handleIncomeDelete(btn.dataset.id);
    });
  });
}

// === Render: Monthly Summary ===

/**
 * Renders the Monthly Summary table body (#monthly-summary-tbody).
 *
 * Each row contains:
 *   - Month: formatted as "Nama Bulan YYYY" in Indonesian (e.g. "Januari 2024")
 *   - Total Income: formatted with formatRupiah()
 *   - Total Expenses: formatted with formatRupiah()
 *   - Balance: formatted with formatRupiah()
 *
 * When calcMonthlySummary() returns an empty array, displays a single row
 * spanning all 4 columns with the text "Belum ada data".
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4
 */
function renderMonthlySummary() {
  const MONTH_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const tbody = document.getElementById("monthly-summary-tbody");
  const summary = calcMonthlySummary();

  if (summary.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Belum ada data</td></tr>';
    return;
  }

  tbody.innerHTML = summary.map(row => {
    const [year, monthIndex] = row.month.split("-");
    const monthName = MONTH_NAMES[parseInt(monthIndex, 10) - 1];
    const label = `${monthName} ${year}`;

    return `
      <tr>
        <td>${label}</td>
        <td>${formatRupiah(row.totalIncome)}</td>
        <td>${formatRupiah(row.totalExpense)}</td>
        <td>${formatRupiah(row.balance)}</td>
      </tr>
    `;
  }).join("");
}

// === Render All ===

/**
 * Re-renders all UI sections in order:
 * Summary → Expense Table (using current sort selection) → Income Table →
 * Pie Chart → Monthly Summary.
 *
 * The sort dropdown's current value is read at call time so the table always
 * reflects the user's last-chosen sort order. When the dropdown hasn't been
 * touched yet (or the element is absent), "amount-desc" is used as the default.
 *
 * Requirements: 1.1, 1.2, 2.5, 4.6, 7.3, 8.5
 */
function renderAll() {
  const sortSelect = document.getElementById("sort-select");
  const sortOrder  = sortSelect ? sortSelect.value : "amount-desc";

  renderSummary();
  renderExpenseTable(sortOrder);
  renderIncomeTable();
  renderPieChart();
  renderMonthlySummary();
}

// === Initialization ===

/**
 * Runs once the DOM is fully parsed.
 * 1. Loads persisted data from localStorage.
 * 2. Renders the full UI.
 * 3. Attaches all top-level event listeners.
 *
 * Delete-button listeners are managed inside renderExpenseTable /
 * renderIncomeTable and are re-attached on every render.
 *
 * Requirements: 1.1, 1.2
 */
document.addEventListener("DOMContentLoaded", function () {
  // 1. Restore persisted state
  loadFromStorage();

  // 2. Initial render
  renderAll();

  // 3. Expense form submit
  const expenseForm = document.getElementById("expense-form-el");
  if (expenseForm) {
    expenseForm.addEventListener("submit", handleExpenseSubmit);
  }

  // 4. Income form submit
  const incomeForm = document.getElementById("income-form-el");
  if (incomeForm) {
    incomeForm.addEventListener("submit", handleIncomeSubmit);
  }

  // 5. Sort dropdown change
  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", handleSortChange);
  }
});
