# Pre-Interview – Admin Pembelian Toko

Project admin proses pembelian produk di toko

Teknologi utama:
- Backend: Node.js, Express.js, EJS
- Database: SQLite (file lokal)
- UI: Tailwind CSS (via CDN) dengan gaya komponen ala shadcn UI
- Notifikasi & konfirmasi: SweetAlert2

---

## Persyaratan

- Node.js v18+ (disarankan)
- npm

---

## Instalasi

```bash
# Clone repository
git clone <repository-url>
cd pre-interview

# Install dependencies backend & frontend
npm install
```

---

## Cara Menjalankan

### 1. Jalankan Admin Backend (Express + EJS)

```bash
npm run server
```

Lalu buka di browser:

- `http://localhost:3000/admin`

Halaman ini adalah “admin page” untuk:
- Melihat daftar produk dan stok
- Input pembelian
- Membatalkan pembelian (cancel) oleh admin toko

### 2. (Opsional) Jalankan Frontend React (Vite)

Project ini juga berisi template React + Vite di folder `src/`, tapi untuk
kebutuhan tugas admin pembelian, yang dipakai hanya backend Express di folder
`server/`.

Jika ingin menjalankan React dev server:

```bash
npm run dev
```

---

## Struktur Project (Ringkas)

```text
.
├── server/
│   ├── app.js                # Entry point Express + EJS
│   ├── db.js                 # Koneksi & inisialisasi SQLite
│   ├── routes/
│   │   └── admin.js          # Router admin (pembelian & cancel)
│   ├── views/
│   │   └── admin/
│   │       └── index.ejs     # Halaman admin (Tailwind + shadcn style)
│   └── public/               # Asset statis (jika diperlukan)
│
├── src/                      # Template React (tidak wajib dipakai untuk tugas ini)
├── package.json
└── README.md
```

---

## Fitur Utama Admin Pembelian

- Database produk (otomatis seed 10 produk saat pertama kali jalan).
- Database stok produk (tiap produk punya stok tersendiri).
- Database pembelian:
  - Menyimpan produk yang dibeli, jumlah, total harga, status.
- Input pembelian:
  - Pilih produk dari dropdown.
  - Masukkan jumlah pembelian.
  - Validasi stok (tidak bisa beli lebih dari stok tersedia).
  - Stok akan berkurang jika pembelian disimpan.
- Cancel pembelian:
  - Hanya bisa untuk pembelian dengan status `CONFIRMED`.
  - Saat dibatalkan, status menjadi `CANCELLED` dan stok produk dikembalikan.
  - Ada konfirmasi dialog dengan SweetAlert2 sebelum benar-benar membatalkan.
- UI:
  - Layout admin sederhana dan modern dengan Tailwind.
  - Komponen-komponen (card, table, button, badge) mengikuti gaya shadcn UI.
  - Notifikasi sukses/error menggunakan SweetAlert2 pop-up.

---

## Catatan

Untuk keperluan demo/interview, kamu cukup:
- Jalankan `npm run server`
- Tunjukkan alur:
  - Produk dan stok awal
  - Input pembelian baru
  - Lihat stok berkurang
  - Cancel pembelian
  - Lihat stok kembali bertambah
