# BLOOM

## Ringkasan
Aplikasi web gaya hidup sihat, Bahasa Melayu, untuk pengguna baru. HTML, CSS dan JavaScript biasa: tiada build, tiada database. PHP hanya untuk AI, tip harian dan peringatan. Rekod disimpan dalam localStorage telefon.

## Struktur fail
- `index.html`: rangka halaman
- `style.css`: rupa (design D Hijau Segar; blok akhir ialah rupa premium: kaca palsu, menu terapung, efek)
- `pref.js`: bahasa (Melayu, Inggeris) dan warna (auto, cerah, gelap). Dimuat dalam <head>. Teks baru: tulis `T('teks Melayu')` dan tambah terjemahan dalam `TR`
- `foods.js`: 30 makanan, kcal, dan nama Inggeris
- `app.js`: semua fungsi. `V` = halaman, `A` = butang, `clean()` = tapis data masuk
- `sw.js`: guna tanpa internet. TUKAR nombor `V` setiap kali fail berubah
- `ai.php`: penghubung ke Google Gemini. Kunci dibaca dari `~/bloom-rahsia/kunci.txt`, di luar public_html. Had guna di bahagian atas fail
- `lib.php`: fungsi PHP yang dikongsi (had guna, Gemini, simpan fail JSON)
- `tip.php`: satu tip sehari daripada 14 bahan rasmi KKM (senarai `BAHAN`), diringkaskan Gemini, disimpan di `~/bloom-rahsia/tip.json`
- `push.php`: langganan notifikasi dan tandatangan VAPID. Kunci dicipta sendiri di `~/bloom-rahsia/vapid.json`; langganan di `langgan.json`
- `cron.php`: dijalankan setiap 5 minit oleh Cron Jobs cPanel. Hantar peringatan yang sampai masa dan sediakan tip harian
- `CARA-HIDUPKAN-AI.md`: cara ambil dan simpan kunci
- `CARA-NAIKKAN.md`: cara kemas kini laman
- `.cpanel.yml`: senarai fail yang cPanel salin ke folder laman

## Dah dibuat (Fasa 1)
Makanan, air, tabiat, senaman, langkah, mood, tidur, berat, graf 7 dan 30 hari, simpan dan pulihkan salinan, guna tanpa internet.

## Tambahan 27 Disember 2026
Dwibahasa, mod gelap, butang Pasang (PWA) di Profil, gambar makanan (AI), halaman Tips dengan Piramid Makanan Malaysia 2020 dan Pinggan Sihat.

## Tambahan 28 Disember 2026
Botol air dengan peratus di Utama, sasaran air dalam liter, peringatan air, gula dan tip (Web Push), tip harian KKM, butang + 1 gelas pada notifikasi, kiraan hari berturut, ingatan simpan salinan, kad Kurangkan gula.

## Keputusan penting
- Peringatan: push dihantar TANPA isi. `sw.js` susun ayat daripada `keadaan.json` (cache `keadaan`) dalam telefon, jadi server tak tahu berapa air diminum. Gelas daripada notifikasi masuk `tunda.json`, kemudian `ambilTunda()` pindahkan ke rekod.
- JANGAN padam `vapid.json`: semua telefon perlu buka BLOOM semula untuk melanggan semula.
- Carian Google melalui Gemini hanya ada dalam pelan berbayar. Sebab itu server muat turun bahan KKM terus dan AI hanya meringkaskannya.
- iPhone: notifikasi hanya selepas BLOOM dipasang di skrin utama.
- Design D. Repo: CW-Fyp/bloom. Alamat utama: bloom.sabalaksa.cc di cPanel; GitHub Pages untuk percubaan.
- Sasaran kalori kosong pada mula dan minimum 1,200, ikut prinsip "tiada diet ekstrem".
- Semua teks pengguna melalui `esc()` sebelum dipapar.
- Rupa premium: kaca palsu tanpa blur (ringan untuk telefon lama), menu terapung. Efek daripada Katalog Efek HTML areef: kaca palsu, penunjuk menu gelongsor, bar bertumbuh, tanda dilukis, kilau butang, count-up. Semua mati bila telefon ditetapkan kurang gerakan.
- AI: Gemini percuma (`gemini-3.5-flash-lite`, kemudian `gemini-3.1-flash-lite`). Tiga ciri: Tanya BLOOM, Anggar kcal dan Gambar makanan. Gambar dikecilkan ke 768 px dalam telefon dahulu (lokasi turut terbuang) dan tidak disimpan di server. Hanya teks atau gambar yang dipilih dihantar, bukan rekod pengguna, sebab Google guna data pelan percuma untuk memperbaiki produk dan melarang maklumat sensitif. Syarat Google: 18 tahun ke atas, bukan nasihat perubatan.
- Bahasa asal Melayu; warna asal ikut telefon. Pilihan disimpan dalam `bloom.pref`, berasingan daripada rekod. Warna tema semuanya pemboleh ubah CSS di awal `style.css`.
- Tips dibuka dari Utama, bukan menu bawah, sebab menu dah ada lima.

## Live
https://bloom.sabalaksa.cc (27 Disember 2026), cPanel Git Version Control, Force HTTPS hidup.

## Isu tertunggak
- Belum diuji di telefon sebenar
- AI diuji dengan Gemini sebenar pada 27 Disember 2026. Satu daripada empat permintaan pertama gagal (punca tak dapat dipastikan), jadi ai.php kini cuba model kedua juga bila model pertama lambat atau kosong. AI tak berfungsi di GitHub Pages (tiada PHP)
- Database sudah dibuat di cPanel tetapi kosong dan belum disambung. Ia untuk Fasa 3 (login dan segerak); pengguna database dan kata laluannya belum dibuat. Kata laluan jangan sekali-kali masuk repo awam ini
- Protein, karbohidrat dan lemak belum ada: sumber kalori tidak menyenaraikannya
- Izin guna jadual kalori KKM perlu disemak sebelum dibuka kepada umum
- Rekod terikat pada alamat laman: kalau alamat bertukar, guna Simpan dan Pulihkan salinan

## Fasa seterusnya
2: menu mingguan, senarai barang, resipi, What's in My Plate, cadangan harian. 3: login, segerak, gambar.
