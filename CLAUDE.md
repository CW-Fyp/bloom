# BLOOM

## Ringkasan
Aplikasi web gaya hidup sihat, Bahasa Melayu, untuk pengguna baru. HTML, CSS dan JavaScript biasa: tiada build, tiada server, tiada database. Rekod disimpan dalam localStorage telefon.

## Struktur fail
- `index.html`: rangka halaman
- `style.css`: rupa (design D Hijau Segar; blok akhir ialah rupa premium: kaca palsu, menu terapung, efek)
- `foods.js`: 30 makanan dan kcal
- `app.js`: semua fungsi. `V` = halaman, `A` = butang, `clean()` = tapis data masuk
- `sw.js`: guna tanpa internet. TUKAR nombor `V` setiap kali fail berubah
- `CARA-NAIKKAN.md`: cara kemas kini laman
- `.cpanel.yml`: senarai fail yang cPanel salin ke folder laman

## Dah dibuat (Fasa 1)
Makanan, air, tabiat, senaman, langkah, mood, tidur, berat, graf 7 dan 30 hari, simpan dan pulihkan salinan, guna tanpa internet.

## Keputusan penting
- Design D. Repo: CW-Fyp/bloom. Alamat utama: bloom.sabalaksa.cc di cPanel; GitHub Pages untuk percubaan. Ciri AI diketepikan dahulu.
- Sasaran kalori kosong pada mula dan minimum 1,200, ikut prinsip "tiada diet ekstrem".
- Semua teks pengguna melalui `esc()` sebelum dipapar.
- Rupa premium: kaca palsu tanpa blur (ringan untuk telefon lama), menu terapung. Efek daripada Katalog Efek HTML areef: kaca palsu, penunjuk menu gelongsor, bar bertumbuh, tanda dilukis, kilau butang, count-up. Semua mati bila telefon ditetapkan kurang gerakan.
- Ikon loceng dalam design dibuang: peringatan perlukan server (Fasa 3).

## Live
https://bloom.sabalaksa.cc (27 Disember 2026), cPanel Git Version Control, Force HTTPS hidup.

## Isu tertunggak
- Belum diuji di telefon sebenar
- Database sudah dibuat di cPanel tetapi kosong dan belum disambung. Ia untuk Fasa 3 (login dan segerak); pengguna database dan kata laluannya belum dibuat. Kata laluan jangan sekali-kali masuk repo awam ini
- Protein, karbohidrat dan lemak belum ada: sumber kalori tidak menyenaraikannya
- Izin guna jadual kalori KKM perlu disemak sebelum dibuka kepada umum
- Rekod terikat pada alamat laman: kalau alamat bertukar, guna Simpan dan Pulihkan salinan

## Fasa seterusnya
2: menu mingguan, senarai barang, resipi, What's in My Plate, cadangan harian. 3: login, segerak, peringatan, gambar.
