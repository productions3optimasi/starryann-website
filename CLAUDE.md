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
- Git 2.56 dan Python 3.13 terpasang lewat winget (4 Desember 2026). Node belum ada. Di sesi PowerShell lama, PATH mungkin belum memuat keduanya: Python ada di `C:\Users\HP\AppData\Local\Programs\Python\Python313\python.exe`, Git di `C:\Program Files\Git\cmd\git.exe`.
  - Pratinjau: `powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1` atau `python -I <folder skill>/references/pratinjau.py site` (http://localhost:8000/). Jalankan di latar belakang.
  - Gambar: `alat\siapkan-gambar.ps1` (System.Drawing) membuat JPG, lalu `python alat\buat-webp.py` membuat WebP dan membungkus `img` galeri dengan `<picture>` (aman dijalankan ulang). Pillow 13 terpasang di user site-packages (12 Des 2026), jadi skrip ini dijalankan tanpa `-I`. CSS `picture { display: contents; }` menjaga tata letak.
  - Domain (Tahap 8): `python alat\pasang-domain.py https://<domain>` mengisi canonical, og:url, og:image, twitter:image, sitemap.xml, robots.txt. Keputusan crawler AI menunggu Annie.
  - Cek SEO: `python -I <folder skill>/references/cek-seo.py site`. Per 8 Des 2026 yang tersisa hanya canonical, og:image, sitemap.xml, dan robots.txt, yang menunggu domain (Tahap 6/8) dan keputusan crawler AI, plus catatan header/footer "berbeda" yang berasal dari layar Arcade tanpa menu (disengaja).
  - Pratinjau di aplikasi Claude: konfigurasi `starryann` di `.claude/launch.json` menjalankan `alat\pratinjau.ps1`.
- GitHub (12 Des 2026): repository Private https://github.com/productions3optimasi/starryann-website (remote `origin`, cabang `main`). Identitas commit: productions3optimasi / alamat noreply GitHub (commit lama tetap atas nama StarryAnn / starryann@localhost). Login GitHub lewat Git Credential Manager, dikerjakan Annie. Setelah commit, kirim dengan `git push`; tetap minta izin Annie sebelum push.
- Menu, footer, tombol "Buy me chocolatte", dan status komisi disimpan di `alat/bagian/`. Setelah mengubahnya, jalankan `alat\rakit-halaman.ps1` (menyalin ke semua halaman dan memberi `aria-current`). Jangan memuat menu lewat JavaScript. Layar Arcade (`site/index.html`) sengaja tanpa header dan footer.
- Halaman: `/` = layar Arcade (`index.html`), `/play` = beranda, lalu `/anime-art-portfolio`, `/commission-prices`, `/commission-rules`, `/client-reviews`, `/about-starryann`. Logo menuju `/play`.
- JavaScript di `site/js/`: `arcade.js` (semua halaman), `calculator.js` (halaman komisi; semua harga dan pengaturan promo ada di bagian atas file ini), `ulasan-data.js` + `ulasan.js` (ulasan), `reviews.js` (form ulasan; alamat Apps Script di baris `REVIEWS_ENDPOINT`).
- Ulasan klien: sumbernya `bahan/ulasan.json` (`date`, `text`, `tags`, `anonymized`; 13 ulasan, masuk 11 Des 2026). `alat
akit-ulasan.ps1` membungkus JSON itu apa adanya jadi `site/js/ulasan-data.js` (tanpa fetch, supaya jalan saat klik dua kali); `site/js/ulasan.js` menampilkannya di `/play` (nomor 1, 8, 10) dan `/client-reviews` dan menghitung ACHIEVEMENTS. Permintaan Annie 11 Des: link beranda "ALL REVIEWS" tanpa angka; papan ACHIEVEMENTS tanpa angka dan tanpa TOTAL REVIEWS, hanya tag yang muncul di minimal 10 ulasan (batas di `ulasan.js`). Teks ulasan tidak boleh diubah. Teks ulasan dimuat JavaScript, jadi kurang andal dibaca Google dibanding HTML (keputusan Annie 11 Des 2026).
- Form ulasan: kode Apps Script di `alat/apps-script-ulasan.gs`, dipasang Annie di Google Sheet "REVIEW STARRYANN" dan diterbitkan sebagai web app (11 Des 2026). Alamat `/exec`-nya sudah di `REVIEWS_ENDPOINT`; dicek: GET mengembalikan `[]` dan bisa diambil dari browser. Kiriman uji 11 Des berhasil; kode Apps Script diperbaiki (centang hanya di baris baru) dan perlu ditempel ulang Annie sebagai versi baru deployment yang sama. 12 Des: Annie menerbitkan ulang (alamat sama) dan mengecek uji TEST 6 sendiri, karena spreadsheet kini Restricted dan tidak bisa dibuka Claude; tab "Reviews" sudah dirapikan Claude sehingga ulasan masuk ke baris berikutnya. Jangan hapus tab itu: kode lama akan membuatnya ulang dengan kotak centang di seluruh kolom E sehingga ulasan jatuh di baris 1001.
- PayPal (15 Des 2026): `site/js/paypal.js`, Client ID di baris `PAYPAL_CLIENT_ID` (kosong = tombol PAY WITH PAYPAL tersembunyi). Client ID boleh di kode (publik); Secret PayPal tidak boleh disimpan di mana pun. `calculator.js` membagikan pesanan lewat `window.STARRYANN_ORDER` dan event `starryann:order`. Skrip PayPal baru dimuat saat tombol diklik. Pesanan dengan add-on "from" (quoteFirst) hanya lewat Ko-fi. Nominal masih bisa diakali karena tanpa server: Annie mencocokkan nominal di email PayPal. Uji lokal bisa memakai Client ID demo `test` sementara, lalu kembalikan ke kosong.
- Link layanan ke kalkulator memakai `/commission-prices#eye-banner` (bukan `?service=`), supaya lolos cek SEO.
- Skrip PowerShell di `alat/` disimpan sebagai UTF-8 dengan BOM, karena PowerShell 5.1 salah membaca huruf khusus (★, ·) tanpa BOM.
- Link antarhalaman tanpa `.html` (`/play`, `/commission-prices`, layar Arcade `/`). Aset ditulis relatif (`blizzard.css`, `gallery/...`) supaya halaman tetap bergaya saat dibuka dengan klik dua kali; `404.html` memakai alamat absolut.
- Setiap `img` punya `width`, `height`, dan `alt`. Karya tetap tag `img` di HTML.
- BLUEPRINT.md diganti dengan versi 4 dari `starryann-terbaru.zip` (11 Des 2026, atas permintaan Annie). Revisi 11 Des (VBridger Live2D $300 dan Chibi $100 sebagai centang, ukuran satu baris, galeri 3 per baris) tercatat di Catatan perubahan dan berlaku di kode walau bagian 4/5 blueprint belum memuatnya.
- Live2D: sumber di `bahan/live2d/` (salinan dari `PORTOFOLIO STARRYANN/NEW PORTOFOLIO`, folder itu tidak masuk git). Gambar web dibuat dengan `alat\siapkan-gambar.ps1 -Hanya live2d`. Kartu `data-kind="live2d"` 16:9: Portfolio STAGE 15 sampai 17, beranda STAGE 08 sampai 10. Video rigging (file asli 64 sampai 70 MB) dipasang lewat YouTube, lihat di bawah.
- BGM (di web bernama "✦ STARLIGHT TUNES", pilihan Annie 11 Des; jangan tulis "BGM" di tampilan): kode di akhir `site/js/arcade.js` (`BGM_FILE`, `BGM_CREDIT`), file di `site/audio/`. Kosong = tombol tidak muncul. Hanya musik buatan manusia dengan lisensi yang mengizinkan web komersial (keputusan Annie 11 Des, opsi A); simpan nama pembuat dan lisensinya di `BGM_CREDIT` dan README. Musik selalu mati saat halaman dibuka.
- Video rigging Live2D: lewat YouTube (keputusan Annie 11 Des), ditempel dengan `youtube-nocookie.com` dan baru dimuat saat diklik. Menunggu link.
- Animasi: sumber di `bahan/animasi/` (gambar diam Molly: `mollytherave-static.png` dari Annie) (salinan dari folder `ANIMASI`, tidak masuk git). FFmpeg 9.1 terpasang lewat winget (12 Des 2026) di `C:\Users\HP\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin` (PATH baru aktif di sesi baru). Resep: `-an -vf scale=1280:-2,format=yuv420p -c:v libx264 -preset slow -crf 26 -movflags +faststart` (Shybocchi crf 28). Hasil `site/gallery/<nama>-animated.mp4`; tombol kartu diberi `data-video` dan `<span class="anim-badge">ANIMATED</span>`, lightbox di `arcade.js` memutarnya (mati untuk prefers-reduced-motion).
- Ilustrasi baru dari Annie: sumber di `bahan/ilustrasi/` (12 Des: WitchHazelHyena, MollyTheRave musim gugur). Portfolio kini 9 ilustrasi (STAGE 01 sampai 09), 5 eye banner (10 sampai 14), 3 Live2D (15 sampai 17). Usahakan jumlah tiap jenis kelipatan 3 supaya baris rapi.
- Galeri: kartu seragam 3 per baris (`.stage-grid`), ilustrasi 16:9, eye banner 3:1 (diatur lewat `data-kind`). Kelas `tall`/`wide` tidak dipakai lagi, kecuali `wide empty` untuk kotak LIVE2D kosong. Urutkan ilustrasi dulu, lalu eye banner, supaya tiap baris rapi.
- Panah `.tri` (bukan simbol ▸, karena huruf Press Start 2P tidak punya simbol itu) sudah diukur supaya tepat di tengah huruf; di tombol flex ia dinaikkan `top: -.15em`.

## Aturan isi
- Jangan mengarang fakta: harga, ToS, FAQ, lama pengerjaan, rincian layanan, ulasan, cerita, dan klaim hanya dari artist. Yang belum ada memakai kotak `.loading-slot` (LOADING… / NO SAMPLE YET) atau `.review-slot` (SLOT EMPTY).
- Ulasan hanya dari klien asli dengan izin.
- Hanya karya StarryAnn sendiri, tanpa AI generatif.
- Jangan menyimpan password, token, atau kunci API di file mana pun. Login dan pembayaran dikerjakan artist.
- Jangan push ke GitHub atau mengunggah ke hosting tanpa persetujuan artist di tahap itu.

## Aturan tiga file pegangan
Setiap selesai mengubah kode, perbarui `README.md`, `CLAUDE.md`, dan `BLUEPRINT.md` lalu commit. Sebelum sesi ditutup, atau saat pengguna bilang selesai, catat semua keputusan dan perubahan hari ini ke tiga file itu lalu commit, walaupun belum ada kode yang berubah. Kalau git belum terpasang di laptop, lewati git dan catat di README.md, jangan berhenti karena itu. Di awal sesi, baca `CLAUDE.md` dan `BLUEPRINT.md` dulu.
