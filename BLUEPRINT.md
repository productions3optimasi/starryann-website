# Blueprint Website StarryAnn

Disusun: 4 Desember 2026
Pemilik: StarryAnn

## 0. Petunjuk untuk Claude Code
Pemilik web ini artist, bukan programmer. Jelaskan setiap langkah dengan bahasa sehari-hari dan tanya dulu kalau ada pilihan.

Saat diminta "Baca BLUEPRINT.md lalu bangun websitenya" (atau "bangun halaman pertamanya"), kerjakan sekaligus tanpa berhenti di tengah:
1. Baca seluruh file ini. Kalau isi file ini ditempel di chat bersama perintah membuat folder, buat folder dan file-nya dulu, lalu kerjakan semuanya di dalam folder itu. Bahan karya ada di file `C:\Users\HP\Downloads\PORTOFOLIO STARRYANN.zip`: ekstrak isinya ke subfolder `bahan/` di proyek (file zip aslinya jangan diubah atau dihapus). Kalau file itu tidak bisa dibaca, pakai penanda gambar dan minta artist memasukkan karyanya setelah pratinjau terbuka.
2. Buat `README.md`, `CLAUDE.md`, dan `.gitignore` sesuai aturan tiga file pegangan, lalu `git init`. Di `CLAUDE.md` tulis aturan ini: setiap selesai mengubah kode, perbarui `README.md`, `CLAUDE.md`, dan `BLUEPRINT.md` lalu commit. Sebelum sesi ditutup, atau saat pengguna bilang selesai, catat semua keputusan dan perubahan hari ini ke tiga file itu lalu commit, walaupun belum ada kode yang berubah. Kalau git belum terpasang di laptop, lewati git dan catat di README.md, jangan berhenti karena itu.
3. Bangun semua halaman di bagian 3 sebagai file terpisah (satu halaman satu topik sesuai kata kuncinya), dengan menu yang sama di setiap halaman dan beranda yang pendek. Link antarhalaman ditulis tanpa `.html` (misalnya `/commission-prices`, dan beranda `/`), dan semua halaman mengikuti `references/tampil-profesional.md` di skill bangun-website-code. Pakai HTML dan CSS biasa di folder `site/` yang bisa dibuka langsung dengan klik dua kali, tanpa memasang apa pun. `bahan/` tetap di luar `site/` supaya tidak ikut tayang. Gambar yang dipakai di `site/` diperkecil ke sisi panjang sekitar 1600 sampai 2000 piksel dan dibersihkan dari data tersembunyi (EXIF, nama software). Jangan membuat file pengaturan hosting dulu. Hosting di bagian 8 masih "belum ditentukan": sebutkan di ringkasan akhir sebagai keputusan yang perlu diambil. Pakai gaya di bagian 6 dan aturan di `references/desain-dan-fitur.md` dari skill bangun-website-code: tampilan tidak boleh disederhanakan jadi template umum, dan fitur unggulan di bagian 5 ikut dibuat. Pakai isi asli dari bagian 1, 4, dan 7. Bagian yang bahannya belum ada ditandai "belum ada", tidak dikarang (terutama ulasan klien, ToS, FAQ, dan lama pengerjaan).
4. Commit di laptop. Belum perlu GitHub atau hosting.
5. Buka pratinjau di browser lewat server lokal (localhost) dan jelaskan cara melihatnya lagi lain kali.
6. Perbarui status Tahap 1 di bagian 9 dan Catatan perubahan, lalu tulis ringkasan pendek: apa yang dibuat, cara mengecek, dan apa yang perlu keputusan pemilik.

