# Implementation Plan: Expense & Budget Visualizer

## Overview

Implementasi aplikasi web satu halaman (SPA) berbasis Vanilla JavaScript yang memungkinkan pengguna mencatat pengeluaran dan pemasukan, memvisualisasikan data melalui pie chart, dan memantau ringkasan keuangan bulanan. Seluruh logika berada di `js/app.js`, seluruh gaya di `css/style.css`, dan struktur HTML di `index.html`. Chart.js dimuat via CDN dengan path relatif tanpa awalan "/".

## Tasks

- [x] 1. Scaffold struktur file dan kerangka HTML
  - Buat file `index.html` dengan struktur HTML lengkap: `<header>`, `<section id="summary">`, `<section id="expense-form">`, `<section id="expense-section">` (berisi tabel dan kontainer pie chart), `<section id="income-form">`, `<section id="income-section">`, `<section id="monthly-summary">`
  - Tambahkan tag `<script>` untuk memuat Chart.js dari CDN menggunakan path relatif tanpa awalan "/" (contoh: `https://cdn.jsdelivr.net/npm/chart.js`)
  - Tambahkan tag `<link>` untuk memuat `css/style.css` dan `<script>` untuk memuat `js/app.js`
  - Buat file `css/style.css` kosong (akan diisi pada tahap berikutnya)
  - Buat file `js/app.js` kosong (akan diisi pada tahap berikutnya)
  - Pastikan semua referensi file menggunakan path relatif tanpa awalan "/"
  - _Persyaratan: 9.3, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 2. Implementasi data model dan layer penyimpanan Local Storage
  - [x] 2.1 Deklarasikan variabel state global dan konstanta di `js/app.js`
    - Deklarasikan `let expenses = []` dan `let incomes = []` sebagai state in-memory
    - Deklarasikan konstanta `CATEGORIES = ["Food", "Transport", "Fun", "Education", "Health", "Housing"]`
    - Deklarasikan konstanta `CATEGORY_COLORS` dengan pasangan nama kategori dan kode warna hex
    - _Persyaratan: 3.2, 5.2_

  - [x] 2.2 Implementasikan fungsi `loadFromStorage()` di `js/app.js`
    - Baca key `"expenses"` dan `"incomes"` dari `localStorage` menggunakan `JSON.parse`
    - Tangani data corrupt dengan blok `try/catch`: jika parse gagal, inisialisasi kedua array sebagai `[]`
    - Pastikan hasil parse adalah array; jika bukan (misalnya nilai null atau objek), reset ke `[]`
    - _Persyaratan: 1.1, 1.2, 1.3_

  - [x] 2.3 Implementasikan fungsi `saveToStorage()` di `js/app.js`
    - Simpan array `expenses` dan `incomes` ke `localStorage` menggunakan `JSON.stringify`
    - Gunakan key `"expenses"` dan `"incomes"` sesuai skema data model
    - _Persyaratan: 1.1, 3.5, 6.4_

- [x] 3. Implementasi layer komputasi keuangan
  - [x] 3.1 Implementasikan fungsi-fungsi kalkulasi di `js/app.js`
    - Tulis `calcTotalExpenses()`: kembalikan jumlah semua `expense.amount` menggunakan `reduce`
    - Tulis `calcTotalIncomes()`: kembalikan jumlah semua `income.amount` menggunakan `reduce`
    - Tulis `calcBalance()`: kembalikan `calcTotalIncomes() - calcTotalExpenses()`
    - Tulis `calcCategoryTotals()`: kembalikan objek `{ Food: n, Transport: n, ... }` dengan menjumlahkan amount per kategori
    - Tulis `calcMonthlySummary()`: kelompokkan expenses dan incomes berdasarkan `"YYYY-MM"`, hitung totalIncome, totalExpense, balance per bulan, kembalikan array diurutkan dari bulan terbaru ke terlama
    - _Persyaratan: 2.2, 5.1, 8.2, 8.3_

  - [x] 3.2 Implementasikan fungsi `formatRupiah(amount)` di `js/app.js`
    - Konversi angka integer ke string dengan format: awalan `"Rp"`, pemisah ribuan titik `"."`, tanpa desimal
    - Contoh: `25000` → `"Rp25.000"`, `1500000` → `"Rp1.500.000"`
    - _Persyaratan: 2.3, 4.2, 7.2, 8.4_

