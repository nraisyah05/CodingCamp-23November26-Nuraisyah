# Dokumen Desain

## Overview

**Expense & Budget Visualizer** adalah aplikasi web satu halaman (single-page application) yang berjalan sepenuhnya di sisi klien. Pengguna dapat mencatat pengeluaran dan pemasukan harian, memantau ringkasan keuangan secara real-time, dan memvisualisasikan pola pengeluaran melalui pie chart berbasis Chart.js.

Aplikasi tidak memiliki backend, tidak memerlukan build tool, dan tidak bergantung pada framework JavaScript apa pun. Seluruh data disimpan di Local Storage browser. Ketiga file sumber (`index.html`, `css/style.css`, `js/app.js`) adalah satu-satunya artefak yang dibutuhkan untuk menjalankan aplikasi.

### Tujuan Desain

- **Kesederhanaan**: Vanilla JS + HTML + CSS — tidak ada transpiler, bundler, atau package manager.
- **Keandalan**: Setiap perubahan data langsung di-persist ke Local Storage dan seluruh UI dirender ulang melalui satu fungsi terpusat `renderAll()`.
- **Keterbacaan**: Fungsi-fungsi diorganisasikan berdasarkan tanggung jawab yang jelas: storage, validasi, kalkulasi, dan rendering.

---

## Architecture

Aplikasi menggunakan pola **Data → Compute → Render** satu arah:

```
[ Local Storage ]
       │  load saat halaman dibuka
       ▼
[ State (in-memory arrays) ]  ◄── mutasi saat add/delete
       │
       ▼
[ Computation Layer ]  ─── kalkulasi summary, monthly grouping, chart data
       │
       ▼
[ Render Layer ]  ─── updateDOM: summary, expense table, income table, pie chart, monthly table
```

Tidak ada framework reaktif. Setiap perubahan data memicu `renderAll()` yang menulis ulang seluruh bagian UI yang relevan.

### Diagram Alur Data

```mermaid
flowchart TD
    A[Halaman Dibuka] --> B[loadFromStorage]
    B --> C{Data valid?}
    C -- Ya --> D[Isi state: expenses, incomes]
    C -- Tidak/Corrupt --> E[Inisialisasi state kosong]
    D --> F[renderAll]
    E --> F

    G[User submit Expense Form] --> H[validateExpense]
    H -- Valid --> I[addExpense → saveToStorage → renderAll]
    H -- Tidak Valid --> J[Tampilkan pesan error]

    K[User submit Income Form] --> L[validateIncome]
    L -- Valid --> M[addIncome → saveToStorage → renderAll]
    L -- Tidak Valid --> N[Tampilkan pesan error]

    O[User klik Delete Expense] --> P[deleteExpense → saveToStorage → renderAll]
    Q[User klik Delete Income] --> R[deleteIncome → saveToStorage → renderAll]

    S[User pilih Sort option] --> T[renderExpenseTable dengan urutan baru]

    F --> U[renderSummary]
    F --> V[renderExpenseTable]
    F --> W[renderIncomeTable]
    F --> X[renderPieChart]
    F --> Y[renderMonthlySummary]
```

---

## Components and Interfaces

### Struktur File

```
index.html          ← struktur HTML, link ke CDN Chart.js, link ke CSS dan JS
css/style.css       ← seluruh aturan gaya, termasuk media query responsif
js/app.js           ← seluruh logika aplikasi
```

### Komponen Fungsional di `js/app.js`

Komponen diorganisasikan sebagai sekumpulan fungsi dengan tanggung jawab tunggal.

#### 1. State

```js
let expenses = [];   // array of Expense objects
let incomes  = [];   // array of Income objects
```

#### 2. Storage Layer

| Fungsi | Tanggung Jawab |
|---|---|
| `loadFromStorage()` | Membaca `expenses` dan `incomes` dari `localStorage`; menangani JSON corrupt secara graceful |
| `saveToStorage()` | Menyimpan state terkini ke `localStorage` sebagai JSON |

#### 3. Validation Layer

| Fungsi | Parameter | Kembalian |
|---|---|---|
| `validateExpense(name, amount, category, date)` | String/number dari form | `{ valid: boolean, errors: string[] }` |
| `validateIncome(source, amount, date)` | String/number dari form | `{ valid: boolean, errors: string[] }` |

#### 4. Data Mutation Layer

