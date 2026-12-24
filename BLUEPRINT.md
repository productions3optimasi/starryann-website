# Blueprint Website StarryAnn

Disusun: 8 Desember 2026 (versi 4, menggantikan versi sebelumnya)
Pemilik: StarryAnn (Annie)

## 0. Petunjuk untuk Claude Code
Pemilik web ini artist, bukan programmer. Jelaskan setiap langkah dengan bahasa sehari-hari dan tanya dulu kalau ada pilihan.

Saat diminta "Baca BLUEPRINT.md lalu bangun websitenya" (atau "bangun halaman pertamanya"), kerjakan sekaligus tanpa berhenti di tengah:
1. Baca seluruh file ini. Kalau isi file ini ditempel di chat bersama perintah membuat folder, buat folder dan file-nya dulu, lalu kerjakan semuanya di dalam folder itu. Bahan karya sudah ada di subfolder `bahan/` di proyek ini (sudah diperkecil ke sisi panjang 2000 piksel dan dibersihkan dari data tersembunyi). File resolusi penuh tetap di `C:\Users\HP\Downloads\PORTOFOLIO STARRYANN.zip`. Kalau folder `bahan/` kosong, pakai penanda gambar dan minta artist memasukkan karyanya setelah pratinjau terbuka.
2. Buat `README.md`, `CLAUDE.md`, dan `.gitignore` sesuai aturan tiga file pegangan, lalu `git init`. Di `CLAUDE.md` tulis aturan ini: setiap selesai mengubah kode, perbarui `README.md`, `CLAUDE.md`, dan `BLUEPRINT.md` lalu commit. Sebelum sesi ditutup, atau saat pengguna bilang selesai, catat semua keputusan dan perubahan hari ini ke tiga file itu lalu commit, walaupun belum ada kode yang berubah. Kalau git belum terpasang di laptop, lewati git dan catat di README.md, jangan berhenti karena itu.
3. Bangun semua halaman di bagian 3 sebagai file terpisah (satu halaman satu topik sesuai kata kuncinya), dengan menu yang sama di setiap halaman kecuali layar Arcade. Link antarhalaman ditulis tanpa `.html` (misalnya `/commission-prices`, dan beranda `/`), dan semua halaman mengikuti `references/tampil-profesional.md` di skill bangun-website-code. Pakai HTML, CSS, dan JavaScript biasa (tanpa framework, tanpa instalasi) di folder `site/`. Satu file `site/js/arcade.js` untuk jejak bintang dan sapaan maskot dipakai bersama semua halaman, dan `site/js/calculator.js` khusus halaman komisi. `bahan/` tetap di luar `site/` supaya tidak ikut tayang. Gambar di `site/` diperkecil ke sisi panjang sekitar 1600 sampai 2000 piksel (gambar kecil seperti thumbnail galeri boleh lebih kecil) dan dibersihkan dari data tersembunyi. Jangan membuat file pengaturan hosting dulu. Hosting di bagian 8 masih "belum ditentukan": sebutkan di ringkasan akhir sebagai keputusan yang perlu diambil. Pakai gaya di bagian 6 dan aturan di `references/desain-dan-fitur.md` dari skill bangun-website-code: tampilan tidak boleh disederhanakan jadi template umum, dan semua fitur di bagian 5 ikut dibuat. Pakai isi asli dari bagian 1, 4, dan 7. Bagian yang bahannya belum ada ditandai "belum ada", tidak dikarang (terutama ulasan klien).
4. Commit di laptop. Belum perlu GitHub atau hosting.
5. Buka pratinjau di browser lewat server lokal (localhost) dan jelaskan cara melihatnya lagi lain kali.
6. Perbarui status Tahap 1 di bagian 9 dan Catatan perubahan, lalu tulis ringkasan pendek: apa yang dibuat, cara mengecek, dan apa yang perlu keputusan pemilik.

