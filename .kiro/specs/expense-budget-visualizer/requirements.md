# Requirements Document

## Introduction

Fitur **Expense & Budget Visualizer** adalah aplikasi web satu halaman yang memungkinkan pengguna mencatat pengeluaran dan pemasukan harian, memvisualisasikan pengeluaran per kategori melalui pie chart, serta memantau ringkasan keuangan bulanan. Aplikasi berjalan sepenuhnya di sisi klien tanpa backend, menggunakan HTML, CSS, dan Vanilla JavaScript, dengan data yang disimpan di Local Storage browser. Tidak ada login, sidebar, atau halaman lain.

## Glossary

- **App**: Aplikasi web satu halaman Expense & Budget Visualizer.
- **Expense**: Catatan pengeluaran dengan nama item, jumlah, kategori, dan tanggal.
- **Income**: Catatan pemasukan dengan sumber, jumlah, dan tanggal.
- **Category**: Kategori pengeluaran yang tersedia: Food, Transport, Fun, Education, Health, Housing.
- **Balance**: Selisih antara total pemasukan dan total pengeluaran (Total Income - Total Expenses).
- **Summary_Section**: Bagian ringkasan yang menampilkan Balance, Total Income, dan Total Expenses.
- **Expense_Table**: Tabel yang menampilkan daftar seluruh pengeluaran yang tercatat.
- **Income_Table**: Tabel yang menampilkan daftar seluruh pemasukan yang tercatat.
- **Monthly_Summary_Table**: Tabel yang merangkum total pemasukan, total pengeluaran, dan balance per bulan.
- **Pie_Chart**: Visualisasi pengeluaran berdasarkan kategori menggunakan library Chart.js.
- **Local_Storage**: Penyimpanan data sisi klien bawaan browser.
- **Expense_Form**: Formulir untuk menambahkan catatan pengeluaran baru.
- **Income_Form**: Formulir untuk menambahkan catatan pemasukan baru.
- **Validator**: Komponen logika yang memvalidasi input sebelum data disimpan.

---

## Requirements

### Persyaratan 1: Memuat Data dari Local Storage saat Halaman Dibuka

**User Story:** Sebagai pengguna, saya ingin semua data yang sebelumnya tersimpan langsung tampil saat membuka halaman, sehingga catatan keuangan saya tidak hilang setelah menutup browser.

#### Kriteria Penerimaan

1. WHEN halaman dibuka, THE App SHALL memuat seluruh data Expense dan Income dari Local_Storage.
2. WHEN Local_Storage tidak memiliki data, THE App SHALL menginisialisasi daftar Expense dan Income sebagai koleksi kosong dan menampilkan angka nol pada Summary_Section.
3. IF Local_Storage mengandung data yang tidak dapat diurai (corrupt), THEN THE App SHALL mengabaikan data tersebut dan menginisialisasi daftar Expense dan Income sebagai koleksi kosong tanpa menampilkan pesan error kepada pengguna.

---

### Persyaratan 2: Menampilkan Ringkasan Keuangan (Summary Section)

**User Story:** Sebagai pengguna, saya ingin melihat ringkasan Balance, Total Income, dan Total Expenses di bagian atas halaman, sehingga saya dapat memantau kondisi keuangan saya sekilas.

#### Kriteria Penerimaan

1. THE Summary_Section SHALL menampilkan Balance, Total Income, dan Total Expenses.
2. THE App SHALL menghitung Balance sebagai Total Income dikurangi Total Expenses.
3. THE App SHALL memformat setiap nilai moneter dalam format Rupiah dengan titik sebagai pemisah ribuan (contoh: Rp25.000).
4. WHEN Balance bernilai negatif, THE Summary_Section SHALL menampilkan nilai Balance dengan warna merah.
5. WHEN data Expense atau Income ditambahkan atau dihapus, THE Summary_Section SHALL memperbarui Balance, Total Income, dan Total Expenses secara otomatis.

---

### Persyaratan 3: Menambahkan Pengeluaran (Expense Form)

**User Story:** Sebagai pengguna, saya ingin mengisi formulir untuk mencatat pengeluaran baru dengan nama item, jumlah, kategori, dan tanggal, sehingga setiap pengeluaran saya terdokumentasi.