| Fungsi | Tanggung Jawab |
|---|---|
| `addExpense(name, amount, category, date)` | Membuat objek Expense baru, push ke `expenses`, panggil `saveToStorage()` |
| `deleteExpense(id)` | Filter `expenses` berdasarkan id, panggil `saveToStorage()` |
| `addIncome(source, amount, date)` | Membuat objek Income baru, push ke `incomes`, panggil `saveToStorage()` |
| `deleteIncome(id)` | Filter `incomes` berdasarkan id, panggil `saveToStorage()` |

#### 5. Computation Layer

| Fungsi | Kembalian |
|---|---|
| `calcTotalExpenses()` | `number` — jumlah semua `expense.amount` |
| `calcTotalIncomes()` | `number` — jumlah semua `income.amount` |
| `calcBalance()` | `number` — `calcTotalIncomes() - calcTotalExpenses()` |
| `calcCategoryTotals()` | `object` — `{ Food: n, Transport: n, ... }` |
| `calcMonthlySummary()` | `array` — `[{ month, totalIncome, totalExpense, balance }]` diurutkan terbaru |
| `formatRupiah(amount)` | `string` — `"Rp25.000"` |

#### 6. Render Layer

| Fungsi | Tanggung Jawab |
|---|---|
| `renderAll()` | Memanggil semua fungsi render di bawah secara berurutan |
| `renderSummary()` | Memperbarui DOM: Balance, Total Income, Total Expenses |
| `renderExpenseTable(sortOrder)` | Merender ulang `<tbody>` tabel pengeluaran sesuai `sortOrder` |
| `renderIncomeTable()` | Merender ulang `<tbody>` tabel pemasukan |
| `renderPieChart()` | Memperbarui atau membuat instance Chart.js; tampilkan "No data yet" jika kosong |
| `renderMonthlySummary()` | Merender ulang `<tbody>` tabel ringkasan bulanan |

#### 7. Event Handlers

| Handler | Event |
|---|---|
| `handleExpenseSubmit(e)` | `submit` pada Expense Form |
| `handleIncomeSubmit(e)` | `submit` pada Income Form |
| `handleExpenseDelete(id)` | `click` pada tombol Delete di baris tabel pengeluaran |
| `handleIncomeDelete(id)` | `click` pada tombol Delete di baris tabel pemasukan |
| `handleSortChange(e)` | `change` pada dropdown Sort By |

### Antarmuka HTML (Komponen Visual)

Urutan komponen dalam `index.html` dari atas ke bawah:

1. `<header>` — judul aplikasi, background `#2e7d32`
2. `<section id="summary">` — Balance, Total Income, Total Expenses
3. `<section id="expense-form">` — Expense Form
4. `<section id="expense-section">` — Expense Table (dengan Sort By dropdown) + Pie Chart (berdampingan di desktop)
5. `<section id="income-form">` — Income Form
6. `<section id="income-section">` — Income Table
7. `<section id="monthly-summary">` — Monthly Summary Table

### Spesifikasi Layout dan Gaya (css/style.css)

**Prinsip Gaya:**
- Tidak ada `border-radius`, `box-shadow`, `gradient`, atau animasi CSS.
- Font: `font-family: system-ui, sans-serif` (font sistem bawaan).
- Background halaman: putih (`#ffffff`).
- Border: `1px solid #cccccc` (abu-abu tipis).
- Warna aksen utama: `#2e7d32` (hijau tua) — digunakan pada header dan tombol primary.
- Warna bahaya: `#c0392b` (merah) — digunakan untuk Balance negatif dan tombol Delete.

**Responsivitas:**

```css
/* Mobile: satu kolom */
@media (max-width: 767px) {
  #expense-section { display: block; }
}

/* Desktop: Expense Table dan Pie Chart berdampingan */
@media (min-width: 768px) {
  #expense-section        { display: flex; gap: 1rem; align-items: flex-start; }
  #expense-table-container { flex: 1; }
  #pie-chart-container    { flex: 0 0 320px; }
}
```

**Scrollable Table:**

```css
.table-wrapper {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #cccccc;
}
```

---

## Data Models

### Objek `Expense`

```js
{
  id:       string,   // UUID atau timestamp-based unique string
  name:     string,   // nama item pengeluaran
  amount:   number,   // nilai positif, dalam Rupiah (integer)
  category: string,   // "Food" | "Transport" | "Fun" | "Education" | "Health" | "Housing"
  date:     string    // format ISO 8601: "YYYY-MM-DD"
}
```

### Objek `Income`

