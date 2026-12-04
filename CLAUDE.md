# CLAUDE.md: Website StarryAnn

## Pemilik
StarryAnn adalah artist, bukan programmer. Jelaskan setiap langkah dengan bahasa sehari-hari, pakai analogi untuk istilah teknis, dan tanya dulu kalau ada pilihan (beri 2 sampai 3 opsi dengan untung ruginya, sarankan satu). Kerjakan satu tahap sekali jalan: selesaikan, tunjukkan pratinjau, tunggu persetujuan, baru lanjut. Skill yang dipakai: bangun-website-code (paket-belajar-s7).

## Brand
- Niche: ilustrasi anime berlatar penuh, eye banner VTuber/streamer, model Live2D, model Chibi Live2D. Model bisnis: komisi.
- Positioning: "Where starlight meets painted emotions."
- Bahasa publik: Inggris, pasar global. Teks untuk artist: Indonesia.
- Tindakan utama: membuka https://ko-fi.com/starryann.
- Gaya "Pixel Blizzard": latar #070d2b, panel #0f1d4d / #0a1335, biru es #6fe3ff, putih salju #e9f6ff, teks #c9defa / #9fb8e0, kuning bintang (tombol) #ffd86b, bayangan biru #1b3a8a. Huruf judul Press Start 2P, huruf isi Outfit (Google Fonts). Garis tebal 3 sampai 4 px, bayangan kotak tanpa blur, langit berbintang. Tanpa lapisan salju bergerak.

## Teknologi dan susunan folder
- HTML, CSS, dan sedikit JavaScript biasa. Tanpa alat build. Tingkat web: statis.
- `site/` = yang tayang. `bahan/` = karya asli, tidak ikut tayang dan tidak masuk git. `alat/` = skrip PowerShell bantu.
- Python, Node, dan Git belum terpasang di laptop ini (per 4 Desember 2026). Karena itu:
  - Pratinjau: `powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1` (http://localhost:8000/, alamat tanpa `.html` sudah bekerja). Jalankan di latar belakang.
  - Gambar: `alat\siapkan-gambar.ps1` (System.Drawing). Hasilnya JPG karena WebP belum bisa dibuat tanpa alat tambahan; dibahas di Tahap 6.
  - `cek-seo.py` dari skill belum bisa dijalankan sampai Python dipasang.
- Menu, footer, dan status komisi disimpan di `alat/bagian/`. Setelah mengubahnya, jalankan `alat\rakit-halaman.ps1` (menyalin ke semua halaman dan memberi `aria-current`). Jangan memuat menu lewat JavaScript.
- Link antarhalaman tanpa `.html` (`/commission-prices`, beranda `/`). Aset ditulis relatif (`blizzard.css`, `gallery/...`) supaya halaman tetap bergaya saat dibuka dengan klik dua kali; `404.html` memakai alamat absolut.
- Setiap `img` punya `width`, `height`, dan `alt`. Karya tetap tag `img` di HTML.

## Aturan isi
- Jangan mengarang fakta: harga, ToS, FAQ, lama pengerjaan, rincian layanan, ulasan, cerita, dan klaim hanya dari artist. Yang belum ada memakai kotak `.loading-slot` (LOADING… / NO SAMPLE YET) atau `.review-slot` (SLOT EMPTY).
- Ulasan hanya dari klien asli dengan izin.
- Hanya karya StarryAnn sendiri, tanpa AI generatif.
- Jangan menyimpan password, token, atau kunci API di file mana pun. Login dan pembayaran dikerjakan artist.
- Jangan push ke GitHub atau mengunggah ke hosting tanpa persetujuan artist di tahap itu.

## Aturan tiga file pegangan
Setiap selesai mengubah kode, perbarui `README.md`, `CLAUDE.md`, dan `BLUEPRINT.md` lalu commit. Sebelum sesi ditutup, atau saat pengguna bilang selesai, catat semua keputusan dan perubahan hari ini ke tiga file itu lalu commit, walaupun belum ada kode yang berubah. Kalau git belum terpasang di laptop, lewati git dan catat di README.md, jangan berhenti karena itu. Di awal sesi, baca `CLAUDE.md` dan `BLUEPRINT.md` dulu.
