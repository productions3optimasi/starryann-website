# Website StarryAnn

Website portofolio dan jalur order komisi StarryAnn (ilustrasi anime, eye banner, Live2D). Bahasa web: Inggris. Gaya: "Pixel Blizzard" (arcade, malam bersalju, berkilau). Semua order diarahkan ke https://ko-fi.com/starryann/commissions. Pengunjung masuk lewat layar Arcade (`/`), lalu beranda `/play`.

- Alamat web: belum tayang
- Hosting: belum ditentukan (pilihan: Cloudflare Pages, Rumahweb, VPS Hostinger; dibahas di Tahap 7)
- Domain: belum ada
- Email domain: belum ada
- Git: terpasang (4 Des 2026). Semua progres disimpan sebagai commit di laptop, cabang `main`. Belum ada GitHub. Identitas commit sementara: "StarryAnn" / `starryann@localhost` (ganti sebelum dihubungkan ke GitHub).
- Python 3.13: terpasang (4 Des 2026), dipakai untuk alat pengecek SEO dari skill.

## Isi folder
| Folder / file | Isi |
|---|---|
| `site/` | Semua file yang nanti tayang. `index.html` adalah layar Arcade pembuka, `play.html` beranda |
| `site/gallery/` | Gambar karya dan maskot Annie yang sudah diperkecil (1600 px dan 800 px) dan bersih dari data tersembunyi |
| `site/icons/` | Ikon tab browser dan gambar pratinjau link |
| `site/blizzard.css` | Semua tampilan (warna, huruf, tata letak) |
| `site/js/arcade.js` | Dipakai semua halaman: jejak bintang di kursor, sapaan Annie, nama PLAYER ONE, filter galeri, tampilan besar karya |
| `site/js/calculator.js` | Kalkulator di halaman komisi. Semua harga (termasuk rigging dan VBridger per layanan) dan pengaturan promo ada di bagian atas file ini |
| `site/js/ulasan-data.js` | 13 ulasan klien, disalin kata per kata dari `bahan/ulasan.json`. Dibuat oleh `alat/rakit-ulasan.ps1`, jangan diubah dengan tangan |
| `site/js/ulasan.js` | Menampilkan 3 ulasan pilihan di beranda, semua ulasan dan papan ACHIEVEMENTS di halaman Reviews. Papan dihitung otomatis dari tag, tanpa angka, dan hanya menampilkan tag yang muncul di minimal 10 ulasan |
| `site/js/reviews.js` | Form ulasan dan ulasan yang sudah disetujui dari Google Sheet |
| `bahan/` | File karya asli dan `ulasan.json`. Tidak ikut tayang dan tidak masuk git |
| `alat/` | Alat bantu yang dijalankan Claude Code, tidak ikut tayang |
| `alat/bagian/` | Sumber menu atas (`header.html`), bagian bawah (`footer.html`), tombol tip (`cokelat.html`), dan status komisi (`status-komisi.txt`) |
| `site/audio/` | Tempat file BGM. Isi `BGM_FILE` dan `BGM_CREDIT` di akhir `site/js/arcade.js` supaya tombol "✦ STARLIGHT TUNES" muncul |
| `bahan/animasi/` | Animasi asli (MP4/GIF, tidak masuk git). Versi web ada di `site/gallery/*-animated.mp4` |
| `bahan/live2d/` | Showcase dan video rigging Live2D asli (tidak masuk git) |
| `alat/buat-webp.py` | Membuat versi WebP gambar galeri dan memasangnya di halaman. Jalankan setelah `siapkan-gambar.ps1` |
| `alat/pasang-domain.py` | Dijalankan sekali setelah punya domain: mengisi alamat asli, gambar share, sitemap.xml, robots.txt |
| `alat/rakit-ulasan.ps1` | Membuat `site/js/ulasan-data.js` dari `bahan/ulasan.json` (teks disalin apa adanya) |
| `alat/apps-script-ulasan.gs` | Kode untuk Google Sheet "StarryAnn Reviews" milik Annie (form ulasan, dipasang di Tahap 4) |
| `starryann.zip` | Paket lama yang sudah ada di folder ini sebelumnya. Dibiarkan apa adanya |

