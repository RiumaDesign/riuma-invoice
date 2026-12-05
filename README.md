# Riuma Invoice — Generator Invoice Sederhana & Cepat

> **Konsep Utama:** Pengguna tidak perlu memahami akuntansi. Cukup masukkan data transaksi → invoice langsung jadi → PDF siap dikirim atau dibagikan via WhatsApp.

---

## 🌟 Fitur Inti yang Sudah Diimplementasikan

### 1. **Dashboard Ringkasan (Real-Time)**
- **KPI Metrik:**
  - Total Nilai Invoice & Jumlah Dokumen
  - Total Terbayar (*Paid*)
  - Total Belum Lunas (*Unpaid*)
  - Total Jatuh Tempo (*Overdue*)
- **Daftar Invoice Terbaru:** Tabel interaktif dengan pencarian instan, filter status, pengubah status cepat (Draft ➔ Sent ➔ Paid ➔ Overdue), cetak langsung, dan share WhatsApp.
- **Konfeti Perayaan:** Animasi mikro menyenangkan saat invoice ditandai **LUNAS (PAID)**.

### 2. **Invoice Builder (Split-Screen Editor & Real-Time Live Preview)**
- **Panel Kiri (Form Editor):**
  - **Info Dokumen:** Nomor invoice otomatis (`INV-2026-001`, `INV-2026-002`, dst.), Tanggal Terbit, Tanggal Jatuh Tempo (otomatis +14 hari), Status Dokumen.
  - **Data Pelanggan:** Pilihan cepat dari pelanggan tersimpan (autofill) atau ketik manual (langsung tersimpan otomatis). Nama, U.p / Kontak, WhatsApp, Email, dan Alamat.
  - **Rincian Produk & Jasa:** Tambah baris item dinamis tak terbatas, nama, deskripsi, Qty, harga satuan, dan diskon per item (bisa `%` atau nominal `Rp`).
  - **Pajak & Catatan:** Preset pajak cepat (0% Bebas Pajak, 11% PPN, atau tarif kustom), instruksi rekening pembayaran.
  - **Perhitungan Otomatis:** Subtotal, Diskon, Pajak PPN, dan Grand Total terhitung instan dalam format Rupiah (`id-ID`).
- **Panel Kanan (Live Preview Interaktif):**
  - Render kanvas kertas A4 real-time saat pengguna mengetik.
  - Kontrol Zoom (Fit, +, -).
  - Pilihan Desain Template: **Modern**, **Minimal**, dan **Profesional**.

### 3. **QR Code & Pembayaran Terintegrasi**
- Generator **QR Code dinamis** otomatis per invoice yang memuat data tagihan dan nomor rekening.
- Dukungan unggah gambar **QRIS resmi** bisnis di menu Pengaturan yang langsung disematkan pada lembar invoice.
- Informasi rekening bank (BCA, Mandiri, BRI, SeaBank, dll.) lengkap dengan nomor rekening dan nama pemilik rekening.

### 4. **Tiga Pilihan Template Invoice**
1. **Modern Accent:** Header elegan dengan badge status kontras, pembatas gradient halus, dan kartu QRIS modern.
2. **Minimalist Swiss:** Tipografi monokrom bersih, whitespace lega, hairline divider tipis, sangat rapi dan ramah tinta cetak.
3. **Professional Corporate:** Banner navy formal eksekutif, tabel bergaris terstruktur, kotak data pengirim & penerima 3 kolom, serta area materai/tanda tangan resmi.

### 5. **Export & Distribusi Mudah**
- **Cetak / Simpan PDF:** Styling `@media print` terisolasi menghasilkan dokumen PDF A4 tanpa sidebar, tombol, atau elemen UI aplikasi.
- **Share WhatsApp Otomatis:** Tombol WhatsApp langsung membuka chat dengan pesan terformat:
  > *"Halo Kak [Nama Pelanggan], berikut rincian invoice dari [Nama Bisnis]: No. Invoice: INV-2026-xxx, Jatuh Tempo: xx, Total: Rp xxx.xxx. Mohon lakukan pembayaran sebelum tanggal jatuh tempo. Terima kasih!"*

### 6. **Database Pelanggan & Pengaturan Bisnis**
- **Pelanggan:** Database kontak klien dengan tombol pintas *"Buat Invoice untuk Pelanggan Ini"*.
- **Pengaturan:** Profil identitas bisnis, logo bisnis (base64 instant preview), rekening tujuan, upload QRIS, preferensi jatuh tempo & pajak, serta fitur **Ekspor Cadangan JSON** & **Reset Data**.

---

## 🚀 Cara Menjalankan Aplikasi

Pastikan Node.js telah terpasang di sistem:

```bash
# Masuk ke direktori
cd riuma-invoice

# Pasang dependensi
npm install

# Jalankan dev server lokal
npm run dev
```

Buka peramban di: **`http://localhost:5173/`**

Untuk membuat bundel produksi (production build):
```bash
npm run build
```
Hasil build disimpan di direktori `dist/` dan siap di-deploy ke static hosting (Vercel, Netlify, GitHub Pages, Firebase Hosting, Cloudflare Pages).

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi MIT — lihat berkas [LICENSE](./LICENSE) untuk detail selengkapnya.
