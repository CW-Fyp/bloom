# Cara kemas kini BLOOM

BLOOM dah live di https://bloom.sabalaksa.cc. Bayangkan GitHub macam dapur, dan laman itu macam meja makan. Masak di dapur dahulu, kemudian hidangkan ke meja.

1. Pastikan fail baru dah ada di GitHub, dan nombor versi dalam `sw.js` dah ditukar.
2. Log masuk cPanel, tekan **Git Version Control**.
3. Pada baris **bloom**, tekan **Manage**, kemudian **Pull or Deploy**.
4. Tekan **Update from Remote** (ambil lauk dari dapur).
5. Tekan **Deploy HEAD Commit** (hidangkan ke meja).
6. Buka laman, tutup, kemudian buka sekali lagi untuk nampak versi baru.

Rekod dalam telefon tidak terpadam bila laman dikemas kini.

## Hidupkan peringatan (sekali sahaja)
Cron Job ialah macam jam loceng di server. Setiap 5 minit ia tanya BLOOM, "ada peringatan yang perlu dihantar?"

1. Di cPanel, buka **Cron Jobs**.
2. Pada **Common Settings**, pilih **Once Per Five Minutes**.
3. Dalam kotak **Command**, tampal:
   `/usr/local/bin/php $HOME/public_html/bloom.sabalaksa.cc/cron.php >/dev/null 2>&1`
4. Tekan **Add New Cron Job**.