## Melihat pratinjau
1. Buka PowerShell di folder ini, lalu jalankan:
   ```powershell
   powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1
   ```
2. Buka http://localhost:8000/ di browser (layar Arcade). Beranda ada di http://localhost:8000/play.
3. Untuk berhenti, tutup jendela PowerShell itu atau tekan Ctrl+C.

Atau minta saja ke Claude Code: "buka pratinjau web". Sekarang Python sudah ada, jadi pratinjau dari skill (`pratinjau.py`) juga bisa dipakai, hasilnya sama.

File di `site/` juga bisa dibuka dengan klik dua kali, tapi pindah halaman lewat menu hanya berfungsi lewat pratinjau di atas (atau setelah tayang), karena alamat halamannya ditulis tanpa `.html`.

## Halaman
| Alamat | File |
|---|---|
| `/` (layar Arcade) | `site/index.html` |
| `/play` (beranda) | `site/play.html` |
| `/anime-art-portfolio` | `site/anime-art-portfolio.html` |
| `/commission-prices` (kalkulator) | `site/commission-prices.html` |
| `/commission-rules` (ToS) | `site/commission-rules.html` |
| `/client-reviews` | `site/client-reviews.html` |
| `/about-starryann` | `site/about-starryann.html` |
| (halaman tidak ditemukan) | `site/404.html` |

Halaman komisi bisa dibuka dengan layanan langsung terpilih: `/commission-prices#illustration`, `#eye-banner`, `#live2d`, `#chibi-live2d`.

## Cara merawat lewat Claude Code
Contoh perintah yang bisa diketik:
- Status komisi: "ubah status komisi jadi COMMS: CLOSED". Claude mengubah `alat/bagian/status-komisi.txt` lalu menjalankan `alat\rakit-halaman.ps1` supaya semua halaman (termasuk layar Arcade) ikut berubah.
- Menu, footer, atau tombol tip: diubah di `alat/bagian/` lalu dirakit ulang, jangan diedit langsung di tiap halaman.
- Harga: "ubah harga Eye Banner jadi $50". Harga di kalkulator ada di `site/js/calculator.js` (daftar `PRICES`). Harga mulai juga tertulis di papan HIGH SCORE MENU di `site/play.html` dan di catatan tanpa-JavaScript di `site/commission-prices.html`, jadi ketiganya diganti bersama.
- Promo: "ganti promo jadi NEW YEAR SALE 20% sampai 10 Januari 2027" atau "matikan promo". Diatur di `PROMO` di bagian atas `site/js/calculator.js` (persen 0 = mati). Promo juga mati sendiri setelah tanggal berakhir. Harga di Ko-fi tidak ikut berubah, jadi potongan diterapkan Annie saat konfirmasi harga.
- Ulasan: simpan `bahan/ulasan.json`, lalu minta "pasang ulasan dari ulasan.json". Claude menjalankan `alat\rakit-ulasan.ps1`. Ulasan pilihan di beranda: nomor 1, 8, dan 10 (diganti dengan `-Pilihan 1,8,10` saat menjalankan skrip). Data ulasan ditanam di file JavaScript, tanpa fetch, jadi tetap muncul saat halaman dibuka dengan klik dua kali.
- Karya baru: "tambahkan karya baru dari bahan/NamaFile.png ke portfolio, jenisnya eye banner". Gambar diperkecil dengan `alat\siapkan-gambar.ps1` dan wajib diberi teks alternatif.

## Yang ditandai "LOADING…" atau "SLOT EMPTY" di web
Kotak bergaris putus-putus adalah bagian yang bahannya belum ada: contoh Live2D. Isinya tidak dikarang.

## Form ulasan
Form di halaman Reviews aktif sejak 11 Des 2026. Ulasan masuk ke Google Sheet "REVIEW STARRYANN" milik Annie, tab "Reviews" (dibuat otomatis oleh Apps Script saat ulasan pertama masuk). Untuk menampilkan ulasan di web, centang kolom `approved` di baris itu. Ulasan yang disetujui tampil di bawah 13 ulasan lama dan menambah TOTAL REVIEWS.