- [x] 4. Implementasi Summary Section
  - [x] 4.1 Tulis fungsi `renderSummary()` di `js/app.js`
    - Perbarui elemen DOM untuk Balance, Total Income, dan Total Expenses menggunakan nilai dari `calcBalance()`, `calcTotalIncomes()`, `calcTotalExpenses()`
    - Format setiap nilai menggunakan `formatRupiah()`
    - Tambahkan class CSS warna merah pada elemen Balance jika nilai `calcBalance()` negatif; hapus class jika positif
    - _Persyaratan: 2.1, 2.2, 2.3, 2.4_

- [x] 5. Implementasi validasi dan Expense Form
  - [x] 5.1 Implementasikan fungsi `validateExpense(name, amount, category, date)` di `js/app.js`
    - Periksa setiap field: `name` tidak boleh kosong, `amount` harus > 0, `category` harus salah satu dari `CATEGORIES`, `date` tidak boleh kosong
    - Kembalikan objek `{ valid: boolean, errors: string[] }` di mana `errors` berisi pesan untuk setiap field yang tidak valid
    - _Persyaratan: 3.3, 3.4_

  - [x] 5.2 Implementasikan fungsi `addExpense(name, amount, category, date)` dan handler `handleExpenseSubmit(e)` di `js/app.js`
    - Di `addExpense`: buat objek Expense baru dengan `id` unik (timestamp-based), push ke array `expenses`, panggil `saveToStorage()`
    - Di `handleExpenseSubmit`: panggil `event.preventDefault()`, baca nilai form, panggil `validateExpense()`
    - Jika validasi gagal: tampilkan pesan error merah di bawah form, jangan lanjutkan
    - Jika validasi lolos: panggil `addExpense()`, kosongkan semua field form, hapus pesan error, panggil `renderAll()`
    - Daftarkan `handleExpenseSubmit` pada event `submit` Expense Form
    - _Persyaratan: 3.1, 3.3, 3.4, 3.5, 3.6, 3.7_

- [x] 6. Implementasi Expense Table dengan sort dan delete
  - [x] 6.1 Tulis fungsi `renderExpenseTable(sortOrder)` di `js/app.js`
    - Buat salinan array `expenses` dan urutkan berdasarkan `sortOrder`: `"amount-desc"` (tertinggi), `"amount-asc"` (terendah), `"category"` (alfabetis)
    - Render ulang `<tbody>` tabel pengeluaran: setiap baris berisi Name, Amount (format Rupiah), Category, Date, tombol Delete
    - Pasang event listener pada setiap tombol Delete untuk memanggil `handleExpenseDelete(id)`
    - Jika `expenses` kosong, tampilkan satu baris dengan teks "Belum ada data pengeluaran"
    - _Persyaratan: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 6.2 Implementasikan `deleteExpense(id)`, `handleExpenseDelete(id)`, dan `handleSortChange(e)` di `js/app.js`
    - Di `deleteExpense(id)`: filter array `expenses` untuk menghapus entri dengan id yang cocok, panggil `saveToStorage()`
    - Di `handleExpenseDelete(id)`: panggil `deleteExpense(id)`, panggil `renderAll()`
    - Di `handleSortChange(e)`: baca nilai dropdown, panggil `renderExpenseTable(e.target.value)`
    - Daftarkan `handleSortChange` pada event `change` dropdown Sort By
    - _Persyaratan: 4.6_

