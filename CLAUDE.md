# BLOOM

## Ringkasan
Aplikasi web gaya hidup sihat, Bahasa Melayu, untuk pengguna baru. HTML, CSS dan JavaScript biasa: tiada build, tiada database. Satu fail PHP (`ai.php`) untuk AI sahaja. Rekod disimpan dalam localStorage telefon.

## Struktur fail
- `index.html`: rangka halaman
- `style.css`: rupa (design D Hijau Segar; blok akhir ialah rupa premium: kaca palsu, menu terapung, efek)
- `foods.js`: 30 makanan dan kcal
- `app.js`: semua fungsi. `V` = halaman, `A` = butang, `clean()` = tapis data masuk
- `sw.js`: guna tanpa internet. TUKAR nombor `V` setiap kali fail berubah
- `ai.php`: penghubung ke Google Gemini. Kunci dibaca dari `~/bloom-rahsia/kunci.txt`, di luar public_html. Had guna di bahagian atas fail
- `CARA-HIDUPKAN-AI.md`: cara ambil dan simpan kunci
- `CARA-NAIKKAN.md`: cara kemas kini laman
- `.cpanel.yml`: senarai fail yang cPanel salin ke folder laman

## Dah dibuat (Fasa 1)
Makanan, air, tabiat, senaman, langkah, mood, tidur, berat, graf 7 dan 30 hari, simpan dan pulihkan salinan, guna tanpa internet.

## Keputusan penting
- Design D. Repo: CW-Fyp/bloom. Alamat utama: bloom.sabalaksa.cc di cPanel; GitHub Pages untuk percubaan.
- Sasaran kalori kosong pada mula dan minimum 1,200, ikut prinsip "tiada diet ekstrem".
- Semua teks pengguna melalui `esc()` sebelum dipapar.
- Rupa premium: kaca palsu tanpa blur (ringan untuk telefon lama), menu terapung. Efek daripada Katalog Efek HTML areef: kaca palsu, penunjuk menu gelongsor, bar bertumbuh, tanda dilukis, kilau butang, count-up. Semua mati bila telefon ditetapkan kurang gerakan.
- AI: Gemini percuma (`gemini-3.5-flash-lite`, kemudian `gemini-3.1-flash-lite`). Dua ciri: Tanya BLOOM dan Anggar kcal. Hanya teks yang ditaip dihantar, bukan rekod pengguna, sebab Google guna data pelan percuma untuk memperbaiki produk dan melarang maklumat sensitif. Syarat Google: 18 tahun ke atas, bukan nasihat perubatan.
- Ikon loceng dalam design dibuang: peringatan perlukan server (Fasa 3).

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
2: menu mingguan, senarai barang, resipi, What's in My Plate, cadangan harian. 3: login, segerak, peringatan, gambar.