#### Kriteria Penerimaan

1. THE Expense_Form SHALL menyediakan field input: Item Name (teks), Amount (angka), Category (dropdown), dan Date (tanggal).
2. THE Expense_Form Category dropdown SHALL menyediakan pilihan: Food, Transport, Fun, Education, Health, dan Housing.
3. WHEN pengguna mengirimkan Expense_Form, THE Validator SHALL memeriksa bahwa seluruh field terisi dan Amount bernilai lebih dari nol.
4. IF pengguna mengirimkan Expense_Form dengan field yang kosong atau Amount bernilai nol atau kurang, THEN THE Validator SHALL menampilkan pesan error yang menjelaskan field mana yang tidak valid.
5. WHEN Expense_Form lolos validasi, THE App SHALL menyimpan data Expense ke Local_Storage dan menambahkan entri ke Expense_Table.
6. WHEN Expense_Form lolos validasi, THE App SHALL mengosongkan seluruh field formulir setelah data berhasil disimpan.
7. THE Expense_Form SHALL mencegah perilaku submit bawaan browser menggunakan event.preventDefault().

---

### Persyaratan 4: Menampilkan dan Mengelola Tabel Pengeluaran (Expense Table)

**User Story:** Sebagai pengguna, saya ingin melihat semua pengeluaran dalam tabel yang bisa di-scroll dan mengurutkan serta menghapus entri, sehingga saya dapat mengelola catatan pengeluaran dengan mudah.

#### Kriteria Penerimaan

1. THE Expense_Table SHALL menampilkan kolom: Name, Amount, Category, Date, dan tombol Delete untuk setiap entri.
2. THE App SHALL memformat nilai Amount pada Expense_Table dalam format Rupiah (contoh: Rp25.000).
3. THE Expense_Table SHALL dapat di-scroll secara vertikal ketika jumlah entri melebihi area tampilan yang tersedia.
4. THE Expense_Table SHALL menyediakan dropdown "Sort by" dengan pilihan: "Amount (highest first)", "Amount (lowest first)", dan "Category".
5. WHEN pengguna memilih opsi urutan pada dropdown "Sort by", THE Expense_Table SHALL menampilkan ulang seluruh entri sesuai opsi yang dipilih.
6. WHEN pengguna menekan tombol Delete pada suatu entri, THE App SHALL menghapus entri Expense tersebut dari Local_Storage dan memperbarui Expense_Table, Summary_Section, Pie_Chart, dan Monthly_Summary_Table secara otomatis.

---

### Persyaratan 5: Menampilkan Pie Chart Pengeluaran per Kategori

**User Story:** Sebagai pengguna, saya ingin melihat pie chart yang memvisualisasikan proporsi pengeluaran per kategori, sehingga saya dapat memahami pola pengeluaran saya secara visual.

#### Kriteria Penerimaan

1. THE Pie_Chart SHALL menampilkan proporsi pengeluaran berdasarkan Category menggunakan library Chart.js yang dimuat dari CDN.
2. THE Pie_Chart SHALL memberikan warna berbeda untuk setiap Category.
3. THE Pie_Chart SHALL menampilkan legend yang memuat nama setiap Category beserta warna yang sesuai.
4. WHEN data Expense ditambahkan atau dihapus, THE Pie_Chart SHALL memperbarui tampilan secara otomatis.
5. WHEN tidak ada data Expense yang tersimpan, THE Pie_Chart SHALL menampilkan teks "No data yet" sebagai pengganti grafik.

---

### Persyaratan 6: Menambahkan Pemasukan (Income Form)

**User Story:** Sebagai pengguna, saya ingin mengisi formulir untuk mencatat pemasukan baru dengan sumber, jumlah, dan tanggal, sehingga seluruh pemasukan saya terdokumentasi.

#### Kriteria Penerimaan