- [x] 7. Implementasi Pie Chart
  - [x] 7.1 Tulis fungsi `renderPieChart()` di `js/app.js`
    - Jika `expenses` kosong: sembunyikan canvas chart, tampilkan teks "No data yet" di dalam `#pie-chart-container`
    - Jika `expenses` tidak kosong: tampilkan canvas, buat atau perbarui instance `Chart` menggunakan data dari `calcCategoryTotals()` dan warna dari `CATEGORY_COLORS`
    - Konfigurasikan chart dengan tipe `"pie"`, tampilkan legend dengan nama kategori dan warna
    - Gunakan variabel modul untuk menyimpan referensi instance chart agar bisa di-destroy dan dibuat ulang saat data berubah
    - Tangani error jika Chart.js tidak tersedia (CDN gagal): tampilkan teks "Chart.js tidak tersedia" tanpa menghentikan eksekusi aplikasi
    - _Persyaratan: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 8. Implementasi validasi dan Income Form
  - [x] 8.1 Implementasikan fungsi `validateIncome(source, amount, date)` di `js/app.js`
    - Periksa setiap field: `source` tidak boleh kosong, `amount` harus > 0, `date` tidak boleh kosong
    - Kembalikan objek `{ valid: boolean, errors: string[] }` di mana `errors` berisi pesan untuk setiap field yang tidak valid
    - _Persyaratan: 6.2, 6.3_

  - [x] 8.2 Implementasikan fungsi `addIncome(source, amount, date)` dan handler `handleIncomeSubmit(e)` di `js/app.js`
    - Di `addIncome`: buat objek Income baru dengan `id` unik (timestamp-based), push ke array `incomes`, panggil `saveToStorage()`
    - Di `handleIncomeSubmit`: panggil `event.preventDefault()`, baca nilai form, panggil `validateIncome()`
    - Jika validasi gagal: tampilkan pesan error merah di bawah form, jangan lanjutkan
    - Jika validasi lolos: panggil `addIncome()`, kosongkan semua field form, hapus pesan error, panggil `renderAll()`
    - Daftarkan `handleIncomeSubmit` pada event `submit` Income Form
    - _Persyaratan: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 9. Implementasi Income Table dengan delete
  - [x] 9.1 Tulis fungsi `renderIncomeTable()` di `js/app.js`
    - Render ulang `<tbody>` tabel pemasukan: setiap baris berisi Source, Amount (format Rupiah), Date, tombol Delete
    - Pasang event listener pada setiap tombol Delete untuk memanggil `handleIncomeDelete(id)`
    - Jika `incomes` kosong, tampilkan satu baris dengan teks "Belum ada data pemasukan"
    - _Persyaratan: 7.1, 7.2_

  - [x] 9.2 Implementasikan `deleteIncome(id)` dan `handleIncomeDelete(id)` di `js/app.js`
    - Di `deleteIncome(id)`: filter array `incomes` untuk menghapus entri dengan id yang cocok, panggil `saveToStorage()`
    - Di `handleIncomeDelete(id)`: panggil `deleteIncome(id)`, panggil `renderAll()`
    - _Persyaratan: 7.3_

- [x] 10. Implementasi Monthly Summary Table
  - [x] 10.1 Tulis fungsi `renderMonthlySummary()` di `js/app.js`
    - Panggil `calcMonthlySummary()` untuk mendapatkan data ringkasan per bulan
    - Render ulang `<tbody>` tabel Monthly Summary: setiap baris berisi Month (format "Nama Bulan YYYY"), Total Income, Total Expenses, Balance — semua nilai moneter diformat dengan `formatRupiah()`
    - Jika hasil `calcMonthlySummary()` kosong, tampilkan satu baris dengan teks "Belum ada data"
    - _Persyaratan: 8.1, 8.2, 8.3, 8.4_