Alamat web app ada di baris `REVIEWS_ENDPOINT` di `site/js/reviews.js`. Alamat itu bukan kunci rahasia. Kalau kode Apps Script diubah, buat deployment baru (Deploy, Manage deployments, Edit, New version) supaya alamatnya tetap sama. Jangan menghapus tab "Reviews". Kalau kolom approved hanya bertulisan FALSE tanpa kotak centang, pilih selnya lalu Insert > Checkbox, atau ketik TRUE. untuk membuang ulasan uji atau spam, hapus barisnya saja (klik kanan nomor baris, Delete row). Sebaiknya akses spreadsheet diatur "Restricted", karena web app sudah punya jalurnya sendiri.

## Pembayaran PayPal (15 Des 2026)
Di halaman Commission Prices, di bawah total kalkulator, ada dua pilihan: REQUEST ON KO-FI dan PAY WITH PAYPAL (bayar penuh atau 2x 50%). Sebelum bayar, klien mengisi username Discord atau X; username itu ikut tertulis di rincian transaksi PayPal-mu.

Yang perlu Annie lakukan:
1. Pakai akun PayPal Business (upgrade gratis dari akun pribadi).
2. Di developer.paypal.com > Apps & Credentials > Create App, salin Client ID versi Sandbox (uji coba) dan Live. Kirim ke Claude. Jangan pernah mengirim Secret.
3. Di laptop (pratinjau) tombol PayPal memakai Sandbox (uang mainan); di web yang tayang otomatis memakai akun Live (uang sungguhan). Uji di laptop dengan akun Sandbox bertipe Personal.
4. Setiap ada pembayaran, cocokkan nominal di email PayPal dengan pesanan sebelum mulai mengerjakan.
5. Pembayaran kedua (50%) ditagih lewat PayPal Invoice sebelum file final dikirim.

## Menyimpan ke GitHub (dipandu Claude, 12 Des 2026)
GitHub = lemari arsip online untuk folder proyek ini: semua riwayat perubahan ikut tersimpan, dan nanti hosting (misalnya Cloudflare Pages) bisa mengambil website langsung dari sana.

Sudah dicek sebelum diunggah: 109 file, sekitar 16,5 MB, tanpa password atau kunci rahasia. Folder `bahan/`, `ANIMASI/`, dan `PORTOFOLIO STARRYANN/` (file asli resolusi penuh) tidak ikut.

Langkah Annie:
1. Daftar di https://github.com/signup (login dan password dipegang Annie sendiri).
2. Settings, Emails: centang "Keep my email addresses private", lalu salin alamat `...@users.noreply.github.com`.
3. Buat repository baru di https://github.com/new: nama `starryann-website`, pilih Private, jangan centang README, .gitignore, atau license.
4. Kirim ke Claude: username GitHub, alamat noreply, dan link repository.

Status: repository dibuat Annie (Private, `productions3optimasi/starryann-website`), folder ini sudah disambungkan sebagai `origin` pada 12 Des 2026.

Langkah Claude (setelah Annie setuju): mengganti identitas commit ke username dan alamat noreply, menyambungkan folder ini ke repository (`git remote add origin ...`), lalu `git push -u origin main`. Saat pertama kali, jendela login GitHub muncul dan Annie yang login. Setelah itu, setiap perubahan cukup di-commit lalu `git push`.

## Alamat web: https://starryann.com (sejak 21 Des 2026)
Domain starryann.com dibeli di Hostinger; nameserver diarahkan ke Cloudflare. Web ditayangkan Cloudflare (gratis, proyek `starryann-website`), yang mengambil folder `site/` dari GitHub setiap ada push ke `main`. Pengaturannya di `wrangler.jsonc`. Alamat lama github.io otomatis mengalihkan pengunjung ke starryann.com (folder `pengalih-github/`). Akun Cloudflare dan Hostinger dipegang Annie. Di Cloudflare, Always Use HTTPS menyala.

