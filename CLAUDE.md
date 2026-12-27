# BLOOM

## Ringkasan
Aplikasi web gaya hidup sihat, Bahasa Melayu, untuk pengguna baru. HTML, CSS dan JavaScript biasa: tiada build, tiada server, tiada database. Rekod disimpan dalam localStorage telefon.

## Struktur fail
- `index.html`: rangka halaman
- `style.css`: rupa (design D Hijau Segar)
- `foods.js`: 30 makanan dan kcal
- `app.js`: semua fungsi. `V` = halaman, `A` = butang, `clean()` = tapis data masuk
- `sw.js`: guna tanpa internet. TUKAR nombor `V` setiap kali fail berubah
- `bloom-upload.zip`: dibuat dengan: zip bloom-upload.zip *.html *.css *.js *.png *.woff2 *.webmanifest
- `CARA-NAIKKAN.md`: langkah cPanel

## Dah dibuat (Fasa 1)
Makanan, air, tabiat, senaman, langkah, mood, tidur, berat, graf 7 dan 30 hari, simpan dan pulihkan salinan, guna tanpa internet.

## Keputusan penting
- Design D. Repo: CW-Fyp/bloom. Alamat utama: bloom.sabalaksa.cc di cPanel; GitHub Pages untuk percubaan. Ciri AI diketepikan dahulu.
- Sasaran kalori kosong pada mula dan minimum 1,200, ikut prinsip "tiada diet ekstrem".
- Semua teks pengguna melalui `esc()` sebelum dipapar.
- Ikon loceng dalam design dibuang: peringatan perlukan server (Fasa 3).

## Isu tertunggak
- Belum dinaikkan ke cPanel dan belum diuji di telefon sebenar
- Protein, karbohidrat dan lemak belum ada: sumber kalori tidak menyenaraikannya
- Izin guna jadual kalori KKM perlu disemak sebelum dibuka kepada umum
- Rekod terikat pada alamat laman: kalau alamat bertukar, guna Simpan dan Pulihkan salinan

## Fasa seterusnya
2: menu mingguan, senarai barang, resipi, What's in My Plate, cadangan harian. 3: login, segerak, peringatan, gambar.