## 1. Brand dan tujuan
- Niche dan layanan: ilustrasi anime dengan latar penuh, eye banner untuk VTuber atau streamer, model Live2D, dan model Chibi Live2D
- Model bisnis: komisi
- Positioning satu kalimat: "Where starlight meets painted emotions." (bio StarryAnn di Ko-fi)
- Pembeda dari studio lain di niche yang sama: belum ditentukan. Dari karya terlihat mata yang sangat detail dan berkilau, palet dingin biru-ungu, dan suasana malam berbintang. Minta artist mengonfirmasi.
- Tindakan utama pengunjung: membuka halaman komisi di Ko-fi (https://ko-fi.com/starryann)
- Ukuran berhasil: belum ditentukan

## 2. Pembeli
- Siapa: VTuber, streamer, dan pemilik OC (original character)
- Datang dari mana: X, Discord, Ko-fi, VGen
- Yang mereka cari: ilustrasi karakter mereka sendiri, eye banner untuk header stream, model Live2D
- Kata yang mereka ketik di Google (usulan, menunggu persetujuan artist): anime illustration commission, vtuber eye banner commission, live2d model commission, chibi live2d commission, vtuber artist
- Bahasa publik dan pasar: Inggris, pasar global

## 3. Halaman
| Halaman | Label di menu | Isi | Tombol utama | Kata kunci utama dan pendukung (usulan) |
|---|---|---|---|---|
| Beranda | (logo) | Hero dengan karya Shybocchi, 6 karya pilihan dengan filter, ringkasan harga, 3 kartu ulasan, ajakan order | ORDER ON KO-FI | anime illustration commission artist; vtuber artist |
| Portofolio | PORTFOLIO | 9 sampai 12 karya, filter Illustration / Eye Banner / Live2D | ORDER ON KO-FI | anime art portfolio; vtuber eye banner examples |
| Price sheet | PRICES | 4 layanan dengan harga mulai, yang didapat, contoh karya | ORDER ON KO-FI | anime illustration commission price; live2d model commission price |
| ToS | TOS | Aturan revisi, lama pengerjaan, hak pakai, refund (belum ada, isi dari artist) | ORDER ON KO-FI | commission terms of service |
| FAQ | FAQ | Pertanyaan umum (belum ada, isi dari artist) | ORDER ON KO-FI | commission faq |
| Ulasan | REVIEWS | Ulasan klien asli (belum ada) | ORDER ON KO-FI | starryann client reviews |
| Tentang | ABOUT | Cerita singkat StarryAnn, gaya karya, maskot, tautan semua akun resmi | ORDER ON KO-FI | about starryann illustrator |
| Order | ORDER | Langkah order singkat, ringkasan harga, tombol ke Ko-fi | ORDER ON KO-FI | order anime commission |

Alamat halaman (nama file): `/` (beranda), `/anime-art-portfolio`, `/commission-prices`, `/commission-rules`, `/commission-faq`, `/client-reviews`, `/about-starryann`, `/order-commission`.

## 4. Layanan dan harga
Harga dari ko-fi.com/starryann per 4 Desember 2026, dalam USD.

| Layanan | Harga mulai | Yang didapat | Contoh karya |
|---|---|---|---|
| Anime Illustration | $70+ | belum ada (rincian dari artist) | Shybocchi, RosurinVT, Venomscales, Belethrindou, Vain |
| Eye Banner | $45+ | belum ada | Shybocchi Eye Banner, Hachimitsu Vespa, Starryann Eye Banner, Kittyko |
| Live2D Model | $100+ | belum ada | belum ada contoh di folder |
| Chibi Live2D Model | $200+ | belum ada | belum ada contoh di folder |

Aturan order: revisi belum ada, lama pengerjaan belum ada, hak pakai belum ada, refund belum ada.

## 5. Fitur dan jalur order
| Fitur | Keterangan | Perlu simpan data? |
|---|---|---|
| Tombol order | Mengarah ke https://ko-fi.com/starryann (halaman komisi Ko-fi) | Tidak, order masuk di Ko-fi |
| Fitur unggulan 1: galeri "SELECT STAGE" | Tombol filter ALL / ILLUSTRATION / EYE BANNER (tambah LIVE2D kalau karyanya ada), kartu karya bergeser dengan bayangan biru saat disentuh kursor | Tidak |
| Fitur unggulan 2: papan "HIGH SCORE MENU" | Daftar harga bergaya papan skor arcade (RANK 1ST sampai 4TH, SERVICE, FROM) | Tidak |
| Status komisi | Teks berkedip "COMMS: OPEN" di samping tombol utama, mudah diganti di satu tempat | Tidak |
| Ulasan | Kartu ulasan dengan bintang, hanya diisi ulasan asli dengan izin klien | Tidak |

## 6. Gaya visual
- Arah desain: "Pixel Blizzard". Kesan dalam tiga kata: arcade, malam bersalju, berkilau.
- Warna: latar malam #070d2b, panel #0f1d4d dan #0a1335, biru es (aksen utama) #6fe3ff, putih salju #e9f6ff, teks lembut #c9defa dan #9fb8e0, kuning bintang (tombol, diambil dari mata amber di karya) #ffd86b, bayangan biru #1b3a8a
- Huruf judul: Press Start 2P (label, menu, judul, harga). Huruf isi: Outfit.
- Elemen khas: langit berbintang dari titik-titik kecil di latar (putih, biru muda, satu dua kuning); kotak bergaris tebal 3 sampai 4 px dengan bayangan kotak tanpa blur (gaya piksel); tombol kuning dengan bayangan biru; teks berkedip "PRESS START" dan status komisi; nama bagian bergaya game (SELECT STAGE, HIGH SCORE MENU, PLAYER REVIEWS). Tidak ada lapisan salju bergerak (dihapus atas permintaan artist).
- Contoh web artist yang disukai: belum ditentukan
- Desain kasar yang disetujui (beranda, urutan bagian):
  1. Header: logo teks "STARRYANN✦" (ANN berwarna biru es), menu PORTFOLIO, PRICES, TOS, FAQ, REVIEWS, ABOUT, tombol kuning "ORDER ▸"
  2. Hero dua kolom: label "★ PLAYER ONE: STARRYANN", judul "Anime art, eye banners & Live2D", kalimat "Where starlight meets painted emotions. Illustrations, eye banners and Live2D models for VTubers, streamers and OC lovers.", tombol "INSERT COIN ▸ ORDER" dan status "COMMS: OPEN". Kolom kanan: karya Shybocchi dalam bingkai biru es dengan keterangan "STAGE 01 · SHYBOCCHI"
  3. SELECT STAGE: 6 karya pilihan dengan filter, link "VIEW FULL PORTFOLIO ▸"
  4. HIGH SCORE MENU: 4 layanan dan harga mulai, kalimat menuju halaman Prices dan ToS
  5. PLAYER REVIEWS: 3 kartu ulasan (belum ada isi), link "ALL REVIEWS ▸"
  6. Ajakan order berlatar biru es: "PRESS START", "Ready for your own stage?", tombol "ORDER ON KO-FI ▸"
  7. Footer: hak cipta, tautan VGen, Ko-fi, X, Discord
- Catatan koreksi: deretan eye banner di bawah hero dihapus; lapisan salju bergerak dihapus; harga dari Ko-fi; tab REVIEWS ditambahkan. Nilai kedekatan desain: belum dijawab artist.

## 7. Bahan
| Bahan | Status | Lokasi file |
|---|---|---|
| Karya Tampil | Ada (ilustrasi dan eye banner; Live2D belum ada) | `C:\Users\HP\Downloads\PORTOFOLIO STARRYANN.zip`: Shybocchi - Anime Illustration.png, RosurinVT.png, 261030-ANIMEILLUST-VENOMSCALES.png, ANIMEILLUST-VENOMSCALES.jpg, 260929-ANIMEILLUST-BELETHRINDOU.jpg, Vain - Anime Illustration.png, Shybocchi - Eye Banner.png, Starryann - Eye Banner.png, STARRYANN_S EYEBANNER.jpg, eye-hachimitsuvespa.png, eye-kittyko.png |
| Logo dan foto profil | Maskot ada, logo belum ada | Starryann png.png di zip yang sama (maskot serigala berambut putih, latar transparan) |
| Teks (bio, harga, ToS, FAQ) | Bio dan harga ada (Ko-fi), ToS dan FAQ belum ada | ko-fi.com/starryann |
| Ulasan klien | Belum ada | belum ada |
| Akun resmi dan link | Ko-fi ada; VGen, X, Discord belum ada link-nya | https://ko-fi.com/starryann |

## 8. Teknologi dan tempat tayang
- Tingkat web: statis (HTML dan CSS biasa)
- Yang mengganti isi: lewat Claude Code
- Hosting: belum ditentukan (pilihan: Cloudflare Pages, Rumahweb, VPS Hostinger; dibahas di Tahap 7)
- Akses Claude Code ke hosting: belum ditentukan
- Email domain: belum ditentukan
- Video: belum ada
- Domain: belum ada
- Form dan fitur data: tidak ada, order lewat Ko-fi
- Crawler AI: belum ditentukan (saran: izinkan pencarian AI tapi tolak pelatihan model; Googlebot tidak pernah diblokir)

## 9. Rencana tahap
| No | Tahap | Status |
|---|---|---|
| 1 | Menyiapkan proyek dan semua halaman | Selesai 4 Des 2026, sudah di-commit, menunggu dicek artist |
| 2 | Kerangka dan tampilan halaman lain | Belum |
| 3 | Isi halaman | Belum |
| 4 | Fitur | Belum |
| 5 | Rapi di HP | Belum |
| 6 | SEO dasar dan kecepatan | Belum |
| 7 | Tayang | Belum |
| 8 | Domain | Belum |
| 9 | Daftar ke Google dan cek indeks | Belum |
| 10 | Panduan merawat | Belum |

## 10. Catatan keputusan
- 4 Desember 2026: arah desain "Pixel Blizzard" (Arah A) dipilih dari tiga arah.
- 4 Desember 2026: harga diambil dari Ko-fi, tombol order mengarah ke Ko-fi.
- 4 Desember 2026: tab REVIEWS ditambahkan; ulasan hanya dari klien asli, sementara "belum ada".
- 4 Desember 2026: bahasa web Inggris untuk pasar global.
- 4 Desember 2026: tombol ORDER di header menuju halaman `/order-commission`; tombol utama di setiap halaman (ORDER ON KO-FI / INSERT COIN) langsung ke Ko-fi.
- 4 Desember 2026: link VGen, X, dan Discord tampil sebagai teks redup "coming soon" sampai artist memberi link-nya.

## 11. Catatan perubahan
- 4 Desember 2026: blueprint dibuat dari desain kasar di chat. Belum ada kode.
- 4 Desember 2026 (Tahap 1): proyek disiapkan di `D:\STARRYANN\WEBSITE` (folder kerja yang sudah ada, tanpa subfolder baru). Isi `PORTOFOLIO STARRYANN.zip` diekstrak ke `bahan/` (12 file, zip asli utuh). `starryann.zip` yang sudah ada di folder dibiarkan. Dibuat `README.md`, `CLAUDE.md`, `.gitignore`.
- 4 Desember 2026: 8 halaman + halaman 404 dibangun di `site/` dengan gaya Pixel Blizzard, menu dan footer sama di semua halaman, link tanpa `.html`. Fitur: galeri SELECT STAGE dengan filter ALL / ILLUSTRATION / EYE BANNER dan tampilan besar, papan HIGH SCORE MENU, status COMMS: OPEN berkedip (diganti di `alat/bagian/status-komisi.txt`), kartu ulasan kosong. Bagian tanpa bahan ditandai kotak LOADING… / NO SAMPLE YET / SLOT EMPTY.
- 4 Desember 2026: 11 karya + maskot diperkecil (1600 px dan 800 px, JPG) dan dibersihkan dari data tersembunyi lewat `alat/siapkan-gambar.ps1`. Favicon dari kepala maskot, gambar pratinjau link 1200x630 dari Shybocchi.
- 4 Desember 2026: Git, Python, dan Node belum terpasang. Commit dilewati dan dicatat di README.md. Pratinjau memakai skrip PowerShell `alat/pratinjau.ps1` (http://localhost:8000/). Panah ▸ diganti panah piksel CSS karena huruf Press Start 2P tidak punya simbol itu.
- 4 Desember 2026: atas persetujuan artist, Git 2.56 dan Python 3.13 dipasang lewat winget. `git init` (cabang main) dan commit pertama dibuat.
- 4 Desember 2026: `cek-seo.py` dijalankan. Diperbaiki: judul dan deskripsi halaman FAQ dan Reviews dipanjangkan, gambar penampil besar diberi width/height. Sisa: canonical, og:image, sitemap.xml, robots.txt (menunggu domain dan keputusan crawler AI, Tahap 6/8).
- 4 Desember 2026: dicek di lebar 375 px dan 800 px: semua halaman terbuka (200), alamat salah memberi 404, semua gambar termuat, tidak ada geser ke samping, filter dan tampilan besar berfungsi.
