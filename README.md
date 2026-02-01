# 💰 Dompetku - Personal Finance Tracker

[![Live Demo](https://img.shields.io/badge/demo-online-green.svg)](https://dompetku-puce.vercel.app)

> **Live Demo:** [https://dompetku-puce.vercel.app](https://dompetku-puce.vercel.app)

Dompetku adalah aplikasi pelacak keuangan modern yang dibangun dengan **Next.js 14**, **Supabase**, dan **Tailwind CSS**. Aplikasi ini memungkinkan pengguna untuk mencatat transaksi secara anonim maupun personal melalui integrasi Google OAuth.



## 🚀 Fitur Utama

-   **Google OAuth Integration**: Masuk dengan akun Google untuk menyimpan data secara pribadi.
-   **Anonymous Mode**: Tetap bisa mencatat transaksi tanpa harus login (data disimpan sebagai anonim).
-   **Data Visualization**: Grafik alokasi dana interaktif menggunakan **Recharts**.
-   **Export Reports**: Ekspor riwayat transaksi ke format **CSV** dan **PDF** (menggunakan jsPDF).
-   **Responsive Design**: Antarmuka modern yang dioptimalkan untuk perangkat mobile dan desktop.
-   **Real-time Auth**: Sinkronisasi status login/logout tanpa perlu refresh halaman.

## 🛠️ Tech Stack

-   **Framework**: Next.js 14 (App Router)
-   **Database & Auth**: Supabase
-   **Styling**: Tailwind CSS
-   **Icons**: Lucide React
-   **Charts**: Recharts
-   **PDF Engine**: jsPDF & jsPDF-AutoTable

## 📦 Jalankan Secara Lokal

1. Clone repositori ini:
   ```bash
   git clone [https://github.com/rendimusahikin27/dompetku.git](https://github.com/rendimusahikin27/dompetku.git)
Instal dependensi:

Bash
npm install
Buat file .env.local dan masukkan kredensial Supabase kamu:

Cuplikan kode
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
Jalankan server pengembangan:

Bash
npm run dev

📸 Preview

![Uploading Screenshot 2026-02-01 223004.png…]()


Dibuat dengan ❤️ untuk manajemen keuangan yang lebih baik.


---

### Tips Tambahan:
Nanti setelah aplikasi kamu terbit di Vercel, jangan lupa kembali ke file ini untuk menambahkan link **Live Demo** di bawah judul utama. Contoh:
`[Live Demo](https://dompetku-kamu.vercel.app)`

### Pesan Commit:
Mari kita tandai dokumentasi ini:

```bash
git add README.md
git commit -m "docs: menambahkan dokumentasi README yang lengkap"
git push origin main
