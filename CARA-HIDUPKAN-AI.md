# Cara hidupkan AI dalam BLOOM

Bayangkan AI macam tukang masak di sebelah rumah, dan kunci API macam kunci pintu rumahnya. BLOOM dah ada pintu, cuma belum ada kunci.

**Jangan tunjuk kunci kepada sesiapa.** Jangan hantar dalam chat, dan jangan letak di GitHub.

## A. Ambil kunci percuma
1. Buka https://aistudio.google.com/apikey dan log masuk dengan akaun Google.
2. Tekan **Create API key**. Kalau diminta, pilih atau cipta projek baru.
3. Jangan hidupkan **billing** pada projek itu. Tanpa billing, ia kekal percuma.
4. Tekan butang salin.

## B. Simpan kunci di cPanel
1. Log masuk cPanel, buka **File Manager**.
2. Pergi ke folder paling atas (folder rumah, tempat awak nampak `public_html`). Jangan masuk ke `public_html`.
3. Tekan **+ Folder**, namakan `bloom-rahsia`.
4. Masuk ke folder itu, tekan **+ File**, namakan `kunci.txt`.
5. Klik kanan `kunci.txt`, tekan **Edit**, tampal kunci, kemudian **Save Changes**.

## C. Cuba
Buka BLOOM, tekan **Tanya BLOOM**, dan pilih satu soalan.

## Gambar makanan
Jangan ambil gambar yang ada muka orang, alamat atau surat.

## Had
- 5 soalan seminit dan 20 sehari untuk satu alamat internet, 200 sehari untuk seluruh laman. Nombor ini ada di bahagian atas `ai.php`.
- Google juga ada had sendiri. Kalau penuh, BLOOM akan minta cuba lagi kemudian.
- Untuk mematikan AI, padam `kunci.txt`.
