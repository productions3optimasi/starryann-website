# Website StarryAnn

Website portofolio dan jalur order komisi StarryAnn (ilustrasi anime, eye banner, Live2D, Chibi Live2D). Bahasa web: Inggris. Gaya: "Pixel Blizzard" (arcade, malam bersalju, berkilau).

| Hal | Isi |
|---|---|
| Alamat web | https://starryann.com (tayang sejak 21 Des 2026) |
| Domain | Dibeli di Hostinger, akun Annie |
| Hosting | Cloudflare, paket gratis, proyek `starryann-website`, akun Annie |
| Arsip kode | GitHub `productions3optimasi/starryann-website` (Public) |
| Alamat lama | `productions3optimasi.github.io/starryann-website` otomatis mengalihkan ke starryann.com |
| Email domain | belum ada |

Jangan menulis password, kunci, atau token di file mana pun di folder ini.

# Catatan teknis

## Melihat pratinjau
Minta ke Claude Code: "buka pratinjau web". Atau jalankan sendiri di PowerShell dari folder ini, lalu buka http://localhost:8000/ :
```powershell
powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1
```
Tutup jendelanya untuk berhenti. Membuka file di `site/` dengan klik dua kali tidak bisa berpindah halaman.

## Menayangkan
Commit, minta izin Annie, lalu `git push` ke `main`. Cloudflare menayangkan folder `site/` otomatis dalam sekitar 1 menit (pengaturan di `wrangler.jsonc`).

## Halaman
| Alamat | File |
|---|---|
| `/` (layar Arcade) | `site/index.html` |
| `/play` (beranda) | `site/play.html` |
| `/anime-art-portfolio` | `site/anime-art-portfolio.html` |
| `/commission-prices` (kalkulator) | `site/commission-prices.html` |
| `/commission-rules` (ToS) | `site/commission-rules.html` |
| `/commission-queue` (papan antrian) | `site/commission-queue.html`, `site/js/queue.js` |
| `/client-reviews` | `site/client-reviews.html` |
| `/about-starryann` | `site/about-starryann.html` |
| (halaman tidak ditemukan) | `site/404.html` |
| `/studio` (hanya Annie) | `worker/studio.html` |

Kalkulator bisa dibuka dengan layanan langsung terpilih: `/commission-prices#illustration`, `#eye-banner`, `#live2d`, `#chibi-live2d`.

## Isi folder
| Folder / file | Isi |
|---|---|
| `site/` | Semua file yang tayang |
| `site/gallery/`, `site/icons/` | Gambar dan animasi karya versi web; ikon dan gambar pratinjau link |
| `site/blizzard.css` | Semua tampilan (warna, huruf, tata letak) |
| `site/js/prices.js` | Semua harga, sale, dan status COMMS |
| `site/js/calculator.js`, `paypal.js` | Kalkulator; pembayaran PayPal |
| `site/js/arcade.js` | Dipakai semua halaman: jejak bintang, sapaan Annie, filter galeri, tampilan besar karya, musik |
| `site/js/ulasan-data.js`, `ulasan.js`, `reviews.js` | 13 ulasan lama (dibuat skrip, jangan diubah tangan); penampil ulasan dan ACHIEVEMENTS; form ulasan |
| `site/js/studio.js`, `site/js/studio-karya.js`, `site/js/studio-antrian.js`, `site/js/studio-pemasukan.js`, `site/studio.css`, `worker/` | Studio |
| `worker/karya.json`, `alat/rakit-karya.py` | Daftar karya, dan perakit kartunya di Portfolio dan beranda |
| `alat/` | Alat bantu Claude Code, tidak tayang |
| `alat/bagian/` | Sumber menu, footer, tombol tip, dan status komisi. Setelah diubah, jalankan `alat\rakit-halaman.ps1` |
| `rancangan/` | Rancangan tampilan, tidak tayang |
| `pengalih-github/` | Pengalih dari alamat github.io lama |
| `bahan/`, `ANIMASI/`, `PORTOFOLIO STARRYANN/` | Karya asli dan `ulasan.json`. Tidak tayang dan tidak masuk git |

## Yang perlu diingat saat mengubah
- Harga: ubah `site/js/prices.js`. Kalau harga mulai (`from`) berubah, samakan angka bertanda `data-from` di `play.html` dan `commission-prices.html`, juga deskripsi Google di `commission-prices.html`.
- COMMS: ubah `alat/bagian/status-komisi.txt` dan `comms` di `site/js/prices.js`, lalu jalankan `alat\rakit-halaman.ps1`.
- Karya baru: `alat\siapkan-gambar.ps1`, lalu `python alat\buat-webp.py`. Wajib diberi teks alternatif.
- Ulasan lama: `alat\rakit-ulasan.ps1` menyalin `bahan/ulasan.json` apa adanya ke `site/js/ulasan-data.js`, lalu menulis semua kartu ulasan dan data terstruktur (JSON-LD) ke `site/client-reviews.html` di antara penanda `ULASAN` dan `ULASAN-LD`. Jalankan ulang setiap `ulasan.json` berubah. Pilihan di beranda: nomor 1, 8, 10 (`-Pilihan`).
- Halaman baru: wajib punya judul dan deskripsi, lalu jalankan `python alat\pasang-domain.py https://starryann.com` untuk memperbarui sitemap.