## Tombol order (22 Des 2026)
Semua tombol ORDER di web menuju halaman Commission Prices. Klien memilih pesanan di kalkulator, lalu baru memilih REQUEST ON KO-FI atau PAY WITH PAYPAL di sana.

## Add-on Live2D dan PayPal (22 Des 2026)
Harga add-on Live2D dan Chibi Live2D adalah harga per buah (Extra Expression $20, jadi 2 ekspresi $40). Kalkulator kini menghitungnya sebagai harga pasti, sehingga pesanan dengan add-on juga bisa dibayar lewat PayPal.

## Spanduk promo (21 Des 2026)
Spanduk WINTER SALE di halaman Commission Prices kini hanya menampilkan judul "★ WINTER SALE · 25% OFF", tanpa baris keterangan di bawahnya.

## Google Search Console (Tahap 9, mulai 21 Des 2026)
starryann.com terdaftar di Google Search Console sebagai properti Domain (diverifikasi lewat Cloudflare, akun Google milik Annie). Sitemap: https://starryann.com/sitemap.xml.

Robot AI (pilihan Annie 21 Des 2026, opsi A): robot yang mengambil karya untuk melatih AI diminta tidak masuk lewat `robots.txt`; Google, Bing, dan pencarian AI tetap boleh. Ini permintaan, bukan gembok.

Daftar cek ulang:
- [ ] 24 sampai 28 Des 2026: menu **Pages** (Halaman). Lihat berapa halaman yang sudah terindeks, dan baca alasan untuk yang belum. Wajar kalau baru sebagian.
- [ ] 4 sampai 18 Jan 2027: menu **Performance** (Performa). Lihat klik, tayangan, dan kata yang dipakai orang untuk menemukan web ini.
- [ ] Setiap menambah halaman baru: pastikan halamannya ada di `sitemap.xml` (jalankan ulang `python alat\pasang-domain.py https://starryann.com`), lalu minta indeks lewat **URL Inspection**.
- Terindeks tidak berarti langsung muncul di halaman pertama Google. Naiknya butuh beberapa minggu sampai bulan.

## Live2D baru (19 Des 2026)
Portfolio kini punya 6 eye banner (STAGE 10 sampai 15, terbaru SunnyInOrbit; eye banner Shybocchi kini beranimasi) dan 9 karya Live2D (STAGE 16 sampai 24), termasuk 3 Chibi Live2D. Chibi Shylily memutar video YouTube saat diklik. Filter di Portfolio: LIVE2D (model biasa) dan CHIBI LIVE2D (chibi) terpisah. Gambar aslinya ada di `bahan/live2d/`.

## Tampilan besar karya (19 Des 2026)
Saat karya diklik, semua karya dengan bentuk yang sama terbuka sama besar: ilustrasi dan Live2D (termasuk video YouTube) selebar layar, eye banner juga. Gambar atau video yang filenya kecil ikut diperbesar. Kalau ada yang kurang tajam, kirim file yang lebih besar (lebar minimal 1600 px).
Karya berlabel ANIMATED atau SHOWCASE terbuka sebagai gambar diam dulu; animasi atau videonya baru jalan setelah tombol PLAY di pojok kanan atas gambar ditekan. Untuk animasi, tombol itu lalu berubah jadi PAUSE untuk menjeda dan PLAY lagi untuk melanjutkan. Untuk video YouTube, tombolnya hilang setelah video mulai; jeda lewat tombol YouTube.

## GitHub Pages (17 sampai 18 Des 2026)
Website tayang di **https://productions3optimasi.github.io/starryann-website/**. Setiap kali ada perubahan yang dikirim (`git push`) ke cabang `main`, GitHub otomatis menayangkan ulang folder `site/` dalam 1 sampai 2 menit (lihat tab Actions di GitHub).

Link antarhalaman memakai `.html` dan relatif (`play.html`), supaya jalan di alamat `/starryann-website/`. `404.html` memakai alamat lengkap `/starryann-website/...`. Di web ini tombol PayPal memakai akun Live (uang sungguhan).