```js
{
  id:     string,   // UUID atau timestamp-based unique string
  source: string,   // sumber pemasukan
  amount: number,   // nilai positif, dalam Rupiah (integer)
  date:   string    // format ISO 8601: "YYYY-MM-DD"
}
```

### Skema Local Storage

| Key | Nilai |
|---|---|
| `"expenses"` | JSON string dari array `Expense[]` |
| `"incomes"` | JSON string dari array `Income[]` |

Nilai kosong direpresentasikan sebagai `"[]"`. Data yang tidak dapat di-parse (JSON corrupt) diabaikan dan diganti array kosong.

### Format Mata Uang

Fungsi `formatRupiah(amount)` menghasilkan string dengan aturan:
- Awalan: `"Rp"` (tanpa spasi)
- Pemisah ribuan: titik (`.`)
- Tidak ada desimal
- Contoh: `25000` → `"Rp25.000"`, `1500000` → `"Rp1.500.000"`

### Kategori Pengeluaran

Daftar tetap: `["Food", "Transport", "Fun", "Education", "Health", "Housing"]`

Disimpan sebagai konstanta array di `app.js` untuk digunakan pada validasi dan rendering dropdown.

### Warna Kategori (Pie Chart)

```js
const CATEGORY_COLORS = {
  Food:      "#e74c3c",
  Transport: "#3498db",
  Fun:       "#f39c12",
  Education: "#9b59b6",
  Health:    "#2ecc71",
  Housing:   "#1abc9c"
};
```

---

## Correctness Properties

*Properti adalah karakteristik atau perilaku yang harus selalu berlaku di seluruh eksekusi sistem yang valid — pada dasarnya, pernyataan formal tentang apa yang seharusnya dilakukan sistem. Properti berfungsi sebagai jembatan antara spesifikasi yang dapat dibaca manusia dan jaminan kebenaran yang dapat diverifikasi oleh mesin.*

### Property 1: Kalkulasi Balance adalah selisih Income dan Expense

*Untuk setiap* pasangan array `expenses` dan `incomes` yang valid, nilai `calcBalance()` harus selalu sama dengan `sum(incomes.map(i => i.amount)) - sum(expenses.map(e => e.amount))`.

**Validates: Requirements 2.2**

---

### Property 2: Format Rupiah menjaga nilai numerik melalui round-trip

*Untuk setiap* bilangan bulat non-negatif `n`, hasil `formatRupiah(n)` harus dapat di-parse kembali menjadi nilai numerik yang setara dengan `n` (dengan menghapus awalan `"Rp"` dan titik pemisah ribuan).

**Validates: Requirements 2.3, 4.2, 7.2, 8.4**

---

### Property 3: Penambahan expense menambah tepat satu entri

*Untuk setiap* array `expenses` awal dan data expense baru yang valid, setelah `addExpense()` dieksekusi, panjang array `expenses` bertambah tepat satu dan entri baru tersebut ada dalam array.

**Validates: Requirements 3.5**

---

### Property 4: Validasi menolak semua input yang tidak valid

*Untuk setiap* kombinasi input yang memiliki setidaknya satu field kosong atau `amount` ≤ 0, fungsi `validateExpense()` dan `validateIncome()` harus mengembalikan `{ valid: false }` dengan daftar `errors` yang tidak kosong.

**Validates: Requirements 3.3, 3.4, 6.2, 6.3**

---

### Property 5: Penghapusan expense menghilangkan tepat satu entri

*Untuk setiap* array `expenses` yang mengandung entri dengan `id` tertentu, setelah `deleteExpense(id)` dieksekusi, entri dengan `id` tersebut tidak lagi ada dalam array dan panjang array berkurang tepat satu.

**Validates: Requirements 4.6**

---

### Property 6: Monthly summary mengelompokkan dan mengurutkan data secara konsisten

*Untuk setiap* kombinasi array `expenses` dan `incomes` yang mencakup beberapa bulan, setiap baris pada hasil `calcMonthlySummary()` harus memiliki `totalIncome` yang sama dengan jumlah semua `income.amount` pada bulan-tahun yang sama dan `totalExpense` yang sama dengan jumlah semua `expense.amount` pada bulan-tahun yang sama; serta baris pertama harus merepresentasikan bulan yang paling baru dibandingkan semua baris lainnya.

**Validates: Requirements 8.2, 8.3**

---

### Property 7: Serialisasi Local Storage adalah round-trip yang setara

*Untuk setiap* array `expenses` dan `incomes` yang valid, menyimpan ke Local Storage lalu memuat kembali harus menghasilkan array yang setara secara nilai dengan array semula.