1. THE Income_Form SHALL menyediakan field input: Source (teks), Amount (angka), dan Date (tanggal).
2. WHEN pengguna mengirimkan Income_Form, THE Validator SHALL memeriksa bahwa seluruh field terisi dan Amount bernilai lebih dari nol.
3. IF pengguna mengirimkan Income_Form dengan field yang kosong atau Amount bernilai nol atau kurang, THEN THE Validator SHALL menampilkan pesan error yang menjelaskan field mana yang tidak valid.
4. WHEN Income_Form lolos validasi, THE App SHALL menyimpan data Income ke Local_Storage dan menambahkan entri ke Income_Table.
5. WHEN Income_Form lolos validasi, THE App SHALL mengosongkan seluruh field formulir setelah data berhasil disimpan.
6. THE Income_Form SHALL mencegah perilaku submit bawaan browser menggunakan event.preventDefault().

---

### Persyaratan 7: Menampilkan dan Mengelola Tabel Pemasukan (Income Table)

**User Story:** Sebagai pengguna, saya ingin melihat semua pemasukan dalam tabel dan menghapus entri yang salah, sehingga catatan pemasukan saya tetap akurat.

#### Kriteria Penerimaan

1. THE Income_Table SHALL menampilkan kolom: Source, Amount, Date, dan tombol Delete untuk setiap entri.
2. THE App SHALL memformat nilai Amount pada Income_Table dalam format Rupiah (contoh: Rp25.000).
3. WHEN pengguna menekan tombol Delete pada suatu entri, THE App SHALL menghapus entri Income tersebut dari Local_Storage dan memperbarui Income_Table, Summary_Section, dan Monthly_Summary_Table secara otomatis.

---

### Persyaratan 8: Menampilkan Ringkasan Bulanan (Monthly Summary Table)

**User Story:** Sebagai pengguna, saya ingin melihat tabel ringkasan per bulan yang menampilkan total pemasukan, total pengeluaran, dan balance setiap bulan, sehingga saya dapat melacak tren keuangan bulanan saya.

#### Kriteria Penerimaan

1. THE Monthly_Summary_Table SHALL menampilkan kolom: Month, Total Income, Total Expenses, dan Balance.
2. THE App SHALL mengelompokkan seluruh data Expense dan Income berdasarkan tahun dan bulan untuk menghasilkan setiap baris pada Monthly_Summary_Table.
3. THE Monthly_Summary_Table SHALL menampilkan bulan terbaru di baris paling atas.
4. THE App SHALL memformat seluruh nilai moneter pada Monthly_Summary_Table dalam format Rupiah (contoh: Rp25.000).
5. WHEN data Expense atau Income ditambahkan atau dihapus, THE Monthly_Summary_Table SHALL memperbarui seluruh isinya secara otomatis.

---

### Persyaratan 9: Tata Letak dan Responsivitas

**User Story:** Sebagai pengguna, saya ingin antarmuka yang responsif dan dapat digunakan dengan nyaman di perangkat mobile maupun layar lebar, sehingga saya bisa mencatat keuangan dari perangkat apa pun.

#### Kriteria Penerimaan

1. THE App SHALL menampilkan seluruh konten dalam satu kolom pada layar dengan lebar kurang dari 768px.
2. THE App SHALL menampilkan Expense_Table dan Pie_Chart berdampingan secara horizontal pada layar dengan lebar 768px atau lebih.
3. THE App SHALL memuat Chart.js menggunakan path CDN relatif tanpa awalan "/" agar kompatibel dengan GitHub Pages.
4. THE App SHALL berjalan dengan benar pada browser Chrome, Firefox, Edge, dan Safari versi terkini.

---

### Persyaratan 10: Struktur File dan Batasan Teknis

**User Story:** Sebagai pengembang, saya ingin proyek memiliki struktur file yang jelas dan minimal tanpa alat build atau dependensi eksternal, sehingga proyek mudah dipelihara dan langsung dapat dijalankan di browser.

#### Kriteria Penerimaan

1. THE App SHALL terdiri dari tepat tiga file sumber: `index.html`, `css/style.css`, dan `js/app.js`.
2. THE App SHALL memuat Chart.js dari CDN di dalam `index.html` tanpa mengunduh atau menyertakan file library secara lokal.
3. THE `js/app.js` SHALL mengandung seluruh logika aplikasi tanpa dibagi menjadi beberapa file JavaScript.
4. THE `css/style.css` SHALL mengandung seluruh aturan gaya aplikasi dalam satu file tanpa preprocessor CSS.
5. THE App SHALL tidak memerlukan server, build tool, package manager, atau proses kompilasi untuk berjalan.
