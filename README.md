# Website StarryAnn

Website portofolio dan jalur order komisi StarryAnn (ilustrasi anime, eye banner, Live2D). Bahasa web: Inggris. Gaya: "Pixel Blizzard" (arcade, malam bersalju, berkilau). Semua order diarahkan ke https://ko-fi.com/starryann.

- Alamat web: belum tayang
- Hosting: belum ditentukan (pilihan: Cloudflare Pages, Rumahweb, VPS Hostinger; dibahas di Tahap 7)
- Domain: belum ada
- Email domain: belum ada
- Git: terpasang (4 Des 2026). Semua progres disimpan sebagai commit di laptop, cabang `main`. Belum ada GitHub. Identitas commit sementara: "StarryAnn" / `starryann@localhost` (ganti sebelum dihubungkan ke GitHub).
- Python 3.13: terpasang (4 Des 2026), dipakai untuk alat pengecek SEO dari skill.

## Isi folder
| Folder / file | Isi |
|---|---|
| `site/` | Semua file yang nanti tayang. `index.html` adalah beranda |
| `site/gallery/` | Gambar karya yang sudah diperkecil (sisi panjang maks. 1600 px dan 800 px) dan sudah bersih dari data tersembunyi |
| `site/icons/` | Ikon tab browser dan gambar pratinjau link |
| `site/blizzard.css` | Semua tampilan (warna, huruf, tata letak) |
| `site/arcade.js` | Filter galeri SELECT STAGE dan tampilan besar karya |
| `bahan/` | File karya asli resolusi penuh dari `PORTOFOLIO STARRYANN.zip`. Tidak ikut tayang |
| `alat/` | Alat bantu yang dijalankan Claude Code, tidak ikut tayang |
| `alat/bagian/` | Sumber menu atas (`header.html`), bagian bawah (`footer.html`), dan status komisi (`status-komisi.txt`) |
| `starryann.zip` | Paket lama yang sudah ada di folder ini sebelumnya. Dibiarkan apa adanya |

## Melihat pratinjau
1. Buka PowerShell di folder ini, lalu jalankan:
   ```powershell
   powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1
   ```
2. Buka http://localhost:8000/ di browser.
3. Untuk berhenti, tutup jendela PowerShell itu atau tekan Ctrl+C.

Atau minta saja ke Claude Code: "buka pratinjau web". Sekarang Python sudah ada, jadi pratinjau dari skill (`pratinjau.py`) juga bisa dipakai, hasilnya sama.

File di `site/` juga bisa dibuka dengan klik dua kali, tapi pindah halaman lewat menu hanya berfungsi lewat pratinjau di atas (atau setelah tayang), karena alamat halamannya ditulis tanpa `.html`.

## Halaman
| Alamat | File |
|---|---|
| `/` | `site/index.html` |
| `/anime-art-portfolio` | `site/anime-art-portfolio.html` |
| `/commission-prices` | `site/commission-prices.html` |
| `/commission-rules` | `site/commission-rules.html` |
| `/commission-faq` | `site/commission-faq.html` |
| `/client-reviews` | `site/client-reviews.html` |
| `/about-starryann` | `site/about-starryann.html` |
| `/order-commission` | `site/order-commission.html` |
| (halaman tidak ditemukan) | `site/404.html` |

## Cara merawat lewat Claude Code
Contoh perintah yang bisa diketik:
- Status komisi: "ubah status komisi jadi COMMS: CLOSED". Claude mengubah `alat/bagian/status-komisi.txt` lalu menjalankan `alat\rakit-halaman.ps1` supaya semua halaman ikut berubah.
- Menu atau footer: "tambahkan link X ke footer: https://x.com/...". Diubah di `alat/bagian/` lalu dirakit ulang, jangan diedit langsung di tiap halaman.
- Karya baru: "tambahkan karya baru dari bahan/NamaFile.png ke portfolio, jenisnya eye banner". Gambar diperkecil dengan `alat\siapkan-gambar.ps1` (daftar karyanya ada di dalam file itu) dan wajib diberi teks alternatif.
- Harga: "ubah harga Eye Banner jadi $50+". Harga muncul di beranda, halaman Prices, dan halaman Order.

## Yang ditandai "LOADING…" di web
Kotak bergaris putus-putus bertulisan LOADING…, NO SAMPLE YET, atau SLOT EMPTY adalah bagian yang bahannya belum ada (rincian layanan, ToS, FAQ, cerita About, ulasan, contoh Live2D). Isinya tidak dikarang. Kirim bahannya ke Claude Code untuk mengganti.