**Validates: Requirements 1.1, 10.1**

---

### Property 8: Jumlah total kategori sama dengan total expenses

*Untuk setiap* array `expenses`, jumlah seluruh nilai dalam `calcCategoryTotals()` harus sama dengan `calcTotalExpenses()`.

**Validates: Requirements 5.1**

---

## Error Handling

### Data Corrupt di Local Storage

```js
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
```

Perilaku: data corrupt diabaikan secara diam-diam (graceful degradation) tanpa menampilkan pesan error kepada pengguna (Persyaratan 1.3).

### Validasi Form

Kesalahan validasi ditampilkan sebagai teks merah di bawah form yang gagal. Setiap field yang tidak valid disebutkan secara eksplisit (misalnya: "Item Name harus diisi", "Amount harus lebih dari 0"). Pesan error hilang otomatis saat form berhasil disubmit.

### Chart.js Tidak Tersedia

Jika Chart.js gagal dimuat dari CDN (misalnya tidak ada koneksi internet), `renderPieChart()` menangkap error dan menampilkan teks fallback "Chart.js tidak tersedia" di dalam kontainer pie chart tanpa menyebabkan error yang menghentikan aplikasi.

### Overflow Data

Tidak ada batas jumlah entri yang diberlakukan secara eksplisit. Tabel menggunakan scrollable container sehingga tampilan tetap terkendali berapa pun jumlah entri (Persyaratan 4.3).

---

## Testing Strategy

### Pendekatan Pengujian Ganda

Pengujian menggunakan dua pendekatan komplementer:

1. **Unit test berbasis contoh**: memverifikasi perilaku spesifik dengan input konkret.
2. **Property-based test**: memverifikasi properti universal di seluruh ruang input yang besar.

### Unit Test (Contoh-Berbasis)

Fokus pada:
- Rendering halaman awal dengan Local Storage kosong → semua angka menampilkan `Rp0`
- Submit form dengan semua field valid → data muncul di tabel
- Submit form dengan field kosong → pesan error muncul, tabel tidak berubah
- Delete entri → entri hilang dari tabel dan summary diperbarui
- Balance negatif → ditampilkan dengan warna merah
- Pie chart menampilkan "No data yet" saat expenses kosong
- Monthly Summary menampilkan bulan terbaru di baris paling atas

### Property-Based Test

Library yang digunakan: **[fast-check](https://fast-check.dev/)** (JavaScript property-based testing library).

Setiap property test dikonfigurasi dengan **minimum 100 iterasi**. Setiap test diberi tag komentar yang merujuk properti desain:

```
// Feature: expense-budget-visualizer, Property N: <teks properti>
```

#### Pemetaan Properti ke Test

| Properti | Strategi Test |
|---|---|
| **P1** – Balance = sum(incomes) - sum(expenses) | Generate array acak expenses dan incomes, verifikasi `calcBalance()` |
| **P2** – Format Rupiah round-trip | Generate integer ≥ 0 acak, format lalu parse kembali, verifikasi kesetaraan nilai |
| **P3** – Penambahan menambah satu entri | Generate array awal dan input valid acak, jalankan `addExpense()`, verifikasi panjang +1 dan entri ada |
| **P4** – Validasi menolak input tidak valid | Generate kombinasi input tidak valid, verifikasi `valid: false` dan `errors.length > 0` |
| **P5** – Penghapusan menghapus tepat satu entri | Generate array dengan entri acak, delete salah satu, verifikasi panjang -1 dan entri tidak ada |
| **P6** – Monthly grouping konsisten dan terurut | Generate data lintas beberapa bulan acak, verifikasi setiap baris monthly summary dan urutan descending |
| **P7** – Serialisasi round-trip | Generate array expenses dan incomes acak, simpan dan muat ulang, verifikasi kesetaraan |
| **P8** – Total kategori = total expenses | Generate array expenses acak, verifikasi `sum(calcCategoryTotals()) = calcTotalExpenses()` |

### Pengujian Manual

Karena aplikasi berjalan tanpa build tool, pengujian integrasi dan UI dilakukan secara manual di browser:
- Buka `index.html` langsung di Chrome, Firefox, Edge, dan Safari.
- Verifikasi responsivitas dengan mengubah ukuran jendela browser di bawah dan di atas 768px.
- Verifikasi persistensi dengan menutup dan membuka kembali tab browser.
- Verifikasi CDN Chart.js dengan koneksi internet aktif.
