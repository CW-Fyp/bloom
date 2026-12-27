# Cara naikkan BLOOM ke bloom.sabalaksa.cc

Bayangkan cPanel macam sebuah rumah. Kita buat satu bilik baru bernama "bloom", kemudian masukkan barang ke dalamnya.

1. **Masuk rumah.** Log masuk ke cPanel.
2. **Buat bilik baru.** Tekan **Domains**, kemudian **Create A New Domain**.
   - Taip `bloom.sabalaksa.cc`
   - Buang tanda pada **Share document root** (supaya BLOOM ada bilik sendiri)
   - Ingat nama folder yang tertulis di **Document Root**
   - Tekan **Submit**
3. **Buka pintu bilik.** Kembali ke halaman utama cPanel, tekan **File Manager**, dan buka folder tadi.
4. **Masukkan barang.** Tekan **Upload** dan pilih `bloom-upload.zip`.
5. **Buka kotak.** Kembali ke folder, klik kanan `bloom-upload.zip`, tekan **Extract**. Pastikan `index.html` nampak terus dalam folder itu. Lepas itu padam `bloom-upload.zip`.
6. **Pasang kunci.** Di **SSL/TLS Status**, tanda `bloom.sabalaksa.cc` dan tekan **Run AutoSSL**. Bila dah siap, di **Domains**, hidupkan **Force HTTPS Redirect**.
7. **Cuba.** Buka https://bloom.sabalaksa.cc di telefon. Pilih **Add to Home Screen** dalam menu pelayar.

Nama butang mungkin berbeza sedikit ikut syarikat hosting. Tak perlu cipta database untuk fasa ini.

## Bila ada versi baru
Muat naik ZIP baru dan Extract sekali lagi (ganti fail lama). Rekod dalam telefon tidak terpadam.