## 1. Brand dan tujuan
- Niche dan layanan: ilustrasi anime dengan latar penuh, eye banner untuk VTuber atau streamer, model Live2D, dan model Chibi Live2D
- Model bisnis: komisi, semua order lewat Ko-fi (tidak memakai VGen di web)
- Positioning satu kalimat: "Where starlight meets painted emotions." (bio StarryAnn di Ko-fi)
- Suara brand: ramah dan manis, seperti sapaan di Ko-fi: "Hi! Annie here! ⋆˙⟡ Thankies for stopping by my little art corner, let's cook up something special just for you!"
- Pembeda dari studio lain di niche yang sama: belum ditentukan oleh artist. Dari karya terlihat mata yang sangat detail dan berkilau, palet dingin biru-ungu, dan suasana malam berbintang. Website sendiri dibuat sebagai pengalaman game arcade yang interaktif.
- Tindakan utama pengunjung: menghitung biaya di kalkulator, lalu "Request this" di halaman komisi Ko-fi (https://ko-fi.com/starryann/commissions)
- Ukuran berhasil: belum ditentukan

## 2. Pembeli
- Siapa: VTuber, streamer, dan pemilik OC (original character)
- Datang dari mana: X, Discord, Ko-fi
- Yang mereka cari: ilustrasi karakter mereka sendiri, eye banner untuk header stream, model Live2D atau chibi Live2D, dan perkiraan biaya sebelum order
- Kata yang mereka ketik di Google (usulan, menunggu persetujuan artist): anime illustration commission, vtuber eye banner commission, live2d model commission, chibi live2d commission, vtuber artist
- Bahasa publik dan pasar: Inggris, pasar global, harga dalam USD

## 3. Halaman
| Halaman | Label di menu | Isi | Tombol utama | Kata kunci utama dan pendukung (usulan) |
|---|---|---|---|---|
| Layar Arcade (pembuka) | (tidak di menu) | Mesin arcade dengan layar berisi maskot Annie yang menyapa ("OH?? A VISITOR!! HIIII! 💕", "Come on in, Cutie! 😍", "Make yourself at home 🥰"), kolom "PLAYER ONE:" untuk mengetik nama pengunjung, tombol INSERT COIN masuk ke beranda | INSERT COIN ▸ | starryann vtuber artist |
| Beranda Pixel Blizzard | (logo) | Judul "StarryAnn's Art Arcade", perkenalan singkat dan layanan (lihat bagian 6), karya Shybocchi dengan Annie berdiri di kanan, 6 karya pilihan dengan filter dan link VIEW FULL PORTFOLIO ke `/anime-art-portfolio`, papan harga ringkas (nama layanan bisa diklik), 3 ulasan terbaik (bagian 4b), ajakan order | ORDER ▸ ke halaman komisi | anime illustration commission artist; vtuber artist |
| Portofolio | PORTFOLIO | Judul halaman saja, lalu semua karya di folder `bahan/`. Bar kategori ALL / ILLUSTRATION / EYE BANNER / LIVE2D menempel di atas saat digulir. Karya diklik tampil besar (lightbox) dengan PREV, NEXT, CLOSE, bisa ditutup dengan Esc. | ORDER ▸ | anime art portfolio; vtuber eye banner examples |
| Komisi dan kalkulator | COMMISSION | Kalkulator biaya, lalu WHAT'S INCLUDED yang berganti sesuai layanan yang dipilih, link ke ToS | REQUEST ON KO-FI ▸ | anime illustration commission price; live2d model commission price |
| ToS | TOS | Judul halaman saja, lalu 7 kotak: Before you order, What I won't draw, Payment, Turnaround, Revisions, Usage, Refunds (isi dari bagian 4; yang tidak ada di Ko-fi ditandai belum ada). Tombol "I AGREE ▸ REQUEST ON KO-FI" | REQUEST ON KO-FI ▸ | commission terms of service |
| Ulasan | REVIEWS | Judul halaman saja, tombol WRITE A REVIEW ▸, papan ACHIEVEMENTS UNLOCKED, semua ulasan (bagian 4b), lalu form LEAVE A REVIEW (bagian 5) | REQUEST ON KO-FI ▸ | starryann client reviews |
| Tentang | ABOUT | Judul halaman saja, lalu Annie di kiri dan kartu "PLAYER PROFILE": perkenalan dari Annie (bagian 6), lalu baris CLASS Illustrator, LANGUAGE ENG, PRONOUNS she/her, STATUS comms open (dari bio Ko-fi) | REQUEST ON KO-FI ▸ | about starryann illustrator |

Alamat halaman (nama file): `/` (layar Arcade), `/play` (beranda Pixel Blizzard), `/anime-art-portfolio`, `/commission-prices`, `/commission-rules`, `/commission-queue`, `/client-reviews`, `/about-starryann`.

Semua halaman selain layar Arcade memakai header dan footer yang sama persis. Halaman dalam (Portfolio, ToS, About) dibuka langsung dengan judul halaman, tanpa hero atau paragraf pembuka.

Catatan layar Arcade: halaman ini tetap harus terbaca mesin pencari, jadi punya `<h1>` berteks (misalnya nama StarryAnn dan layanannya, boleh disembunyikan secara visual dengan cara yang aman), deskripsi halaman, dan link teks biasa ke `/play`. Tambahkan link kecil "Skip intro ▸" untuk pengunjung yang ingin langsung masuk. Tombol INSERT COIN bisa dipakai dengan keyboard (Enter atau Spasi).

## 4. Layanan dan harga
Semua dari https://ko-fi.com/starryann/commissions per 5 Desember 2026, dalam USD.

**Anime Illustration (mulai $45)**
- Ukuran: Headshot (Icon) $45, Half body $70, Thigh up $80, Full body $90
- Add-ons: Background $75, Animation $75, Additional Character $65 (per karakter)
- Yang didapat: high-res artboard sampai 4000 px (ukuran lain bisa diminta), pilihan latar polos, gradasi, atau transparan, revisi tanpa batas di tahap sketsa, lisensi commercial use

**Eye Banner (mulai $45)**
- Harga dasar $45
- Yang didapat: file JPEG dan PNG transparan, ukuran 3000 x 1000 px 350 DPI (ukuran lain bisa diminta), commercial use, revisi tanpa batas selama tahap sketsa
- Add-ons: Animation $60, Accessories $15, Night Light & Day Light $40

**Live2D Model (mulai $100)**
- Model art: Bust up $100, Half body $200, Full body $300
- Rigging (opsional, ditambahkan ke model art): Bust up $100, Half body $200, Full body $300
- Yang didapat: PNG dan JPG resolusi tinggi, ekspresi gratis (Happy, Sad, Angry), commercial use untuk streaming, file MOC3 siap pakai di VTube Studio (kalau ambil rigging), revisi tanpa batas selama konsep atau sketsa yang disetujui tidak diubah, desain showcase gratis
- Add-ons (harga mulai): Extra Expression +$20, Extra Toggles +$30, Extra Outfit +$70, Extra Pet +$50

**Chibi Live2D Model (mulai $200)**
- Full body model art only $200, full model art + rigging $400
- Yang didapat: sama dengan Live2D Model
- Add-ons (harga mulai): Extra Expression $20, Extra Toggles $30, Extra Outfit $70, Extra Pet $50, VBridger $100

**Aturan order (ToS, berlaku semua layanan, dari Ko-fi dan Annie, 8 Desember 2026)**
1. Sebelum order: kirim referensi yang detail atau konsep yang jelas. Order lewat Ko-fi.
2. Tidak menerima NSFW eksplisit, kekerasan ekstrem, atau konten diskriminatif.
3. Pembayaran: pengerjaan dimulai setelah pembayaran awal diterima.
4. Waktu pengerjaan: art saja biasanya 14 sampai 20 hari; art + rigging atau animasi 15 sampai 30 hari; waktu pastinya mengikuti antrean.
5. Revisi: tanpa batas selama tahap sketsa, selama konsep atau sketsa yang sudah disetujui tidak berubah. Mengganti konsep atau meminta revisi besar setelah disetujui dikenakan biaya tambahan.
6. Hak pakai (satu aturan untuk semua layanan): commercial use sudah termasuk; untuk Live2D dan Chibi Live2D, commercial use berlaku untuk streaming. Karya boleh dipajang Annie di portofolio, kecuali klien membeli lisensi hak cipta (copyright license). Harga lisensi tidak dicantumkan: klien diminta menghubungi Annie lewat Ko-fi.
7. Tidak ada refund.

Teks publik ToS ditulis ulang dalam bahasa Inggris yang rapi tanpa mengubah arti aturannya, dan setiap syarat tetap utuh.

## 4b. Ulasan klien
13 ulasan bintang 5 dari riwayat pesanan Annie (Sep sampai Nov 2026), disalin kata per kata dari screenshot ke `bahan/ulasan.json` (teks, bulan, tag). Jangan mengubah, memperpendek, atau membetulkan ejaan ulasan. Nama klien tidak tampil di screenshot, jadi label kartu cukup "CLIENT · [BULAN TAHUN]"; ulasan yang ditandai `anonymized` memakai "ANONYMOUS CLIENT". Nama platform asal tidak dicantumkan.
- Beranda (PLAYER REVIEWS): 3 ulasan terbaik, yaitu ulasan nomor 1, 8, dan 10 di `ulasan.json` ("Working with Ann was an absolute delight!...", "I highly recommend working with Ann for any art commissions you may want!...", "Always a pleasure to commission Starry Ann!..."), link "ALL 13 REVIEWS ▸" ke `/client-reviews`.
- Halaman Reviews: semua 13 ulasan dalam kolom bertingkat, dan di atasnya papan "ACHIEVEMENTS UNLOCKED" yang menghitung tag dari semua ulasan (Amazing skills 13/13, Professional 12/13, Clear communication 12/13, On time delivery 11/13, Proactive updates 11/13, Very responsive 11/13, Great value 10/13, Above and beyond 10/13, Attentive to details 9/13, Receptive to feedback 8/13). Angka dihitung otomatis dari `ulasan.json`, bukan ditulis tangan.

## 5. Fitur dan jalur order
| Fitur | Keterangan | Perlu simpan data? |
|---|---|---|
| Layar Arcade pembuka | Kabinet arcade dari CSS: papan nama "STARRYANN✦", layar bergaris seperti TV lama berisi maskot Annie dan gelembung kata, joystick dan tombol hiasan, tombol kuning INSERT COIN yang masuk ke `/play` | Tidak |
| Nama pemain | Di layar Arcade ada kolom "PLAYER ONE:" (maks. 14 huruf, huruf besar). Nama disimpan di `sessionStorage` browser pengunjung (tidak dikirim ke mana pun) saat INSERT COIN ditekan, lalu tampil di label hero beranda "★ PLAYER ONE: [NAMA]". Kalau kosong, tampil "★ PLAYER ONE: CUTIE". Nama dibersihkan sebelum ditampilkan (teks biasa, bukan HTML). | Tidak, hanya di browser pengunjung |
| Pintasan "Buy me chocolatte" | Tombol kecil "♡ BUY ME CHOCOLATTE" menempel di kiri bawah layar di semua halaman, membuka https://ko-fi.com/starryann (halaman tip Ko-fi). Tidak menutupi tombol lain di HP. | Tidak |
| Maskot menyapa | Annie (file `bahan/Starryann png.png`, latar transparan) dengan gelembung kata. Setiap diklik, Annie melompat kecil dan kalimatnya berganti berurutan. Layar Arcade: "OH?? A VISITOR!! HIIII! 💕" → "Come on in, Cutie! 😍" → "Make yourself at home 🥰". Beranda: Annie hanya di sisi kanan hero, berdiri menempel di sudut kanan bawah bingkai karya Shybocchi, gelembung di atas kepalanya: "Hi! Annie here! ⋆˙⟡" → "On the hunt for some pretty art?" → "Need a hand? I've gotchu!". Di HP Annie pindah ke bawah bingkai supaya tidak menutupi karya. Maskot berupa tombol dengan label aksesibel. | Tidak |
| Jejak bintang di kursor | Saat kursor bergerak, muncul bintang kecil ✦ kuning bercahaya biru yang jatuh pelan lalu hilang (sekitar 0,9 detik, paling banyak 15 bintang sekaligus, hanya muncul setelah kursor bergerak lebih dari sekitar 20 px). Aktif di SEMUA halaman (Arcade, beranda, Portfolio, Commission, ToS, Reviews, About) lewat satu file `arcade.js`, mati di layar sentuh dan untuk pengunjung yang memilih kurangi gerakan (`prefers-reduced-motion`). Tidak menghalangi klik. | Tidak |
| Kalkulator komisi | Di halaman komisi. Langkah: 1 pilih layanan, 2 pilih ukuran (Live2D ada centang tambah rigging sesuai ukuran), 3 add-ons dengan tombol − dan + per item. Panel "SCOREBOARD" menampilkan rincian dan TOTAL yang langsung berubah. Di bawahnya, kotak WHAT'S INCLUDED berganti isi sesuai layanan yang dipilih (isi dari bagian 4 untuk keempat layanan). Halaman bisa dibuka dengan layanan terpilih lewat alamat `/commission-prices?service=illustration|eye-banner|live2d|chibi-live2d`. Kalau ada add-on "start from", tampil catatan bahwa total akhir bisa lebih tinggi. Selalu ada kalimat bahwa harga final dikonfirmasi Annie di Ko-fi, dan waktu pengerjaan "depending on the queue". Tombol REQUEST ON KO-FI. Semua angka dari bagian 4, ditaruh dalam satu daftar data di `calculator.js` supaya mudah diganti. | Tidak |
| Galeri "SELECT STAGE" | Filter ALL / ILLUSTRATION / EYE BANNER (tambah LIVE2D kalau karyanya ada), kartu bergeser dengan bayangan biru saat disentuh kursor | Tidak |
| Papan "HIGH SCORE MENU" | Harga mulai 4 layanan bergaya papan skor arcade di beranda. Nama layanan adalah link ke halaman komisi dengan layanan itu langsung terpilih (`?service=...`). Kalimat di bawahnya: "Sizes, add-ons and rules on the Commission page." | Tidak |
| Status komisi | Teks berkedip "COMMS: OPEN" di samping tombol utama, diganti di satu tempat | Tidak |
| Promo otomatis | Satu pengaturan promo di `calculator.js`: nama, persen, dan tanggal berakhir (contoh sementara: WINTER SALE, 25%, sampai 31 Desember 2026, menunggu keputusan Annie). Diskon HANYA untuk base price (ukuran/tier). Rigging dan semua add-on tetap harga normal. Saat promo aktif: banner kuning berkedip di atas halaman komisi ("★ WINTER SALE · 25% OFF" dan "Base price only · add-ons & rigging at normal price · until 31 Dec 2026"), harga mulai dan harga ukuran tampil dicoret dengan harga promo di sebelahnya, SCOREBOARD menampilkan baris potongan "WINTER SALE −25% (base price)", dan catatan "Mention the WINTER SALE when you request on Ko-fi so Annie applies it to your quote." Promo mati sendiri setelah tanggal berakhir, atau dengan mengisi persen 0. Harga dengan sen ditulis 2 angka desimal ($52.50). Harga di Ko-fi tidak ikut berubah, jadi Annie menerapkan potongan saat konfirmasi harga. | Tidak |
| Form ulasan klien | Di bawah halaman Reviews: rating bintang 1 sampai 5 (wajib), nama (opsional; kosong = anonim), teks ulasan (wajib, 10 sampai 600 karakter, ada penghitung karakter), tombol SUBMIT REVIEW. Setelah terkirim tampil "Thank you! It'll appear on this page once Annie approves it." Ada kolom jebakan tersembunyi (honeypot) untuk menangkal bot, dan teks ulasan selalu ditampilkan sebagai teks biasa, bukan HTML. | Ya, di Google Sheet milik Annie |
| Alur persetujuan ulasan | Ulasan baru masuk sebagai baris baru di Google Sheet "StarryAnn Reviews" (kolom: waktu, rating, nama, teks, approved). Annie mencentang kolom `approved` untuk ulasan yang mau ditampilkan. Halaman Reviews (dan papan ACHIEVEMENTS) mengambil ulasan yang sudah disetujui lewat Google Apps Script yang diterbitkan sebagai web app, lalu menampilkannya di bawah 13 ulasan dari `ulasan.json`. Kalau pengambilan gagal, 13 ulasan dari `ulasan.json` tetap tampil. Ulasan dari form tidak punya tag, jadi tidak ikut menambah hitungan ACHIEVEMENTS; papan hanya menambah jumlah total ulasan. | Ya, di Google Sheet milik Annie |
| Jalur order | Semua tombol order mengarah ke https://ko-fi.com/starryann/commissions | Tidak, order masuk di Ko-fi |

## 6. Gaya visual
- Arah desain: "Pixel Blizzard". Kesan dalam tiga kata: arcade, malam bersalju, berkilau.
- Warna: latar malam #070d2b, panel #0f1d4d, #0a1335, dan #13245c, biru es (aksen utama) #6fe3ff, putih salju #e9f6ff, teks lembut #c9defa dan #9fb8e0, kuning bintang (tombol dan bintang kursor, diambil dari mata amber di karya) #ffd86b, bayangan biru #1b3a8a
- Huruf judul: Press Start 2P (label, menu, judul, harga, gelembung kata). Huruf isi: Outfit.
- Elemen khas: langit berbintang dari titik-titik kecil di latar; kotak bergaris tebal 3 sampai 4 px dengan bayangan kotak tanpa blur (gaya piksel); tombol kuning dengan bayangan biru; teks berkedip "PRESS START", "CLICK ANNIE", dan status komisi; nama bagian bergaya game (SELECT STAGE, HIGH SCORE MENU, PLAYER REVIEWS, SCOREBOARD, GAME RULES). Tidak ada lapisan salju bergerak di latar (dihapus atas permintaan artist).
- Desain kasar yang disetujui (urutan bagian):
  - Layar Arcade: papan nama, layar dengan gelembung kata dan Annie (bisa diklik), "CLICK ANNIE" berkedip, baris kontrol (joystick hiasan, INSERT COIN ▸, dua tombol bulat hiasan), kaki kabinet, teks kecil "© STARRYANN · COMMS OPEN ON KO-FI".
  - Beranda `/play`: header (logo "STARRYANN✦", menu PORTFOLIO, COMMISSION, TOS, REVIEWS, ABOUT (tanpa FAQ), tombol kuning ORDER ▸); hero dua kolom (kiri: label "★ PLAYER ONE: [nama dari layar Arcade, atau CUTIE]", judul "StarryAnn's Art Arcade", perkenalan "hiii, I'm Annie ⋆˙⟡ I make anime illustrations, eye banners and Live2D models for VTubers, streamers and OC lovers. sparkly eyes, starry skies, zero boring vibes. pick your service and let's make your character shine ✦", tombol "INSERT COIN ▸ ORDER", status "COMMS: OPEN"; kanan: karya Shybocchi dalam bingkai biru es dengan keterangan "STAGE 01 · SHYBOCCHI", Annie dan gelembung kata di sudut kanan bawah); SELECT STAGE; HIGH SCORE MENU (4 baris harga mulai, link ke halaman komisi); PLAYER REVIEWS (3 ulasan terbaik); ajakan order berlatar biru es "PRESS START", "Ready for your own stage?", tombol ORDER ON KO-FI ▸; footer (Ko-fi, X, Discord).
  - Halaman komisi: judul "Build your order", kalkulator dua kolom (pilihan di kiri, SCOREBOARD menempel di kanan; di HP bertumpuk), kotak WHAT'S INCLUDED, GAME RULES (TOS), footer.
- Teks About (dari Annie, dipakai apa adanya): "hiii, I'm Annie ⋆｡°✩ I create anime illustrations, eye banners, and Live2D models for VTubers, streamers, and anyone with an OC they absolutely adore." lalu "expect sparkly eyes, dreamy starry skies, and colors that feel like a cozy winter night. I spend way too much time drawing, usually with an iced chocolate and a slice of cheesecake by my side 💕"
- Footer semua halaman: "© StarryAnn · All art drawn by hand, no generative AI" (sudah dikonfirmasi Annie) dan link Ko-fi, X, Discord.
- Catatan koreksi: deretan eye banner di bawah hero dihapus; lapisan salju bergerak dihapus; harga dari Ko-fi; tab REVIEWS ditambahkan; VGen dihapus dari web; ditambah layar Arcade, maskot menyapa, jejak bintang, dan kalkulator; revisi 5 Desember sore: sapaan baru, Annie di kanan, judul baru, perkenalan bergaya santai, halaman Portfolio, ToS, dan About terisi, WHAT'S INCLUDED per layanan.

## 7. Bahan
| Bahan | Status | Lokasi file |
|---|---|---|
| Karya Tampil | Ada (ilustrasi dan eye banner; Live2D belum ada) | folder `bahan/`: Shybocchi - Anime Illustration.jpg, RosurinVT.jpg, 261030-ANIMEILLUST-VENOMSCALES.jpg, ANIMEILLUST-VENOMSCALES.jpg, 260929-ANIMEILLUST-BELETHRINDOU.jpg, Vain - Anime Illustration.jpg, Shybocchi - Eye Banner.jpg, Starryann - Eye Banner.jpg, STARRYANN_S EYEBANNER.jpg, eye-hachimitsuvespa.jpg, eye-kittyko.jpg |
| Maskot | Ada | `bahan/Starryann png.png` (latar transparan) |
| Logo | Belum ada, pakai logo teks "STARRYANN✦" | belum ada |
| Teks harga, add-ons, yang didapat, ToS | Ada | bagian 4 (dari Ko-fi) |
| Cerita untuk halaman About | Ada, dari Annie | bagian 6 |
| Ulasan klien | Ada, 13 ulasan | `bahan/ulasan.json` (bagian 4b) |
| Akun resmi | Ada | Ko-fi https://ko-fi.com/starryann · X https://x.com/StarryAnn__ · Discord https://discord.com/users/1294194698499526693 |

## 8. Teknologi dan tempat tayang
- Tingkat web: statis dengan layanan (HTML, CSS, dan sedikit JavaScript; form ulasan memakai Google Sheet + Google Apps Script milik Annie, tanpa server sendiri)
- Yang mengganti isi: lewat Claude Code
- Hosting: Cloudflare Workers static assets, paket gratis, otomatis dari GitHub (sejak 21 Des 2026)
- Akses Claude Code ke hosting: lewat `git push` ke `main` setelah Annie setuju; akun Cloudflare dipegang Annie
- Email domain: belum ditentukan
- Video: animasi MP4 kecil di folder web, video rigging lewat YouTube
- Domain: starryann.com (dibeli Annie di Hostinger, DNS di Cloudflare)
- Form dan fitur data: form ulasan ke Google Sheet + Apps Script (dibuat Annie dengan akun Google-nya sendiri, dipandu langkah demi langkah di Tahap 4 Fitur; alamat web app disimpan di satu baris pengaturan di `reviews.js`, bukan kunci rahasia). Order tetap lewat Ko-fi. Sebelum Apps Script siap, form tampil tapi tombolnya menjelaskan bahwa form belum aktif.
- Crawler AI: opsi A (21 Des 2026), pencarian AI boleh, pelatihan model ditolak; Googlebot tidak pernah diblokir

## 9. Rencana tahap
| No | Tahap | Status |
|---|---|---|
| 1 | Menyiapkan proyek dan semua halaman | Selesai (4 Des, dibangun ulang 8 Des 2026) |
| 2 | Kerangka dan tampilan halaman lain | Selesai (8 Des, revisi 11 Des 2026) |
| 3 | Isi halaman | Selesai; menunggu 2 link YouTube video rigging dan lagu STARLIGHT TUNES dari Annie |
| 4 | Fitur | Selesai 11 Des 2026 (form ulasan aktif; web app masih kode lama) |
| 5 | Rapi di HP | Dicek di 375 px di pratinjau; belum dicek di HP asli |
| 6 | SEO dasar dan kecepatan | Selesai 12 Des 2026; bagian yang butuh domain siap dijalankan di Tahap 8 |
| 7 | Tayang | Selesai (GitHub Pages 18 Des, pindah ke Cloudflare 21 Des 2026) |
| 8 | Domain | Selesai 21 Des 2026 (starryann.com) |
| 9 | Daftar ke Google dan cek indeks | Terdaftar dan indeks diminta 21 Des 2026; cek ulang 24 sampai 28 Des dan 4 sampai 18 Jan |
| 10 | Panduan merawat | Ditulis 23 Des 2026 di `PANDUAN.md` (hanya di laptop Annie); Annie belum mencoba mengganti satu karya sendiri |

## 10. Catatan keputusan
- 24 Desember 2026: notifikasi Discord untuk order PayPal (pilihan Annie) dan laporan dari halaman web sebagai jalur cadangan webhook PayPal. Sudah tayang dan pesan tesnya diterima Annie; belum terbukti dengan pembayaran sungguhan.
- 24 Desember 2026: Studio tahap 4 dibangun: tab PEMASUKAN (bulan ini, per bulan, per layanan, belum lunas, kurs rupiah) dan tanggal bayar di setiap order. Diuji di pratinjau, lalu tayang atas izin Annie. Uji webhook PayPal Sandbox belum berhasil: kiriman PayPal tidak sampai, statusnya Pending.
- 24 Desember 2026: antrian terbukti jalan di starryann.com. Atas permintaan Annie dibangun penerima order PayPal otomatis (opsi A: PayPal dulu, Ko-fi menyusul), dengan tanda BARU yang harus disetujui Annie. Menunggu push dan pemasangan webhook di akun PayPal Annie.
- 24 Desember 2026: karya pertama lewat Studio (AmaLee) berhasil tayang; tanpa label FAN ART (keputusan Annie). Studio tahap 3 dibangun: tab ANTRIAN dan halaman publik `/commission-queue`. Pilihan Annie: nama disamarkan, tahap QUEUE / WIP / DONE, halaman sendiri. Data order disimpan pribadi di Cloudflare, bukan di GitHub. Tayang 24 Desember 2026.
- 4 Desember 2026: arah desain "Pixel Blizzard" (Arah A) dipilih dari tiga arah.
- 4 Desember 2026: bahasa web Inggris untuk pasar global.
- 5 Desember 2026: semua order lewat Ko-fi; VGen tidak dicantumkan di web.
- 5 Desember 2026: ditambah layar Arcade pembuka, maskot Annie yang menyapa saat diklik, jejak bintang di kursor, dan kalkulator komisi.
- 5 Desember 2026: harga, add-ons, yang didapat, dan ToS diambil utuh dari halaman komisi Ko-fi.
- 8 Desember 2026: promo otomatis hanya untuk base price; rigging dan add-ons tidak didiskon. Besaran dan tanggal promo masih contoh (25% sampai 31 Desember 2026).
- 8 Desember 2026: form ulasan memakai Google Sheet + persetujuan Annie (bukan tampil langsung) supaya aman dari spam dan ulasan palsu, tanpa server sendiri.
- 8 Desember 2026: 13 ulasan asli disalin dari screenshot Annie; 3 terbaik di beranda, semuanya di halaman Reviews.
- 8 Desember 2026: FAQ dihapus; ToS diperbarui (antrean, revisi besar berbayar, satu aturan hak pakai, portofolio dan copyright license); isi Anime Illustration dari Annie; nama pemain di layar Arcade; pintasan Buy me chocolatte; klaim tanpa AI dikonfirmasi; link Discord diganti.
- 5 Desember 2026: judul beranda "StarryAnn's Art Arcade"; sapaan maskot dari Annie; halaman dalam dibuka langsung dengan judul.

## 11. Catatan perubahan
- 24 Desember 2026: tab Portofolio di Studio tayang dan simpan pertama Annie berhasil (beranda jadi 12 karya, 3 per jenis). Ditambah pilihan "Jadikan utama" untuk gambar besar di atas beranda.
- 23 Desember 2026: Studio tahap 2 (portofolio) dibangun: tambah, ubah, urutkan, sembunyikan karya, pilih isi beranda dengan ★, dan tempel link YouTube Live2D. Pilihan Annie: beranda dipilih sendiri, karya yang dihapus disembunyikan dulu, link YouTube bisa ditempel sendiri. Daftar karya pindah ke `worker/karya.json`; kartu di Portfolio dan beranda dirakit darinya. Di beranda, Vain dan Belethrindou bertukar tempat karena urutan kini mengikuti Portfolio.
- 23 Desember 2026: Studio tahap 1 menyala di starryann.com/studio. Annie memasang Cloudflare Access dan 4 Secret; login, simpan, dan mengembalikan harga Eye Banner berhasil di web yang tayang. Annie mengubah harga mulai Anime Illustration dari $70 jadi $45 lewat Studio (sama dengan harga Headshot).
- 23 Desember 2026: panduan merawat ditulis di `PANDUAN.md`, hanya di laptop atas permintaan Annie (tidak dikirim ke GitHub). README diringkas jadi keterangan proyek dan catatan teknis. Bagian 8 dan status tahap 7 sampai 10 di file ini disesuaikan. Studio: email login tidak lagi ditulis di pesan commit, karena repositorynya publik.
- 18 Desember 2026: web tayang di GitHub Pages (https://productions3optimasi.github.io/starryann-website/), atas permintaan Annie lewat `starryann-website-fixed-v2.zip`. Isi ZIP dibandingkan dulu: sama dengan versi terakhir, hanya link antarhalaman diubah ke `play.html` dan seterusnya (relatif), `404.html` memakai `/starryann-website/`, ditambah workflow GitHub Actions. Sebagian perubahan sudah diunggah Annie lewat web GitHub (17 Des); sisanya dipasang dari ZIP. Repository diubah Annie menjadi Public. Hosting di bagian 8: GitHub Pages untuk sementara; catatan bahwa GitHub Pages tidak dimaksudkan untuk web yang terutama melayani transaksi komersial (web ini punya PayPal), jadi Cloudflare atau domain sendiri tetap dipertimbangkan.
- 19 Desember 2026: ukuran tampilan besar (lightbox) diseragamkan atas permintaan Annie. Setiap karya kini terbuka selebar layar yang muat, maksimal 76% tinggi layar, sesuai bentuknya: video showcase Live2D sama besar dengan Katsumi Nata, animasi MollyTheRave musim gugur sama dengan ilustrasi lain, dan semua eye banner sama dengan Shybocchi. File yang kecil (eye banner 780 px, animasi 800 px) ikut diperbesar, jadi bisa sedikit kurang tajam. Ilustrasi berdiri (VenomScales) tetap berdiri.
- 19 Desember 2026: 6 karya Live2D baru dari Annie dipasang di Portfolio (STAGE 18 sampai 23): model TimberTallow, Velora Jester, Zaire Kallen, lalu Chibi Shylily (fan art, dengan video YouTube `UYQGo2Bn8X4`), DefnotaCat, dan TimberTallow. Kini 9 kartu Live2D, 3 baris rapi. Kartu chibi berlabel CHIBI LIVE2D dan ikut filter LIVE2D. Beranda tidak diubah (tetap 3 Live2D).
- 19 Desember 2026: atas permintaan Annie, Chibi Live2D dipisah: tombol filter baru CHIBI LIVE2D di Portfolio, kartu chibi (STAGE 21 sampai 23) memakai `data-kind="chibi-live2d"`. Filter LIVE2D kini hanya model biasa (STAGE 15 sampai 20).
- 19 Desember 2026: atas permintaan Annie, karya animasi (ANIMATED) dan video rigging (SHOWCASE) kini terbuka dengan gambar diamnya dulu di tampilan besar. Animasi atau video baru diputar setelah pengunjung menekan tombol PLAY di pojok kanan atas gambar. Untuk animasi tombol itu tetap ada dan berganti PLAY / PAUSE; untuk video YouTube tombolnya hilang setelah video mulai, karena YouTube punya tombol pause sendiri (revisi Annie: sudah dicoba di tengah gambar, di antara PREV dan NEXT, dan di pojok kanan bawah). Karena diputar atas pilihan pengunjung, animasi kini juga bisa diputar oleh pengunjung yang memilih 'kurangi gerakan' di perangkatnya.
- 19 Desember 2026: eye banner baru SunnyInOrbit dari Annie dipasang di Portfolio sebagai STAGE 15. Kini 6 eye banner (2 baris rapi); nomor Live2D bergeser jadi STAGE 16 sampai 24 (chibi 22 sampai 24).
- 19 Desember 2026: eye banner Shybocchi kini punya versi animasi dari Annie (`RECENT ORDER/Shybocchi - Eye Banner.mp4`, 3000×1000, 12 detik, 22 MB) dipasang sebagai `gallery/shybocchi-eye-banner-animated.mp4` (1600×534, 1,4 MB) dengan label ANIMATED di Portfolio (STAGE 10) dan beranda (STAGE 05).
- 21 Desember 2026: Annie membeli domain starryann.com (di Hostinger) dan memilih pindah hosting ke Cloudflare (Workers static assets, paket gratis), menggantikan GitHub Pages yang tidak dimaksudkan untuk web jualan. Alasan: web menerima PayPal; syarat Developer Platform Cloudflare membolehkan menyimpan konten, jadi 6 animasi MP4 (1 sampai 3 MB) tetap di folder web (dicek 21 Des 2026). Disiapkan: `wrangler.jsonc` (folder `./site`, halaman 404), `404.html` memakai alamat dari `/`, canonical/og/sitemap/robots diisi https://starryann.com lewat `alat/pasang-domain.py`. Belum tayang: menunggu Annie membuat akun Cloudflare, menambahkan starryann.com, dan mengganti nameserver di Hostinger. robots.txt sementara mengizinkan semua crawler; keputusan crawler AI masih menunggu Annie.
- 21 Desember 2026: starryann.com TAYANG di Cloudflare. Annie mengganti nameserver di Hostinger (anton/marjory.ns.cloudflare.com), menyambungkan repo lewat Workers Builds (proyek `starryann-website`), menghapus A/CNAME lama ke Hostinger, dan memasang starryann.com serta www.starryann.com sebagai Custom Domain. HTTPS aktif (sertifikat Google Trust Services). Dicek: semua halaman 200, 404 bergaya, animasi dan paypal.js ada, README/wrangler tidak bisa dibuka publik. workers.dev dimatikan lewat `wrangler.jsonc`. GitHub Pages diubah jadi pengalih (`pengalih-github/`) ke starryann.com.
- 21 Desember 2026: Always Use HTTPS dinyalakan di Cloudflare; alamat http:// kini dialihkan (301) ke https://. HSTS belum dinyalakan.
- 21 Desember 2026: Tahap 9 dimulai. Dicek di starryann.com: robots.txt tidak memblokir, sitemap.xml terbuka dan ke-7 alamatnya 200, tidak ada noindex di halaman mana pun. Link antarhalaman diganti ke alamat bersih (`/play` dan seterusnya) supaya Google tidak melewati pengalihan 307 dari `.html`; cek SEO tinggal catatan header/footer Arcade yang disengaja.
- 21 Desember 2026: starryann.com terverifikasi di Google Search Console (properti Domain, lewat Cloudflare). Daftar cek ulang ditulis di README.
- 21 Desember 2026: keputusan crawler AI dari Annie: opsi A. robots.txt menolak crawler pelatihan AI (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended, meta-externalagent) dan mengizinkan sisanya, termasuk Googlebot, Bingbot, dan crawler pencarian AI (OAI-SearchBot, Claude-SearchBot, PerplexityBot). Aturan ditulis oleh `alat/pasang-domain.py`.
- 21 Desember 2026: atas permintaan Annie, baris kecil di bawah judul WINTER SALE ("Base price only · add-ons & rigging at normal price · until 31 Dec 2026") dihapus dari halaman Commission Prices. Judul "★ WINTER SALE · 25% OFF" dan hitungan diskon di kalkulator tetap.
- 22 Desember 2026: Annie menjelaskan harga add-on Live2D dan Chibi Live2D (Extra Expression $20, Extra Toggles $30, Extra Outfit $70, Extra Pet $50) adalah harga pasti per buah, bukan harga mulai (2 ekspresi = $40). `addonsFrom` diubah jadi `false` untuk keduanya, jadi kalkulator tidak lagi menulis "from +" dan pesanan Live2D dengan add-on kini bisa dibayar lewat PayPal. Saat ini tidak ada add-on harga mulai, jadi semua pesanan bisa lewat PayPal; logika quoteFirst tetap ada kalau nanti dibutuhkan.
- 22 Desember 2026: permintaan Annie: semua tombol order dan "REQUEST ON KO-FI" di luar halaman komisi diarahkan ke `/commission-prices`, satu tombol per tempat. /play PRESS START jadi ORDER, About dan Client Reviews jadi ORDER, ToS jadi "I AGREE ▸ ORDER" (link kedua "BUILD YOUR ORDER OR PAY WITH PAYPAL" dihapus). Kalimat ToS 01 tentang add-on harga mulai dihapus karena sudah tidak berlaku. Yang tetap ke Ko-fi: tombol REQUEST ON KO-FI di kalkulator (di samping PayPal), link KO-FI di footer dan layar Arcade, dan tombol BUY ME CHOCOLATTE.
- 22 Desember 2026: dashboard artist. Annie ingin: antrian order, papan antrian publik, ubah isi web sendiri (portofolio, harga, diskon), ringkasan pemasukan. Pilihan Annie: opsi B, halaman rahasia starryann.com/studio dikunci Cloudflare Access (login kode email). Rencana: SIMPAN menulis perubahan ke repo GitHub lewat kunci yang disimpan Annie di pengaturan Cloudflare (bukan di repo), lalu Cloudflare menayangkan, supaya harga dan karya tetap HTML untuk Google dan ada riwayat untuk dikembalikan. Dibangun bertahap: 1 harga, sale, COMMS; 2 portofolio; 3 antrian dan papan publik; 4 pemasukan. Video MP4 tetap lewat Claude. Rancangan tampilan tahap 1: `rancangan/studio-tahap1.html` (tidak tayang, menunggu persetujuan Annie).
- 22 Desember 2026: Studio tahap 1 dibangun (Annie: "Oke, bangun"). Harga, sale, dan COMMS dipindah ke `site/js/prices.js`; angka "from" di HTML diberi penanda `data-from`. `worker/studio.js` + `worker/studio.html` melayani starryann.com/studio dan /api/studio (kunci Cloudflare Access + pemeriksaan ulang token, simpan lewat commit GitHub, riwayat, muat versi sebelumnya). Ditambah kolom "Harga mulai (from)" per layanan, yang belum ada di rancangan. Diuji dengan GitHub tiruan; ditemukan dan diperbaiki bug penggantian harga ($120 terbaca sebagai "$12"). Menunggu Annie memasang Access dan kunci GitHub (panduan di README).
- 16 Desember 2026: Client ID PayPal Live dari Annie dipasang (dicek: lingkungan production). Web memilih sendiri: di laptop (localhost) memakai Sandbox, di web yang tayang memakai Live. Setelah bayar kini muncul jendela popup PAYMENT RECEIVED (THANK YOU, nomor pesanan, tombol ke Discord dan X Annie); pesan yang sama tetap ada di halaman, dan saat popup ditutup halaman bergulir ke sana (permintaan Annie).
- 16 Desember 2026: Client ID PayPal Sandbox dari Annie dipasang. Uji bayar Sandbox berhasil (Annie: pembayaran masuk, nomor pesanan muncul). Perbaikan: setelah bayar, halaman kini otomatis bergulir ke pesan PAYMENT RECEIVED (sebelumnya pesannya muncul di luar layar). Client ID Live perlu dipasang sebelum web tayang.
- 15 Desember 2026: video showcase Live2D dari YouTube Annie dipasang: Shenanigami (NL9lalBRQTE) dan WeatheringCandy (g9lIsbTgY0k), di Portfolio (STAGE 15, 17) dan beranda. Kartunya berlabel SHOWCASE; saat diklik, video diputar di lightbox lewat youtube-nocookie.com (baru dimuat saat diklik, tidak autoplay untuk "kurangi gerakan"), dan STARLIGHT TUNES otomatis berhenti.
- 15 Desember 2026: pembayaran langsung lewat PayPal ditambahkan di kalkulator (`site/js/paypal.js`, opsi A: tombol PayPal resmi tanpa server). Keputusan Annie: klien boleh bayar penuh atau 2x (50% saat order, 50% sebelum file final, ditagih lewat PayPal Invoice); bayar langsung tanpa cek brief dulu; pesanan dengan add-on berharga "from" (Live2D, Chibi Live2D) tidak bisa lewat PayPal dan harus lewat Ko-fi; tepat sebelum bayar klien memilih Discord atau X dan mengisi username, yang ikut tercatat di transaksi PayPal; setelah bayar muncul tombol ke Discord dan X Annie. ToS diperbarui: aturan 01 (Ko-fi atau PayPal), 03 (bayar penuh atau 2 bagian), 07 (No refunds, kecuali Annie menolak pesanan sebelum mulai, refund penuh). Tombol PayPal masih tersembunyi sampai Client ID diisi; uji Sandbox menunggu Client ID dari Annie. Tahap 7 (hosting) ditunda sementara.
- 12 Desember 2026: proyek disambungkan ke GitHub (repository Private `productions3optimasi/starryann-website`) dan diunggah atas permintaan Annie. Identitas commit kini akun GitHub Annie dengan alamat noreply.
- 12 Desember 2026: 2 animasi baru dari folder `ANIMASI` dipasang: Vain (1,1 MB, di Portfolio dan beranda) dan MollyTheRave musim gugur (1,6 MB, dari GIF 800x450, Portfolio). Kini 5 karya berlabel ANIMATED.
- 12 Desember 2026: 2 ilustrasi baru dari Annie ditambahkan ke Portfolio: STAGE 08 WitchHazelHyena (gadis berpedang di hutan) dan STAGE 09 MollyTheRave (musim gugur). Sumber di `bahan/ilustrasi/`. Ilustrasi kini 9, jadi 3 baris penuh; eye banner jadi STAGE 10 sampai 14, Live2D 15 sampai 17.
- 12 Desember 2026: gambar diam Mollytherave diganti dengan versi static dari Annie (1600x900, `bahan/animasi/mollytherave-static.png`), dipakai di kartu galeri dan sebagai gambar awal video di lightbox.
- 12 Desember 2026: animasi dari folder `ANIMASI` (disalin ke `bahan/animasi/`) dipasang. FFmpeg 9.1 dipasang lewat winget atas persetujuan Annie. Ketiga animasi 12 detik diperkecil jadi video MP4 tanpa suara 1280 px: Shybocchi 2,6 MB, Venomscales 1,6 MB, Mollytherave 1,5 MB (asli 21 sampai 23 MB). Di Portfolio kartunya tetap gambar diam dengan label kuning ANIMATED; saat diklik, animasi diputar berulang di lightbox (pengunjung dengan "kurangi gerakan" tetap melihat gambar diam). Mollytherave (ilustrasi salju, baru) masuk sebagai STAGE 07; eye banner jadi STAGE 08 sampai 12, Live2D 13 sampai 15. Karena ilustrasi kini 7, baris ketiga Portfolio berisi 1 ilustrasi dan 2 eye banner.
- 12 Desember 2026: Tahap 6 (SEO dasar dan kecepatan). Pillow 13 dipasang atas persetujuan Annie. `alat/buat-webp.py` membuat salinan WebP semua gambar galeri (total 3,6 MB jadi 2,1 MB, sekitar 40% lebih ringan); halaman memakai `<picture>` dengan WebP dan JPG/PNG sebagai cadangan, lightbox memakai WebP. Beranda kini sekitar 0,5 MB saat semua gambar dimuat. `alat/pasang-domain.py` disiapkan untuk Tahap 8: mengisi canonical, og:url, og:image (gambar share 1200x630), sitemap.xml, dan robots.txt sekali jalan; diuji pada salinan dengan alamat percobaan, cek SEO hanya menyisakan header/menu Arcade yang disengaja. Tidak ada link rusak. Keputusan crawler AI di robots.txt masih menunggu Annie (sementara semua boleh).
- 12 Desember 2026: Annie menerbitkan ulang Apps Script (alamat web app tetap sama). Ulasan uji TEST 6 dikirim lewat form, dicek dan dikosongkan Annie di spreadsheet.
- 11 Desember 2026: tombol musik diberi nama "✦ STARLIGHT TUNES: OFF / ON" (pilihan Annie dari JUKEBOX, STARLIGHT TUNES, COZY MODE), mengambil dari slogan "Where starlight meets painted emotions". Muat bersama tombol chocolatte di layar HP 375 px.
- 11 Desember 2026: BGM. Annie memilih opsi A: musik buatan manusia berlisensi bebas (bukan buatan AI, sesuai janji "no generative AI"; bukan musik curian). Tombol "♪ BGM: OFF/ON" di kanan bawah semua halaman sudah dibuat di `arcade.js`, musik mati sampai pengunjung menyalakannya, dan lanjut dari detik yang sama saat pindah halaman. Tombol baru muncul setelah file lagu ditaruh di `site/audio/` dan `BGM_FILE` diisi. Video rigging: Annie memilih YouTube; menunggu link dari Annie.
- 11 Desember 2026: 3 karya Live2D dari Annie (folder `PORTOFOLIO STARRYANN/NEW PORTOFOLIO`, disalin ke `bahan/live2d/`) dipasang: Shenanigami, Katsumi Nata (file `Starryann.png`), WeatheringCandy. Gambar showcase 16:9 jadi STAGE 12 sampai 14 di Portfolio (kotak NO SAMPLE YET dihapus) dan STAGE 08 sampai 10 di beranda (beranda kini 9 karya, 3 baris, dengan filter LIVE2D). Video rigging Shenanigami dan WeatheringCandy (sekitar 1 menit, 64 sampai 70 MB) belum dipasang: perlu diperkecil dulu. Annie sudah mengatur spreadsheet ulasan ke Restricted.
- 11 Desember 2026: revisi Annie untuk ulasan: link di beranda jadi "ALL REVIEWS" (tanpa angka). Papan ACHIEVEMENTS tidak menampilkan angka (tanpa "13/13" dan tanpa TOTAL REVIEWS), hanya nama tag dan batang, dan hanya tag yang muncul di minimal 10 ulasan (8 tag; Attentive to details dan Receptive to feedback tidak tampil). Ini menggantikan rincian angka di bagian 4b.
- 11 Desember 2026 (akhir sesi): Annie menghapus TEST 3 dan TEST 4; TEST 5 tidak bisa dihapus karena tinggal satu baris di bawah baris beku, jadi isinya dikosongkan Claude. Tab "Reviews" kini bersih, siap menerima ulasan asli di baris 2. Kalau kolom approved hanya bertulisan FALSE tanpa kotak centang, setujui dengan Insert > Checkbox lalu centang, atau ketik TRUE.
- 11 Desember 2026: uji kedua sampai keempat masih jatuh di baris 1001 karena web app tetap menjalankan kode lama walau Annie sudah menerbitkan ulang. Atas persetujuan Annie, Claude merapikan tab "Reviews" lewat koneksi Google Sheets: baris kosong berisi kotak centang dihapus. Uji kelima masuk di baris 4 dengan kotak centang. Di tab ada 3 baris uji (TEST 3, 4, 5) yang perlu dihapus Annie. Tab "Reviews" jangan dihapus lagi.
- 11 Desember 2026: ulasan uji (nama TEST) dikirim lewat form atas persetujuan Annie dan berhasil masuk ke tab "Reviews", tapi jatuh di baris 1001 karena kode lama memasang kotak centang di seluruh kolom E. `alat/apps-script-ulasan.gs` diperbaiki: kotak centang kini hanya dipasang di baris ulasan baru. Annie perlu menempel ulang kode dan menerbitkan versi baru.
- 11 Desember 2026: form ulasan diaktifkan. Annie memasang Apps Script di Google Sheet "REVIEW STARRYANN" dan memberi alamat web app; alamat dipasang di `site/js/reviews.js`. Tombol kini SUBMIT REVIEW. Pengambilan ulasan yang disetujui sudah dicek (masih kosong); kiriman uji belum dilakukan.
- 11 Desember 2026: BLUEPRINT.md proyek diganti dengan versi dari `starryann-terbaru.zip` atas permintaan Annie. `bahan/ulasan.json` (13 ulasan) disalin ke proyek; file karya tidak ditimpa.
- 11 Desember 2026: ulasan klien dipasang. Data ditanam di `site/js/ulasan-data.js` (dibuat `alat/rakit-ulasan.ps1`, teks sama persis dengan `ulasan.json`, tanpa fetch). Beranda: ulasan 1, 8, 10 dan link "ALL 13 REVIEWS". Halaman Reviews: 13 ulasan (nomor 6 "ANONYMOUS CLIENT") dan ACHIEVEMENTS yang dihitung otomatis (Amazing skills 13/13 sampai Receptive to feedback 8/13). Form ulasan menunggu Google Sheet + Apps Script Annie. Dicek di pratinjau 1280 px dan 375 px.
- 11 Desember 2026 (sudah ada di kode, belum di bagian 4/5): revisi Annie: panah ▸ kecil dan sejajar huruf; galeri kartu kecil 3 per baris (ilustrasi 16:9, eye banner 3:1 seragam), beranda 3 ilustrasi + 3 eye banner; pilihan ukuran satu baris; centang "Add Rigging" dengan "VBridger" di sebelahnya: Live2D Model $300 (baru), Chibi Live2D $100 (pindah dari add-on), tidak didiskon promo; label About sejajar. Link layanan tetap `#eye-banner` (bukan `?service=`) supaya lolos cek SEO; `?service=` tetap dipahami.
- 4 Desember 2026: blueprint versi 1 dibuat dari desain kasar di chat. Belum ada kode.
- 8 Desember 2026: ulasan klien ditambahkan (bagian 4b, `bahan/ulasan.json`).
- 8 Desember 2026: form ulasan klien ditambahkan, tampil otomatis setelah disetujui Annie di Google Sheet.
- 8 Desember 2026: blueprint versi 4 dengan revisi Annie tanggal 8 Desember. Belum ada kode.
- 5 Desember 2026: blueprint versi 3: revisi sapaan, posisi maskot, judul, perkenalan, Portfolio dengan lightbox, ToS, About, WHAT'S INCLUDED per layanan, link HIGH SCORE MENU. Belum ada kode.
- 5 Desember 2026: blueprint versi 2: layar Arcade, maskot, jejak bintang, kalkulator, detail Ko-fi, link X dan Discord, VGen dihapus. Belum ada kode.