- [x] 11. Perakitan fungsi `renderAll()` dan inisialisasi aplikasi
  - [x] 11.1 Tulis fungsi `renderAll()` dan logika inisialisasi di `js/app.js`
    - Tulis fungsi `renderAll()` yang memanggil secara berurutan: `renderSummary()`, `renderExpenseTable()`, `renderIncomeTable()`, `renderPieChart()`, `renderMonthlySummary()`
    - Tulis blok inisialisasi yang dieksekusi saat DOM siap (`DOMContentLoaded`): panggil `loadFromStorage()` lalu `renderAll()`
    - Pastikan semua event listener (form submit, delete, sort) sudah terdaftar di blok inisialisasi
    - _Persyaratan: 1.1, 1.2, 2.5, 4.6, 7.3, 8.5_

  - [x] 11.2 Checkpoint — Verifikasi fungsionalitas inti
    - Pastikan semua tes manual berikut berjalan dengan benar di browser: halaman terbuka tanpa error konsol, data tersimpan dan termuat dari Local Storage, menambah dan menghapus expense/income memperbarui semua bagian UI secara otomatis, pie chart muncul saat ada data dan menampilkan "No data yet" saat kosong.
    - Tanyakan kepada pengguna jika ada pertanyaan sebelum melanjutkan.

- [x] 12. Implementasi layout responsif di `css/style.css`
  - Tambahkan media query `@media (max-width: 767px)`: set `#expense-section` ke `display: block` agar tabel dan chart ditampilkan satu kolom
  - Tambahkan media query `@media (min-width: 768px)`: set `#expense-section` ke `display: flex; gap: 1rem; align-items: flex-start`, `#expense-table-container` ke `flex: 1`, `#pie-chart-container` ke `flex: 0 0 320px`
  - Tambahkan class `.table-wrapper` dengan `max-height: 300px; overflow-y: auto; border: 1px solid #cccccc` agar tabel dapat di-scroll secara vertikal
  - _Persyaratan: 9.1, 9.2, 4.3_

- [x] 13. Implementasi styling final di `css/style.css`
  - Terapkan properti global: `font-family: system-ui, sans-serif`, `background: #ffffff`
  - Beri style pada `<header>`: `background-color: #2e7d32`, warna teks putih
  - Beri style pada tombol primary (Add): `background-color: #2e7d32`, teks putih
  - Beri style pada tombol Delete: `background-color: #c0392b`, teks putih
  - Beri style pada elemen Balance negatif: `color: #c0392b`
  - Gunakan `border: 1px solid #cccccc` pada tabel, form, dan kontainer
  - Pastikan tidak ada `border-radius`, `box-shadow`, `gradient`, atau animasi CSS di seluruh stylesheet
  - _Persyaratan: 9.4, 2.4_

- [x] 14. Checkpoint akhir — Verifikasi keseluruhan aplikasi
  - Pastikan semua tes manual berikut lulus: tampilan responsif berfungsi di lebar < 768px dan ≥ 768px, format Rupiah tampil benar di semua tabel dan summary, persistensi data berjalan setelah menutup dan membuka kembali tab browser, tidak ada `border-radius`/`box-shadow`/`gradient`/animasi di UI, Chart.js dimuat via CDN dengan path relatif tanpa "/".
  - Tanyakan kepada pengguna jika ada pertanyaan sebelum menyelesaikan implementasi.

## Notes

- Tugas bertanda `*` bersifat opsional dan dapat dilewati untuk pengembangan MVP yang lebih cepat
- Setiap tugas mereferensikan persyaratan spesifik untuk keterlacakan
- Checkpoint memastikan validasi inkremental sebelum melanjutkan ke tahap berikutnya
- Tidak ada setup testing, `package.json`, `node_modules`, atau `tests/` — aplikasi diuji langsung di browser
- Struktur file yang dihasilkan hanya tiga: `index.html`, `css/style.css`, `js/app.js`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3"] },
    { "id": 3, "tasks": ["3.1", "3.2"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["5.1", "5.2"] },
    { "id": 6, "tasks": ["6.1", "6.2"] },
    { "id": 7, "tasks": ["7.1"] },
    { "id": 8, "tasks": ["8.1", "8.2"] },
    { "id": 9, "tasks": ["9.1", "9.2"] },
    { "id": 10, "tasks": ["10.1"] },
    { "id": 11, "tasks": ["11.1"] },
    { "id": 12, "tasks": ["11.2"] },
    { "id": 13, "tasks": ["12"] },
    { "id": 14, "tasks": ["13"] },
    { "id": 15, "tasks": ["14"] }
  ]
}
```
